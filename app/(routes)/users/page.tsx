import type { Metadata } from 'next';
import AuthGuard from '@/app/components/auth/AuthGuard';
import { AdminListPageSkeleton } from '@/app/components/ui/Loader';
import UserManager from '@/app/components/admin/UserManager';

export const metadata: Metadata = {
  title: 'Users',
  robots: {
    index: false,
    follow: false,
  },
};

export default function UsersPage() {
  return (
    <AuthGuard requireAdmin fallback={<AdminListPageSkeleton withSearch />}>
      <div className="mx-auto max-w-5xl pb-16 pt-10">
        <header className="mb-10 border-b border-line pb-7">
          <p className="eyebrow">Admin</p>
          <h1 className="mt-3 text-4xl leading-tight text-ink sm:text-5xl">Users</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            Choose who can sign in. Deactivated users are in the recycle bin, and
            their pieces stay on the site.
          </p>
        </header>

        <UserManager />
      </div>
    </AuthGuard>
  );
}
