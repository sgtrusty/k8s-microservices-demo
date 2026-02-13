'use client';

import { usePathname, useRouter } from 'next/navigation';
import React, { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react';
import { toast } from 'sonner';

import { AUTH_ROUTES, isProtectedRoute } from '@/proxy';

import { useHeartbeat } from '../_components/hooks/useHeartbeat';

const HEARTBEAT_INTERVAL = 30 * 1000;

type AppState = {
  isAuthenticated: boolean | null;
  isStabilizing: boolean;
  setIsStabilizing: (state: boolean) => void;
};

const AppContext = createContext<AppState | undefined>(undefined);

export const authEventEmitter = new EventTarget();
export const notifyAuthChange = () => authEventEmitter.dispatchEvent(new Event('change'));

const getAuthSnapshot = () => {
  if (typeof document === 'undefined') return false;
  return document.cookie.split(';').some((c) => c.trim().startsWith('is_logged_in='));
};

const subscribe = (onStoreChange: () => void) => {
  authEventEmitter.addEventListener('change', onStoreChange);
  return () => authEventEmitter.removeEventListener('change', onStoreChange);
};

const AppStateListener = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated } = useApp();

  useHeartbeat({
    endpoint: '/auth/status',
    onError: () => {
      toast.error('Something went wrong.');
    },
    intervalMs: HEARTBEAT_INTERVAL,
  });

  useEffect(() => {
    if (isAuthenticated === false && isProtectedRoute(pathname)) {
      toast.info('You have been automatically logged out.');
      router.push(`${AUTH_ROUTES.LOGIN}?problem=session_expired`);
    }
  }, [isAuthenticated, pathname, router]);

  useEffect(() => {
    notifyAuthChange();
  }, [pathname]);

  return null;
};

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [isStabilizing, setIsStabilizing] = useState(false);

  const isAuthenticated = useSyncExternalStore(subscribe, getAuthSnapshot, () => null);

  return (
    <AppContext.Provider value={{ isAuthenticated, isStabilizing, setIsStabilizing }}>
      <AppStateListener />
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
