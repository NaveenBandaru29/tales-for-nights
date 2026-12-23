import Link from 'next/link';
import LinkButton from '@/app/components/ui/LinkButton';
import { Metadata } from 'next';
import JsonLd from '@/app/components/seo/JsonLd';
import { pageMetadata, publisher, SITE_NAME, SITE_TITLE, SITE_URL } from '@/app/lib/seo';

const sections = [
  {
    href: '/tales',
    title: 'Tales',
    description: 'Long stories of love, loss, and the pain that never really fades.',
  },
  {
    href: '/charm',
    title: 'Charm',
    description: 'Short lines to say out loud, written to win a heart.',
  },
  {
    href: '/raw',
    title: 'Venom',
    description: 'Unfiltered emotions, bitter truths, and sharp outbursts.',
  },
];

export const metadata: Metadata = {
  ...pageMetadata({
    title: SITE_TITLE,
    description:
      'Read original stories of love, loss and heartache, short romantic lines and raw confessions. A quiet place for sad, emotional reading at night.',
    path: '/',
    isFullTitle: true,
  }),
  keywords: ['stories', 'tales', 'emotional stories', 'love stories', 'sad stories', 'heartache'],
};

const website = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: 'en',
  publisher: { '@id': publisher['@id'] },
};

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <JsonLd graph={[website, publisher]} />
      <section className="flex min-h-[58vh] flex-col justify-center py-6 sm:py-12">
        <p className="rise eyebrow">Tales for nights</p>
        <h1
          className="rise mt-5 max-w-3xl font-display text-5xl leading-[1.02] text-ink sm:text-7xl"
          style={{ animationDelay: '60ms' }}
        >
          Stories for the hours after midnight.
        </h1>
        <p
          className="rise mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
          style={{ animationDelay: '120ms' }}
        >
          A quiet shelf of long tales, raw confessions, and small charms.
          Nothing loud. Read slowly.
        </p>
        <div
          className="rise mt-9 flex flex-wrap items-center gap-3"
          style={{ animationDelay: '180ms' }}
        >
          <LinkButton href="/tales" variant="primary">
            Start reading
          </LinkButton>
          <LinkButton href="/charm" variant="secondary">
            Read a charm
          </LinkButton>
        </div>
      </section>

      <section className="grid gap-4 border-t border-line pt-8 sm:grid-cols-3 sm:pt-10">
        {sections.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="surface group flex flex-col justify-between gap-8 p-6 transition-colors duration-200 hover:bg-surface-2"
          >
            <div>
              <h2 className="font-display text-2xl text-ink">{section.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {section.description}
              </p>
            </div>
            <span className="text-xs uppercase tracking-[0.16em] text-brass">
              Open
            </span>
          </Link>
        ))}
      </section>

      <p className="mt-16 font-display text-xl italic text-muted sm:mt-20">
        I walk, I weep, I write.
      </p>
    </div>
  );
}
