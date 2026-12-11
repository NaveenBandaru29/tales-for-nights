// components/auth/AuthProvider.tsx
'use client';

import axios from 'axios';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { logout, setUser } from '../../store/slices/authSlice';

interface AuthProviderProps {
  children: React.ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const dispatch = useDispatch();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const checkAuth = async () => {
      try {
        const response = await axios.get('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const user = response.data?.data;
        if (user?.id) {
          dispatch(setUser({ user, token }));
        } else {
          dispatch(logout());
        }
      } catch {
        // The check failed: the token is stale, the server errored, or the
        // network is down. Clear the session so the guard redirects instead of
        // waiting forever, and the UI never shows actions the API refuses.
        dispatch(logout());
      }
    };

    checkAuth();
  }, [dispatch]);

  return <>{children}</>;
}
