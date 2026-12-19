import { CheckCircle2, RotateCcw, X } from 'lucide-react';

interface ToastProps {
  message: string | null;
  undoLabel?: string;
  onUndo?: () => void;
  onDismiss: () => void;
}

export function Toast({ message, undoLabel = 'Undo', onUndo, onDismiss }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast-in fixed right-4 bottom-20 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border border-slate-700/60 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl dark:border-slate-600/70 dark:bg-slate-800 md:right-6 md:bottom-6"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-400" />
      <span className="flex-1">{message}</span>
      {onUndo && (
        <button
          type="button"
          onClick={onUndo}
          className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-md bg-white/10 px-2.5 text-xs font-semibold text-brand-300 transition-colors hover:bg-white/20 hover:text-brand-200"
        >
          <RotateCcw className="h-3 w-3" />
          {undoLabel}
        </button>
      )}
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
