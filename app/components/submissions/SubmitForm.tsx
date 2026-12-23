'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Check } from 'lucide-react';
import Button from '@/app/components/ui/Button';
import { EditorSkeleton } from '@/app/components/ui/Loader';
import TextField, { TextAreaField } from '@/app/components/ui/TextField';
import { focusFirstError } from '@/app/utils/focusFirstError';
import { submissionLimits } from '@/app/utils/submissionRules';
import { plainText } from '@/app/utils/plainText';

// The editor needs the browser, so it is not rendered on the server.
const CustomEditor = dynamic(() => import('@/app/components/common/CustomEditor'), {
  ssr: false,
  loading: () => <EditorSkeleton />,
});

type Kind = 'tale' | 'raw' | 'charm';

const kinds: { value: Kind; label: string; hint: string }[] = [
  { value: 'tale', label: 'A tale', hint: 'A long story. It needs a title and an overview.' },
  { value: 'raw', label: 'A raw line', hint: 'Short and sharp. It needs a title.' },
  { value: 'charm', label: 'A charm', hint: 'A short line to say out loud.' },
];

const tagOptions = [
  'Sad Before Bed',
  'Alone Together',
  'Lost Letter',
  'Secret Diary',
  'Grief & Growth',
  'Love — Soft Chaos',
  'Thought Threads',
  'Slice of Life',
  'Life between Lines',
];

interface FormErrors {
  authorName?: string;
  authorEmail?: string;
  title?: string;
  description?: string;
  content?: string;
  rights?: string;
}

