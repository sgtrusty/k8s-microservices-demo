import { Request } from 'express';

import { COOKIE_NAMES } from './gateway-auth.constants';

export type AuthenticatedRequest = Request & {
  cookies: {
    [K in (typeof COOKIE_NAMES)[keyof typeof COOKIE_NAMES]]?: string;
  };
};
