'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CircleCheck } from 'lucide-react';
import { EASE_SMOOTH_OUT } from '@/app/utils/motion';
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
const NotifyContext = createContext<((message: string) => void) | null>(null);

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
  // The words stay while the dialog closes, so they do not change on the way out.
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const resolveRef = useRef<((result: boolean) => void) | null>(null);

  const notify = useCallback((message: string) => setToast({ id: Date.now(), message }), []);

  const confirm = useCallback<ConfirmFn>((options) => {
    // A second request replaces the open dialog, so settle the old one first.
    resolveRef.current?.(false);
    setDialog({ options, error: null });
    setIsOpen(true);
    setIsLoading(false);

    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
    });
  }, []);

  const close = useCallback((result: boolean) => {
    setIsOpen(false);
    setIsLoading(false);
    const resolve = resolveRef.current;
    resolveRef.current = null;
    resolve?.(result);
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!dialog || !isOpen || isLoading) return;

    setIsLoading(true);
    setDialog((current) => (current ? { ...current, error: null } : current));

    try {
      await dialog.options.onConfirm();
      const message = dialog.options.successMessage;
      if (message) notify(message);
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
  }, [dialog, isOpen, isLoading, close, notify]);

  const handleCancel = useCallback(() => {
    if (!isOpen || isLoading) return;
    close(false);
  }, [isOpen, isLoading, close]);

  // Hide the success note on its own.
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <ConfirmContext.Provider value={confirm}>
      <NotifyContext.Provider value={notify}>{children}</NotifyContext.Provider>

      <ConfirmDialog
        open={isOpen}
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
              initial={{ opacity: 0, y: 16, scale: 0.97, filter: 'blur(2px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: 16, scale: 0.97, filter: 'blur(2px)', transition: { duration: 0.25, ease: EASE_SMOOTH_OUT } }}
              transition={{ duration: 0.35, ease: EASE_SMOOTH_OUT }}
              className="pointer-events-auto flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-sm text-ink shadow-lg shadow-black/10"
            >
              <CircleCheck size={18} className="text-success" />
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ConfirmContext.Provider>
  );
}

/** Shows the small green note that says an action worked. */
export function useNotify() {
  const context = useContext(NotifyContext);
  if (!context) {
    throw new Error('useNotify must be used inside <ConfirmProvider>.');
  }
  return context;
}

export function useConfirm() {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error('useConfirm must be used inside <ConfirmProvider>.');
  }
  return context;
}
