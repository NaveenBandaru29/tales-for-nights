import LinkButton from '@/app/components/ui/LinkButton';
import { Metadata } from 'next';
import JsonLd from '@/app/components/seo/JsonLd';
import ChapterProgressRail from '@/app/components/landing/ChapterProgressRail';
import SmoothScrollProvider from '@/app/components/landing/SmoothScrollProvider';
import StardustScrollPath from '@/app/components/landing/StardustScrollPath';
import StorySection from '@/app/components/landing/StorySection';
import StoryVisual from '@/app/components/landing/StoryVisual';
import '@/app/components/landing/landing.css';
import { pageMetadata, publisher, SITE_NAME, SITE_TITLE, SITE_URL } from '@/app/lib/seo';

const sections = [
  {
    id: 'tales',
    href: '/tales',
    title: 'Tales',
    description: 'Long stories of love, loss, and the pain that never really fades.',
    visualAlt: 'An open storybook with a small castle, a sailing ship and a ribbon of stardust',
    visualSide: 'left',
  },
  {
    id: 'charm',
    href: '/charm',
    title: 'Charm',
    description: 'Short lines to say out loud, written to win a heart.',
    visualAlt: 'A rose inside a heart of stars, with hanging lanterns around it',
    visualSide: 'right',
  },
  {
    id: 'raw',
    href: '/raw',
    title: 'Raw',
    description: 'Raw confessions written in the quiet hours after midnight.',
    visualAlt: 'A feather quill writing stardust over clouds where small stars sleep',
    visualSide: 'left',
  },
] as const;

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
    <SmoothScrollProvider>
      <JsonLd graph={[website, publisher]} />
      <div className="landing">
        <StardustScrollPath />

        <div className="relative z-10 flex flex-col">
          <section
            id="hero"
            tabIndex={-1}
            className="grid items-center gap-10 pb-16 pt-6 outline-none! sm:pt-10 md:min-h-[36rem] md:grid-cols-[1fr_1.12fr] md:gap-6 md:pb-28"
          >
            <div>
              <p className="rise eyebrow">Tales for nights</p>
              <h1
                className="rise mt-5 font-display text-5xl leading-[1.04] text-ink sm:text-6xl md:text-5xl lg:text-[4.1rem] xl:text-[4.6rem]"
                style={{ animationDelay: '60ms' }}
              >
                Stories for the hours after midnight.
              </h1>
              <p
                className="rise mt-6 max-w-md text-base leading-relaxed text-muted sm:text-lg"
                style={{ animationDelay: '120ms' }}
              >
                A quiet shelf of long tales, raw confessions, and small charms.
                Nothing loud. Read slowly.
              </p>
              <div
                className="rise mt-9 flex flex-wrap items-center gap-3"
                style={{ animationDelay: '180ms' }}
              >
                <LinkButton href="/tales" variant="primary" className="landing-cta">
                  Start reading
                </LinkButton>
                <LinkButton href="/charm" variant="secondary" className="landing-cta">
                  Read a charm
                </LinkButton>
              </div>
            </div>

            <div className="hero-visual">
              <StoryVisual
                name="hero"
                alt="A crescent moon in round glasses reads an open book to a crowd of little stars"
                isFirst
              />
            </div>
          </section>

          {sections.map((section) => (
            <StorySection key={section.id} {...section} />
          ))}

          <p className="border-t border-line pt-14 font-display text-2xl italic text-muted">
            I walk, I weep, I write.
          </p>
        </div>
      </div>
      <ChapterProgressRail />
    </SmoothScrollProvider>
  );
}
