'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLoginMutation } from '@/app/hooks/mutations/useAuthMutation';
import { useDispatch } from 'react-redux';
import { setUser } from '@/app/store/slices/authSlice';
import { Backdrop, CircularProgress } from '@mui/material';
import Button from '../ui/Button';
import { currentReturnPath, safeReturnPath, withReturnPath } from '@/app/utils/returnPath';
import PasswordField from '../ui/PasswordField';
import TextField from '../ui/TextField';

export default function LoginForm() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { mutate: login, isPending: isLoading } = useLoginMutation();
  const [error, setError] = useState("")
  const [failures, setFailures] = useState(0);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const address = useSearchParams();
  const justRegistered = address.get('registered') === '1';
  const dispatch = useDispatch();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    login({ username, password }, {
      onSuccess: (response) => {
        if (response) {
          const { user } = response;
          localStorage.setItem("user", JSON.stringify(user));
          dispatch(setUser(user));
          router.push(currentReturnPath() ?? '/dashboard');
          setError("");
        }
      },
      onError: (error) => {
        console.log('Login failed:', error?.message);
        setError(error?.message || "Login Failed. Please try again")
        setFailures((count) => count + 1);
      }
    });

    setLoading(false);
    setPassword("");
  };

  return (
    <div className="surface w-full p-5 sm:p-6">
      {justRegistered && !error && (
        <div
          role="status"
          className="mb-6 rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-center text-sm text-success"
        >
          Your account is ready. Sign in to continue.
        </div>
      )}

      {error && (
        <div
          // A new box for each miss, so it moves and is read out again.
          key={failures}
          role="alert"
          className="t-shake mb-6 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-center text-sm text-danger"
        >
          {(error) || "Login failed"}
        </div>
      )}

      <Backdrop
        open={isLoading || loading}
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 1, backgroundColor: 'color-mix(in srgb, var(--paper) 70%, transparent)' }}
      >
        <CircularProgress sx={{ color: "var(--brass)" }} size={36} thickness={3} />
      </Backdrop>

      <form onSubmit={handleSubmit} className="space-y-6">
        <TextField
          id="username"
          label="Username or email"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter your username or email"
          required
        />

        <PasswordField
          id="password"
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
        />

        <Button
          type="submit"
          disabled={isLoading || loading}
          variant="primary"
          className="mt-2 w-full"
        >
          {isLoading || loading ? 'Authenticating...' : 'Sign In'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        New here?{' '}
        <Link href={withReturnPath('/signup', safeReturnPath(address.get('next')))} className="text-brass underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </div>
  );
}
