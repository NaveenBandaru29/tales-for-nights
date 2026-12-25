'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import type { Raw } from '@/app/types/Raw';
import CommentCount, { commentCountClass, commentCountLabel } from './CommentCount';

const CommentsDialog = dynamic(() => import('./CommentsDialog'), { ssr: false });

interface CommentsButtonProps {
  kind: 'raw' | 'charm';
  piece: Raw;
}

/** The number of comments. It opens them in a pop-up over the list. */
export default function CommentsButton({ kind, piece }: CommentsButtonProps) {
  const [open, setOpen] = useState(false);
  // The pop-up is there from the first time on, so it can fade out when it closes.
  const [wasOpened, setWasOpened] = useState(false);
  // While the pop-up covers the list, the number behind it waits. It moves when it can be seen.
  const [heldCount, setHeldCount] = useState<number>();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={commentCountLabel(piece.commentCount)}
        onClick={() => {
          setWasOpened(true);
          setHeldCount(piece.commentCount ?? 0);
          setOpen(true);
        }}
        className={commentCountClass}
      >
        <CommentCount count={heldCount ?? piece.commentCount} />
      </button>
      {wasOpened && (
        <CommentsDialog
          kind={kind}
          piece={piece}
          open={open}
          onClose={() => {
            setOpen(false);
            setHeldCount(undefined);
          }}
        />
      )}
    </>
  );
}
