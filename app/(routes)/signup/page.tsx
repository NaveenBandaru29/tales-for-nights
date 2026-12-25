import type { Metadata } from 'next';
import SignupForm from '@/app/components/auth/SignupForm';

export const metadata: Metadata = {
  title: 'Create an account',
  description: 'Create an account to write and manage your own pieces on Tales For Nights.',
  robots: { index: false, follow: true },
};

export default function SignupPage() {
  return (
    <div className="mx-auto flex min-h-[80svh] w-full max-w-md flex-col justify-center gap-6 py-10 md:max-w-3xl lg:max-w-none lg:flex-row lg:items-center lg:gap-12 lg:py-0">
      <div className="lg:w-64 lg:shrink-0">
        <p className="eyebrow">Join</p>
        <h1 className="mt-3 text-4xl leading-tight text-ink sm:text-5xl">Create an account</h1>
        <p className="mt-3 text-sm text-muted">Write and manage your own pieces.</p>
      </div>

      <SignupForm />
    </div>
  );
}
