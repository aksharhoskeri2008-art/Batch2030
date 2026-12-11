import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-lg backdrop-blur-md transition-all ${
              isError
                ? 'border-rose-200 bg-white text-[#131313] dark:border-red-900/50 dark:bg-[#1C1B18] dark:text-[#F5F4F0]'
                : 'border-[#FDE6BD] bg-white text-[#131313] dark:border-[#4A3B22] dark:bg-[#1C1B18] dark:text-[#F5F4F0]'
            }`}
          >
            {isError ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B01212] dark:text-[#F87171]" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#25CD25]" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#131313] dark:text-[#F5F4F0]">
                {toast.title}
              </p>
              {toast.message && (
                <p className="mt-0.5 text-xs text-[#737373] dark:text-[#A19E95]">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 text-[#737373] hover:bg-[#F6F6F3] hover:text-[#131313] dark:text-[#A19E95] dark:hover:bg-[#25231F] dark:hover:text-[#F5F4F0]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
