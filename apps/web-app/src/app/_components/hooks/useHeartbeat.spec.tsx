import { act, renderHook } from '@testing-library/react';

import { notifyAuthChange, useApp } from '@/app/_context/AppProvider';

import { useHeartbeat } from './useHeartbeat';

// Mock the Provider dependencies
jest.mock('@/app/_context/AppProvider', () => ({
  useApp: jest.fn(),
  notifyAuthChange: jest.fn(),
}));

describe('useHeartbeat', () => {
  const mockOnError = jest.fn();
  const endpoint = '/api/test-heartbeat';

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    global.fetch = jest.fn();

    // Default to authenticated so the effect runs
    (useApp as jest.Mock).mockReturnValue({ isAuthenticated: true });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should not start heartbeat if user is not authenticated', () => {
    (useApp as jest.Mock).mockReturnValue({ isAuthenticated: false });

    renderHook(() => useHeartbeat({ endpoint }));

    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('should call endpoint immediately on mount and then every interval', () => {
    (global.fetch as jest.Mock).mockResolvedValue({ status: 200 });

    renderHook(() => useHeartbeat({ endpoint, intervalMs: 3000 }));

    // Initial call on mount
    expect(global.fetch).toHaveBeenCalledTimes(1);

    // Fast-forward 3 seconds
    act(() => {
      jest.advanceTimersByTime(3000);
    });

    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it('should trigger notifyAuthChange on 401 response', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ status: 401 });

    renderHook(() => useHeartbeat({ endpoint }));

    await act(async () => {
      // doRequest is async, so we wait for it to resolve
      await Promise.resolve();
    });

    expect(notifyAuthChange).toHaveBeenCalled();
  });

  it('should call onError when status is not 200/401', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ status: 500 });

    renderHook(() => useHeartbeat({ endpoint, onError: mockOnError }));

    await act(async () => {
      await Promise.resolve();
    });

    // HeartbeatStatus.FAIL is 1
    expect(mockOnError).toHaveBeenCalledWith(1);
  });

  it('should call onError on network failure', async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error('Network Error'));

    renderHook(() => useHeartbeat({ endpoint, onError: mockOnError }));

    await act(async () => {
      await Promise.resolve();
    });

    expect(mockOnError).toHaveBeenCalledWith(1);
  });
});
