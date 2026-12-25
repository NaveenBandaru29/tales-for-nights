'use client';

import { useState } from 'react';
import { useGetDeletedTalesQuery } from '@/app/hooks/queries/useTalesQuery';
import { useRestoreTaleMutation } from '@/app/hooks/mutations/useTalesMutation';
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import IconButton from '@/app/components/ui/IconButton';
import { RecycleIcon } from '@/app/components/ui/MotionIcons';
import RecycleBinDialog from '@/app/components/ui/RecycleBinDialog';
import { useCurrentUser } from '@/app/hooks/useCurrentUser';
import { useConfirm } from '@/app/context/ConfirmProvider';
import { restoreLock } from '@/app/utils/restoreLock';

export default function TalesRecycleBin() {
  const { user, isChecking } = useCurrentUser();



  const [recycleOpen, setRecycleOpen] = useState(false);
  const { data: deletedTales = [], isFetching: isFetchingDeleted } = useGetDeletedTalesQuery(
    Boolean(user) && recycleOpen
  );


  const { mutateAsync: restoreTale, isPending: isRestoring } = useRestoreTaleMutation();
  const confirm = useConfirm();

  if (!user && !isChecking) return null;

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
        <IconButton onClick={() => setRecycleOpen(true)} aria-label="Recycle bin" size="sm" className={user ? '' : 'invisible'}>
          <RecycleIcon />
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
        lockedNote={(tale) => user && restoreLock(user, tale)}
      />
    </>
  );
}
