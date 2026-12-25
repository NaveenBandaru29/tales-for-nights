'use client';

import { useState } from 'react';
import { useGetDeactivatedUsersQuery } from '@/app/hooks/queries/useUsersQuery';
import { ManagedUser } from '@/app/types';
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import IconButton from '@/app/components/ui/IconButton';
import { RecycleIcon } from '@/app/components/ui/MotionIcons';
import RecycleBinDialog from '@/app/components/ui/RecycleBinDialog';

interface UserRecycleBinProps {
  /** Asks for a confirmation first. */
  onReactivate: (user: ManagedUser) => void;
  isReactivating: boolean;
}

export default function UserRecycleBin({ onReactivate, isReactivating }: UserRecycleBinProps) {
  const [open, setOpen] = useState(false);
  const { data, isLoading } = useGetDeactivatedUsersQuery(open);
  const users = data?.data ?? [];
  const total = data?.pagination.total ?? 0;

  return (
    <>
      <CustomTooltip title="Recycle bin">
        <IconButton onClick={() => setOpen(true)} aria-label="Recycle bin" size="sm">
          <RecycleIcon />
        </IconButton>
      </CustomTooltip>

      <RecycleBinDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Recycle Bin"
        description={
          total > users.length
            ? `Deactivated users. These are the newest ${users.length} of ${total}.`
            : 'Deactivated users. Reactivate to let them sign in again.'
        }
        emptyText="No deactivated users."
        restoreLabel="Reactivate"
        isLoading={isLoading}
        items={users}
        getId={(user) => user.id}
        renderItem={(user) => (
          <>
            <p className="truncate font-medium text-ink">{user.name || user.username}</p>
            <p className="mt-0.5 truncate text-sm text-muted">@{user.username}</p>
          </>
        )}
        onRestore={onReactivate}
        isRestoring={isReactivating}
      />
    </>
  );
}
