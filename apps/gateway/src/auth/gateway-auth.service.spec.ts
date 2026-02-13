import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ClientKafka } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import {
  AuthEvents,
  CommonConfigService,
  type IEntityUser,
  UserEvents,
} from '@sgtrusty/common';
import { of, throwError } from 'rxjs';

import { AppBroker } from '../broker/broker.constants';
import { GatewayAuthService } from './gateway-auth.service';

describe('GatewayAuthService', () => {
  let service: GatewayAuthService;
  let brokerService: jest.Mocked<ClientKafka>;
  let configService: jest.Mocked<ConfigService>;
  let commonConfig: jest.Mocked<CommonConfigService>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(async () => {
    const mockBroker = {
      send: jest.fn(),
      emit: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GatewayAuthService,
        { provide: AppBroker.KAFKA, useValue: mockBroker },
        {
          provide: ConfigService,
          useValue: { get: jest.fn() },
        },
        {
          provide: CommonConfigService,
          useValue: { getRedirectUrl: jest.fn() },
        },
        {
          provide: JwtService,
          useValue: { sign: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<GatewayAuthService>(GatewayAuthService);
    brokerService = module.get(AppBroker.KAFKA);
    configService = module.get(ConfigService);
    commonConfig = module.get(CommonConfigService);
    jwtService = module.get(JwtService);

    jest
      // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access
      .spyOn((service as any).logger, 'handleRpcError')
      .mockImplementation((_, err) => err);
  });

  describe('getGoogleAuthUrl', () => {
    it('should construct a valid Google OAuth URL', () => {
      configService.get.mockReturnValue('client-123');
      commonConfig.getRedirectUrl.mockReturnValue('http://localhost/callback');

      const result = service.getGoogleAuthUrl();

      expect(result).toContain('accounts.google.com');
      expect(result).toContain('client_id=client-123');
      expect(result).toContain(
        'redirect_uri=http%3A%2F%2Flocalhost%2Fcallback',
      );
    });
  });

  describe('validateGoogleCode', () => {
    const mockUser = {
      email: 'test@sgtrusty.com',
      googleId: 'google-id-123',
    } as unknown as IEntityUser;

    it('should validate code, emit event, and return a token', async () => {
      const { send, emit } = brokerService;
      const { sign } = jwtService;

      send.mockReturnValue(of(mockUser));
      sign.mockReturnValue('mock-jwt-token');

      const result = await service.validateGoogleCode('auth-code');

      expect(send).toHaveBeenCalledWith(AuthEvents.VALIDATE_GOOGLE, {
        code: 'auth-code',
      });
      expect(emit).toHaveBeenCalledWith(UserEvents.USER_VALIDATE, mockUser);
      expect(result).toEqual({
        token: 'mock-jwt-token',
        user: mockUser,
      });
    });

    it('should log and throw if the broker request fails', async () => {
      const { send } = brokerService;
      const kafkaError = new Error('Kafka Error');

      send.mockReturnValue(throwError(() => kafkaError));

      await expect(service.validateGoogleCode('bad-code')).rejects.toThrow(
        'Kafka Error',
      );

      expect(send).toHaveBeenCalled();
    });
  });
});
