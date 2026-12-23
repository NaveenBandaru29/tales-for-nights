'use client';

import { useEffect, useState } from 'react';
import { useCurrentUser } from '@/app/hooks/useCurrentUser';
import { useGetUsersQuery } from '@/app/hooks/queries/useUsersQuery';
// Add Shield here to bring back "Make admin" (see UserRow).
import { Eye, ShieldOff, UserX } from 'lucide-react';
import { useUpdateUserMutation } from '@/app/hooks/mutations/useUserMutation';
import { useConfirm, type ConfirmOptions } from '@/app/context/ConfirmProvider';
import { ManagedUser, UserAction } from '@/app/types';
import { formatDate } from '@/app/utils/helpers';
import UserDetailsDialog from './UserDetailsDialog';
import UserRecycleBin from './UserRecycleBin';
import ActionMenu, { type MenuAction } from '@/app/components/ui/ActionMenu';
import LoadError from '@/app/components/ui/LoadError';
import Paginator from '@/app/components/ui/Paginator';
import TextField from '@/app/components/ui/TextField';
import { AdminManageSectionSkeleton } from '@/app/components/ui/Loader';

const PAGE_SIZE = 10;
const SEARCH_DELAY_MS = 300;

const actionText: Record<UserAction, { button: string; done: string; description: string }> = {
  deactivate: {
    button: 'Deactivate',
    done: 'deactivated',
    description: 'They are signed out and move to the recycle bin. They cannot sign in until you reactivate them. Their pieces stay on the site.',
  },
  reactivate: {
    button: 'Reactivate',
    done: 'reactivated',
    description: 'They can sign in again and manage their own pieces.',
  },
  promote: {
    button: 'Make admin',
    done: 'now an admin',
    description:
      'They can manage every piece, the review queue and all users. They must sign in again to open the admin pages.',
  },
  demote: {
    button: 'Remove admin',
    done: 'no longer an admin',
    description: 'They become a member and are signed out. They keep their own pieces.',
  },
};

function RoleBadge({ isAdmin }: { isAdmin: boolean }) {
  const tone = isAdmin ? 'border-brass/45 bg-brass-soft text-brass' : 'border-line bg-surface-2 text-muted';

  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] ${tone}`}>
      {isAdmin ? 'Admin' : 'Member'}
    </span>
  );
}

interface UserRowProps {
  user: ManagedUser;
  isSelf: boolean;
  onAction: (user: ManagedUser, action: UserAction) => unknown;
}

function UserRow({ user, isSelf, onAction }: UserRowProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const label = user.name || user.username;

  const actions: MenuAction[] = [
    { label: 'View details', icon: <Eye size={18} />, onSelect: () => setDetailsOpen(true) },
  ];
  // Your own role and access are for another admin to change. That also covers
  // the last active admin: it can only be you. The server checks both again.
  if (!isSelf) {
    if (user.isAdmin) {
      actions.push({ label: actionText.demote.button, icon: <ShieldOff size={18} />, onSelect: () => onAction(user, 'demote') });
    }
    // The app has one admin for now, so "Make admin" is off to avoid a wrong
    // click. To bring it back, uncomment this and import Shield above. The API
    // still accepts "promote".
    // else {
    //   actions.push({ label: actionText.promote.button, icon: <Shield size={18} />, onSelect: () => onAction(user, 'promote') });
    // }
    actions.push({ label: actionText.deactivate.button, icon: <UserX size={18} />, danger: true, onSelect: () => onAction(user, 'deactivate') });
  }

  return (
    <li className="flex items-center justify-between gap-4 border-b border-line px-5 py-5 transition-colors last:border-b-0 hover:bg-surface-2/60 sm:px-6">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="min-w-0 truncate text-xl text-ink">{label}</h2>
          {isSelf && <span className="text-xs text-muted">(you)</span>}
          <RoleBadge isAdmin={user.isAdmin} />
        </div>
        <p className="mt-1.5 truncate text-sm text-muted">@{user.username}</p>
        {user.createdAt && (
          <p className="mt-1.5 text-[11px] tracking-[0.14em] text-muted">Joined {formatDate(user.createdAt)}</p>
        )}
      </div>

      <ActionMenu label={`Actions for ${label}`} actions={actions} />
      <UserDetailsDialog user={user} open={detailsOpen} onClose={() => setDetailsOpen(false)} />
    </li>
  );
}

// Render this inside AuthGuard only, so no request runs before the session is
// confirmed.
export default function UserManager() {
  const { user: me } = useCurrentUser();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, isPlaceholderData, refetch } = useGetUsersQuery({ page, limit: PAGE_SIZE, query, status: 'active' });
  const { mutateAsync: updateUser, isPending } = useUpdateUserMutation();
  const confirm = useConfirm();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, SEARCH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [search]);

  const handleAction = (user: ManagedUser, action: UserAction) => {
    const label = user.name || user.username;
    const { button, done, description } = actionText[action];
    const actionType: ConfirmOptions['actionType'] =
      action === 'reactivate' ? 'restore' : action === 'promote' ? 'custom' : 'remove';

    return confirm({
      actionType,
      title: `${button}: ${label}?`,
      description,
      confirmText: button,
      successMessage: `${label} is ${done}.`,
      onConfirm: () => updateUser({ id: user.id, action }),
    });
  };

  const users = data?.data ?? [];
  const pages = data?.pagination.pages ?? 0;

  // Deactivating the only row of the last page leaves that page empty.
  if (!isPlaceholderData && pages > 0 && page > pages) setPage(pages);

  return (
    <section aria-label="Active users">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div className="w-full max-w-sm">
          <TextField
            id="user-search"
            label="Search users"
            type="search"
            autoComplete="off"
            maxLength={50}
            placeholder="Name or username"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <UserRecycleBin onReactivate={(user) => handleAction(user, 'reactivate')} isReactivating={isPending} />
      </div>

      {isLoading ? (
        <AdminManageSectionSkeleton count={3} />
      ) : isError ? (
        <LoadError title="Failed to load users." onRetry={refetch} />
      ) : users.length > 0 ? (
        <>
          <ul
            aria-busy={isPlaceholderData}
            className={`t-reveal overflow-hidden rounded-xl border border-line bg-surface transition-opacity ${isPlaceholderData ? 'opacity-60' : ''}`}
          >
            {users.map((user) => (
              <UserRow
                key={user.id}
                user={user}
                isSelf={user.id === me?.id}
                onAction={handleAction}
              />
            ))}
          </ul>
          {pages > 1 && (
            <div className="mt-6 flex justify-center">
              <Paginator count={pages} page={page} onChange={(_event, next) => setPage(next)} />
            </div>
          )}
        </>
      ) : (
        <div className="rounded-xl border border-dashed border-line px-6 py-14 text-center text-sm text-muted">
          {query ? `No active user matches “${query}”.` : 'No users yet.'}
        </div>
      )}
    </section>
  );
}
