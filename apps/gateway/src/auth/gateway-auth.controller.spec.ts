import { Test, TestingModule } from '@nestjs/testing';
import type { IEntityUser } from '@sgtrusty/common';
import { Response } from 'express';

import { BrokerGuard } from '../broker/broker.guard';
import { COOKIE_NAMES } from './gateway-auth.constants';
import { GatewayAuthController } from './gateway-auth.controller';
import { GatewayAuthService } from './gateway-auth.service';

describe('GatewayAuthController', () => {
  let controller: GatewayAuthController;
  let authService: jest.Mocked<GatewayAuthService>;

  const createMockResponse = (): jest.Mocked<Response> => {
    return {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      clearCookie: jest.fn().mockReturnThis(),
      cookie: jest.fn().mockReturnThis(),
      redirect: jest.fn().mockReturnThis(),
    } as unknown as jest.Mocked<Response>;
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GatewayAuthController],
      providers: [
        {
          provide: GatewayAuthService,
          useValue: {
            getGoogleAuthUrl: jest.fn(),
            validateGoogleCode: jest.fn(),
          },
        },
      ],
    })
      .overrideGuard(BrokerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<GatewayAuthController>(GatewayAuthController);
    authService = module.get(GatewayAuthService);
  });

  describe('handleStatus', () => {
    it('should return 401 if userId is missing', () => {
      const res = createMockResponse();
      controller.handleStatus(undefined, res);
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'un-authenticated' }),
      );
    });

    it('should return 200 if userId is present', () => {
      const res = createMockResponse();
      controller.handleStatus('user-123', res);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'authenticated' }),
      );
    });
  });

  describe('handleLogout', () => {
    it('should clear cookies and redirect to home', () => {
      const res = createMockResponse();
      controller.handleLogout(res);
      expect(res.clearCookie).toHaveBeenCalledTimes(2);
      expect(res.redirect).toHaveBeenCalledWith('/');
    });
  });

  describe('handleGoogleLogin', () => {
    it('should redirect to profile if userId is already present', () => {
      const res = createMockResponse();
      controller.handleGoogleLogin('user-123', res);
      expect(res.redirect).toHaveBeenCalledWith('/profile');
    });

    it('should redirect to google auth url if no userId', () => {
      const res = createMockResponse();
      const mockUrl = 'https://google.com/auth';
      authService.getGoogleAuthUrl.mockReturnValue(mockUrl);

      controller.handleGoogleLogin(undefined, res);
      expect(res.redirect).toHaveBeenCalledWith(mockUrl);
    });
  });

  describe('handleGoogleValidate', () => {
    it('should redirect to login with error if query params are invalid', async () => {
      const res = createMockResponse();

      // Test branch: if (error || !code)
      await controller.handleGoogleValidate('access_denied', '', res);

      expect(res.redirect).toHaveBeenCalledWith(
        expect.stringContaining('/login/?problem=access_denied'),
      );
    });

    it('should redirect to profile and set cookies on success', async () => {
      const res = createMockResponse();
      const mockUser = {
        googleId: '123',
        email: 'test@test.com',
      } as unknown as IEntityUser;

      authService.validateGoogleCode.mockResolvedValue({
        token: 'mock-token',
        user: mockUser,
      });

      await controller.handleGoogleValidate('', 'code-123', res);

      const { cookie, redirect } = res;
      expect(cookie).toHaveBeenCalledWith(
        COOKIE_NAMES.JWT,
        'mock-token',
        expect.any(Object),
      );
      expect(cookie).toHaveBeenCalledWith(
        COOKIE_NAMES.LOGGED_IN,
        'true',
        expect.any(Object),
      );
      expect(redirect).toHaveBeenCalledWith(
        expect.stringContaining('token=mock-token'),
      );
    });
  });
});
