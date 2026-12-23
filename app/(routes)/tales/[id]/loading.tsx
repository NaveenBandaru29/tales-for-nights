import { TaleDetailSkeleton } from '@/app/components/ui/Loader';

export default function Loading() {
  return (
    <div className="px-2 py-4 sm:px-4">
      <TaleDetailSkeleton />
    </div>
  );
}
