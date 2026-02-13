// middleware/auth-guard.ts
import { NextRequest, NextResponse } from 'next/server';

export const AUTH_ROUTES = {
  LOGIN: '/login',
  HOME: '/profile',
};

const ROUTES = {
  PROTECTED: ['/profile', '/settings', '/dashboard'],
  GUEST_ONLY: ['/login', '/register'],
};

export const isProtectedRoute = (path: string) => ROUTES.PROTECTED.some((p) => path.startsWith(p));

export const isGuestRoute = (path: string) => ROUTES.GUEST_ONLY.some((p) => path.startsWith(p));

export function proxy(request: NextRequest) {
  const session = request.cookies.get('is_logged_in')?.value;
  const { pathname } = request.nextUrl;

  if (isProtectedRoute(pathname) && !session) {
    const loginUrl = new URL(AUTH_ROUTES.LOGIN, request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isGuestRoute(pathname) && session) {
    return NextResponse.redirect(new URL(AUTH_ROUTES.HOME, request.url));
  }

  return NextResponse.next();
}
