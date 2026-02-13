import { InternalServerErrorException } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { AppLogger, IEntityUser, UserEvents } from '@sgtrusty/common';
import { Request, Response } from 'express';
import { of, throwError } from 'rxjs';
import { AuthUtil } from 'src/auth/gateway-auth.util';
import { AppBroker } from 'src/broker/broker.constants';
import { BrokerGuard } from 'src/broker/broker.guard';

import { UpdateUserDto, UserResponseDto } from './dto/gateway-user.dto';
import { GatewayUserController } from './gateway-user.controller';

describe('GatewayUserController', () => {
  let controller: GatewayUserController;
  let brokerService: jest.Mocked<ClientKafka>;

  const createMockResponse = (): jest.Mocked<Response> => {
    return {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    } as unknown as jest.Mocked<Response>;
  };

  const createMockRequest = (): jest.Mocked<Request> => {
    return {} as unknown as jest.Mocked<Request>;
  };

  beforeEach(async () => {
    const mockBroker = {
      send: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [GatewayUserController],
      providers: [{ provide: AppBroker.KAFKA, useValue: mockBroker }],
    })
      .overrideGuard(BrokerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<GatewayUserController>(GatewayUserController);
    brokerService = module.get(AppBroker.KAFKA);

    const logger = (controller as unknown as { logger: AppLogger }).logger;
    jest.spyOn(logger, 'handleRpcError').mockImplementation((_, err) => {
      return new InternalServerErrorException(
        err instanceof Error ? err.message : 'Unknown',
      );
    });

    jest.spyOn(AuthUtil, 'invalidateSession').mockImplementation();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  describe('setProfile', () => {
    const mockUpdateDto: UpdateUserDto = {
      firstName: 'X',
      lastName: 'Borg',
    };

    const mockUser = { email: 'test@sgtrusty.com' } as IEntityUser;

    it('should send update data and return 200', async () => {
      const res = createMockResponse();
      const req = createMockRequest();
      brokerService.send.mockReturnValue(of(mockUser));

      await controller.setProfile('user-123', mockUpdateDto, res, req);

      expect(brokerService.send).toHaveBeenCalledWith(
        UserEvents.USER_UPDATE,
        expect.objectContaining({ ...mockUpdateDto, googleId: 'user-123' }),
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.any(UserResponseDto));
    });

    it('should throw InternalServerErrorException on broker failure', async () => {
      const res = createMockResponse();
      const req = createMockRequest();
      brokerService.send.mockReturnValue(
        throwError(() => new Error('Kafka Fail')),
      );

      await expect(
        controller.setProfile('user-123', mockUpdateDto, res, req),
      ).rejects.toThrow(InternalServerErrorException);

      expect(AuthUtil.invalidateSession).toHaveBeenCalledWith(res, req);
    });

    describe('getProfile', () => {
      it('should return user profile with status 200', async () => {
        const res = createMockResponse();
        const req = createMockRequest();
        const mockUser = { email: 'test@sgtrusty.com' } as IEntityUser;
        brokerService.send.mockReturnValue(of(mockUser));

        await controller.getProfile('user-123', res, req);

        expect(brokerService.send).toHaveBeenCalledWith(UserEvents.USER_GET, {
          userId: 'user-123',
        });
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalled();
      });

      it('should invalidate session if user is not found (null rawUser)', async () => {
        const res = createMockResponse();
        const req = createMockRequest();
        brokerService.send.mockReturnValue(of(null));

        await controller.getProfile('user-123', res, req);

        expect(AuthUtil.invalidateSession).toHaveBeenCalledWith(res, req);
      });

      it('should throw and invalidate session on broker error', async () => {
        const res = createMockResponse();
        const req = createMockRequest();
        brokerService.send.mockReturnValue(
          throwError(() => new Error('Kafkerr')),
        );

        await expect(
          controller.getProfile('user-123', res, req),
        ).rejects.toThrow(InternalServerErrorException);
        expect(AuthUtil.invalidateSession).toHaveBeenCalledWith(res, req);
      });
    });

    describe('setProfile', () => {
      const mockUpdateDto: UpdateUserDto = { firstName: 'X', lastName: 'Borg' };

      it('should send update data and return 200', async () => {
        const res = createMockResponse();
        const req = createMockRequest();
        brokerService.send.mockReturnValue(of({ email: 'test@sgtrusty.com' }));

        await controller.setProfile('user-123', mockUpdateDto, res, req);

        expect(res.status).toHaveBeenCalledWith(200);
      });

      it('should invalidate session if update returns no user', async () => {
        const res = createMockResponse();
        const req = createMockRequest();
        brokerService.send.mockReturnValue(of(null));

        await controller.setProfile('user-123', mockUpdateDto, res, req);

        expect(AuthUtil.invalidateSession).toHaveBeenCalledWith(res, req);
      });

      it('should throw InternalServerErrorException on broker failure', async () => {
        const res = createMockResponse();
        const req = createMockRequest();
        brokerService.send.mockReturnValue(
          throwError(() => new Error('Kafka Fail')),
        );

        await expect(
          controller.setProfile('user-123', mockUpdateDto, res, req),
        ).rejects.toThrow(InternalServerErrorException);

        expect(AuthUtil.invalidateSession).toHaveBeenCalledWith(res, req);
      });
    });
  });
});
