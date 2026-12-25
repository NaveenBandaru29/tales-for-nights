'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Plus } from 'lucide-react';
import Button from '@/app/components/ui/Button';
import Paginator from '@/app/components/ui/Paginator';
import LoadError from '@/app/components/ui/LoadError';
import { RawListSkeleton } from '@/app/components/ui/Loader';
import { useConfirm } from '@/app/context/ConfirmProvider';
import { useCurrentUser } from '@/app/hooks/useCurrentUser';
import type { useListAddress } from '@/app/hooks/useListAddress';
import type { PaginatedResponse, Raw, RawFormData } from '@/app/types/Raw';
import RawItem from './RawItem';
import SearchBar from './SearchBar';

const PieceFormDialog = dynamic(() => import('./PieceFormDialog'), { ssr: false });
const LinkedEditForm = dynamic(() => import('./LinkedEditForm'), { ssr: false });

// `name` is for the middle of a sentence, `title` for its start.
const words = {
  RAW: { kind: 'raw', name: 'RAW', title: 'RAW', many: 'RAWs', manyTitle: 'RAWs', add: 'Add Raw' },
  CHARM: { kind: 'charm', name: 'charm', title: 'Charm', many: 'charms', manyTitle: 'Charms', add: 'Add Charm' },
} as const;

interface PieceListProps {
  identifier: 'RAW' | 'CHARM';
  /** The query for the page in `address`. */
  list: {
    data?: PaginatedResponse;
    isFetching: boolean;
    isPlaceholderData: boolean;
    error: unknown;
    refetch: () => unknown;
  };
  address: ReturnType<typeof useListAddress>;
  onCreate: (data: RawFormData) => Promise<unknown>;
  onUpdate: (id: string, data: RawFormData) => Promise<unknown>;
  onDelete: (id: string) => Promise<unknown>;
}

/** The public list of raws or charms, with add, edit, pin and delete for those who may. */
export default function PieceList({
  identifier,
  list,
  address,
  onCreate,
  onUpdate,
  onDelete,
}: PieceListProps) {
  const { user, isChecking, isAdmin, canManage, mayManage } = useCurrentUser();
  const confirm = useConfirm();
  const topRef = useRef<HTMLDivElement>(null);
  const [formOpen, setFormOpen] = useState(false);
  // Kept while the dialog closes, so its title does not change on the way out.
  const [editing, setEditing] = useState<Raw | null>(null);

  const { kind, name, title, many, manyTitle, add } = words[identifier];
  const pieces = list.data?.data ?? [];
  const totalPages = list.data?.pagination?.pages || 1;
  const { params, show, stepBackTo, pageHref } = address;
  // The old pieces stay while new ones load. Grey boxes are only for when there is nothing to keep.
  const isWaiting = list.isFetching && (!list.data || Boolean(list.error) || (list.isPlaceholderData && pieces.length === 0));

  // An old address, or deleting the last piece of the last page, can point past the end.
  const isPastEnd = Boolean(list.data) && !list.isFetching && params.page > totalPages;
  useEffect(() => {
    if (isPastEnd) stepBackTo(totalPages);
  }, [isPastEnd, totalPages, stepBackTo]);

  const openForm = (piece: Raw | null) => {
    setEditing(piece);
    setFormOpen(true);
  };

  const handleSearch = (text: string) => {
    const query = text.trim();
    // The box also reports the search it starts with. That must not change the page.
    if (query !== params.query) show(query, 1);
  };

  const handlePageChange = (_event: unknown, page: number) => {
    show(params.query, page);
    // The page buttons are at the end, so start the new page from its first piece.
    topRef.current?.scrollIntoView();
  };

  // Delete, pin and unpin run only after the user confirms the popup.
  const handleDelete = (piece: Raw) => {
    void confirm({
      actionType: 'delete',
      title: `Delete this ${name}?`,
      description: 'It will move to the recycle bin. You can restore it later.',
      successMessage: `${title} deleted.`,
      onConfirm: () => onDelete(piece._id),
    });
  };

  const handlePin = ({ _id, content, pinned, tags }: Raw) => {
    void confirm({
      actionType: pinned ? 'unpin' : 'pin',
      title: `${pinned ? 'Unpin' : 'Pin'} this ${name}?`,
      successMessage: pinned ? 'Pin removed.' : `${title} pinned.`,
      onConfirm: () => onUpdate(_id, { content, pinned: !pinned, tags }),
    });
  };

  return (
    <div ref={topRef} className="mx-auto w-full scroll-mt-28">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar placeholder="Search by words, tag or author..." initialQuery={params.query} onSearch={handleSearch} />
        {/* It keeps its place during the sign-in check, so the list does not jump under a finger. */}
        {(user || isChecking) && (
          <Button onClick={() => openForm(null)} variant="primary" className={user ? '' : 'invisible'}>
            <Plus size={18} />
            {add}
          </Button>
        )}
      </div>

      {user && (
        <>
          <PieceFormDialog
            identifier={identifier}
            open={formOpen}
            onClose={() => setFormOpen(false)}
            piece={editing}
            onSave={(data) => (editing ? onUpdate(editing._id, data) : onCreate(data))}
          />
          <Suspense fallback={null}>
            <LinkedEditForm identifier={identifier} />
          </Suspense>
        </>
      )}

      {isWaiting ? (
        <RawListSkeleton count={3} />
      ) : list.error ? (
        <LoadError title={`Failed to load ${many}.`} onRetry={list.refetch} />
      ) : pieces.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line px-6 py-16 text-center text-sm text-muted">
          {params.query
            ? `No ${manyTitle} found matching "${params.query}"`
            : `No ${manyTitle} available`}
        </div>
      ) : (
        <div
          aria-busy={list.isPlaceholderData}
          className={`flex w-full flex-col gap-4 transition-opacity ${list.isPlaceholderData ? 'opacity-60' : ''}`}
        >
          {pieces.map((piece, index) => {
            const manageable = canManage(piece);
            return (
              <RawItem
                key={piece._id}
                kind={kind}
                raw={piece}
                canManage={manageable}
                keepsRoom={mayManage(piece)}
                place={index}
                onEdit={manageable ? () => openForm(piece) : undefined}
                onDelete={manageable ? () => handleDelete(piece) : undefined}
                onPin={isAdmin ? () => handlePin(piece) : undefined}
              />
            );
          })}

          {totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <Paginator count={totalPages} onChange={handlePageChange} page={params.page} pageHref={pageHref} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
