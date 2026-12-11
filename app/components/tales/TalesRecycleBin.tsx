'use client';

import { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { useGetDeletedTalesQuery } from '@/app/hooks/queries/useTalesQuery';
import { useRestoreTaleMutation } from '@/app/hooks/mutations/useTalesMutation';
import { RecyclingRounded } from '@mui/icons-material';
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import IconButton from '@/app/components/ui/IconButton';
import RecycleBinDialog from '@/app/components/ui/RecycleBinDialog';
import { useHydrated } from '@/app/hooks/useHydrated';
import { useConfirm } from '@/app/context/ConfirmProvider';

export default function TalesRecycleBin() {
  const hydrated = useHydrated();
  const { verified, user } = useSelector((state: RootState) => state.auth);
  const isAdmin = hydrated && verified && user?.isAdmin;



  const [recycleOpen, setRecycleOpen] = useState(false);
  const { data: deletedTales = [], isFetching: isFetchingDeleted } = useGetDeletedTalesQuery(
    isAdmin && recycleOpen
  );


  const { mutateAsync: restoreTale, isPending: isRestoring } = useRestoreTaleMutation();
  const confirm = useConfirm();

  if (!isAdmin) return null;

  // Restore asks for confirmation first.
  const handleRestore = async (tale: { _id: string; title?: string }) => {
    await confirm({
      actionType: 'restore',
      title: 'Restore this tale?',
      description: tale.title
        ? `"${tale.title}" will return to the tales list.`
        : 'It will return to the tales list.',
      successMessage: 'Tale restored.',
      onConfirm: () => restoreTale(tale._id),
    });
  };

  return (
    <>
      <CustomTooltip title="Recycle bin">
        <IconButton onClick={() => setRecycleOpen(true)} aria-label="Recycle bin" size="sm">
          <RecyclingRounded />
        </IconButton>
      </CustomTooltip>

      <RecycleBinDialog
        open={recycleOpen}
        onClose={() => setRecycleOpen(false)}
        title="Recycle Bin"
        description="Deleted tales. Restore to bring them back."
        emptyText="No deleted tales."
        isLoading={isFetchingDeleted}
        items={deletedTales}
        getId={(tale) => tale._id}
        renderItem={(tale) => (
          <>
            <p className="truncate font-medium text-ink">{tale.title}</p>
            <p className="truncate text-xs text-muted">{tale.description}</p>
          </>
        )}
        onRestore={handleRestore}
        isRestoring={isRestoring}
      />
    </>
  );
}
