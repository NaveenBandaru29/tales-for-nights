'use client';

import { useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useGetAllTalesQuery } from '@/app/hooks/queries/useTalesQuery';
import { useDeleteTaleMutation } from '@/app/hooks/mutations/useTalesMutation';
import TaleCard from './TaleCard';
import { Tale } from '@/app/types';
import { TalesListSkeleton } from '../ui/Loader';
import Paginator from '../ui/Paginator';
import LoadError from '../ui/LoadError';
import SearchBar from '../raw/SearchBar';
import { motion } from 'framer-motion';
import { BookOpen, Plus } from 'lucide-react';
import LinkButton from '@/app/components/ui/LinkButton';
import { useCurrentUser } from '@/app/hooks/useCurrentUser';
import { useHydrated } from '@/app/hooks/useHydrated';
import { useListAddress } from '@/app/hooks/useListAddress';
import { useConfirm } from '@/app/context/ConfirmProvider';
import { contentEnter } from '@/app/utils/motion';

export default function TalesList() {
  const { params: searchParams, show, stepBackTo, pageHref } = useListAddress();
  const { data, error, isFetching, isPlaceholderData, refetch } = useGetAllTalesQuery(searchParams, { keepPrevious: true });
  const tales = data?.data || [];
  const totalPages = data?.pagination?.pages || 1;
  // The old tales stay while new ones load. Grey boxes are only for when there is nothing to keep.
  const isWaiting = isFetching && (!data || Boolean(error) || (isPlaceholderData && tales.length === 0));
  const { mutateAsync: deleteTale } = useDeleteTaleMutation();
  const router = useRouter();
  const { user, isChecking, canManage } = useCurrentUser();

  const hydrated = useHydrated();
  const confirm = useConfirm();
  const topRef = useRef<HTMLDivElement>(null);

  const handleEdit = (id: string) => {
    router.push(`/tales/edit/${id}`);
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

  // An old address, or deleting the last tale of the last page, can point past the end.
  if (hydrated && data && !isFetching && searchParams.page > totalPages) {
    stepBackTo(totalPages);
  }

  const handleSearch = (text: string) => {
    const query = text.trim();
    // The box also reports the search it starts with. That must not change the page.
    if (query !== searchParams.query) show(query, 1);
  };

  const handlePageChange = (_event: unknown, page: number) => {
    show(searchParams.query, page);
    // The page buttons are at the end, so start the new page from its first tale.
    topRef.current?.scrollIntoView();
  };

  return (
    <div ref={topRef} className="scroll-mt-28">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar placeholder="Search by title, tag or author..." initialQuery={searchParams.query} onSearch={handleSearch} />
        {/* It keeps its place during the sign-in check, so the list does not jump under a finger. */}
        {(user || isChecking) && (
          <LinkButton href="/tales/new" variant="primary" className={user ? '' : 'invisible'}>
            <Plus size={18} />
            Add Tale
          </LinkButton>
        )}
      </div>

      {isWaiting ? (
        <TalesListSkeleton count={6} />
      ) : error ? (
        <LoadError title="Failed to load tales." onRetry={refetch} />
      ) : tales.length === 0 ? (
        <motion.div
          variants={contentEnter}
          initial={hydrated && 'hidden'}
          animate="shown"
          className="rounded-xl border border-dashed border-line px-6 py-20 text-center"
        >
          <BookOpen size={36} className="mx-auto text-muted" />
          <p className="mt-4 font-display text-2xl text-ink">No tales found</p>
          <p className="mx-auto mt-2 max-w-sm break-words text-sm text-muted">
            {searchParams.query
              ? `Nothing matches “${searchParams.query}”. Try another title, tag or author.`
              : 'It looks quiet here. Check back soon for new stories.'}
          </p>
          {user && !searchParams.query && (
            <LinkButton href="/tales/new" variant="primary" className="mt-6">Create first tale</LinkButton>
          )}
        </motion.div>
      ) : (
        <div
          aria-busy={isPlaceholderData}
          className={`grid grid-cols-1 gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${isPlaceholderData ? 'opacity-60' : ''}`}
        >
          {tales.map((tale: Tale, index: number) => (
            <motion.div
              key={tale._id}
              custom={index}
              variants={contentEnter}
              // Cards sent with the page show at once; the fade is for later pages.
              initial={hydrated && 'hidden'}
              animate="shown"
              className="relative h-full"
            >
              <TaleCard
                tale={tale}
                onEdit={canManage(tale) ? () => handleEdit(tale._id) : undefined}
                onDelete={canManage(tale) ? () => handleDelete(tale) : undefined}
              />
            </motion.div>
          ))}
        </div>
      )}

      {tales.length > 0 && totalPages > 1 && (
        <div className="mt-12 flex justify-center">
          <Paginator count={totalPages} onChange={handlePageChange} page={searchParams.page} pageHref={pageHref} />
        </div>
      )}
    </div>
  );
}
