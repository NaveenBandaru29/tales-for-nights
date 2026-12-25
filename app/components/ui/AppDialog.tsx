'use client';

import { useId } from 'react';
import { Dialog, type DialogProps } from '@mui/material';
import { X } from 'lucide-react';
import IconButton from './IconButton';
import { DialogTransition } from './ScaleTransition';

export interface AppDialogProps {
  open: boolean;
  /** Runs for the X, Escape and a click outside. */
  onClose: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Sits left of the title. */
  icon?: React.ReactNode;
  /** The part under the title. It sets its own padding and scrolling. */
  children: React.ReactNode;
  maxWidth?: DialogProps['maxWidth'];
  fullScreen?: boolean;
  /** "alertdialog" is for a question that needs an answer. */
  role?: 'dialog' | 'alertdialog';
  /** Turn off when a click outside could lose what was typed. */
  closeOnOutsideClick?: boolean;
  /** While an action runs, nothing closes the dialog. */
  isBusy?: boolean;
}

/** The field or button of an open list. A "Show more" button is expanded too, but has no list to close. */
const OPEN_LIST = '[aria-expanded="true"]:is([role="combobox"], [aria-haspopup])';

/** The one pop-up of the app: title, X to close, and the content below. */
export default function AppDialog({
  open,
  onClose,
  title,
  description,
  icon,
  children,
  maxWidth = 'sm',
  fullScreen = false,
  role = 'dialog',
  closeOnOutsideClick = true,
  isBusy = false,
}: AppDialogProps) {
  const titleId = useId();
  const descriptionId = useId();

  const handleClose: DialogProps['onClose'] = (event, reason) => {
    if (isBusy || (reason === 'backdropClick' && !closeOnOutsideClick)) return;
    // An open list inside the dialog uses Escape first.
    const { target } = event as Event;
    if (target instanceof Element && target.matches(OPEN_LIST)) return;
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      slots={{ transition: DialogTransition }}
      slotProps={{
        paper: {
          role,
          'aria-busy': isBusy,
          // Flat: MUI greys a raised surface in the dark theme.
          elevation: 0,
          sx: { border: '1px solid var(--line)' },
        },
      }}
      fullWidth
      maxWidth={maxWidth}
      fullScreen={fullScreen}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
    >
      <header className="flex shrink-0 items-start gap-4 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
        {icon}
        <div className="min-w-0 flex-1 pt-1.5 sm:pt-0">
          <h2 id={titleId} className="break-words font-display text-2xl leading-snug text-ink">
            {title}
          </h2>
          {description && (
            <p id={descriptionId} className="mt-1 text-sm leading-relaxed text-muted">
              {description}
            </p>
          )}
        </div>
        <IconButton
          type="button"
          size="sm"
          variant="ghost"
          aria-label="Close"
          onClick={onClose}
          disabled={isBusy}
          className="-mr-2"
        >
          <X size={20} />
        </IconButton>
      </header>
      {children}
    </Dialog>
  );
}
