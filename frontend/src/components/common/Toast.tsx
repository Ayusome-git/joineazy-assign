import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useUI } from '../../hooks/useUI';

export function Toast() {
  const { toast, dismissToast } = useUI();

  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 max-w-sm w-[calc(100vw-2rem)] sm:w-auto"
    >
      <div
        className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 shadow-md text-sm font-medium ${
          isError
            ? 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950 dark:border-red-800 dark:text-red-200'
            : 'bg-slate-900 border-slate-800 text-white dark:bg-slate-100 dark:border-slate-200 dark:text-slate-900'
        }`}
      >
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-green-400 dark:text-green-600"
            aria-hidden="true"
          />
        )}
        <span className="flex-1">{toast.message}</span>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="rounded p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
