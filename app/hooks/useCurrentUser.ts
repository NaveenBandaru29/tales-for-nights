'use client';

import { useSelector } from 'react-redux';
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

  return {
    user,
    isAdmin,
    /** Edit and delete: an admin any piece, a member only their own. */
    canManage: (piece?: { authorId?: string | null } | null) =>
      Boolean(user && piece && (isAdmin || piece.authorId === user.id)),
  };
}
