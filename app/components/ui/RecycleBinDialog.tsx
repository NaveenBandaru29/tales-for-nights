'use client';

import { Dialog } from '@mui/material';
import SlideUpTransition from './SlideUpTransition';
import Button from './Button';
import IconButton from './IconButton';
import RestoreRoundedIcon from '@mui/icons-material/RestoreRounded';
import CustomTooltip from './CustomTooltip';

interface RecycleBinDialogProps<T> {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  emptyText: string;
  isLoading: boolean;
  items: T[];
  getId: (item: T) => string;
  renderItem: (item: T) => React.ReactNode;
  onRestore: (item: T) => void;
  isRestoring: boolean;
}

export default function RecycleBinDialog<T>({
  open,
  onClose,
  title,
  description,
  emptyText,
  isLoading,
  items,
  getId,
  renderItem,
  onRestore,
  isRestoring,
}: RecycleBinDialogProps<T>) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={SlideUpTransition}
      fullWidth
      maxWidth="lg"
    // fullScreen
    >
      <div className="p-6">
        <h2 className="font-display text-2xl text-ink">{title}</h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
        <div className="mt-4 flex flex-col gap-3">
          {isLoading ? (
            <p className="text-sm text-muted">Loading...</p>
          ) : items.length === 0 ? (
            <p className="text-sm text-muted">{emptyText}</p>
          ) : (
            items.map((item) => (
              <div
                key={getId(item)}
                className="flex items-center justify-between gap-3 rounded-lg border border-line p-3"
              >
                <div className="min-w-0">{renderItem(item)}</div>
                <CustomTooltip title="Restore" placement="top">
                  <IconButton
                    //< variant="secondary"
                    size="sm"
                    onClick={() => onRestore(item)}
                    disabled={isRestoring}
                  >
                    <RestoreRoundedIcon className="text-muted" />
                  </IconButton>
                </CustomTooltip>
              </div>
            ))
          )}
        </div>
        <div className="mt-6 flex justify-end">
          <Button variant="secondary" size="md" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
