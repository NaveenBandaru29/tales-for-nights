'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { Send } from 'lucide-react';
import Button from '@/app/components/ui/Button';
import { usePostCommentMutation } from '@/app/hooks/mutations/useCommentMutation';
import { useCurrentUser } from '@/app/hooks/useCurrentUser';
import type { PieceComment, PieceKind } from '@/app/types';
import { cleanComment, COMMENT_LIMIT, commentError, commentLength } from '@/app/utils/commentRules';

/** From here on the form shows how much room is left. */
const COUNT_FROM = COMMENT_LIMIT - 100;

// Words that were not sent yet, by place. They stay when the form closes.
const drafts = new Map<string, string>();

interface CommentFormProps {
  kind: PieceKind;
  pieceId: string;
  /** The comment to answer. Without it, the form adds a main comment. */
  replyTo?: Pick<PieceComment, '_id' | 'name'>;
  onPosted?: (comment: PieceComment) => void;
  onCancel?: () => void;
}

export default function CommentForm({ kind, pieceId, replyTo, onPosted, onCancel }: CommentFormProps) {
  const { user } = useCurrentUser();
  const place = `${user?.id}:${kind}:${pieceId}:${replyTo?._id ?? ''}`;
  const [text, setText] = useState(() => drafts.get(place) ?? '');
  const [error, setError] = useState<string | null>(null);
  // Each one plays its motion again, also when the words of the error stay the same.
  const [failures, setFailures] = useState(0);
  const [flights, setFlights] = useState(0);
  const { mutateAsync: post, isPending } = usePostCommentMutation(kind, pieceId);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const id = useId();

  const isReply = Boolean(replyTo);
  // Someone who taps Reply wants to write next.
  useEffect(() => {
    if (isReply) fieldRef.current?.focus();
  }, [isReply]);

  const change = (value: string) => {
    setText(value);
    setError(null);
    if (value) drafts.set(place, value);
    else drafts.delete(place);
  };

  const fail = (message: string) => {
    setError(message);
    setFailures((count) => count + 1);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isPending) return;

    const cleaned = cleanComment(text);
    const problem = commentError(cleaned);
    if (problem) {
      fail(problem);
      fieldRef.current?.focus();
      return;
    }

    setFlights((count) => count + 1);
    try {
      const { data } = await post({ text: cleaned, replyTo: replyTo?._id });
      change('');
      onPosted?.(data);
    } catch (failure) {
      // The words stay in the box, so nothing has to be written again.
      fail(failure instanceof Error ? failure.message : 'Could not post your comment.');
    }
  };

  const label = replyTo ? `Reply to ${replyTo.name ?? 'A member'}` : 'Write a comment';
  const length = commentLength(text);
  // The same rule as the API: a login name is never shown to readers.
  const shownName = user?.name && user.name.trim().toLowerCase() !== user.username.toLowerCase() ? user.name : null;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor={id} className="sr-only">{label}</label>
      <textarea
        ref={fieldRef}
        id={id}
        rows={2}
        value={text}
        onChange={(event) => change(event.target.value)}
        placeholder={`${label}…`}
        readOnly={isPending}
        aria-invalid={Boolean(error)}
        aria-describedby={`${id}-note`}
        // 16px on phones: with less, an iPhone zooms in on the field.
        className={`field block max-h-60 min-h-20 resize-none text-base! [field-sizing:content] sm:text-sm! ${error ? 'border-danger' : ''}`}
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div id={`${id}-note`} className="min-w-0 text-xs text-muted">
          {error ? (
            <p key={failures} role="alert" className="t-shake text-danger">{error}</p>
          ) : length > COUNT_FROM ? (
            <p className={`tabular-nums ${length > COMMENT_LIMIT ? 'text-danger' : ''}`}>
              {length.toLocaleString('en')} of {COMMENT_LIMIT.toLocaleString('en')}
            </p>
          ) : shownName ? (
            <p className="break-words">Posting as {shownName}</p>
          ) : (
            <p>
              Posting as “A member”.{' '}
              <Link href="/account" className="text-brass underline underline-offset-4">Add your name</Link>
            </p>
          )}
        </div>
        <div className="ml-auto flex gap-2">
          {onCancel && (
            <Button type="button" size="sm" variant="ghost" onClick={onCancel} disabled={isPending}>Cancel</Button>
          )}
          <Button type="submit" size="sm" variant="primary" disabled={isPending}>
            <Send key={flights} size={14} className="send-plane" data-flies={flights > 0} aria-hidden="true" />
            {isPending ? 'Posting…' : 'Post'}
          </Button>
        </div>
      </div>
    </form>
  );
}
