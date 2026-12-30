import { useEffect, useState } from 'react';
import { RefreshCw, CheckCircle2, X } from 'lucide-react';

interface RebootModalProps {
  open: boolean;
  routerName: string;
  routerIp: string;
  onCancel: () => void;
  onComplete: () => void;
}

const STEPS = [
  'إرسال أمر إعادة التشغيل عبر HTTP POST...',
  'قطع الجلسة الحالية وإعادة تهيئة النظام...',
  'إعادة مزامنة خط DSL واتصال الواي فاي...',
  'تم استعادة الاتصال بنجاح.',
];

export function RebootModal({
  open,
  routerName,
  routerIp,
  onCancel,
  onComplete,
}: RebootModalProps) {
  const [phase, setPhase] = useState<'confirm' | 'progress' | 'done'>('confirm');
  const [stepIdx, setStepIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!open) {
      setPhase('confirm');
      setStepIdx(0);
      setProgress(0);
    }
  }, [open]);

  useEffect(() => {
    if (phase !== 'progress') return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(prev + 4, 100);
        if (next < 28) setStepIdx(0);
        else if (next < 60) setStepIdx(1);
        else if (next < 100) setStepIdx(2);
        else {
          setStepIdx(3);
          setPhase('done');
          window.clearInterval(timer);
        }
        return next;
      });
    }, 120);
    return () => window.clearInterval(timer);
  }, [phase]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reboot-dialog-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2
              id="reboot-dialog-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              إعادة تشغيل الراوتر
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {routerName} · <span className="font-mono">{routerIp}</span>
            </p>
          </div>
          {phase === 'confirm' && (
            <button
              type="button"
              onClick={onCancel}
              aria-label="إغلاق"
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {phase === 'confirm' && (
          <>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
              سيؤدي إعادة التشغيل إلى قطع الإنترنت مؤقتاً عن جميع الأجهزة المتصلة لمدة دقيقة تقريباً حتى يكتمل إقلاع الراوتر ومزامنة الخط.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => setPhase('progress')}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-red-700 hover:bg-red-800 text-white transition-colors cursor-pointer"
              >
                تأكيد إعادة التشغيل
              </button>
            </div>
          </>
        )}

        {phase === 'progress' && (
          <div className="py-2">
            <div className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-200 mb-4">
              <RefreshCw className="w-4 h-4 text-teal-700 dark:text-teal-400 animate-spin" />
              <span>{STEPS[stepIdx]}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-teal-700 dark:bg-teal-500 transition-[width] duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-2 text-left text-xs font-mono text-slate-500 tabular-nums">
              {progress}%
            </div>
          </div>
        )}

        {phase === 'done' && (
          <div className="py-2">
            <div className="flex items-center gap-2.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 mb-5">
              <CheckCircle2 className="w-5 h-5" />
              <span>{STEPS[3]}</span>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onComplete}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-teal-700 hover:bg-teal-800 text-white transition-colors cursor-pointer"
              >
                العودة للوحة التحكم
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
