'use client';

import { useContext } from 'react';
import { useSelector } from 'react-redux';
import { SignedInHint, type SignedIn } from '@/app/context/SignedInHint';
import { RootState } from '@/app/store';
import { useHydrated } from './useHydrated';

// Who is signed in, for showing or hiding controls. A saved user is not
// proof, so nobody counts as signed in until /api/auth/me has confirmed it.
// The API makes the real decision on every request.
export function useCurrentUser() {
  const hydrated = useHydrated();
  const auth = useSelector((state: RootState) => state.auth);
  const user = hydrated && auth.verified ? auth.user : null;
  const isAdmin = Boolean(user?.isAdmin);

  // Who it will most likely be. Before hydration only the server's hint can tell.
  const hint = useContext(SignedInHint);
  const saved = auth.isAuthenticated && !auth.verified ? auth.user : null;
  const expected: SignedIn | null = user ?? (hydrated ? saved : hint);

  return {
    user,
    isAdmin,
    /** Someone was signed in on this browser, and the check still runs. */
    isChecking: !user && Boolean(expected),
    /** Edit and delete: an admin any piece, a member only their own. */
    canManage: (piece?: { authorId?: string | null } | null) =>
      Boolean(user && piece && (isAdmin || piece.authorId === user.id)),
    /** The same before the check is done. Only to keep room for the controls. */
    mayManage: (piece?: { authorId?: string | null } | null) =>
      Boolean(expected && piece && (expected.isAdmin || piece.authorId === expected.id)),
  };
}
