// app/login/page.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCurrentUser } from '@/app/hooks/useCurrentUser';
import dynamic from 'next/dynamic';
import { LoginFormSkeleton } from '@/app/components/ui/Loader';
import { ArrowLeft } from 'lucide-react';
import { currentReturnPath } from '@/app/utils/returnPath';
import LinkButton from '@/app/components/ui/LinkButton';

const LoginForm = dynamic(() => import('@/app/components/auth/LoginForm'), { ssr: false, loading: () => <LoginFormSkeleton /> });

export default function LoginPage() {
  const { user } = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    if (user) router.push(currentReturnPath() ?? '/dashboard');
  }, [user, router]);

  return (
    <div className="mx-auto flex min-h-[80svh] w-full max-w-md flex-col justify-center py-10">
      <div className="mb-6">
        <p className="eyebrow">Welcome</p>
        <h1 className="mt-3 text-4xl leading-tight text-ink sm:text-5xl">Sign in</h1>
        <p className="mt-3 text-sm text-muted">Sign in to write and manage your pieces.</p>
      </div>

      <LoginForm />

      <div className="mt-6 flex justify-center">
        <LinkButton href="/" variant="ghost">
          <ArrowLeft size={18} />
          Return to homepage
        </LinkButton>
      </div>
    </div>
  );
}
