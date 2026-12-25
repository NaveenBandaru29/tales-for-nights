// components/auth/AuthProvider.tsx
'use client';

import axios from 'axios';
import { useEffect } from 'react';
import { useDispatch, useStore } from 'react-redux';
import type { RootState } from '../../store';
import { logout, setUser } from '../../store/slices/authSlice';

interface AuthProviderProps {
  children: React.ReactNode;
}

// Leaving or reloading the page cancels a check that still runs. That says nothing
// about the session, so it must not sign the person out. This listens from the start
// of the script, because a page can be left before React runs its effects.
let isLeaving = false;
if (typeof window !== 'undefined') {
  const onLeave = () => {
    isLeaving = true;
  };
  window.addEventListener('beforeunload', onLeave);
  window.addEventListener('pagehide', onLeave);
  // The Back button can bring this same page back.
  window.addEventListener('pageshow', () => {
    isLeaving = false;
  });
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const dispatch = useDispatch();
  const store = useStore<RootState>();

  useEffect(() => {
    // Nobody signed in on this browser, so a guest costs no request.
    if (!store.getState().auth.isAuthenticated) return;

    const checkAuth = async () => {
      try {
        const response = await axios.get('/api/auth/me');
        const user = response.data?.data;
        if (user?.id) {
          dispatch(setUser(user));
        } else {
          dispatch(logout());
        }
      } catch (error) {
        if (isLeaving && axios.isAxiosError(error) && !error.response) return;
        // The check failed: the session is over, the server errored, or the
        // network is down. Clear the session so the guard redirects instead of
        // waiting forever, and the UI never shows actions the API refuses.
        dispatch(logout());
        // Drop the cookie as well, so the page and the server agree.
        await axios.post('/api/auth/logout').catch(() => undefined);
      }
    };

    checkAuth();
  }, [dispatch, store]);

  return <>{children}</>;
}
