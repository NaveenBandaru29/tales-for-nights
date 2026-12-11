'use client';

import { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { useGetDeletedCharmsQuery } from '@/app/hooks/queries/useCharmQuery';
import { useRestoreCharmMutation } from '@/app/hooks/mutations/useCharmMutation';
import { Charm } from '@/app/types/Charm';
import { RecyclingRounded } from '@mui/icons-material';
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import IconButton from '@/app/components/ui/IconButton';
import RecycleBinDialog from '@/app/components/ui/RecycleBinDialog';
import { useHydrated } from '@/app/hooks/useHydrated';
import { useConfirm } from '@/app/context/ConfirmProvider';
import EditorTextReadOnly from '../common/CustomEditor/EditorTextReadOnly';

export default function CharmRecycleBin() {
  const hydrated = useHydrated();
  const { verified, user } = useSelector((state: RootState) => state.auth);
  const isAdmin = hydrated && verified && user?.isAdmin;

  const [recycleOpen, setRecycleOpen] = useState(false);
  const { data: deletedCharms = [], isFetching: isFetchingDeleted } = useGetDeletedCharmsQuery(
    isAdmin && recycleOpen
  );
  const { mutateAsync: restoreCharm, isPending: isRestoring } = useRestoreCharmMutation();
  const confirm = useConfirm();

  if (!isAdmin) return null;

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
        <IconButton onClick={() => setRecycleOpen(true)} aria-label="Recycle bin" size="sm">
          <RecyclingRounded />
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
      />
    </>
  );
}
