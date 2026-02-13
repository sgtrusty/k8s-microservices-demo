import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { NextFunction, Response } from 'express';

import { GatewayAuthMiddleware } from './gateway-auth.middleware';
import { AuthenticatedRequest } from './gateway-auth.type';

describe('GatewayAuthMiddleware', () => {
  let middleware: GatewayAuthMiddleware;

  // Use DeepMock or manual mock objects
  const mockJwtService = {
    verifyAsync: jest.fn(),
  } as unknown as jest.Mocked<JwtService>;

  const mockConfigService = {
    get: jest.fn(),
  } as unknown as jest.Mocked<ConfigService>;

  beforeEach(() => {
    middleware = new GatewayAuthMiddleware(mockJwtService, mockConfigService);
  });

  it('should set x-user-id header if valid jwt exists', async () => {
    const req = {
      cookies: { jwt: 'token' },
      headers: {},
    } as unknown as AuthenticatedRequest;
    const res = {} as Response;
    const next = jest.fn() as NextFunction;

    mockJwtService.verifyAsync.mockResolvedValue({ sub: 'user_abc' });

    await middleware.use(req, res, next);

    expect(req.headers['x-user-id']).toBe('user_abc');
  });
});
