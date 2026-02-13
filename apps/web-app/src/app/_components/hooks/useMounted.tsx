import { useSyncExternalStore } from 'react';

function subscribe() {
  return () => {}; // No-op subscribe
}

export function useIsMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true, // Client value
    () => false, // Server value (Initial hydration)
  );
}
