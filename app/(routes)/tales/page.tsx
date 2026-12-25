import { Suspense } from 'react';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import JsonLd from '@/app/components/seo/JsonLd';
import HeaderTitle from '@/app/components/common/HeaderTitle';
import { SignedInHintProvider } from '@/app/context/SignedInHint';
import TalesList from '@/app/components/tales/TalesList';
import TalesRecycleBin from '@/app/components/tales/TalesRecycleBin';
import { TalesListSkeleton } from '@/app/components/ui/Loader';
import { breadcrumbs, listMetadata, SITE_URL } from '@/app/lib/seo';
import { getPageUser, getSignedInHint } from '@/app/lib/session';
import { getTalesPage } from '@/app/lib/tales';
import type { PaginatedResponse, Tale } from '@/app/types';
import { hiddenLabel } from '@/app/utils/hiddenLabel';
import { pageListQuery, type PageAddress } from '@/app/utils/listQuery';

interface TalesPageProps {
  searchParams: PageAddress;
}

export async function generateMetadata({ searchParams }: TalesPageProps): Promise<Metadata> {
  return listMetadata(await pageListQuery(searchParams), {
    title: 'Tales - Emotional Stories of Love & Loss',
    description:
      'Original stories of love, loss, and the pain that never really fades. Pick a sad love story or a quiet tale, and read it slowly before bed.',
    path: '/tales',
  });
}

/** The tales on this page, as a list for search engines. Only what every reader can open. */
const taleList = (tales: Tale[]) => ({
  '@type': 'ItemList',
  itemListElement: tales
    .filter((tale) => !hiddenLabel(tale))
    .map(({ _id, title }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: title,
      url: `${SITE_URL}/tales/${_id}`,
    })),
});

// The tales the address asks for come with the HTML. When the read fails, the query
// stays empty and the list asks the API from the browser.
async function FirstTales({ searchParams }: TalesPageProps) {
  // Drafts depend on who asks, so this never runs at build time.
  await connection();
  const params = await pageListQuery(searchParams);

  const queryClient = new QueryClient();
  const queryKey = ['tales', params];
  await queryClient.prefetchQuery({
    queryKey,
    queryFn: async () => {
      const result = await getTalesPage(await getPageUser(), { ...params, search: params.query });
      // Plain JSON, the same as the API sends.
      return JSON.parse(JSON.stringify({ success: true, ...result }));
    },
  });

  const tales = queryClient.getQueryData<PaginatedResponse>(queryKey)?.data ?? [];

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {tales.length > 0 && <JsonLd graph={[taleList(tales)]} />}
      <TalesList />
    </HydrationBoundary>
  );
}

export default async function TalesPage({ searchParams }: TalesPageProps) {
  return (
    <SignedInHintProvider value={await getSignedInHint()}>
      <JsonLd graph={[breadcrumbs({ name: 'Tales', path: '/tales' })]} />
      <HeaderTitle
        title="Tales"
        subTitle="Stories of love, loss, and the pain that never really fades."
        actions={<TalesRecycleBin />}
      />
      <Suspense fallback={<TalesListSkeleton count={6} />}>
        <FirstTales searchParams={searchParams} />
      </Suspense>
    </SignedInHintProvider>
  );
}
