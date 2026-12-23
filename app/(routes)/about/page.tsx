import type { Metadata } from 'next';
import Link from 'next/link';
import HeaderTitle from '@/app/components/common/HeaderTitle';
import JsonLd from '@/app/components/seo/JsonLd';
import LinkButton from '@/app/components/ui/LinkButton';
import { breadcrumbs, pageMetadata } from '@/app/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'About - Stories for After Midnight',
  description:
    'Tales For Nights is a small shelf of stories, charms, and raw lines about love, loss, and the hours after midnight.',
  path: '/about',
});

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

export default function AboutPage() {
  return (
    <>
      <JsonLd graph={[breadcrumbs({ name: 'About', path: '/about' })]} />
      <HeaderTitle
        title="About"
        subTitle="A quiet shelf of stories, kept for the hours after midnight."
        showAudioPlayer={false}
      />

      <div className="max-w-2xl">
        <p className="text-base leading-relaxed text-ink">
          Tales For Nights is a small place to read. It holds long tales, short
          charms, and raw lines. Some of them are soft. Some of them are sharp.
          All of them are written to be read slowly.
        </p>

        <p className="mt-5 text-base leading-relaxed text-muted">
          The stories are about love, loss, and the pain that never really
          fades. They are not meant to be read fast. Take one, sit down, and let
          it stay with you for a while.
        </p>

        <p className="mt-5 text-base leading-relaxed text-muted">
          Every piece can be saved as an image, so you can keep a line you like
          or send it to someone. Nothing here is loud.
        </p>

        <p className="mt-5 text-base leading-relaxed text-muted">
          If you have words of your own,{' '}
          <Link href="/submit" className="text-brass underline underline-offset-4">
            send them to us
          </Link>
          . You do not need an account, and every piece is read by hand.
        </p>

        <p className="mt-8 font-display text-xl italic text-ink">
          I walk, I weep, I write.
        </p>
      </div>

      <section className="mt-14 grid gap-4 border-t border-line pt-8 sm:grid-cols-3 sm:pt-10">
        {sections.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="surface group flex flex-col justify-between gap-6 p-5 transition-colors duration-200 hover:bg-surface-2"
          >
            <div>
              <h2 className="font-display text-xl text-ink">{section.title}</h2>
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

      <div className="mt-10">
        <LinkButton href="/tales" variant="primary">
          Start reading
        </LinkButton>
      </div>
    </>
  );
}
