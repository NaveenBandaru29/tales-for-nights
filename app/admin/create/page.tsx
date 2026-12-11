// app/admin/create/page.tsx

import { Metadata } from 'next';
import TaleForm from '../../components/tales/TaleForm';
// import { useCreateTaleMutation } from '../../store/apis/talesApi';
import AuthGuard from '@/app/components/auth/AuthGuard';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function CreateTalePage() {
  // const [createTale, { isLoading, error }] = useCreateTaleMutation();
  // const router = useRouter();

  // const handleSubmit = async (formData: TaleFormData) => {
  //   try {
  //     await createTale(formData).unwrap();
  //     router.push('/admin');
  //   } catch (err) {
  //     console.error('Failed to create tale:', err);
  //   }
  // };

  return (
    <AuthGuard requireAdmin>
      <TaleForm />
    </AuthGuard>
  );
}
