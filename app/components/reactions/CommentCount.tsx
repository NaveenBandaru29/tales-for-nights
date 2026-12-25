'use client';

import { useState } from 'react';
import TalkBubble, { type CountMove } from './TalkBubble';

/** How the comment button and link look: the same size as the heart beside them. */
export const commentCountClass =
  'talk-button inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2 text-sm tabular-nums text-muted t-press t-press--icon hover:text-brass sm:h-8 sm:min-w-8';

export const commentCountLabel = (count = 0) =>
  count === 0 ? 'Comments' : `Comments, ${count.toLocaleString('en')}`;

/** The bubble and the number. They move when the number changes, never when the page loads. */
export default function CommentCount({ count = 0 }: { count?: number }) {
  const [last, setLast] = useState<{ count: number; moves: CountMove }>({ count, moves: null });
  if (last.count !== count) setLast({ count, moves: count > last.count ? 'up' : 'down' });

  return (
    <>
      <TalkBubble key={`bubble-${count}`} moves={last.moves} />
      <span className="min-w-[1ch] text-left" aria-hidden="true">
        {count > 0 && (
          <span key={count} className="like-count" data-moves={last.moves !== null} data-liked={last.moves === 'up'}>
            {count.toLocaleString('en')}
          </span>
        )}
      </span>
    </>
  );
}
