import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { RpcException } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import {
  AppLogger,
  CommonConfigService,
  type IEntityUser,
} from '@sgtrusty/common';
import { AxiosHeaders, type AxiosResponse } from 'axios';
import { of, throwError } from 'rxjs';

import { AuthService } from './auth.service';
import { type IGoogleUser } from './auth.type';

describe('AuthService', () => {
  let service: AuthService;

  const postMock = jest.fn();
  const getMock = jest.fn();
  const configGetMock = jest.fn();

  const mockGoogleUser: IGoogleUser = {
    sub: '123456789',
    email: 'test@sgtrusty.com',
    given_name: 'John',
    family_name: 'Doe',
    picture: 'https://avatar.url',
  };

  const createAxiosResponse = <T>(data: T): AxiosResponse<T> => ({
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config: { headers: new AxiosHeaders() },
  });

  beforeAll(() => {
    // Silence the logger so the intentional errors don't flood the terminal
    jest.spyOn(AppLogger.prototype, 'error').mockImplementation(() => {});
    jest.spyOn(AppLogger.prototype, 'log').mockImplementation(() => {});
  });

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: HttpService,
          useValue: { post: postMock, get: getMock },
        },
        {
          provide: ConfigService,
          useValue: { get: configGetMock.mockReturnValue('mock_value') },
        },
        {
          provide: CommonConfigService,
          useValue: {
            getRedirectUrl: jest
              .fn()
              .mockReturnValue('https://api.sgtrusty.com/callback'),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('processGoogleLogin', () => {
    it('should successfully exchange code for user info', async () => {
      postMock.mockReturnValue(
        of(createAxiosResponse({ access_token: 'fake_token' })),
      );
      getMock.mockReturnValue(of(createAxiosResponse(mockGoogleUser)));

      const result: IEntityUser =
        await service.processGoogleLogin('valid_code');

      expect(result.email).toBe('test@sgtrusty.com');
      expect(postMock).toHaveBeenCalled();
      expect(getMock).toHaveBeenCalled();
    });

    it('should throw RpcException on Axios OAuth error', async () => {
      const axiosError = {
        isAxiosError: true,
        response: { data: { error: 'invalid_grant' } },
      };
      postMock.mockReturnValue(throwError(() => axiosError));

      await expect(service.processGoogleLogin('bad_code')).rejects.toThrow(
        RpcException,
      );
    });

    it('should throw RpcException on generic non-Axios error', async () => {
      postMock.mockReturnValue(throwError(() => new Error('Network Ghost')));

      await expect(service.processGoogleLogin('code')).rejects.toThrow(
        RpcException,
      );
    });

    it('should hit the specific user-info error handler when token succeeds but profile fetch fails', async () => {
      postMock.mockReturnValue(
        of(createAxiosResponse({ access_token: 'valid_token' })),
      );

      const userInfoError = new Error('Google Profile API Down');
      getMock.mockReturnValue(throwError(() => userInfoError));

      const handleRpcSpy = jest.spyOn(AppLogger.prototype, 'handleRpcError');

      await expect(service.processGoogleLogin('valid_code')).rejects.toThrow(
        RpcException,
      );

      expect(handleRpcSpy).toHaveBeenCalledWith(
        'Failed to fetch user info from Google',
        userInfoError,
      );
    });

    it('should handle token exchange non-Axios error (fallback branch)', async () => {
      postMock.mockReturnValue(
        throwError(() => new Error('Not an Axios Error')),
      );

      await expect(service.processGoogleLogin('code')).rejects.toThrow(
        'Internal server error during Google exchange',
      );
    });

    it('should use fallback error message if googleError description is missing', async () => {
      const partialError = {
        isAxiosError: true,
        response: { data: {} },
      };
      postMock.mockReturnValue(throwError(() => partialError));

      await expect(service.processGoogleLogin('code')).rejects.toThrow(
        'Invalid or expired Google code',
      );
    });
  });

  describe('sanitizeUser', () => {
    it('should map fields correctly', () => {
      const result = service.sanitizeUser(mockGoogleUser);
      expect(result.googleId).toBe(mockGoogleUser.sub);
    });
  });
});
