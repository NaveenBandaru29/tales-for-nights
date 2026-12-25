import HeaderTitle from '@/app/components/common/HeaderTitle';
import { SignedInHintProvider } from '@/app/context/SignedInHint';
import { getSignedInHint } from '@/app/lib/session';
import RawRecycleBin from '@/app/components/raw/RawRecycleBin';
import FirstPieces from '@/app/components/raw/FirstPieces';
import JsonLd from '@/app/components/seo/JsonLd';
import { breadcrumbs, listMetadata } from '@/app/lib/seo';
import { pageListQuery, type PageAddress } from '@/app/utils/listQuery';
import { Metadata } from 'next';

interface PiecesPageProps {
  searchParams: PageAddress;
}

export async function generateMetadata({ searchParams }: PiecesPageProps): Promise<Metadata> {
  return {
    ...listMetadata(await pageListQuery(searchParams), {
      title: 'Raw - Unfiltered Emotions & Bold Outbursts',
      description:
        'Unfiltered emotions, bitter truths, and sharp outbursts. Short raw lines on heartbreak, anger and letting go, for anyone who has felt the same.',
      path: '/raw',
    }),
    keywords: ['raw', 'raw emotions', 'unfiltered', 'outbursts', 'emotions', 'bitter truths'],
  };
}

export default async function RawPage({ searchParams }: PiecesPageProps) {
  return (
    <SignedInHintProvider value={await getSignedInHint()}>
      <div className="relative w-full">
        <JsonLd graph={[breadcrumbs({ name: 'Raw', path: '/raw' })]} />
        <HeaderTitle
          title='RAW'
          subTitle='Unfiltered emotions, bitter truths, and sharp outbursts.'
          showAudioPlayer={false}
          actions={<RawRecycleBin />}
        />
        <FirstPieces identifier="RAW" searchParams={searchParams} />
      </div>
    </SignedInHintProvider>
  );
}