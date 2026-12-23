import HeaderTitle from '@/app/components/common/HeaderTitle';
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
      title: 'Venom - Unfiltered Emotions & Bold Outbursts',
      description:
        'Unfiltered emotions, bitter truths, and sharp outbursts. Short raw lines on heartbreak, anger and letting go, for anyone who has felt the same.',
      path: '/raw',
    }),
    keywords: ['venom', 'raw emotions', 'unfiltered', 'outbursts', 'emotions', 'bitter truths'],
  };
}

export default function RawPage({ searchParams }: PiecesPageProps) {
  return (
    <div className="relative w-full transition-all duration-300">
      {/* <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between mb-8">
        <div className="sm:mb-0">
          <h1 className="text-3xl font-extrabold tracking-tight dark:text-gray-100">
            RAW
          </h1>
          <p className="text-sm font-mono text-gray-500 dark:text-gray-400 mt-1">
            Unfiltered emotions, bitter truths, and sharp outbursts.
          </p>
        </div>
      </div> */}
      <JsonLd graph={[breadcrumbs({ name: 'Venom', path: '/raw' })]} />
      <HeaderTitle
        title='RAW'
        subTitle='Unfiltered emotions, bitter truths, and sharp outbursts.'
        showAudioPlayer={false}
        actions={<RawRecycleBin />}
      />
      <FirstPieces identifier="RAW" searchParams={searchParams} />
    </div>
  );
}