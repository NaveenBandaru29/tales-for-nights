import { Skeleton as MuiSkeleton, SkeletonProps } from '@mui/material';
import React from 'react';

// Skeleton blocks built from the paper tokens so they sit on the page quietly.
const Skeleton = (props: SkeletonProps) => (
  <MuiSkeleton
    {...props}
    sx={{
      bgcolor: 'var(--surface-2)',
      '&::after': {
        background: 'linear-gradient(90deg, transparent, color-mix(in srgb, var(--muted) 12%, transparent), transparent)',
      },
      ...props.sx
    }}
  />
);

export const TaleCardSkeleton = () => (
  <div className="flex h-[260px] flex-col justify-between rounded-xl border border-line bg-surface p-6">
    <div className="space-y-3">
      <Skeleton animation="wave" variant="text" sx={{ fontSize: '1.6rem', width: '85%', borderRadius: '6px' }} />
      <div className="mt-4 space-y-2">
        <Skeleton animation="wave" variant="text" sx={{ fontSize: '0.95rem', width: '100%', borderRadius: '4px' }} />
        <Skeleton animation="wave" variant="text" sx={{ fontSize: '0.95rem', width: '90%', borderRadius: '4px' }} />
        <Skeleton animation="wave" variant="text" sx={{ fontSize: '0.95rem', width: '65%', borderRadius: '4px' }} />
      </div>
    </div>

    <div className="flex items-center justify-between border-t border-line pt-4">
      <div className="flex gap-2">
        <Skeleton animation="wave" variant="rounded" width={64} height={22} sx={{ borderRadius: '999px' }} />
        <Skeleton animation="wave" variant="rounded" width={82} height={22} sx={{ borderRadius: '999px' }} />
      </div>
      <Skeleton animation="wave" variant="text" sx={{ fontSize: '0.8rem', width: '70px', borderRadius: '4px' }} />
    </div>
  </div>
);

export const TalesListSkeleton = ({ count = 6 }: { count?: number }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, index) => (
      <TaleCardSkeleton key={index} />
    ))}
  </div>
);

// At least one screen high, like `app/loading.tsx`. On a shorter page the browser
// moves the scroll up by itself, Next.js then takes the top for visible and does
// not scroll there, and the tale opens at the old scroll place.
export const TaleDetailSkeleton = () => (
  <div className="mx-auto min-h-svh w-full max-w-3xl">
    <div className="surface space-y-8 px-5 py-8 sm:px-10 sm:py-12">
      <div className="space-y-4 border-b border-line pb-8">
        <Skeleton animation="wave" variant="text" sx={{ fontSize: '0.8rem', width: '140px', borderRadius: '4px' }} />
        <Skeleton animation="wave" variant="text" sx={{ fontSize: '3rem', width: '80%', borderRadius: '8px' }} />
      </div>

      <div className="space-y-3 border-l-2 border-line pl-5">
        <Skeleton animation="wave" variant="text" sx={{ fontSize: '1.1rem', width: '95%', borderRadius: '6px' }} />
        <Skeleton animation="wave" variant="text" sx={{ fontSize: '1.1rem', width: '80%', borderRadius: '6px' }} />
      </div>

      <div className="flex gap-2">
        <Skeleton animation="wave" variant="rounded" width={76} height={22} sx={{ borderRadius: '999px' }} />
        <Skeleton animation="wave" variant="rounded" width={104} height={22} sx={{ borderRadius: '999px' }} />
        <Skeleton animation="wave" variant="rounded" width={70} height={22} sx={{ borderRadius: '999px' }} />
      </div>

      <div className="space-y-3 pt-2">
        <Skeleton animation="wave" variant="text" sx={{ fontSize: '1.05rem', width: '100%', borderRadius: '4px' }} />
        <Skeleton animation="wave" variant="text" sx={{ fontSize: '1.05rem', width: '98%', borderRadius: '4px' }} />
        <Skeleton animation="wave" variant="text" sx={{ fontSize: '1.05rem', width: '92%', borderRadius: '4px' }} />
        <Skeleton animation="wave" variant="text" sx={{ fontSize: '1.05rem', width: '96%', borderRadius: '4px' }} />
        <Skeleton animation="wave" variant="text" sx={{ fontSize: '1.05rem', width: '88%', borderRadius: '4px' }} />
        <Skeleton animation="wave" variant="text" sx={{ fontSize: '1.05rem', width: '60%', borderRadius: '4px' }} />
      </div>
    </div>
  </div>
);

