'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

// False on the server and during hydration, true after React takes over.
// Use it for markup that depends on the browser (localStorage, auth state), so
// it never appears in the middle of the hydration pass.
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
