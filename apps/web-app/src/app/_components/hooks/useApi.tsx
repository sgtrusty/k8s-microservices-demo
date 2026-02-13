// @ts-check
import { useCallback } from 'react';

import { useApp } from '@/app/_context/AppProvider';

// Define the return type clearly
export type ApiResponse<T> =
  | { response: T; error?: never; status: number }
  | { response: null; error: string; status: number };

type ApiResponseType<T> = Promise<ApiResponse<T>>;

// Define handlers to strictly return the same shape as the hook
type StatusHandlers<T> = {
  [statusCode: number]: (res: Response) => ApiResponseType<T> | Promise<void> | void;
};

export function useApi<T>(url: string) {
  const { isStabilizing, setIsStabilizing } = useApp();

  const withGenericResponse = useCallback(
    (error: string = 'unknown', status: number) =>
      ({
        error,
        status,
      }) as ApiResponse<T>,
    [],
  );

  const fetchWithRetry = useCallback(
    async (
      options: RequestInit = {},
      handlers: StatusHandlers<T> = {},
      retries = 3,
      backoff = 2500,
    ): ApiResponseType<T> => {
      // Use a named function declaration inside to allow safe recursion
      async function executeFetch(
        currentRetries: number,
        currentBackoff: number,
      ): ApiResponseType<T> {
        try {
          const response = await fetch(url, options);

          // Check custom handlers first
          if (handlers[response.status]) {
            setIsStabilizing(false);
            return (
              (await handlers[response.status](response)) ??
              withGenericResponse(undefined, response.status)
            );
          }

          // Handle 503 Retry logic
          if (response.status === 503 && currentRetries > 0) {
            setIsStabilizing(true);
            await new Promise((resolve) => setTimeout(resolve, currentBackoff));
            return await executeFetch(currentRetries - 1, currentBackoff * 2);
          }

          if (!response.ok) {
            return {
              response: null,
              error: `HTTP Error: ${response.status}`,
              status: response.status,
            };
          }

          setIsStabilizing(false);
          const data = (await response.json()) as T;
          return { response: data, status: response.status };
        } catch (err) {
          setIsStabilizing(false);
          return {
            response: null,
            error: err instanceof Error ? err.message : 'Unknown error',
            status: 500,
          };
        }
      }

      return executeFetch(retries, backoff);
    },
    [url, setIsStabilizing, withGenericResponse],
  );

  return [fetchWithRetry, isStabilizing] as const;
}
