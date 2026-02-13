import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { NextFunction, Request, Response } from 'express';
import { createProxyMiddleware, RequestHandler } from 'http-proxy-middleware';

import { FrontendProxyMiddleware } from './frontend-proxy.middleware';

jest.mock('http-proxy-middleware', () => ({
  createProxyMiddleware: jest.fn(),
}));

type InternalMiddlewareState = { proxy: RequestHandler };

describe('FrontendProxyMiddleware', () => {
  let middleware: FrontendProxyMiddleware;
  let configService: jest.Mocked<ConfigService>;
  let mockProxyHandler: jest.Mock;

  beforeEach(async () => {
    mockProxyHandler = jest.fn(
      (_req: unknown, _res: unknown, next: NextFunction) => next(),
    );

    (createProxyMiddleware as jest.Mock).mockReturnValue(mockProxyHandler);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FrontendProxyMiddleware,
        {
          provide: ConfigService,
          useValue: {
            get: jest
              .fn()
              .mockImplementation((key: string, defaultValue: string) => {
                if (key === 'WEB_APP_URL') return defaultValue;
                return null;
              }),
          },
        },
      ],
    }).compile();

    middleware = module.get<FrontendProxyMiddleware>(FrontendProxyMiddleware);
    configService = module.get(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('use', () => {
    it('should bypass proxy for /api and /auth routes', async () => {
      const next = jest.fn() as NextFunction;

      // Test /api
      await middleware.use(
        { originalUrl: '/api/test' } as Request,
        {} as Response,
        next,
      );
      // Test /auth
      await middleware.use(
        { originalUrl: '/auth/test' } as Request,
        {} as Response,
        next,
      );

      expect(next).toHaveBeenCalledTimes(2);
      expect(mockProxyHandler).not.toHaveBeenCalled();
    });

    it('should proxy non-api/auth routes and set req.url', async () => {
      const req = { originalUrl: '/dashboard' } as Request;
      const res = {} as Response;
      const next = jest.fn() as NextFunction;

      await middleware.use(req, res, next);

      expect(req.url).toBe('/dashboard');
      expect(mockProxyHandler).toHaveBeenCalledWith(req, res, next);
    });

    it('should use default target if config is missing', () => {
      // Accessing private proxy to verify it was initialized
      const internal = middleware as unknown as InternalMiddlewareState;

      expect(configService.get).toHaveBeenCalledWith(
        'WEB_APP_URL',
        'http://web-app',
      );
      expect(internal.proxy).toBeDefined();
    });
  });
});
