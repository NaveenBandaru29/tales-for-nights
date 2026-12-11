'use client';

import { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { useGetDeletedRawsQuery } from '@/app/hooks/queries/useRawQuery';
import { useRestoreRawMutation } from '@/app/hooks/mutations/useRawMutation';
import { Raw } from '@/app/types/Raw';
import { RecyclingRounded } from '@mui/icons-material';
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import IconButton from '@/app/components/ui/IconButton';
import RecycleBinDialog from '@/app/components/ui/RecycleBinDialog';
import { useHydrated } from '@/app/hooks/useHydrated';
import { useConfirm } from '@/app/context/ConfirmProvider';
import EditorTextReadOnly from '../common/CustomEditor/EditorTextReadOnly';

export default function RawRecycleBin() {
  const hydrated = useHydrated();
  const { verified, user } = useSelector((state: RootState) => state.auth);
  const isAdmin = hydrated && verified && user?.isAdmin;

  const [recycleOpen, setRecycleOpen] = useState(false);
  const { data: deletedRaws = [], isFetching: isFetchingDeleted } = useGetDeletedRawsQuery(
    isAdmin && recycleOpen
  );
  const { mutateAsync: restoreRaw, isPending: isRestoring } = useRestoreRawMutation();
  const confirm = useConfirm();

  if (!isAdmin) return null;

  // Restore asks for confirmation first.
  const handleRestore = async (raw: Raw) => {
    await confirm({
      actionType: 'restore',
      title: 'Restore this RAW?',
      description: 'It will return to the RAW list.',
      successMessage: 'RAW restored.',
      onConfirm: () => restoreRaw(raw._id),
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
        description="Deleted RAWs. Restore to bring them back."
        emptyText="No deleted RAWs."
        isLoading={isFetchingDeleted}
        items={deletedRaws}
        getId={(raw) => raw._id}
        renderItem={(raw) => (
          <EditorTextReadOnly content={raw.content} />
        )}
        onRestore={handleRestore}
        isRestoring={isRestoring}
      />
    </>
  );
}