export const RawItemSkeleton = () => (
  <div className="flex w-full flex-col gap-4 rounded-xl border border-line bg-surface p-6 sm:p-8">
    <div className="space-y-3">
      <Skeleton animation="wave" variant="text" sx={{ fontSize: '1.05rem', width: '90%', borderRadius: '4px' }} />
      <Skeleton animation="wave" variant="text" sx={{ fontSize: '1.05rem', width: '70%', borderRadius: '4px' }} />
      <Skeleton animation="wave" variant="text" sx={{ fontSize: '1.05rem', width: '85%', borderRadius: '4px' }} />
    </div>
    <div className="mt-2 flex flex-col justify-between gap-4 border-t border-line pt-4 sm:flex-row sm:items-center">
      <div className="flex gap-2">
        <Skeleton animation="wave" variant="rounded" width={60} height={22} sx={{ borderRadius: '999px' }} />
        <Skeleton animation="wave" variant="rounded" width={85} height={22} sx={{ borderRadius: '999px' }} />
      </div>
      <Skeleton animation="wave" variant="text" sx={{ fontSize: '0.8rem', width: '100px', borderRadius: '4px' }} />
    </div>
  </div>
);

export const RawListSkeleton = ({ count = 3 }: { count?: number }) => (
  <div className="w-full flex gap-4 flex-col">
    {Array.from({ length: count }).map((_, index) => (
      <RawItemSkeleton key={index} />
    ))}
  </div>
);

export const AdminManageCardSkeleton = () => (
  <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6">
    <div className="min-w-0 flex-1 space-y-3">
      <Skeleton animation="wave" variant="text" sx={{ fontSize: '1.6rem', width: '55%', borderRadius: '6px' }} />
      <Skeleton animation="wave" variant="text" sx={{ fontSize: '0.95rem', width: '90%', borderRadius: '4px' }} />
      <Skeleton animation="wave" variant="text" sx={{ fontSize: '0.95rem', width: '40%', borderRadius: '4px' }} />
    </div>
    <Skeleton animation="wave" variant="rounded" width={34} height={34} sx={{ borderRadius: '8px' }} />
  </div>
);

export const AdminManageSectionSkeleton = ({ count = 2 }: { count?: number }) => (
  <div className="overflow-hidden rounded-xl border border-line bg-surface">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="border-b border-line last:border-b-0">
        <AdminManageCardSkeleton />
      </div>
    ))}
  </div>
);

// The blocks below stand in for a whole page or form. They keep its size, so
// nothing jumps when the content arrives, and tell a screen reader it loads.
const Loading = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div role="status" className={className}>
    <span className="sr-only">Loading...</span>
    <div aria-hidden="true">{children}</div>
  </div>
);

const Line = ({ width, size = '0.95rem' }: { width: string; size?: string }) => (
  <Skeleton animation="wave" variant="text" sx={{ fontSize: size, width, maxWidth: '100%', borderRadius: '6px' }} />
);

const Block = ({ height, width = '100%' }: { height: number; width?: number | string }) => (
  <Skeleton animation="wave" variant="rounded" width={width} height={height} sx={{ borderRadius: '8px', maxWidth: '100%' }} />
);

const FieldSkeleton = ({ height = 44 }: { height?: number }) => (
  <div className="space-y-2">
    <Line width="90px" size="0.7rem" />
    <Block height={height} />
  </div>
);

const PageHeaderSkeleton = () => (
  <div className="mb-10 space-y-3">
    <Line width="80px" size="0.7rem" />
    <Line width="260px" size="3rem" />
    <Line width="380px" />
  </div>
);

export const EditorSkeleton = () => (
  <Loading className="overflow-hidden rounded-xl border border-line bg-surface">
    <div className="border-b border-line p-3">
      <Block height={32} width="70%" />
    </div>
    <div className="h-40 space-y-2 p-4">
      <Line width="90%" />
      <Line width="60%" />
    </div>
  </Loading>
);

export const LoginFormSkeleton = () => (
  <Loading className="surface w-full p-5 sm:p-6">
    <div className="space-y-6">
      <FieldSkeleton />
      <FieldSkeleton />
      <Block height={42} />
      <div className="flex justify-center">
        <Line width="180px" />
      </div>
    </div>
  </Loading>
);

