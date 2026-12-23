import CharmRecycleBin from '@/app/components/charm/CharmRecycleBin'
import HeaderTitle from '@/app/components/common/HeaderTitle'
import FirstPieces from '@/app/components/raw/FirstPieces'
import JsonLd from '@/app/components/seo/JsonLd'
import { breadcrumbs, listMetadata } from '@/app/lib/seo'
import { pageListQuery, type PageAddress } from '@/app/utils/listQuery'
import { Metadata } from 'next'
import React from 'react'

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

const CharmPage = ({ searchParams }: PiecesPageProps) => {
  return (
    <div className="relative w-full transition-all duration-300">
      {/* <div className='flex gap-4 justify-between items-center mb-2 md:mb-4'>
        <div className='flex flex-col'>
          <h1 className="text-3xl font-extrabold tracking-tight dark:text-gray-100">Charm</h1>
          <p className='text-sm font-mono text-gray-500 dark:text-gray-400 mt-1'>
            Playful words and sweet nothings — little lines to win her heart.
          </p>
        </div>
        <AudioPlayer source={"/theme.mp3"} />
      </div> */}
      <JsonLd graph={[breadcrumbs({ name: 'Charm', path: '/charm' })]} />
      <HeaderTitle
        title='Charm'
        subTitle='Playful words and sweet nothings — little lines to win her heart.'
        actions={<CharmRecycleBin />}
      />
      <FirstPieces identifier="CHARM" searchParams={searchParams} />
    </div>
  )
}

export default CharmPage
