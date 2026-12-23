import type { Metadata } from 'next';
import JsonLd from '@/app/components/seo/JsonLd';
import { breadcrumbs, pageMetadata } from '@/app/lib/seo';
import SubmitForm from '@/app/components/submissions/SubmitForm';

export const metadata: Metadata = pageMetadata({
  title: 'Send Your Words - Submit a Story or Line',
  description:
    'Send a tale, a raw line or a charm to Tales For Nights. No account needed. We read every piece by hand.',
  path: '/submit',
});

export default function SubmitPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <JsonLd graph={[breadcrumbs({ name: 'Send your words', path: '/submit' })]} />
      <div className="mb-10 flex flex-col gap-3 border-b border-line pb-7">
        <p className="eyebrow">Submissions</p>
        <h1 className="font-display text-4xl leading-[1.05] text-ink sm:text-6xl">
          Send us your words
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          A tale, a raw line, a charm. No account needed. If we publish your piece, it will carry
          your name.
        </p>
      </div>

      <SubmitForm />
    </div>
  );
}
