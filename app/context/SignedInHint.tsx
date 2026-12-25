'use client';

import { createContext, type ReactNode } from 'react';

export interface SignedIn {
  id: string;
  isAdmin: boolean;
}

/**
 * Who the login cookie names, for the first paint of a page. Use it only to keep
 * room for controls that show later. It is not proof: see `useCurrentUser`.
 */
export const SignedInHint = createContext<SignedIn | null>(null);

export function SignedInHintProvider({ value, children }: { value: SignedIn | null; children: ReactNode }) {
  return <SignedInHint value={value}>{children}</SignedInHint>;
}
