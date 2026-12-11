// app/admin/edit/[id]/page.tsx
'use client';

import TaleForm from '../../../components/tales/TaleForm';
// import { useGetTaleByIdQuery, useUpdateTaleMutation } from '../../../store/apis/talesApi';
import { useParams/* , useRouter */ } from 'next/navigation';
// import { TaleFormData } from '../../../types';
import AuthGuard from '@/app/components/auth/AuthGuard';

export default function EditTalePage() {
  const params = useParams();
  const id = params.id as string;
  // const router = useRouter();

  return (
    <AuthGuard requireAdmin>
      <TaleForm
        id={id}
        isEdit
      />
    </AuthGuard>
  );
}
