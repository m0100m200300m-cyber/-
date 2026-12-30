import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'warning' | 'info';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const toneClasses =
    toast.tone === 'success'
      ? 'border-emerald-200 dark:border-emerald-900 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
      : toast.tone === 'warning'
      ? 'border-amber-200 dark:border-amber-900 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100';

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'warning'
      ? AlertTriangle
      : Info;

  const iconColor =
    toast.tone === 'success'
      ? 'text-emerald-700 dark:text-emerald-400'
      : toast.tone === 'warning'
      ? 'text-amber-700 dark:text-amber-400'
      : 'text-teal-700 dark:text-teal-400';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 left-5 z-50 flex items-center gap-3 rounded-lg border px-4 py-3 shadow-sm max-w-md transition-opacity duration-200 ${toneClasses}`}
    >
      <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
      <span className="text-sm leading-snug">{toast.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="إغلاق الإشعار"
        className="mr-1 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
