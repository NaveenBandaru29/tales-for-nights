'use client';

import Link from 'next/link';
import { Tale } from '../../types';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import { Pencil, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import IconButton from '@/app/components/ui/IconButton';

interface TaleCardProps {
  tale: Tale;
  onEdit?: () => void;
  onDelete?: () => void;
}

const formatShortDate = (date: string) => {
  const value = new Date(date);
  const day = String(value.getDate()).padStart(2, '0');
  const month = value.toLocaleDateString('en-US', { month: 'short' });

  return `${day}-${month}-${value.getFullYear()}`;
};

export default function TaleCard({ tale, onEdit, onDelete }: TaleCardProps) {
  const { verified, user } = useSelector((state: RootState) => state.auth);
  const isAdmin = verified && user?.isAdmin;

  return (
    <motion.div
      whileHover={{ y: -3, transition: { duration: 0.2, ease: 'easeOut' } }}
      className={`
        group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface
        transition-colors duration-300 hover:border-brass/40
        ${!isAdmin && "select-none"}
      `}
    >
      <Link
        href={`/tales/${tale._id}`}
        className="flex flex-1 flex-col p-6 focus:outline-none"
      >
        <span className="text-[11px] tracking-[0.14em] text-muted">
          {formatShortDate(tale.createdAt)}
        </span>

        <h3 className="mt-3 font-display text-2xl leading-snug text-ink transition-colors duration-200 group-hover:text-brass">
          {tale.title}
        </h3>

        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
          {tale.description}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-1.5 border-t border-line pt-4">
          {tale.tags?.slice(0, 3).map((tagLabel: string, index: number) => (
            <span className="chip" key={tagLabel + index}>
              {tagLabel}
            </span>
          ))}
          {tale.tags && tale.tags.length > 3 && (
            <span className="text-[11px] text-muted">+{tale.tags.length - 3}</span>
          )}
        </div>
      </Link>

      {isAdmin && (onEdit || onDelete) && (
        <div className="absolute right-2 top-2 flex items-center gap-1 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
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
                <Trash2 size={16} />
              </IconButton>
            </CustomTooltip>
          )}
        </div>
      )}
    </motion.div>
  );
}
