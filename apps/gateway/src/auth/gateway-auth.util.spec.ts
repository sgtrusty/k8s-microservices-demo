import { Response } from 'express';

import { COOKIE_NAMES } from './gateway-auth.constants';
import { AuthenticatedRequest } from './gateway-auth.type';
import { AuthUtil } from './gateway-auth.util';

describe('AuthUtil', () => {
  const createMockResponse = () => {
    const res = {
      clearCookie: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    } as unknown as jest.Mocked<Response>;
    return res;
  };

  const createMockRequest = () => {
    return {
      headers: {
        'x-user-id': 'user-123',
        'x-user-role': 'admin',
      },
      user: { id: 'user-123' },
    } as unknown as AuthenticatedRequest;
  };

  describe('invalidateSession', () => {
    it('should clear cookies and return 401 status', () => {
      const res = createMockResponse();
      const { clearCookie, status, json } = res;

      AuthUtil.invalidateSession(res);

      expect(clearCookie).toHaveBeenCalledWith(
        COOKIE_NAMES.JWT,
        expect.any(Object),
      );
      expect(clearCookie).toHaveBeenCalledWith(
        COOKIE_NAMES.LOGGED_IN,
        expect.any(Object),
      );
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'session prematurely ended',
          statusCode: 401,
        }),
      );
    });

    it('should use custom message if provided', () => {
      const res = createMockResponse();
      const customMessage = 'Token expired';

      AuthUtil.invalidateSession(res, undefined, customMessage);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: customMessage }),
      );
    });

    it('should strip user data from request headers and object if req is provided', () => {
      const res = createMockResponse();
      const req = createMockRequest();

      AuthUtil.invalidateSession(res, req);

      expect(req.headers['x-user-id']).toBeUndefined();
      expect(req.headers['x-user-role']).toBeUndefined();
      expect(req['user']).toBeUndefined();
    });

    it('should set secure cookie flag based on NODE_ENV', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const res = createMockResponse();
      AuthUtil.invalidateSession(res);

      expect(res.clearCookie).toHaveBeenCalledWith(
        COOKIE_NAMES.JWT,
        expect.objectContaining({ secure: true }),
      );

      process.env.NODE_ENV = originalEnv; // Reset env
    });
  });
});
