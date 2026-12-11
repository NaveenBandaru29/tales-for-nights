// app/admin/create/page.tsx

import TaleForm from '../../components/tales/TaleForm';
// import { useCreateTaleMutation } from '../../store/apis/talesApi';
import AuthGuard from '@/app/components/auth/AuthGuard';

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