export const TaleFormSkeleton = () => (
  <Loading className="mx-auto w-full max-w-3xl pb-16 pt-6 sm:pt-10">
    <div className="mb-6 flex items-center justify-between">
      <Line width="80px" />
      <Line width="90px" size="0.7rem" />
    </div>
    <div className="surface space-y-8 p-5 sm:p-8">
      <FieldSkeleton height={52} />
      <FieldSkeleton />
      <FieldSkeleton height={96} />
      <FieldSkeleton height={260} />
    </div>
  </Loading>
);

/** One page of the dashboard list. */
export const ContentListSkeleton = ({ count = 6 }: { count?: number }) => (
  <div className="overflow-hidden rounded-xl border border-line bg-surface">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="flex items-center gap-6 border-b border-line px-4 py-4 last:border-b-0 sm:px-6">
        <div className="min-w-0 flex-1">
          <Line width="45%" size="1.2rem" />
          <Line width="80%" />
        </div>
        <Block height={34} width={34} />
      </div>
    ))}
  </div>
);

export const DashboardSkeleton = () => (
  <Loading className="mx-auto max-w-5xl pb-16 pt-10">
    <PageHeaderSkeleton />
    <div className="mb-10">
      <Block height={56} />
    </div>
    <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <Block height={44} width={300} />
      <Block height={42} width={130} />
    </div>
    <ContentListSkeleton />
  </Loading>
);

/** An admin page with a header and one list. */
export const AdminListPageSkeleton = ({ withSearch = false }: { withSearch?: boolean }) => (
  <Loading className="mx-auto max-w-5xl pb-16 pt-10">
    <PageHeaderSkeleton />
    {withSearch && (
      <div className="mb-6 max-w-sm">
        <FieldSkeleton />
      </div>
    )}
    <AdminManageSectionSkeleton count={3} />
  </Loading>
);

/** The two forms of the account page. */
export const AccountSkeleton = () => (
  <Loading>
    <div className="flex flex-col gap-6">
      {[6, 3].map((fields) => (
        <div key={fields} className="surface space-y-6 p-5 sm:p-6">
          <Line width="180px" size="1.6rem" />
          <div className="grid gap-x-5 gap-y-4 md:grid-cols-2">
            {Array.from({ length: fields }).map((_, index) => (
              <FieldSkeleton key={index} />
            ))}
          </div>
          <Block height={42} width={150} />
        </div>
      ))}
    </div>
  </Loading>
);

export const DetailsSkeleton = ({ count = 8 }: { count?: number }) => (
  <Loading>
    <div className="divide-y divide-line">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
          <Line width="80px" />
          <Line width="60%" />
        </div>
      ))}
    </div>
  </Loading>
);

export const RecycleBinSkeleton = ({ count = 3 }: { count?: number }) => (
  <Loading>
    <div className="flex flex-col gap-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex items-center justify-between gap-3 rounded-lg border border-line p-3">
          <Line width="45%" size="1.1rem" />
          <Block height={32} width={32} />
        </div>
      ))}
    </div>
  </Loading>
);

const CommentRows = ({ count }: { count: number }) => (
  <div className="divide-y divide-line">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="space-y-1 py-4">
        <Line width="140px" />
        <Line width="90%" />
        <Line width="55%" />
      </div>
    ))}
  </div>
);

/** Comments or replies on their way. */
export const CommentsSkeleton = ({ count = 3 }: { count?: number }) => (
  <Loading>
    <CommentRows count={count} />
  </Loading>
);

/** The pop-up of a piece: its first words, then the comments. */
export const PieceCommentsSkeleton = () => (
  <Loading>
    <div className="mb-5 space-y-1 border-l-2 border-line pl-4">
      <Line width="85%" size="1.125rem" />
      <Line width="60%" size="1.125rem" />
      <Line width="110px" size="0.75rem" />
    </div>
    <CommentRows count={3} />
  </Loading>
);

/** What readers wrote, on the dashboard. */
export const ResponsesSkeleton = ({ count = 3 }: { count?: number }) => (
  <Loading>
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="space-y-1 border-t border-line px-4 py-4 sm:px-6">
        <Line width="55%" />
        <Line width="85%" />
      </div>
    ))}
  </Loading>
);

/** A few lines of text. */
export const TextSkeleton = () => (
  <Loading>
    <Line width="95%" size="1.05rem" />
    <Line width="88%" size="1.05rem" />
    <Line width="60%" size="1.05rem" />
  </Loading>
);

/** Any page that has no skeleton of its own. */
export const PageSkeleton = ({ className }: { className?: string }) => (
  <Loading className={className}>
    <PageHeaderSkeleton />
    <RawListSkeleton count={2} />
  </Loading>
);
