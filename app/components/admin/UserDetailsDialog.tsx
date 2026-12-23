'use client';

import { useGetUserQuery } from '@/app/hooks/queries/useUsersQuery';
import { ManagedUser } from '@/app/types';
import { formatDate, formatDay } from '@/app/utils/helpers';
import AppDialog from '@/app/components/ui/AppDialog';
import Button from '@/app/components/ui/Button';
import { DetailsSkeleton } from '@/app/components/ui/Loader';

interface UserDetailsDialogProps {
  user: ManagedUser;
  open: boolean;
  onClose: () => void;
}

/** What an account gave at signup, read-only. */
export default function UserDetailsDialog({ user, open, onClose }: UserDetailsDialogProps) {
  const { data: details, isLoading } = useGetUserQuery(user.id, open);

  const rows = details && [
    ['Name', details.name],
    ['Username', `@${details.username}`],
    ['Email', details.email],
    ['Phone', details.phone],
    ['Date of birth', details.dateOfBirth && formatDay(details.dateOfBirth)],
    ['Role', details.isAdmin ? 'Admin' : 'Member'],
    ['Status', details.isActive ? 'Active' : 'Deactivated'],
    ['Joined', details.createdAt && formatDate(details.createdAt)],
  ];

  return (
    <AppDialog open={open} onClose={onClose} title={user.name || user.username}>
      <div className="overflow-y-auto px-5 pb-5 sm:px-6 sm:pb-6">
        {rows ? (
          <dl className="divide-y divide-line">
            {rows.map(([label, value]) => (
              <div key={label} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className={`min-w-0 break-words text-sm ${value ? 'text-ink' : 'text-muted'}`}>
                  {value || 'Not given'}
                </dd>
              </div>
            ))}
          </dl>
        ) : isLoading ? (
          <DetailsSkeleton />
        ) : (
          <p role="alert" className="text-sm text-danger">
            Could not load the details. Please try again.
          </p>
        )}
        <div className="mt-6 flex justify-end">
          <Button variant="secondary" size="md" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </AppDialog>
  );
}
