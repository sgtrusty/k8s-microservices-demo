import { ExecutionContext, ServiceUnavailableException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { BrokerGuard } from './broker.guard';
import { BrokerService } from './broker.service';

describe('BrokerGuard', () => {
  let guard: BrokerGuard;
  let brokerService: BrokerService;

  beforeEach(async () => {
    // Create a mock class that matches the structure of BrokerService
    const mockBrokerService = {
      get status() {
        return false;
      },
      get onlineTimestamp() {
        return null as number | null;
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BrokerGuard,
        {
          provide: BrokerService,
          useValue: mockBrokerService,
        },
      ],
    }).compile();

    guard = module.get<BrokerGuard>(BrokerGuard);
    brokerService = module.get<BrokerService>(BrokerService);
  });

  const mockContext = {} as ExecutionContext;

  it('should throw ServiceUnavailableException if broker is offline', () => {
    jest.spyOn(brokerService, 'status', 'get').mockReturnValue(false);

    expect(() => guard.canActivate(mockContext)).toThrow(
      ServiceUnavailableException,
    );
  });

  it('should throw if broker is online but not yet stabilized (under 5s)', () => {
    jest.spyOn(brokerService, 'status', 'get').mockReturnValue(true);
    jest
      .spyOn(brokerService, 'onlineTimestamp', 'get')
      .mockReturnValue(Date.now() - 2000);

    expect(() => guard.canActivate(mockContext)).toThrow(
      'Messaging system is stabilizing',
    );
  });

  it('should allow access if broker has been online for over 5s', () => {
    jest.spyOn(brokerService, 'status', 'get').mockReturnValue(true);
    jest
      .spyOn(brokerService, 'onlineTimestamp', 'get')
      .mockReturnValue(Date.now() - 6000);

    expect(guard.canActivate(mockContext)).toBe(true);
  });
});
