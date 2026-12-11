'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLoginMutation } from '@/app/hooks/mutations/useAuthMutation';
import { useDispatch } from 'react-redux';
import { setUser } from '@/app/store/slices/authSlice';
import { Backdrop, CircularProgress } from '@mui/material';
import Button from '../ui/Button';

export default function LoginForm() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { mutate: login, isPending: isLoading } = useLoginMutation();
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const dispatch = useDispatch();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    login({ username, password }, {
      onSuccess: (response: any) => {
        console.log('Login success:', response);
        if (response) {
          const { token, user } = response;
          localStorage.setItem("token", token);
          localStorage.setItem("user", JSON.stringify(user));
          dispatch(setUser({ user, token }));
          router.push('/admin');
          setError("");
        }
      },
      onError: (error: any) => {
        console.log('Login failed:', error?.error);
        setError(error?.error || "Login Failed. Please try again")
      }
    });

    setLoading(false);
    setUsername("");
    setPassword("");
  };

  return (
    <div className="surface w-full p-5 sm:p-6">
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-center text-sm text-danger"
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
        <div>
          <label className="label" htmlFor="username">
            Username
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            className="field"
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="field"
            required
          />
        </div>

        <Button
          type="submit"
          disabled={isLoading || loading}
          variant="primary"
          className="mt-2 w-full"
        >
          {isLoading || loading ? 'Authenticating...' : 'Sign In'}
        </Button>
      </form>
    </div>
  );
}
