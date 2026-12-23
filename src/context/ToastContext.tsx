import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastContextValue {
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ addToast, dismissToast }}>
      {children}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-5 right-5 z-[100] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
          role="status"
          aria-live="polite"
        >
          {toasts.map((toast) => {
            const iconMap = {
              success: <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-neutral-900 dark:text-[#FFFFFF]" />,
              error: <AlertCircle className="h-4.5 w-4.5 shrink-0 text-neutral-900 dark:text-[#FFFFFF]" />,
              warning: <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-neutral-700 dark:text-[#D4D4D4]" />,
              info: <Info className="h-4.5 w-4.5 shrink-0 text-neutral-600 dark:text-[#B3B3B3]" />,
            };
            const borderMap = {
              success: 'border-neutral-300 dark:border-[#4A4A4A]',
              error: 'border-neutral-400 dark:border-[#666666]',
              warning: 'border-neutral-300 dark:border-[#404040]',
              info: 'border-neutral-200 dark:border-[#333333]',
            };
            return (
              <div
                key={toast.id}
                className={`animate-slide-up flex items-start gap-3 rounded-xl border bg-white/95 p-3.5 shadow-xl backdrop-blur-md dark:bg-[#1A1A1A]/95 ${borderMap[toast.variant]}`}
              >
                {iconMap[toast.variant]}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-neutral-900 dark:text-[#FFFFFF]">{toast.title}</p>
                  {toast.description && (
                    <p className="mt-0.5 text-xs leading-relaxed text-neutral-600 dark:text-[#B3B3B3]">
                      {toast.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="rounded-lg p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-white/10 dark:hover:text-neutral-200"
                  aria-label="Dismiss notification"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
