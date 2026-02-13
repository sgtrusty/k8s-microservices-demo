import { act, renderHook } from '@testing-library/react';

import { useApp } from '@/app/_context/AppProvider';

import { useApi } from './useApi';

// Mock the provider to control isStabilizing state
jest.mock('@/app/_context/AppProvider', () => ({
  useApp: jest.fn(),
}));

describe('useApi', () => {
  const mockSetIsStabilizing = jest.fn();
  const url = '/api/test';

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    global.fetch = jest.fn();
    (useApp as jest.Mock).mockReturnValue({
      isStabilizing: false,
      setIsStabilizing: mockSetIsStabilizing,
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should handle successful 200 response', async () => {
    const mockData = { id: 1 };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => mockData,
    });

    const { result } = renderHook(() => useApi<typeof mockData>(url));
    const [fetchWithRetry] = result.current;

    const res = await act(async () => await fetchWithRetry());

    expect(res).toEqual({ response: mockData, status: 200 });
    expect(mockSetIsStabilizing).toHaveBeenCalledWith(false);
  });

  // Helper to clear the microtask queue
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
  const flushPromises = () => new Promise(jest.requireActual('timers').setImmediate);

  it('should retry on 503 status and eventually succeed', async () => {
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({ status: 503, ok: false })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => ({ success: true }),
      });

    const { result } = renderHook(() => useApi(url));
    const [fetchWithRetry] = result.current;

    // Start the fetch
    const fetchPromise = fetchWithRetry();

    // Let the first fetch resolve to 503
    await flushPromises();

    // Advance timers to skip the 2500ms backoff
    act(() => {
      jest.advanceTimersByTime(2500);
    });

    // Let the second (retried) fetch resolve
    await flushPromises();

    const res = await fetchPromise;

    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(res.status).toBe(200);
  });

  it('should exhaust retries on persistent 503 and return error', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ status: 503, ok: false });

    const { result } = renderHook(() => useApi(url));
    const [fetchWithRetry] = result.current;

    // Use a small backoff for the test
    void fetchWithRetry({}, {}, 1, 100);

    // Initial call
    await flushPromises();

    // Trigger the 1 retry
    act(() => {
      jest.advanceTimersByTime(100);
    });

    await flushPromises();

    expect(global.fetch).toHaveBeenCalledTimes(2); // 1 initial + 1 retry
  });

  it('should execute custom status handlers', async () => {
    const customHandler = jest.fn().mockResolvedValue({ response: 'custom', status: 418 });
    (global.fetch as jest.Mock).mockResolvedValueOnce({ status: 418 });

    const { result } = renderHook(() => useApi(url));
    const [fetchWithRetry] = result.current;

    const res = await act(async () => await fetchWithRetry({}, { 418: customHandler }));

    expect(customHandler).toHaveBeenCalled();
    expect(res.response).toBe('custom');
    expect(mockSetIsStabilizing).toHaveBeenCalledWith(false);
  });

  it('should handle network catch block errors', async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error('Failed to fetch'));

    const { result } = renderHook(() => useApi(url));
    const [fetchWithRetry] = result.current;

    const res = await act(async () => await fetchWithRetry());

    expect(res).toEqual({
      response: null,
      error: 'Failed to fetch',
      status: 500,
    });
    expect(mockSetIsStabilizing).toHaveBeenCalledWith(false);
  });

  it('should return generic error for non-ok responses without specific handlers', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({ status: 404, ok: false });

    const { result } = renderHook(() => useApi(url));
    const [fetchWithRetry] = result.current;

    const res = await act(async () => await fetchWithRetry());

    expect(res.error).toBe('HTTP Error: 404');
  });
});
