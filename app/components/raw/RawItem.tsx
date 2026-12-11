"use client";

import { Raw } from "@/app/types/Raw";
import { formatDate } from "@/app/utils/helpers";
import EditorTextReadOnly from "../common/CustomEditor/EditorTextReadOnly";
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import { EditOutlined, DeleteOutline, PushPinOutlined } from '@mui/icons-material';
import { motion } from "framer-motion";
import IconButton from '@/app/components/ui/IconButton';

interface RawItemProps {
  raw: Raw;
  isAdmin: boolean;
  onEdit?: () => void,
  onDelete?: () => void
  onPin?: () => void,
}

export default function RawItem({ raw, isAdmin, onDelete, onEdit, onPin }: RawItemProps) {

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className={`group relative w-full rounded-xl border border-line bg-surface p-6 transition-colors duration-300 hover:border-brass/40 sm:p-8 ${!isAdmin && "select-none"}`}
    >
      <div className="min-w-0 pr-16">
        <EditorTextReadOnly content={raw.content} />
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {raw.pinned && (
            <span className="chip text-brass">
              <PushPinOutlined sx={{ fontSize: 13 }} />
              Pinned
            </span>
          )}
          {raw.tags?.map((tagLabel: string, index: number) => (
            <span className="chip" key={tagLabel + index}>
              {tagLabel}
            </span>
          ))}
        </div>
        <span className="text-[11px] uppercase tracking-[0.14em] text-muted">
          {formatDate(raw.createdAt)}
        </span>
      </div>

      {isAdmin && (
        <div className="absolute right-3 top-3 flex items-center gap-1 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
          {onEdit && (
            <CustomTooltip title="Edit" placement="top" arrow>
              <IconButton
                type="button"
                aria-label="Edit item"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit(); }}
                size="sm" variant="outline"
              >
                <EditOutlined sx={{ fontSize: 16 }} />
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
                <DeleteOutline sx={{ fontSize: 16 }} />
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
                <PushPinOutlined sx={{ fontSize: 16 }} />
              </IconButton>
            </CustomTooltip>
          )}
        </div>
      )}
    </motion.article>
  );
}
