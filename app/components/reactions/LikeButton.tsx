'use client';

import { useState, type CSSProperties } from 'react';
import { Heart } from 'lucide-react';
import { useLikeMutation } from '@/app/hooks/mutations/useLikeMutation';
import type { PieceKind, Reactions } from '@/app/types';

const SPARKS = [0, 1, 2, 3, 4, 5, 6];

interface LikeButtonProps {
  kind: PieceKind;
  piece: Partial<Reactions> & { _id: string };
  className?: string;
}

/** A heart with the number of likes. Works for guests too. */
export default function LikeButton({ kind, piece, className = '' }: LikeButtonProps) {
  const { mutate: like } = useLikeMutation();
  // What the last tap asked for. Null until then, so nothing moves when the page loads.
  const [asked, setAsked] = useState<boolean | null>(null);
  const liked = Boolean(piece.liked);
  const count = piece.likeCount ?? 0;
  const moves = asked === liked;

  const handleClick = () => {
    setAsked(!liked);
    like({ kind, id: piece._id, liked: !liked });
  };

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={count === 0 ? 'Like' : `Like, ${count} ${count === 1 ? 'like' : 'likes'}`}
      onClick={handleClick}
      // On phones it is 44px, large enough for a finger.
      className={`inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2 text-sm tabular-nums t-press t-press--icon hover:text-brass sm:h-8 sm:min-w-8 ${liked ? 'text-brass' : 'text-muted'} ${className}`}
    >
      {/* The new key starts the motion again, also in the middle of the last one. */}
      <span
        key={String(liked)}
        className="like-heart"
        data-liked={liked}
        data-moves={moves}
        aria-hidden="true"
      >
        <Heart size={18} className="like-heart__line" />
        <Heart size={18} fill="currentColor" className="like-heart__fill" />
        {moves && liked && (
          <>
            <span className="like-heart__ring" />
            {SPARKS.map((spark) => (
              <span
                key={spark}
                className="like-heart__spark"
                style={{ '--turn': `${(spark * 360) / SPARKS.length}deg` } as CSSProperties}
              />
            ))}
          </>
        )}
      </span>
      {/* Without a number its place stays free, so the heart does not jump on the first like. */}
      <span className="min-w-[1ch] text-left" aria-hidden="true">
        {count > 0 && (
          <span key={count} className="like-count" data-moves={moves} data-liked={liked}>
            {count.toLocaleString('en')}
          </span>
        )}
      </span>
    </button>
  );
}
