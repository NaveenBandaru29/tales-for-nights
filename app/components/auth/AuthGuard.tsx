// components/auth/AuthGuard.tsx
'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { useHydrated } from '../../hooks/useHydrated';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
  /** Shown while the session is checked, such as a skeleton of the page. */
  fallback?: React.ReactNode;
}

export default function AuthGuard({ children, requireAdmin = false, fallback = null }: AuthGuardProps) {
  const { isAuthenticated, verified, user } = useSelector((state: RootState) => state.auth);
  const router = useRouter();
  const hydrated = useHydrated();
  const wasVerified = useRef(false);

  useEffect(() => {
    if (!hydrated) return;
    // Wait for /api/auth/me before deciding. A saved user is not proof of a
    // valid session, so do not redirect while the check is still running.
    if (!isAuthenticated) {
      // The Logout button ended a live session and opens the home page itself.
      if (!wasVerified.current) router.push('/login');
      return;
    }
    if (!verified) return;
    wasVerified.current = true;
    if (requireAdmin && !user?.isAdmin) {
      router.push('/dashboard');
    }
  }, [hydrated, isAuthenticated, verified, user, requireAdmin, router]);

  // Only the fallback renders until hydration is done and the session is verified, so
  // the server HTML and the first client render always match.
  if (!hydrated || !isAuthenticated || !verified || (requireAdmin && !user?.isAdmin)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
