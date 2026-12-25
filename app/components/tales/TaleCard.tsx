'use client';

import Link from 'next/link';
import { Tale } from '../../types';
import { hiddenLabel } from '@/app/utils/hiddenLabel';
import { useCurrentUser } from '@/app/hooks/useCurrentUser';
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import { Pencil } from 'lucide-react';
import IconButton from '@/app/components/ui/IconButton';
import CommentCount, { commentCountClass, commentCountLabel } from '@/app/components/reactions/CommentCount';
import LikeButton from '@/app/components/reactions/LikeButton';
import { TrashIcon } from '@/app/components/ui/MotionIcons';
import LocalDate from '@/app/components/ui/LocalDate';

interface TaleCardProps {
  tale: Tale;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function TaleCard({ tale, onEdit, onDelete }: TaleCardProps) {
  const isManager = useCurrentUser().canManage(tale);
  // Only an admin gets such a tale in the list.
  const hidden = hiddenLabel(tale);

  return (
    <div className="group h-full">
      <div
        className={`
          t-lift relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface
          group-hover:border-brass/40
          ${!isManager && "select-none"}
        `}
      >
        <Link
          href={`/tales/${tale._id}`}
          // The link covers the whole card. The buttons lie above it.
          className="flex flex-1 flex-col rounded-xl p-6 -outline-offset-2! before:absolute before:inset-0"
        >
          <span className="text-[11px] tracking-[0.14em] text-muted">
            <LocalDate date={tale.createdAt} />
            {hidden && <span className="ml-3 text-brass">{hidden}</span>}
          </span>

          <h2 className="mt-3 font-display text-2xl leading-snug text-ink t-colors group-hover:text-brass">
            {tale.title}
          </h2>
          {tale.author && <p className="mt-2 truncate text-xs text-muted">By {tale.author}</p>}

          <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
            {tale.description}
          </p>
        </Link>

        <div className="mx-6 flex items-center justify-between gap-3 border-t border-line py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {tale.tags?.slice(0, 3).map((tagLabel: string, index: number) => (
              <span className="chip" key={tagLabel + index}>
                {tagLabel}
              </span>
            ))}
            {tale.tags && tale.tags.length > 3 && (
              <span className="text-[11px] text-muted">+{tale.tags.length - 3}</span>
            )}
          </div>
          {!hidden && (
            <div className="relative -mr-2 flex shrink-0">
              <LikeButton kind="tale" piece={tale} />
              {Boolean(tale.commentCount) && (
                <Link
                  href={`/tales/${tale._id}#comments`}
                  aria-label={commentCountLabel(tale.commentCount)}
                  className={commentCountClass}
                >
                  <CommentCount count={tale.commentCount} />
                </Link>
              )}
            </div>
          )}
        </div>

        {isManager && (onEdit || onDelete) && (
          <div className="absolute right-2 top-2 flex items-center gap-1 transition-opacity duration-(--press-hover-out) group-hover:duration-(--press-hover-in) [@media(hover:hover)]:sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
            {onEdit && (
              <CustomTooltip title="Edit Tale" placement="top" arrow>
                <IconButton
                  type="button"
                  aria-label="Edit tale"
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit(); }}
                  size="sm" variant="outline"
                >
                  <Pencil size={16} />
                </IconButton>
              </CustomTooltip>
            )}

            {onDelete && (
              <CustomTooltip title="Delete Tale" placement="top" arrow>
                <IconButton
                  type="button"
                  aria-label="Delete tale"
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(); }}
                  size="sm" variant="outline-danger"
                >
                  <TrashIcon size={16} />
                </IconButton>
              </CustomTooltip>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
