import { cache, Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import JsonLd from '@/app/components/seo/JsonLd';
import TaleDetail from '@/app/components/tales/TaleDetail';
import { TaleDetailSkeleton } from '@/app/components/ui/Loader';
import type { TaleWithNeighbours } from '@/app/actions/tales';
import {
  breadcrumbs,
  clip,
  clipHtml,
  pageMetadata,
  publisher,
  SITE_NAME,
  SITE_URL,
  taleImage,
} from '@/app/lib/seo';
import { getPageUser } from '@/app/lib/session';
import { getTaleWithNeighbours } from '@/app/lib/tales';
import type { Tale } from '@/app/types';
import { hiddenLabel } from '@/app/utils/hiddenLabel';

interface Props {
  params: Promise<{ id: string }>;
}

// The metadata and the page share one read per request. Null means there is no
// such tale for this reader; undefined means the read failed.
const loadTale = cache(async (id: string): Promise<TaleWithNeighbours | null | undefined> => {
  await connection();

  try {
    const result = await getTaleWithNeighbours(await getPageUser(), id);
    // Plain JSON, the same as the API sends.
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    console.error('Error loading tale for the page:', error);
    return undefined;
  }
});

/** The writer's own overview, or the first words of the tale. */
const describe = ({ description, content }: Tale) => clip(description) || clipHtml(content);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const result = await loadTale(id);
  if (result === undefined) return {};

  const tale = result?.[1];
  if (!tale) {
    return {
      title: 'Tale not found',
      description: 'The tale you are looking for could not be found.',
      robots: { index: false },
    };
  }

  const tags = tale.tags ?? [];
  const author = tale.author || SITE_NAME;

  return {
    ...pageMetadata({
      title: tale.title,
      description: describe(tale),
      path: `/tales/${tale._id}`,
      // Readers cannot see a hidden tale, and its picture is not drawn either.
      image: hiddenLabel(tale) ? undefined : taleImage(tale),
      article: { publishedTime: tale.createdAt, modifiedTime: tale.updatedAt, author, tags },
    }),
    keywords: tags,
    authors: [{ name: author }],
  };
}

/** The tale for search engines, with the way to it from the home page. */
function taleGraph(tale: Tale) {
  const url = `${SITE_URL}/tales/${tale._id}`;

  return [
    {
      '@type': ['Article', 'ShortStory'],
      '@id': `${url}#tale`,
      mainEntityOfPage: url,
      url,
      headline: tale.title,
      description: describe(tale),
      image: taleImage(tale).url,
      datePublished: tale.createdAt,
      dateModified: tale.updatedAt,
      author: tale.author ? { '@type': 'Person', name: tale.author } : { '@id': publisher['@id'] },
      publisher,
      inLanguage: 'en',
      isAccessibleForFree: true,
      ...(tale.tags?.length ? { keywords: tale.tags.join(', ') } : {}),
    },
    breadcrumbs({ name: 'Tales', path: '/tales' }, { name: tale.title, path: `/tales/${tale._id}` }),
  ];
}

async function LoadedTale({ id }: { id: string }) {
  const result = await loadTale(id);
  if (result === null) notFound();

  // After a failed read the query stays empty and the browser asks the API.
  const queryClient = new QueryClient();
  if (result) queryClient.setQueryData(['tales', id], result);

  const tale = result?.[1];

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {tale && !hiddenLabel(tale) && <JsonLd graph={taleGraph(tale)} />}
      <TaleDetail id={id} />
    </HydrationBoundary>
  );
}

export default async function TaleDetailPage({ params }: Props) {
  const { id } = await params;

  return (
    <div className="px-2 sm:px-4 py-4">
      <Suspense fallback={<TaleDetailSkeleton />}>
        <LoadedTale id={id} />
      </Suspense>
    </div>
  );
}
