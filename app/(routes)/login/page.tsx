// app/login/page.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/app/store';
import dynamic from 'next/dynamic';
import LazyLoader from '@/app/components/ui/Loader';
import { ArrowBackRounded } from '@mui/icons-material';
import LinkButton from '@/app/components/ui/LinkButton';

const LoginForm = dynamic(() => import('@/app/components/auth/LoginForm'), { ssr: false, loading: () => <LazyLoader /> });

export default function LoginPage() {
  const { verified, user } = useSelector((state: RootState) => state.auth);
  const router = useRouter();

  useEffect(() => {
    if (verified) {
      if (user?.isAdmin) {
        router.push('/admin');
      } else {
        router.push('/');
      }
    }
  }, [verified, user, router]);

  return (
    <div className="mx-auto flex min-h-[80vh] w-full max-w-md flex-col justify-center px-4 py-10 sm:px-0">
      <div className="mb-6">
        <p className="eyebrow">Admin</p>
        <h1 className="mt-3 text-4xl leading-tight text-ink sm:text-5xl">Admin portal</h1>
        <p className="mt-3 text-sm text-muted">Sign in to manage your tales.</p>
      </div>

      <LoginForm />

      <div className="mt-6 flex justify-center">
        <LinkButton href="/" variant="ghost">
          <ArrowBackRounded sx={{ fontSize: 18 }} />
          Return to homepage
        </LinkButton>
      </div>
    </div>
  );
}
