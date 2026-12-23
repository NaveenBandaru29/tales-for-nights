import { Suspense } from 'react';
import { connection } from 'next/server';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import CharmList from '@/app/components/charm/CharmList';
import { RawListSkeleton } from '@/app/components/ui/Loader';
import { getCharmsPage, getRawsPage } from '@/app/lib/pieces';
import { getPageUser } from '@/app/lib/session';
import { pageListQuery, type PageAddress } from '@/app/utils/listQuery';
import RawList from './RawList';

const kinds = {
  RAW: { queryName: 'raws', getPage: getRawsPage, List: RawList },
  CHARM: { queryName: 'charms', getPage: getCharmsPage, List: CharmList },
};

interface FirstPiecesProps {
  identifier: keyof typeof kinds;
  searchParams: PageAddress;
}

// The raws or charms the address asks for come with the HTML. When the read fails, the
// query stays empty and the list asks the API from the browser.
async function LoadedPieces({ identifier, searchParams }: FirstPiecesProps) {
  // Drafts depend on who asks, so this never runs at build time.
  await connection();

  const params = await pageListQuery(searchParams);
  const { queryName, getPage, List } = kinds[identifier];
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: [queryName, params],
    queryFn: async () => {
      const result = await getPage(await getPageUser(), { ...params, search: params.query });
      // Plain JSON, the same as the API sends.
      return JSON.parse(JSON.stringify({ success: true, ...result }));
    },
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <List />
    </HydrationBoundary>
  );
}

export default function FirstPieces(props: FirstPiecesProps) {
  return (
    <Suspense fallback={<RawListSkeleton count={3} />}>
      <LoadedPieces {...props} />
    </Suspense>
  );
}
