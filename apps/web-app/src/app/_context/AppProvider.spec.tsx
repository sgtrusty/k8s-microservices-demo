import { act, render, screen } from '@testing-library/react';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { isProtectedRoute } from '@/proxy';

import { AppProvider, notifyAuthChange, useApp } from './AppProvider';

// Mock Next.js and external libs
jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
  useRouter: jest.fn(),
}));

jest.mock('sonner', () => ({
  toast: { error: jest.fn(), info: jest.fn() },
}));

jest.mock('@/proxy', () => ({
  AUTH_ROUTES: { LOGIN: '/login' },
  isProtectedRoute: jest.fn(),
}));

jest.mock('../_components/hooks/useHeartbeat', () => ({
  useHeartbeat: jest.fn(),
}));

describe('AppProvider', () => {
  const mockPush = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
    (usePathname as jest.Mock).mockReturnValue('/dashboard');
    (isProtectedRoute as jest.Mock).mockReturnValue(false);

    // Clear cookies
    Object.defineProperty(document, 'cookie', {
      writable: true,
      value: '',
    });
  });

  it('provides the correct authentication state from cookies', () => {
    // Mock logged in cookie
    Object.defineProperty(document, 'cookie', { value: 'is_logged_in=true' });

    const Consumer = () => {
      const { isAuthenticated } = useApp();
      return <div data-testid="auth-val">{String(isAuthenticated)}</div>;
    };

    render(
      <AppProvider>
        <Consumer />
      </AppProvider>,
    );

    expect(screen.getByTestId('auth-val').textContent).toBe('true');
  });

  it('redirects to login when user is unauthenticated on protected route', () => {
    (isProtectedRoute as jest.Mock).mockReturnValue(true);
    // No cookie = unauthenticated

    render(
      <AppProvider>
        <div>Content</div>
      </AppProvider>,
    );

    expect(toast.info).toHaveBeenCalledWith(expect.stringContaining('logged out'));
    expect(mockPush).toHaveBeenCalledWith('/login?problem=session_expired');
  });

  it('updates state when notifyAuthChange is triggered', () => {
    const Consumer = () => {
      const { isAuthenticated } = useApp();
      return <div data-testid="auth-val">{String(isAuthenticated)}</div>;
    };

    render(
      <AppProvider>
        <Consumer />
      </AppProvider>,
    );

    expect(screen.getByTestId('auth-val').textContent).toBe('false');

    // Change cookie and notify
    Object.defineProperty(document, 'cookie', { value: 'is_logged_in=true' });

    act(() => {
      notifyAuthChange();
    });

    expect(screen.getByTestId('auth-val').textContent).toBe('true');
  });
});
