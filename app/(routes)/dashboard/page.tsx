import type { Metadata } from 'next';
import AuthGuard from '@/app/components/auth/AuthGuard';
import { DashboardSkeleton } from '@/app/components/ui/Loader';
import Dashboard from '@/app/components/dashboard/Dashboard';

export const metadata: Metadata = {
  title: 'Dashboard',
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardPage() {
  return (
    <AuthGuard fallback={<DashboardSkeleton />}>
      <Dashboard />
    </AuthGuard>
  );
}
