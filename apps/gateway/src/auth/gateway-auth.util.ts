import { Response } from 'express';

import { COOKIE_NAMES } from './gateway-auth.constants';
import { AuthenticatedRequest } from './gateway-auth.type';

export class AuthUtil {
  /**
   * Clears all auth-related data from the response and request
   */
  static invalidateSession(
    res: Response,
    req?: AuthenticatedRequest,
    message?: string,
  ) {
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/',
    };

    res.clearCookie(COOKIE_NAMES.JWT, cookieOptions);
    res.clearCookie(COOKIE_NAMES.LOGGED_IN, {
      ...cookieOptions,
      httpOnly: false,
    });

    if (req) {
      delete req.headers['x-user-id'];
      delete req.headers['x-user-role'];
      req['user'] = undefined;
    }

    res.status(401).json({
      message: message ?? 'session prematurely ended',
      statusCode: 401,
      timestamp: new Date().toISOString(),
    });
  }
}
