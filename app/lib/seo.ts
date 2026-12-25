import type { Metadata } from 'next';
import { cardText } from '@/app/utils/cardText';
import { textParagraphs } from '@/app/utils/plainText';

// What search engines and link previews get told about the site.

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://tales-for-nights.vercel.app'
).replace(/\/+$/, '');
export const SITE_NAME = 'Tales For Nights';
export const SITE_TITLE = `${SITE_NAME} - Stories of Love, Loss & Heartache`;

/** The picture of a shared link. */
export const SHARE_IMAGE = {
  url: `${SITE_URL}/share-card.png`,
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}: stories for the hours after midnight`,
  type: 'image/png',
};

/**
 * The picture of a shared tale, with its title on it. The address changes with
 * each edit, because apps keep the picture of an address for a long time.
 */
export const taleImage = ({ _id, title, updatedAt }: { _id: string; title: string; updatedAt: string }) =>
  cardText(title)
    ? {
        ...SHARE_IMAGE,
        url: `${SITE_URL}/tales/${_id}/preview.png?v=${new Date(updatedAt).getTime() || 0}`,
        alt: `${title}, a tale on ${SITE_NAME}`,
      }
    : SHARE_IMAGE;

/** Google shows about this many letters of a description. */
const MAX_DESCRIPTION = 160;

/** Text cut at a word, so a description never ends in half of one. */
export function clip(text: string, max = MAX_DESCRIPTION) {
  const line = text.replace(/\s+/g, ' ').trim();
  if (line.length <= max) return line;
  return `${line.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

/** The start of a piece of editor HTML as a description. */
export const clipHtml = (html: string) => clip(textParagraphs(html).join(' '));

interface PageSeo {
  title: string;
  description: string;
  /** The one address of the page, such as `/tales`. */
  path: string;
  /** Set for the home page: the title already has the site name. */
  isFullTitle?: boolean;
  /** The picture of the link, when the page has its own. */
  image?: typeof SHARE_IMAGE;
  article?: { publishedTime: string; modifiedTime: string; author: string; tags: string[] };
}

/**
 * Title, description, canonical address and link preview of a public page. A page
 * replaces the whole `openGraph` of the layout, so all of it is written here.
 */
export function pageMetadata({ title, description, path, isFullTitle, image = SHARE_IMAGE, article }: PageSeo): Metadata {
  const url = `${SITE_URL}${path === '/' ? '' : path}`;
  const shared = {
    siteName: SITE_NAME,
    locale: 'en_US',
    url,
    title,
    description,
    images: [image],
  };

  return {
    title: isFullTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: article
      ? {
          ...shared,
          type: 'article',
          publishedTime: article.publishedTime,
          modifiedTime: article.modifiedTime,
          authors: [article.author],
          tags: article.tags,
        }
      : { ...shared, type: 'website' },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

/** The same for one page of a list. Search results stay out of Google. */
export function listMetadata(
  { query, page }: { query: string; page: number },
  { title, path, ...rest }: Omit<PageSeo, 'isFullTitle' | 'article'>
): Metadata {
  if (query) {
    return {
      ...pageMetadata({ ...rest, title, path }),
      alternates: {},
      robots: { index: false, follow: true },
    };
  }

  return page > 1
    ? pageMetadata({ ...rest, title: `${title} - Page ${page}`, path: `${path}?page=${page}` })
    : pageMetadata({ ...rest, title, path });
}

/** The way from the home page to this one, for the line above a Google result. */
export function breadcrumbs(...steps: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '' }, ...steps].map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: `${SITE_URL}${path}`,
    })),
  };
}

/** The site as the publisher of its pages. */
export const publisher = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/TFN_LOGO.png`, width: 678, height: 648 },
};
