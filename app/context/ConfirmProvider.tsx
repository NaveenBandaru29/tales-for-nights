'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircleOutlineRounded } from '@mui/icons-material';
import ConfirmDialog, { type ConfirmActionType } from '@/app/components/ui/ConfirmDialog';

export interface ConfirmOptions {
  /** Picks the icon, colour, title and button label. Default: "custom". */
  actionType?: ConfirmActionType;
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  /** Small green note shown after the action succeeds. */
  successMessage?: string;
  /** Runs only after the user clicks Confirm. It may be async. */
  onConfirm: () => unknown | Promise<unknown>;
}

export type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

interface DialogState {
  options: ConfirmOptions;
  error: string | null;
}

interface ToastState {
  id: number;
  message: string;
}

const TOAST_MS = 3200;

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const resolveRef = useRef<((result: boolean) => void) | null>(null);

  const confirm = useCallback<ConfirmFn>((options) => {
    // A second request replaces the open dialog, so settle the old one first.
    resolveRef.current?.(false);
    setDialog({ options, error: null });
    setIsLoading(false);

    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
    });
  }, []);

  const close = useCallback((result: boolean) => {
    setDialog(null);
    setIsLoading(false);
    const resolve = resolveRef.current;
    resolveRef.current = null;
    resolve?.(result);
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!dialog || isLoading) return;

    setIsLoading(true);
    setDialog((current) => (current ? { ...current, error: null } : current));

    try {
      await dialog.options.onConfirm();
      const message = dialog.options.successMessage;
      if (message) setToast({ id: Date.now(), message });
      close(true);
    } catch (error) {
      console.error('Confirmed action failed:', error);
      const message =
        error instanceof Error && error.message
          ? error.message
          : 'Something went wrong. Please try again.';
      setDialog((current) => (current ? { ...current, error: message } : current));
      setIsLoading(false);
    }
  }, [dialog, isLoading, close]);

  const handleCancel = useCallback(() => {
    if (isLoading) return;
    close(false);
  }, [isLoading, close]);

  // Hide the success note on its own.
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      <ConfirmDialog
        open={Boolean(dialog)}
        actionType={dialog?.options.actionType ?? 'custom'}
        title={dialog?.options.title}
        description={dialog?.options.description}
        confirmText={dialog?.options.confirmText}
        cancelText={dialog?.options.cancelText}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        isLoading={isLoading}
        errorMessage={dialog?.error}
      />

      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-sm text-ink shadow-lg shadow-black/10"
            >
              <CheckCircleOutlineRounded sx={{ fontSize: 18 }} className="text-success" />
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error('useConfirm must be used inside <ConfirmProvider>.');
  }
  return context;
}
