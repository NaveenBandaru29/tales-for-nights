'use client';

import { useReducedMotion } from 'framer-motion';
import { useHydrated } from '@/app/hooks/useHydrated';

/** True when the reader asked for less motion. Waits for the browser, so the
    first render matches the page the server sent. */
export function useCalmMotion() {
  const hydrated = useHydrated();
  const reduced = useReducedMotion();
  return hydrated && Boolean(reduced);
}
