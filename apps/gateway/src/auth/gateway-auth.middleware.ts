import { Injectable, NestMiddleware } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { NextFunction, Response } from 'express';

import { COOKIE_NAMES } from './gateway-auth.constants';
import { AuthenticatedRequest } from './gateway-auth.type';
import { AuthUtil } from './gateway-auth.util';

interface UserJwtPayload {
  sub: string;
  // other fields like iat, exp if needed
}

/**
 * Takes care of syncing our cookies with our Middleware
 * between the app and the Guard.
 */
@Injectable()
export class GatewayAuthMiddleware implements NestMiddleware {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}
  async use(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const jwt =
      req.cookies?.[COOKIE_NAMES.JWT] ??
      req.headers.authorization?.split(' ')[1];

    if (jwt) {
      try {
        const payload = await this.jwtService.verifyAsync<UserJwtPayload>(jwt, {
          secret: this.config.get(COOKIE_NAMES.JWT),
        });
        // req['user'] = payload;
        req.headers['x-user-id'] = payload.sub;
      } catch (_) {
        // Token is spoofed or expired
        AuthUtil.invalidateSession(res, req);
      }
    } else if (req.cookies?.[COOKIE_NAMES.LOGGED_IN]) {
      // No token but helper cookie exists
      res.clearCookie(COOKIE_NAMES.LOGGED_IN);
    }

    next();
  }
}
