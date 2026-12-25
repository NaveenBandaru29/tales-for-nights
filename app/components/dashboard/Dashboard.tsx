'use client';

import { useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Tab, Tabs } from '@mui/material';
import { useCurrentUser } from '@/app/hooks/useCurrentUser';
import { useGetAllTalesQuery } from '@/app/hooks/queries/useTalesQuery';
import { useGetRawsQuery } from '@/app/hooks/queries/useRawQuery';
import { useGetCharmsQuery } from '@/app/hooks/queries/useCharmQuery';
import { useGetSubmissionsQuery } from '@/app/hooks/queries/useSubmissionsQuery';
import { useDeleteTaleMutation } from '@/app/hooks/mutations/useTalesMutation';
import { useCreateRawMutation, useDeleteRawMutation } from '@/app/hooks/mutations/useRawMutation';
import { useCreateCharmMutation, useDeleteCharmMutation } from '@/app/hooks/mutations/useCharmMutation';
import AdminManageSection from '@/app/components/admin/AdminManageSection';
import type { ManagedKind } from '@/app/components/admin/AdminManageCard';
import TalesRecycleBin from '@/app/components/tales/TalesRecycleBin';
import RawRecycleBin from '@/app/components/raw/RawRecycleBin';
import CharmRecycleBin from '@/app/components/charm/CharmRecycleBin';
import ReaderResponses from '@/app/components/dashboard/ReaderResponses';
import Button from '@/app/components/ui/Button';
import LinkButton from '@/app/components/ui/LinkButton';

const PAGE_SIZE = 10;

const kinds: { kind: ManagedKind; title: string }[] = [
  { kind: 'tale', title: 'Tales' },
  { kind: 'raw', title: 'Raws' },
  { kind: 'charm', title: 'Charms' },
];

interface View {
  all: boolean;
  kind: ManagedKind;
  page: number;
  search: string;
  /** "Reader responses" is open. */
  responses: boolean;
}

/** What the dashboard shows. It is in the address, so Back and reload keep it. */
function useDashboardView() {
  const params = useSearchParams();
  const kind = kinds.find((entry) => entry.kind === params.get('type'))?.kind ?? 'tale';
  const page = Math.max(1, parseInt(params.get('page') || '', 10) || 1);
  const all = params.get('view') === 'all';
  const search = params.get('q') ?? '';
  const responses = params.get('responses') === '1';

  /** Changes only what is given. Anything but a new page starts from page 1. */
  const show = useCallback((change: Partial<View>) => {
    const next = { all, kind, search, responses, page: 1, ...change };
    const query = new URLSearchParams();
    if (next.all) query.set('view', 'all');
    if (next.kind !== 'tale') query.set('type', next.kind);
    if (next.search) query.set('q', next.search);
    if (next.page > 1) query.set('page', String(next.page));
    if (next.responses) query.set('responses', '1');
    const text = query.toString();
    window.history.replaceState(null, '', text ? `?${text}` : window.location.pathname);
  }, [all, kind, search, responses]);

  return { all, kind, page, search, responses, show };
}

const tabsSx = {
  minHeight: 44,
  '& .MuiTabs-indicator': {
    backgroundColor: 'var(--brass)',
    transition: 'left var(--duration-fast) var(--ease-smooth-out), width var(--duration-fast) var(--ease-smooth-out)',
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  },
  '& .MuiTab-root': {
    flexGrow: { xs: 1, sm: 0 },
    minHeight: 44,
    minWidth: 0,
    px: 2,
    fontFamily: 'inherit',
    fontSize: '0.9375rem',
    fontWeight: 500,
    letterSpacing: 0,
    textTransform: 'none',
    color: 'var(--muted)',
    '&:hover': { color: 'var(--ink)' },
    '&.Mui-selected': { color: 'var(--ink)' },
    '&.Mui-focusVisible': { outline: '2px solid var(--brass)', outlineOffset: '-2px', borderRadius: '8px' },
  },
} as const;

interface ContentProps {
  /** True lists only the user's own pieces, drafts included. */
  mine: boolean;
  kind: ManagedKind;
  page: number;
  search: string;
  onShow: (change: Partial<View>) => void;
}

