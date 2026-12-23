import type { Metadata } from 'next';
import AuthGuard from '@/app/components/auth/AuthGuard';
import { TaleFormSkeleton } from '@/app/components/ui/Loader';
import TaleForm from '@/app/components/tales/TaleForm';

export const metadata: Metadata = {
  title: 'Edit tale',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function EditTalePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <AuthGuard fallback={<TaleFormSkeleton />}>
      <TaleForm id={id} isEdit />
    </AuthGuard>
  );
}
