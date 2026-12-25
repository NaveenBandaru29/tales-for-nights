import CharmRecycleBin from '@/app/components/charm/CharmRecycleBin'
import HeaderTitle from '@/app/components/common/HeaderTitle'
import { SignedInHintProvider } from '@/app/context/SignedInHint';
import { getSignedInHint } from '@/app/lib/session';
import FirstPieces from '@/app/components/raw/FirstPieces'
import JsonLd from '@/app/components/seo/JsonLd'
import { breadcrumbs, listMetadata } from '@/app/lib/seo'
import { pageListQuery, type PageAddress } from '@/app/utils/listQuery'
import { Metadata } from 'next'

interface PiecesPageProps {
  searchParams: PageAddress;
}

export async function generateMetadata({ searchParams }: PiecesPageProps): Promise<Metadata> {
  return {
    ...listMetadata(await pageListQuery(searchParams), {
      title: 'Charm - Playful Words & Sweet Nothings',
      description:
        'Playful words and sweet nothings: little romantic lines and gentle flirts to win a heart. Read one, keep it as an image, or say it out loud.',
      path: '/charm',
    }),
    keywords: ['charm', 'romantic', 'pickup lines', 'flirt', 'sweet nothings', 'love lines'],
  };
}

const CharmPage = async ({ searchParams }: PiecesPageProps) => {
  return (
    <SignedInHintProvider value={await getSignedInHint()}>
      <div className="relative w-full">
        <JsonLd graph={[breadcrumbs({ name: 'Charm', path: '/charm' })]} />
        <HeaderTitle
          title='Charm'
          subTitle='Playful words and sweet nothings — little lines to win her heart.'
          actions={<CharmRecycleBin />}
        />
        <FirstPieces identifier="CHARM" searchParams={searchParams} />
      </div>
    </SignedInHintProvider>
  )
}

export default CharmPage
