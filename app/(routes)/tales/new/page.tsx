import type { Metadata } from 'next';
import AuthGuard from '@/app/components/auth/AuthGuard';
import { TaleFormSkeleton } from '@/app/components/ui/Loader';
import TaleForm from '@/app/components/tales/TaleForm';

export const metadata: Metadata = {
  title: 'New tale',
  robots: {
    index: false,
    follow: false,
  },
};

export default function NewTalePage() {
  return (
    <AuthGuard fallback={<TaleFormSkeleton />}>
      <TaleForm />
    </AuthGuard>
  );
}
