// components/auth/AuthGuard.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { useHydrated } from '../../hooks/useHydrated';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export default function AuthGuard({ children, requireAdmin = false }: AuthGuardProps) {
  const { isAuthenticated, verified, user } = useSelector((state: RootState) => state.auth);
  const router = useRouter();
  const hydrated = useHydrated();

  useEffect(() => {
    if (!hydrated) return;
    // Wait for /api/auth/me before deciding. A saved token is not proof of a
    // valid session, so do not redirect while the check is still running.
    if (!isAuthenticated) {
      router.push('/');
      return;
    }
    if (!verified) return;
    if (requireAdmin && !user?.isAdmin) {
      router.push('/');
    }
  }, [hydrated, isAuthenticated, verified, user, requireAdmin, router]);

  // Nothing renders until hydration is done and the session is verified, so
  // the server HTML and the first client render always match.
  if (!hydrated || !isAuthenticated || !verified || (requireAdmin && !user?.isAdmin)) {
    return null;
  }

  return <>{children}</>;
}
