export const COOKIE_NAMES = {
  JWT: 'jwt',
  LOGGED_IN: 'is_logged_in',
} as const;

export const JWT_LIVE_TIME = 60 * 60 * 1000; // 1 hour

export const getCookieOptions = (
  isHttps: boolean,
  httpOnly: boolean = true,
) => ({
  httpOnly,
  secure: isHttps,
  sameSite: 'lax' as const,
  maxAge: JWT_LIVE_TIME,
  path: '/',
});