/** One kind of piece at a time, a page at a time. */
function Content({ mine, kind, page, search, onShow }: ContentProps) {
  // The kinds that are not open load their first page, for the counts on the tabs.
  // A search covers all three, so the counts also show where the matches are.
  const paramsFor = (each: ManagedKind) => ({
    page: each === kind ? page : 1,
    limit: PAGE_SIZE,
    mine,
    query: search,
  });
  const tales = useGetAllTalesQuery(paramsFor('tale'), { keepPrevious: true });
  const raws = useGetRawsQuery(paramsFor('raw'), { keepPrevious: true });
  const charms = useGetCharmsQuery(paramsFor('charm'), { keepPrevious: true });
  const { mutateAsync: deleteTale } = useDeleteTaleMutation();
  const { mutateAsync: deleteRaw } = useDeleteRawMutation();
  const { mutateAsync: createRaw } = useCreateRawMutation();
  const { mutateAsync: deleteCharm } = useDeleteCharmMutation();
  const { mutateAsync: createCharm } = useCreateCharmMutation();

  const sections = {
    tale: { list: tales, onDelete: deleteTale, onCreate: undefined, recycleBin: <TalesRecycleBin /> },
    raw: { list: raws, onDelete: deleteRaw, onCreate: createRaw, recycleBin: <RawRecycleBin /> },
    charm: { list: charms, onDelete: deleteCharm, onCreate: createCharm, recycleBin: <CharmRecycleBin /> },
  };
  const handlePageChange = useCallback((next: number) => onShow({ page: next }), [onShow]);
  const handleSearch = (text: string) => {
    const next = text.trim();
    // The box also reports the search it starts with. That must not change the page.
    if (next !== search) onShow({ search: next });
  };

  return (
    <AdminManageSection
      kind={kind}
      {...sections[kind]}
      page={page}
      pageSize={PAGE_SIZE}
      showAuthor={!mine}
      search={search}
      onSearch={handleSearch}
      onPageChange={handlePageChange}
      id="content-panel"
      labelledBy={`content-tab-${kind}`}
      tabs={
        <Tabs value={kind} onChange={(_event, next: ManagedKind) => onShow({ kind: next })} aria-label="Kind of piece" sx={tabsSx}>
          {kinds.map(({ kind: value, title }) => {
            const total = sections[value].list.data?.pagination.total;
            return (
              <Tab
                key={value}
                value={value}
                id={`content-tab-${value}`}
                aria-controls="content-panel"
                disableRipple
                label={title}
                iconPosition="end"
                icon={total === undefined ? undefined : <span className="text-xs tabular-nums text-muted">{total}</span>}
              />
            );
          })}
        </Tabs>
      }
    />
  );
}

// Render this inside AuthGuard only, so no request runs before the session is
// confirmed.
export default function Dashboard() {
  const { user, isAdmin } = useCurrentUser();
  const { all, kind, page, search, responses, show } = useDashboardView();
  const mine = !(isAdmin && all);

  // Count of pieces waiting in the review queue, for the header badge.
  const { data: pendingSubmissions } = useGetSubmissionsQuery({ limit: 1, page: 1 }, isAdmin);
  const pendingCount = pendingSubmissions?.pagination?.total ?? 0;

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="eyebrow truncate">{user?.name || user?.username}</p>
          <h1 className="mt-3 text-4xl leading-tight text-ink sm:text-5xl">Dashboard</h1>
          <p className="mt-3 max-w-lg text-sm text-muted">
            {mine
              ? 'Your tales, raws and charms, drafts included.'
              : 'Every tale, raw and charm on the site, drafts included.'}
          </p>
        </div>
        {isAdmin && (
          <div className="flex flex-wrap gap-2">
            <LinkButton href="/users" variant="secondary">Users</LinkButton>
            <LinkButton href="/submissions" variant="secondary">
              Review queue
              {pendingCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brass px-1.5 text-[11px] font-medium text-paper">
                  {pendingCount}
                </span>
              )}
            </LinkButton>
          </div>
        )}
      </header>

      {isAdmin && (
        <div className="mb-6 flex gap-2" role="group" aria-label="Which pieces to list">
          <Button
            type="button"
            size="sm"
            variant={mine ? 'primary' : 'secondary'}
            aria-pressed={mine}
            onClick={() => show({ all: false })}
          >
            My pieces
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mine ? 'secondary' : 'primary'}
            aria-pressed={!mine}
            onClick={() => show({ all: true })}
          >
            All content
          </Button>
        </div>
      )}

      <ReaderResponses all={!mine} open={responses} onToggle={() => show({ page, responses: !responses })} />

      {/* The key keeps the rows of one view from showing while the other loads. */}
      <Content key={String(mine)} mine={mine} kind={kind} page={page} search={search} onShow={show} />
    </div>
  );
}
