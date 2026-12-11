import { Backdrop, CircularProgress, Skeleton as MuiSkeleton, SkeletonProps } from '@mui/material';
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

export const Loader = ({ loadingText }: { loadingText?: string }) => {
  return (
    <div className="py-8 text-center">
      <div className="inline-block h-7 w-7 animate-spin rounded-full border-2 border-line border-t-brass"></div>
      <p className="mt-3 text-sm text-muted">{loadingText || "Loading..."}</p>
    </div>
  );
};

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

export const TaleDetailSkeleton = () => (
  <div className="mx-auto w-full max-w-3xl">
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

export const LazyLoader: React.FC = () => {
  return (
    <Backdrop
      sx={{
        color: '#fff',
        zIndex: 1300,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
      open={true}
    >
      <CircularProgress color="inherit" />
    </Backdrop>
  );
};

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

export default LazyLoader;
