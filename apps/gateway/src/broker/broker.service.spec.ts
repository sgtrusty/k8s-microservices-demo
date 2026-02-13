import { ClientKafka } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { AppLogger, UserEvents } from '@sgtrusty/common';
import { KafkaJSProtocolError } from 'kafkajs';

import { AppBroker } from './broker.constants';
import { BrokerService } from './broker.service';

interface MockDescriptiveError extends Error {
  description: string;
}

describe('BrokerService', () => {
  let service: BrokerService;
  let client: jest.Mocked<ClientKafka>;

  beforeEach(async () => {
    jest.useFakeTimers();

    const mockClient = {
      subscribeToResponseOf: jest.fn(),
      connect: jest.fn(),
      close: jest.fn(),
    } as unknown as jest.Mocked<ClientKafka>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BrokerService,
        { provide: AppBroker.KAFKA, useValue: mockClient },
      ],
    }).compile();

    service = module.get<BrokerService>(BrokerService);
    client = module.get(AppBroker.KAFKA);

    const logger = (service as unknown as { logger: AppLogger }).logger;
    jest.spyOn(logger, 'log').mockImplementation();
    jest.spyOn(logger, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  describe('Lifecycle and Connection', () => {
    it('should connect and subscribe to topics successfully', async () => {
      client.connect.mockResolvedValue(null as never);

      await service.onModuleInit();

      expect(client.subscribeToResponseOf).toHaveBeenCalledWith(
        UserEvents.USER_GET,
      );
      expect(client.connect).toHaveBeenCalled();
      expect(service.status).toBe(true);
      expect(service.onlineTimestamp).not.toBeNull();
    });

    it('should handle connection timeout and schedule retry', async () => {
      // Simulate connection that never resolves to trigger Promise.race timeout
      client.connect.mockReturnValue(new Promise(() => {}));

      const initPromise = service.onModuleInit();

      // Advance timers by the CONNECTION_TIMEOUT (5s)
      jest.advanceTimersByTime(5000);
      await initPromise;

      expect(service.status).toBe(false);
      // Verify retry is scheduled (5s)
      expect(jest.getTimerCount()).toBe(1);

      jest.advanceTimersByTime(5000);
      expect(client.connect).toHaveBeenCalledTimes(2);
    });

    it('should log error if shutdown fails', async () => {
      client.close.mockRejectedValue(new Error('Shutdown Fail'));
      const logger = (service as unknown as { logger: AppLogger }).logger;
      const errorSpy = jest.spyOn(logger, 'error');

      await service.onApplicationShutdown('SIGTERM');

      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Error during Kafka disconnect'),
        'Shutdown Fail',
      );
    });
  });

  describe('logError Branching', () => {
    it('should handle KafkaJSProtocolError specifically', async () => {
      const protocolError = new KafkaJSProtocolError({
        message: 'Protocol Fail',
        code: 1,
        retriable: true,
      } as never);

      client.connect.mockRejectedValue(protocolError);
      const logger = (service as unknown as { logger: AppLogger }).logger;
      const errorSpy = jest.spyOn(logger, 'error');

      await service.onModuleInit();

      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Kafka Protocol Error'),
      );
      expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('Code: 1'));
    });

    it('should handle descriptive errors', async () => {
      const error = new Error('Base') as unknown as MockDescriptiveError;
      error.description = 'Specific Detail';

      client.connect.mockRejectedValue(error);
      const logger = (service as unknown as { logger: AppLogger }).logger;
      const errorSpy = jest.spyOn(logger, 'error');

      await service.onModuleInit();

      expect(errorSpy).toHaveBeenCalledWith('Detail: Specific Detail');
    });

    it('should handle unknown error types', async () => {
      client.connect.mockRejectedValue('String Error');
      const logger = (service as unknown as { logger: AppLogger }).logger;
      const errorSpy = jest.spyOn(logger, 'error');

      await service.onModuleInit();

      expect(errorSpy).toHaveBeenCalledWith('❌ An unknown error occurred');
    });
  });
});
