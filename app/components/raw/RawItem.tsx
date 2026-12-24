"use client";

import { Raw } from "@/app/types/Raw";
import { useHydrated } from "@/app/hooks/useHydrated";
import { hiddenLabel } from "@/app/utils/hiddenLabel";
import EditorTextReadOnly from "../common/CustomEditor/EditorTextReadOnly";
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import { Pencil, Trash2, Pin } from 'lucide-react';
import { motion } from "framer-motion";
import { contentEnter } from "@/app/utils/motion";
import LocalDate from '@/app/components/ui/LocalDate';
import IconButton from '@/app/components/ui/IconButton';
import QuoteCardButton from '@/app/components/ui/QuoteCardButton';

interface RawItemProps {
  raw: Raw;
  /** The reader is the owner or an admin. */
  canManage: boolean;
  /** Its place in the list, from 0. */
  place: number;
  onEdit?: () => void,
  onDelete?: () => void
  onPin?: () => void,
}

export default function RawItem({ raw, canManage, place, onDelete, onEdit, onPin }: RawItemProps) {
  const hydrated = useHydrated();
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
      <div className={`min-w-0 pr-16 ${canManage ? "pt-9 sm:pt-0" : ""}`}>
        <EditorTextReadOnly content={raw.content} />
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {raw.pinned && (
            <span className="chip text-brass">
              <Pin size={13} />
              Pinned
            </span>
          )}
          {raw.tags?.map((tagLabel: string, index: number) => (
            <span className="chip" key={tagLabel + index}>
              {tagLabel}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="min-w-0 break-words text-[11px] tracking-[0.14em] text-muted">
            {raw.author && <span className="mr-3">By {raw.author}</span>}
            <LocalDate date={raw.createdAt} withTime />
            {hidden && <span className="ml-3 inline-block text-brass">{hidden}</span>}
          </span>
          <QuoteCardButton content={raw.content} html author={raw.author} fileName="quote-card" />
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
                <Trash2 size={16} />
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
                <Pin size={16} />
              </IconButton>
            </CustomTooltip>
          )}
        </div>
      )}
    </motion.article>
  );
}
