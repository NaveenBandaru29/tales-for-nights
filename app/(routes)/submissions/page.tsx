import type { Metadata } from 'next';
import AuthGuard from '@/app/components/auth/AuthGuard';
import { AdminListPageSkeleton } from '@/app/components/ui/Loader';
import SubmissionQueue from '@/app/components/admin/SubmissionQueue';

export const metadata: Metadata = {
  title: 'Review queue',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ReviewQueuePage() {
  return (
    <AuthGuard requireAdmin fallback={<AdminListPageSkeleton />}>
      <div className="h-full">
        <div className="mx-auto max-w-5xl pb-16 pt-10">
          <header className="mb-10 border-b border-line pb-7">
            <p className="eyebrow">Admin</p>
            <h1 className="mt-3 font-display text-4xl leading-tight text-ink sm:text-5xl">
              Review queue
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
              Pieces sent by readers wait here. Read each one by hand. If you publish it, it will
              carry the author&apos;s name.
            </p>
          </header>

          <SubmissionQueue />
        </div>
      </div>
    </AuthGuard>
  );
}
