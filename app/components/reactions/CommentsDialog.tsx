'use client';

import Link from 'next/link';
import { useMediaQuery, useTheme } from '@mui/material';
import AppDialog from '@/app/components/ui/AppDialog';
import LoadError from '@/app/components/ui/LoadError';
import { PieceCommentsSkeleton } from '@/app/components/ui/Loader';
import type { AnyPiece } from '@/app/hooks/queries/usePieceQuery';
import type { PieceKind } from '@/app/types';
import { readableText } from '@/app/utils/plainText';
import Comments from './Comments';
import LikeButton from './LikeButton';

interface CommentsDialogProps {
  kind: PieceKind;
  /** Undefined while it loads. */
  piece: AnyPiece | undefined;
  open: boolean;
  onClose: () => void;
  /** Set when the piece could not load. */
  onRetry?: () => unknown;
  /** The main comment to go to, with its replies open. */
  threadId?: string;
}

/** The comments of one piece, over the page that lists it. */
export default function CommentsDialog({ kind, piece, open, onClose, onRetry, threadId }: CommentsDialogProps) {
  const isPhone = useMediaQuery(useTheme().breakpoints.down('sm'));

  return (
    <AppDialog
      open={open}
      onClose={onClose}
      title="Comments"
      fullScreen={isPhone}
      // A tap beside the pop-up is easy to make while writing.
      closeOnOutsideClick={false}
    >
      <div className="overflow-y-auto overscroll-contain px-5 pb-6 sm:px-6">
        {piece ? (
          <>
            <div className="mb-5 border-l-2 border-brass pl-4">
              <p className="line-clamp-5 whitespace-pre-line break-words font-display text-lg leading-relaxed text-ink">
                {kind === 'tale' ? (
                  <Link href={`/tales/${piece._id}`} className="t-colors hover:text-brass">{piece.title}</Link>
                ) : (
                  readableText(piece.content)
                )}
              </p>
              <div className="mt-1 flex items-center justify-between gap-3">
                <p className="min-w-0 truncate text-xs text-muted">{piece.author && `By ${piece.author}`}</p>
                <LikeButton kind={kind} piece={piece} />
              </div>
            </div>
            <Comments kind={kind} pieceId={piece._id} threadId={threadId} />
          </>
        ) : onRetry ? (
          <LoadError title="Failed to load this piece." onRetry={onRetry} />
        ) : (
          <PieceCommentsSkeleton />
        )}
      </div>
    </AppDialog>
  );
}
