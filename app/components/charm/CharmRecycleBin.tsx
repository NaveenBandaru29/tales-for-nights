'use client';

import { useState } from 'react';
import { useGetDeletedCharmsQuery } from '@/app/hooks/queries/useCharmQuery';
import { useRestoreCharmMutation } from '@/app/hooks/mutations/useCharmMutation';
import { Charm } from '@/app/types/Charm';
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import IconButton from '@/app/components/ui/IconButton';
import { RecycleIcon } from '@/app/components/ui/MotionIcons';
import RecycleBinDialog from '@/app/components/ui/RecycleBinDialog';
import { useCurrentUser } from '@/app/hooks/useCurrentUser';
import { useConfirm } from '@/app/context/ConfirmProvider';
import { restoreLock } from '@/app/utils/restoreLock';
import EditorTextReadOnly from '../common/CustomEditor/EditorTextReadOnly';

export default function CharmRecycleBin() {
  const { user, isChecking } = useCurrentUser();

  const [recycleOpen, setRecycleOpen] = useState(false);
  const { data: deletedCharms = [], isFetching: isFetchingDeleted } = useGetDeletedCharmsQuery(
    Boolean(user) && recycleOpen
  );
  const { mutateAsync: restoreCharm, isPending: isRestoring } = useRestoreCharmMutation();
  const confirm = useConfirm();

  if (!user && !isChecking) return null;

  // Restore asks for confirmation first.
  const handleRestore = async (charm: Charm) => {
    await confirm({
      actionType: 'restore',
      title: 'Restore this charm?',
      description: 'It will return to the charm list.',
      successMessage: 'Charm restored.',
      onConfirm: () => restoreCharm(charm._id),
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
        description="Deleted charms. Restore to bring them back."
        emptyText="No deleted charms."
        isLoading={isFetchingDeleted}
        items={deletedCharms}
        getId={(charm) => charm._id}
        renderItem={(charm) => (
          <EditorTextReadOnly content={charm.content} />
        )}
        onRestore={handleRestore}
        isRestoring={isRestoring}
        lockedNote={(charm) => user && restoreLock(user, charm)}
      />
    </>
  );
}
