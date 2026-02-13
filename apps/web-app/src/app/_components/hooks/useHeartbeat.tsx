import { useCallback, useEffect } from 'react';

import { notifyAuthChange, useApp } from '@/app/_context/AppProvider';

enum HeartbeatStatus {
  OK,
  FAIL,
}

interface HeartbeatOptions {
  endpoint?: string;
  onError?: (error: HeartbeatStatus) => void;
  intervalMs?: number;
}

export function useHeartbeat(options?: HeartbeatOptions) {
  const { isAuthenticated } = useApp();
  const { onError, intervalMs = 60000, endpoint = '/api/auth/heartbeat' } = options || {};

  const doRequest = useCallback(async () => {
    try {
      const res = await fetch(endpoint);

      if (res.status === 401) {
        // Force the app to re-check cookies and flip isAuthenticated to false
        notifyAuthChange();
      } else if (res.status !== 200) {
        onError?.(HeartbeatStatus.FAIL);
      }
    } catch (_) {
      // Execute the custom error handler if provided
      onError?.(HeartbeatStatus.FAIL);
    }
  }, [onError, endpoint]);

  useEffect(() => {
    if (!isAuthenticated) return;

    // Call immediately on mount, then start interval
    void doRequest();

    const interval = setInterval(() => {
      void doRequest();
    }, intervalMs);

    return () => clearInterval(interval);
  }, [isAuthenticated, doRequest, intervalMs]);
}
