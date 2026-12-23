'use client';

import {
  Archive,
  Trash2,
  CircleAlert,
  CircleHelp,
  Pin,
  CircleMinus,
  RotateCcw,
  ArchiveRestore,
  type LucideIcon,
} from 'lucide-react';
import AppDialog from './AppDialog';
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
  Icon: LucideIcon;
}

// One place for words, icon and colour of each action. Add a new action type
// here and everywhere in the app can use it by name.
const PRESETS: Record<ConfirmActionType, ActionPreset> = {
  delete: {
    title: 'Delete this item?',
    description: 'It will move to the recycle bin. You can restore it later.',
    confirmText: 'Delete',
    tone: 'danger',
    Icon: Trash2,
  },
  remove: {
    title: 'Remove this item?',
    description: 'It will be taken off this list.',
    confirmText: 'Remove',
    tone: 'danger',
    Icon: CircleMinus,
  },
  restore: {
    title: 'Restore this item?',
    description: 'It will return to the active list.',
    confirmText: 'Restore',
    tone: 'success',
    Icon: RotateCcw,
  },
  pin: {
    title: 'Pin this item?',
    description: 'Pinned items sit at the top of the list.',
    confirmText: 'Pin',
    tone: 'info',
    Icon: Pin,
  },
  unpin: {
    title: 'Remove this pin?',
    description: 'The item goes back to its usual place in the list.',
    confirmText: 'Unpin',
    tone: 'neutral',
    Icon: Pin,
  },
  archive: {
    title: 'Archive this item?',
    description: 'It will move to the archive. You can unarchive it later.',
    confirmText: 'Archive',
    tone: 'info',
    Icon: Archive,
  },
  unarchive: {
    title: 'Unarchive this item?',
    description: 'It will return to the active list.',
    confirmText: 'Unarchive',
    tone: 'success',
    Icon: ArchiveRestore,
  },
  custom: {
    title: 'Are you sure?',
    description: 'Please confirm this action.',
    confirmText: 'Confirm',
    tone: 'neutral',
    Icon: CircleHelp,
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
  const showError = Boolean(errorMessage) && !isLoading;

  return (
    <AppDialog
      open={open}
      onClose={onCancel}
      role="alertdialog"
      maxWidth="xs"
      isBusy={isLoading}
      title={title ?? preset.title}
      description={description ?? preset.description}
      icon={
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${TONE_ICON[tone]}`}
          aria-hidden="true"
        >
          <Icon size={22} />
        </span>
      }
    >
      <div className="overflow-y-auto px-5 pb-5 pt-1 sm:px-6 sm:pb-6">
        {showError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2.5 text-xs leading-relaxed text-danger"
          >
            <CircleAlert size={16} className="mt-px shrink-0" />
            <span className="min-w-0 break-words">{errorMessage}</span>
          </div>
        )}

        <div className="flex justify-end gap-2">
          {/* The safe answer has the focus first. */}
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading} autoFocus>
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
      </div>
    </AppDialog>
  );
}
