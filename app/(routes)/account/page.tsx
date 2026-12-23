import type { Metadata } from 'next';
import AuthGuard from '@/app/components/auth/AuthGuard';
import AccountSettings from '@/app/components/account/AccountSettings';
import { AccountSkeleton } from '@/app/components/ui/Loader';

export const metadata: Metadata = {
  title: 'Account settings',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-5xl pb-16 pt-10">
      <header className="mb-10 border-b border-line pb-7">
        <p className="eyebrow">Account</p>
        <h1 className="mt-3 text-4xl leading-tight text-ink sm:text-5xl">Account settings</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
          Edit your details and change your password.
        </p>
      </header>

      <AuthGuard fallback={<AccountSkeleton />}>
        <AccountSettings />
      </AuthGuard>
    </div>
  );
}
