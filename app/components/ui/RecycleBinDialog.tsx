'use client';

import AppDialog from './AppDialog';
import Button from './Button';
import { RecycleBinSkeleton } from './Loader';
import IconButton from './IconButton';
import { RotateCcw } from 'lucide-react';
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
  /** Asks first. */
  onRestore: (item: T) => unknown;
  isRestoring: boolean;
  /** Why this item cannot be restored here. The note replaces the button. */
  lockedNote?: (item: T) => string | null;
  /** Name of the button on each row. */
  restoreLabel?: string;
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
  lockedNote,
  restoreLabel = 'Restore',
}: RecycleBinDialogProps<T>) {
  return (
    <AppDialog open={open} onClose={onClose} title={title} description={description} maxWidth="lg">
      <div className="overflow-y-auto px-5 pb-5 sm:px-6 sm:pb-6">
        <div className="flex flex-col gap-3">
          {isLoading ? (
            <RecycleBinSkeleton />
          ) : items.length === 0 ? (
            <p className="text-sm text-muted">{emptyText}</p>
          ) : (
            items.map((item) => {
              const locked = lockedNote?.(item);
              return (
                <div
                  key={getId(item)}
                  className="flex items-center justify-between gap-3 rounded-lg border border-line p-3"
                >
                  <div className="min-w-0">
                    {renderItem(item)}
                    {locked && <p className="mt-1 text-xs text-muted">{locked}</p>}
                  </div>
                  {!locked && (
                    <CustomTooltip title={restoreLabel} placement="top">
                      <IconButton
                        //< variant="secondary"
                        size="sm"
                        onClick={() => onRestore(item)}
                        disabled={isRestoring}
                      >
                        <RotateCcw size={18} className="text-muted" />
                      </IconButton>
                    </CustomTooltip>
                  )}
                </div>
              );
            })
          )}
        </div>
        <div className="mt-6 flex justify-end">
          <Button variant="secondary" size="md" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </AppDialog>
  );
}