export default function SubmitForm() {
  const [kind, setKind] = useState<Kind>('tale');
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [rightsAccepted, setRightsAccepted] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  // Stays empty for people; see the hidden field in the form.
  const [website, setWebsite] = useState('');
  const [serverError, setServerError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);

  const errorRef = useRef<HTMLDivElement>(null);
  const sentRef = useRef<HTMLHeadingElement>(null);

  const needsTitle = kind !== 'charm';

  // The send button is at the end of a long page and the answer shows at its
  // start, so bring the answer into view.
  useEffect(() => {
    const note = sent ? sentRef.current : serverError ? errorRef.current : null;
    note?.scrollIntoView({ block: 'center' });
    note?.focus({ preventScroll: true });
  }, [sent, serverError]);

  const toggleTag = (tag: string) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]));
  };

  const validate = () => {
    const next: FormErrors = {};
    if (!authorName.trim()) next.authorName = 'Please write your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authorEmail.trim())) {
      next.authorEmail = 'Please write a valid email.';
    }
    if (needsTitle && !title.trim()) next.title = 'Please write a title.';
    if (kind === 'tale' && !description.trim()) next.description = 'Please write a short overview.';
    if (!plainText(content)) next.content = 'The page is still empty.';
    if (!rightsAccepted) next.rights = 'Please tick the line below.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError('');
    if (!validate()) {
      focusFirstError(event.currentTarget);
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind,
          authorName,
          authorEmail,
          title,
          description,
          content,
          tags,
          rightsAccepted,
          website,
        }),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        setServerError(result.error || 'Could not send your piece. Please try again.');
        return;
      }

      setSent(true);
    } catch {
      setServerError('Could not reach the server. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  if (sent) {
    return (
      <div className="surface p-7 text-center sm:p-10">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brass-soft text-brass">
          <Check size={22} />
        </span>
        <h2 ref={sentRef} tabIndex={-1} className="mt-5 font-display text-3xl text-ink outline-none!">Your words are with us.</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Thank you, {authorName.trim() || 'friend'}. We read every piece by hand. If we publish
          yours, it will carry your name.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/tales"
            className="btn-secondary inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium"
          >
            Read a tale
          </Link>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setSent(false);
              setTitle('');
              setDescription('');
              setContent('');
              setTags([]);
              setRightsAccepted(false);
            }}
          >
            Send another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      {serverError && (
        <div
          ref={errorRef}
          role="alert"
          tabIndex={-1}
          className="mb-6 rounded-[var(--radius-field)] border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          {serverError}
        </div>
      )}

      {/* A trap for spam scripts. It is off screen, out of the tab order and
          hidden from screen readers, so no person fills it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Leave this empty</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          data-1p-ignore
          data-lpignore="true"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="mb-8 grid gap-3 sm:grid-cols-3">
        {kinds.map((item) => {
          const selected = kind === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                setKind(item.value);
                setErrors({});
              }}
              aria-pressed={selected}
              className={`rounded-[var(--radius-card)] border p-4 text-left transition-colors duration-150 ${
                selected
                  ? 'border-brass bg-brass-soft'
                  : 'border-line bg-surface hover:border-ink/25'
              }`}
            >
              <span className={`block text-sm font-medium ${selected ? 'text-brass' : 'text-ink'}`}>
                {item.label}
              </span>
              <span className="mt-1.5 block text-xs leading-relaxed text-muted">{item.hint}</span>
            </button>
          );
        })}
      </div>

      <div className="surface p-5 sm:p-8">
        <div className="mb-8 grid gap-6 sm:grid-cols-2">
          <TextField
            id="authorName"
            label="Your name"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            autoComplete="name"
            maxLength={submissionLimits.authorName}
            placeholder="How we should sign it"
            error={errors.authorName}
          />
          <TextField
            id="authorEmail"
            label="Email"
            type="email"
            value={authorEmail}
            onChange={(e) => setAuthorEmail(e.target.value)}
            autoComplete="email"
            maxLength={submissionLimits.authorEmail}
            placeholder="you@example.com"
            hint="Only for our reply. Never shown."
            error={errors.authorEmail}
          />
        </div>

        {needsTitle && (
          <div className="mb-8">
            <label htmlFor="title" className="label">
              Title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoComplete="off"
              placeholder="Give it a name..."
              maxLength={submissionLimits.title}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'title-note' : undefined}
              className={`w-full border-0 border-b-2 bg-transparent pb-2 font-display text-2xl leading-tight text-ink outline-none transition-colors placeholder:text-muted/50 sm:text-4xl ${
                errors.title ? 'border-danger' : 'border-line focus:border-brass'
              }`}
            />
            {errors.title && <p id="title-note" className="mt-2 text-xs text-danger">{errors.title}</p>}
          </div>
        )}

        {kind === 'tale' && (
          <div className="mb-8">
            <TextAreaField
              id="description"
              label="Overview"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={submissionLimits.description}
              placeholder="One or two lines about the tale..."
              className="min-h-24 resize-y leading-relaxed"
              error={errors.description}
            />
          </div>
        )}

        <div className="mb-8">
          <span className="label">Your words</span>
          <div
            data-invalid={Boolean(errors.content)}
            className={`rounded-[var(--radius-card)] ${
              errors.content ? 'ring-1 ring-danger' : ''
            }`}
          >
            <CustomEditor
              content={content}
              setContent={(value) => {
                setContent(value);
                if (errors.content) setErrors((prev) => ({ ...prev, content: undefined }));
              }}
              placeholder="Write here..."
            />
          </div>
          {errors.content && <p className="mt-2 text-xs text-danger">{errors.content}</p>}
        </div>

        <div className="mb-8">
          <span className="label">Tags</span>
          <div className="flex flex-wrap gap-2">
            {tagOptions.map((tag) => {
              const selected = tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  aria-pressed={selected}
                  className={`min-h-11 rounded-full border px-3.5 py-1.5 text-xs transition-colors sm:min-h-0 sm:px-3 duration-150 ${
                    selected
                      ? 'border-brass bg-brass-soft text-brass'
                      : 'border-line bg-surface-2 text-muted hover:text-ink'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-line pt-6">
          <label htmlFor="rights" className="flex cursor-pointer items-start gap-3 text-sm">
            <input
              id="rights"
              type="checkbox"
              checked={rightsAccepted}
              aria-invalid={Boolean(errors.rights)}
              aria-describedby={errors.rights ? 'rights-note' : undefined}
              onChange={(e) => {
                setRightsAccepted(e.target.checked);
                if (errors.rights) setErrors((prev) => ({ ...prev, rights: undefined }));
              }}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--brass)]"
            />
            <span className="leading-relaxed text-ink">
              This is my own work, and I give Tales For Nights the right to publish it with my name.
            </span>
          </label>
          {errors.rights && <p id="rights-note" className="mt-2 text-xs text-danger">{errors.rights}</p>}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted">Up to 3 pieces a day. We read every one.</p>
            <Button
              type="submit"
              variant="primary"
              disabled={isSending}
              className="w-full sm:w-auto sm:px-8"
            >
              {isSending ? 'Sending...' : 'Send for review'}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
