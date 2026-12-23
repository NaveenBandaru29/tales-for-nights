'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Check } from 'lucide-react';
import Button from '@/app/components/ui/Button';
import { plainText } from '@/app/utils/plainText';

// The editor needs the browser, so it is not rendered on the server.
const CustomEditor = dynamic(() => import('@/app/components/common/CustomEditor'), {
  ssr: false,
  loading: () => <div className="h-48 rounded-xl border border-line bg-surface" />,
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
  const [serverError, setServerError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);

  const needsTitle = kind !== 'charm';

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

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setServerError('');
    if (!validate()) return;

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
        <h2 className="mt-5 font-display text-3xl text-ink">Your words are with us.</h2>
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
        <div className="mb-6 rounded-[var(--radius-field)] border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          {serverError}
        </div>
      )}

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
          <div>
            <label htmlFor="authorName" className="label">
              Your name
            </label>
            <input
              id="authorName"
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              autoComplete="name"
              placeholder="How we should sign it"
              className={`field ${errors.authorName ? 'border-danger' : ''}`}
            />
            {errors.authorName && <p className="mt-2 text-xs text-danger">{errors.authorName}</p>}
          </div>

          <div>
            <label htmlFor="authorEmail" className="label">
              Email
            </label>
            <input
              id="authorEmail"
              type="email"
              value={authorEmail}
              onChange={(e) => setAuthorEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              className={`field ${errors.authorEmail ? 'border-danger' : ''}`}
            />
            <p className="mt-2 text-xs text-muted">Only for our reply. Never shown.</p>
            {errors.authorEmail && <p className="mt-1 text-xs text-danger">{errors.authorEmail}</p>}
          </div>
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
              className={`w-full border-0 border-b-2 bg-transparent pb-2 font-display text-2xl leading-tight text-ink outline-none transition-colors placeholder:text-muted/50 sm:text-4xl ${
                errors.title ? 'border-danger' : 'border-line focus:border-brass'
              }`}
            />
            {errors.title && <p className="mt-2 text-xs text-danger">{errors.title}</p>}
          </div>
        )}

        {kind === 'tale' && (
          <div className="mb-8">
            <label htmlFor="description" className="label">
              Overview
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="One or two lines about the tale..."
              className={`field min-h-24 resize-y leading-relaxed ${
                errors.description ? 'border-danger' : ''
              }`}
            />
            {errors.description && (
              <p className="mt-2 text-xs text-danger">{errors.description}</p>
            )}
          </div>
        )}

        <div className="mb-8">
          <span className="label">Your words</span>
          <div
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
                  className={`rounded-full border px-3 py-1.5 text-xs transition-colors duration-150 ${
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
          {errors.rights && <p className="mt-2 text-xs text-danger">{errors.rights}</p>}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted">One piece per day. We read every one.</p>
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
