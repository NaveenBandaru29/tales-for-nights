'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGetAllTalesQuery } from '@/app/hooks/queries/useTalesQuery';
import { useDeleteTaleMutation } from '@/app/hooks/mutations/useTalesMutation';
import TaleCard from './TaleCard';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { PaginationParams, Tale } from '@/app/types';
import { TalesListSkeleton } from '../ui/Loader';
import Paginator from '../ui/Paginator';
import { motion } from 'framer-motion';
import { AutoStoriesOutlined } from '@mui/icons-material';
import LinkButton from '@/app/components/ui/LinkButton';
import { useHydrated } from '@/app/hooks/useHydrated';
import { useConfirm } from '@/app/context/ConfirmProvider';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardItemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: 'easeOut' as const,
    },
  },
};

export default function TalesList() {
  const [searchParams, setSearchParams] = useState<PaginationParams>({
    query: "",
    page: 1,
    limit: 10,
  });
  const { data, isLoading, error, isFetching } = useGetAllTalesQuery(searchParams);
  const tales = data?.data || [];
  const totalPages = data?.pagination?.pages || 1;
  const { mutateAsync: deleteTale } = useDeleteTaleMutation();
  const router = useRouter();
  const hydrated = useHydrated();
  const { verified, user } = useSelector((state: RootState) => state.auth);
  const isAdmin = hydrated && verified && user?.isAdmin;

  const confirm = useConfirm();

  const handleEdit = (id: string) => {
    router.push(`/admin/edit/${id}`);
  };

  // Delete runs only after the user confirms the popup.
  const handleDelete = async (tale: Tale) => {
    await confirm({
      actionType: 'delete',
      title: 'Delete this tale?',
      description: 'It will move to the recycle bin. You can restore it later.',
      successMessage: 'Tale deleted.',
      onConfirm: () => deleteTale(tale._id),
    });
  };

  const handlePageChange = (e: any, page: number) => {
    setSearchParams((prev: any) => ({
      ...prev,
      page,
    }));
  };

  if (isLoading || isFetching) {
    return <TalesListSkeleton count={6} />;
  }

  if (error) {
    return (
      <div className="surface p-8 text-center">
        <p className="font-display text-2xl text-ink">Failed to load tales.</p>
        <p className="mt-2 text-sm text-muted">Please check your connection and try again later.</p>
      </div>
    );
  }

  return (
    <>
      {isLoading || isFetching ? (
        <TalesListSkeleton count={6} />
      ) : error ? (
        <div className="surface p-8 text-center">
          <p className="font-display text-2xl text-ink">Failed to load tales.</p>
          <p className="mt-2 text-sm text-muted">Please check your connection and try again later.</p>
        </div>
      ) : tales.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-xl border border-dashed border-line px-6 py-20 text-center"
        >
          <AutoStoriesOutlined sx={{ fontSize: 36 }} className="text-muted" />
          <p className="mt-4 font-display text-2xl text-ink">No tales found</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
            It looks quiet here. Check back soon for new stories.
          </p>
          {isAdmin && (
            <LinkButton href="/admin/create" variant="primary" className="mt-6">Create first tale</LinkButton>
          )}
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {tales.map((tale: Tale) => (
            <motion.div
              key={tale._id}
              variants={cardItemVariants}
              className="relative h-full"
            >
              <TaleCard
                tale={tale}
                onEdit={isAdmin ? () => handleEdit(tale._id) : undefined}
                onDelete={isAdmin ? () => handleDelete(tale) : undefined}
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      {tales.length > 0 && totalPages > 1 && (
        <div className="mt-12 flex justify-center">
          <Paginator count={totalPages} onChange={handlePageChange} page={searchParams.page || 1} />
        </div>
      )}

    </>
  );
}
