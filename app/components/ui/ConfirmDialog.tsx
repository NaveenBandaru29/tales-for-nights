'use client';

import { useEffect, useId, useRef, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import {
  ArchiveOutlined,
  DeleteOutlineRounded,
  ErrorOutlineRounded,
  HelpOutlineRounded,
  PushPinOutlined,
  RemoveCircleOutlineRounded,
  RestoreFromTrashRounded,
  UnarchiveOutlined,
} from '@mui/icons-material';
import Button from './Button';

export type ConfirmActionType =
  | 'delete'
  | 'restore'
  | 'pin'
  | 'unpin'
  | 'archive'
  | 'unarchive'
  | 'remove'
  | 'custom';

type ConfirmTone = 'danger' | 'success' | 'info' | 'neutral';

interface ActionPreset {
  title: string;
  description: string;
  confirmText: string;
  tone: ConfirmTone;
  Icon: ComponentType<SvgIconProps>;
}

// One place for words, icon and colour of each action. Add a new action type
// here and everywhere in the app can use it by name.
const PRESETS: Record<ConfirmActionType, ActionPreset> = {
  delete: {
    title: 'Delete this item?',
    description: 'It will move to the recycle bin. You can restore it later.',
    confirmText: 'Delete',
    tone: 'danger',
    Icon: DeleteOutlineRounded,
  },
  remove: {
    title: 'Remove this item?',
    description: 'It will be taken off this list.',
    confirmText: 'Remove',
    tone: 'danger',
    Icon: RemoveCircleOutlineRounded,
  },
  restore: {
    title: 'Restore this item?',
    description: 'It will return to the active list.',
    confirmText: 'Restore',
    tone: 'success',
    Icon: RestoreFromTrashRounded,
  },
  pin: {
    title: 'Pin this item?',
    description: 'Pinned items sit at the top of the list.',
    confirmText: 'Pin',
    tone: 'info',
    Icon: PushPinOutlined,
  },
  unpin: {
    title: 'Remove this pin?',
    description: 'The item goes back to its usual place in the list.',
    confirmText: 'Unpin',
    tone: 'neutral',
    Icon: PushPinOutlined,
  },
  archive: {
    title: 'Archive this item?',
    description: 'It will move to the archive. You can unarchive it later.',
    confirmText: 'Archive',
    tone: 'info',
    Icon: ArchiveOutlined,
  },
  unarchive: {
    title: 'Unarchive this item?',
    description: 'It will return to the active list.',
    confirmText: 'Unarchive',
    tone: 'success',
    Icon: UnarchiveOutlined,
  },
  custom: {
    title: 'Are you sure?',
    description: 'Please confirm this action.',
    confirmText: 'Confirm',
    tone: 'neutral',
    Icon: HelpOutlineRounded,
  },
};

const TONE_ICON: Record<ConfirmTone, string> = {
  danger: 'bg-danger/10 text-danger',
  success: 'bg-success/10 text-success',
  info: 'bg-info/10 text-info',
  neutral: 'bg-surface-2 text-brass',
};

export interface ConfirmDialogProps {
  open: boolean;
  actionType: ConfirmActionType;
  /** Default: the title for this action type. */
  title?: string;
  /** Default: the description for this action type. */
  description?: string;
  /** Default: the button label for this action type. */
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
  /** Shown inside the dialog when the action fails. */
  errorMessage?: string | null;
}

export default function ConfirmDialog({
  open,
  actionType,
  title,
  description,
  confirmText,
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  isLoading = false,
  errorMessage,
}: ConfirmDialogProps) {
  const preset = PRESETS[actionType] ?? PRESETS.custom;
  const Icon = preset.Icon;
  const tone = preset.tone;
  const titleId = useId();
  const descriptionId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  // Escape closes the dialog, but never while the action is running.
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || isLoading) return;
      event.preventDefault();
      onCancel();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, isLoading, onCancel]);

  // Keep the page still while the dialog is open.
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  // Move focus into the dialog, and give it back on close.
  useEffect(() => {
    if (!open) return;
    previousFocus.current = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => cancelRef.current?.focus(), 0);
    return () => {
      window.clearTimeout(timer);
      previousFocus.current?.focus?.();
    };
  }, [open]);

  if (typeof document === 'undefined') return null;

  const showError = Boolean(errorMessage) && !isLoading;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[1800] flex items-center justify-center bg-black/50 px-4 py-6 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onMouseDown={(event) => {
            if (event.target !== event.currentTarget || isLoading) return;
            onCancel();
          }}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            aria-busy={isLoading}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6 shadow-2xl shadow-black/25"
          >
            <div className="flex items-start gap-4">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${TONE_ICON[tone]}`}
                aria-hidden="true"
              >
                <Icon sx={{ fontSize: 22 }} />
              </span>
              <div className="min-w-0 pt-0.5">
                <h2 id={titleId} className="font-display text-xl leading-snug text-ink">
                  {title ?? preset.title}
                </h2>
                <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-muted">
                  {description ?? preset.description}
                </p>
              </div>
            </div>

            {showError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2.5 text-xs leading-relaxed text-danger"
              >
                <ErrorOutlineRounded sx={{ fontSize: 16 }} className="mt-px shrink-0" />
                <span className="min-w-0 break-words">{errorMessage}</span>
              </div>
            )}

            <div className="mt-7 flex justify-end gap-2">
              <Button
                ref={cancelRef}
                type="button"
                variant="secondary"
                onClick={onCancel}
                disabled={isLoading}
              >
                {cancelText}
              </Button>
              <Button
                type="button"
                variant={tone === 'danger' ? 'danger' : 'primary'}
                onClick={onConfirm}
                disabled={isLoading}
              >
                {isLoading && (
                  <span
                    className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
                    aria-hidden="true"
                  />
                )}
                {confirmText ?? preset.confirmText}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
