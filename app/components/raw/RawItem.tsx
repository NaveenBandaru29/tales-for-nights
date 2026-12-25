"use client";

import { useState } from "react";
import { Raw } from "@/app/types/Raw";
import { useHydrated } from "@/app/hooks/useHydrated";
import { hiddenLabel } from "@/app/utils/hiddenLabel";
import EditorTextReadOnly from "../common/CustomEditor/EditorTextReadOnly";
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import { Pencil } from 'lucide-react';
import { motion } from "framer-motion";
import { contentEnter } from "@/app/utils/motion";
import LocalDate from '@/app/components/ui/LocalDate';
import IconButton from '@/app/components/ui/IconButton';
import CommentsButton from '@/app/components/reactions/CommentsButton';
import LikeButton from '@/app/components/reactions/LikeButton';
import { PinIcon, TrashIcon, type IconMove } from '@/app/components/ui/MotionIcons';
import QuoteCardButton from '@/app/components/ui/QuoteCardButton';

interface RawItemProps {
  kind: 'raw' | 'charm';
  raw: Raw;
  /** The reader is the owner or an admin. */
  canManage: boolean;
  /** The buttons may show after the sign-in check. Their room is there from the start, so nothing moves. */
  keepsRoom: boolean;
  /** Its place in the list, from 0. */
  place: number;
  onEdit?: () => void,
  onDelete?: () => void
  onPin?: () => void,
}

export default function RawItem({ kind, raw, canManage, keepsRoom, place, onDelete, onEdit, onPin }: RawItemProps) {
  const hydrated = useHydrated();
  // The pin moves when it changes, never when the page loads.
  const pinned = Boolean(raw.pinned);
  const [pin, setPin] = useState<{ pinned: boolean; moves: IconMove }>({ pinned, moves: null });
  if (pin.pinned !== pinned) setPin({ pinned, moves: pinned ? "on" : "off" });
  // Only an admin gets such a piece in the list.
  const hidden = hiddenLabel(raw);

  return (
    <motion.article
      // Text sent with the page shows at once; the fade is for pieces that come later.
      custom={place}
      variants={contentEnter}
      initial={hydrated && "hidden"}
      animate="shown"
      className={`group relative w-full rounded-xl border border-line bg-surface p-6 t-colors hover:border-brass/40 sm:p-8 ${!canManage && "select-none"}`}
    >
      {/* On phones the buttons are wider than the side gap, so the words start below them. */}
      <div className={`min-w-0 pr-16 ${keepsRoom ? "pt-9 sm:pt-0" : ""}`}>
        <EditorTextReadOnly content={raw.content} />
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {raw.pinned && (
            <span className="chip text-brass">
              <PinIcon size={13} moves={pin.moves} />
              Pinned
            </span>
          )}
          {raw.tags?.map((tagLabel: string, index: number) => (
            <span className="chip" key={tagLabel + index}>
              {tagLabel}
            </span>
          ))}
        </div>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
          <span className="min-w-0 break-words text-[11px] tracking-[0.14em] text-muted">
            {raw.author && <span className="mr-3 inline-block">By {raw.author}</span>}
            <LocalDate date={raw.createdAt} withTime />
            {hidden && <span className="ml-3 inline-block text-brass">{hidden}</span>}
          </span>
          <div className="-ml-2 flex shrink-0 items-center gap-1 sm:ml-0">
            {!hidden && (
              <>
                <LikeButton kind={kind} piece={raw} />
                <CommentsButton kind={kind} piece={raw} />
              </>
            )}
            <QuoteCardButton content={raw.content} html author={raw.author} fileName="quote-card" className="ml-auto" />
          </div>
        </div>
      </div>

      {canManage && (
        <div className="absolute right-3 top-3 flex items-center gap-1 transition-opacity duration-(--press-hover-out) group-hover:duration-(--press-hover-in) [@media(hover:hover)]:sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
          {onEdit && (
            <CustomTooltip title="Edit" placement="top" arrow>
              <IconButton
                type="button"
                aria-label="Edit item"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit(); }}
                size="sm" variant="outline"
              >
                <Pencil size={16} />
              </IconButton>
            </CustomTooltip>
          )}
          {onDelete && (
            <CustomTooltip title="Delete" placement="top" arrow>
              <IconButton
                type="button"
                aria-label="Delete item"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(); }}
                size="sm" variant="outline-danger"
              >
                <TrashIcon size={16} />
              </IconButton>
            </CustomTooltip>
          )}
          {onPin && (
            <CustomTooltip title={raw.pinned ? "Unpin" : "Pin"} placement="top" arrow>
              <IconButton
                type="button"
                aria-label={raw.pinned ? "Unpin item" : "Pin item"}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onPin(); }}
                size="sm" variant={raw.pinned ? "brass" : "outline"}
              >
                {/* The new key starts the motion again. */}
                <PinIcon key={String(pin.pinned)} size={16} moves={pin.moves} />
              </IconButton>
            </CustomTooltip>
          )}
        </div>
      )}
    </motion.article>
  );
}
