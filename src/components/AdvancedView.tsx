import { useState } from 'react';
import { RefreshCw, Download, RotateCcw, KeyRound, Plus, Trash2 } from 'lucide-react';
import { NetworkDevice, QuotaPlan, RouterModel } from '../types/router';

interface AdvancedViewProps {
  model: RouterModel;
  routerIp: string;
  quotaPlan: QuotaPlan;
  devices: NetworkDevice[];
  onSaveQuotaPlan: (next: QuotaPlan) => void;
  onChangeAdminPassword: (currentPass: string, newPass: string) => void;
  onOpenReboot: () => void;
  onAddManualMacBlock: (mac: string, label: string) => void;
  onToggleBlock: (deviceId: string) => void;
  onExportBackup: () => void;
  onResetAll: () => void;
}

export function AdvancedView({
  model,
  routerIp,
  quotaPlan,
  devices,
  onSaveQuotaPlan,
  onChangeAdminPassword,
  onOpenReboot,
  onAddManualMacBlock,
  onToggleBlock,
  onExportBackup,
  onResetAll,
}: AdvancedViewProps) {
  const [planDraft, setPlanDraft] = useState<QuotaPlan>(quotaPlan);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState<string | null>(null);

  const [manualMac, setManualMac] = useState('');
  const [manualLabel, setManualLabel] = useState('');
  const [macError, setMacError] = useState<string | null>(null);

  const blockedDevices = devices.filter((d) => d.blocked);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPass.trim()) {
      setPassError('أدخل كلمة المرور الحالية أولاً.');
      return;
    }
    if (newPass.length < 6) {
      setPassError('كلمة المرور الجديدة يجب ألا تقل عن 6 أحرف.');
      return;
    }
    if (newPass !== confirmPass) {
      setPassError('تأكيد كلمة المرور غير مطابق.');
      return;
    }
    setPassError(null);
    onChangeAdminPassword(currentPass, newPass);
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
  };

  const handleAddMac = (e: React.FormEvent) => {
    e.preventDefault();
    const macRegex = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;
    const clean = manualMac.trim().toUpperCase().replace(/-/g, ':');
    if (!macRegex.test(clean)) {
      setMacError('صيغة MAC غير صحيحة. مثال: A4:83:E7:2B:41:90');
      return;
    }
    setMacError(null);
    onAddManualMacBlock(clean, manualLabel.trim() || 'جهاز محظور يدوياً');
    setManualMac('');
    setManualLabel('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          الإعدادات المتقدمة
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          إعادة تشغيل الراوتر، تغيير كلمة مرور صفحة الإدارة، إعداد باقة الإنترنت الشهرية، وإدارة القائمة السوداء (MAC Filter).
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Monthly Quota Plan */}
        <section className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              إدارة الباقة الشهرية وتحديد الجيجابايت
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {model.capabilities.nativeQuota
                ? `موديل ${model.name} يدعم تنفيذ الحصة الشهرية مباشرة من نظام الراوتر.`
                : `يتم تتبع الاستهلاك دورياً عبر خدمة خلفية (Foreground Service) وتنبيهك أو حظر الأجهزة تلقائياً عند بلوغ الحد.`}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                حجم الباقة (GB)
              </label>
              <input
                type="number"
                min={10}
                max={5000}
                value={planDraft.monthlyLimitGb}
                onChange={(e) =>
                  setPlanDraft((p) => ({ ...p, monthlyLimitGb: Number(e.target.value) || 0 }))
                }
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                يوم تجديد الباقة
              </label>
              <input
                type="number"
                min={1}
                max={28}
                value={planDraft.resetDay}
                onChange={(e) =>
                  setPlanDraft((p) => ({
                    ...p,
                    resetDay: Math.min(28, Math.max(1, Number(e.target.value) || 1)),
                  }))
                }
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                نسبة التنبيه (%)
              </label>
              <input
                type="number"
                min={50}
                max={99}
                value={planDraft.warningThresholdPercent}
                onChange={(e) =>
                  setPlanDraft((p) => ({
                    ...p,
                    warningThresholdPercent: Math.min(99, Math.max(50, Number(e.target.value) || 80)),
                  }))
                }
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="flex items-start justify-between gap-4 cursor-pointer">
              <div>
                <div className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  تشغيل مراقب الاستهلاك الدوري
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  قراءة حجم الاستهلاك كل دقيقة وحظر الأجهزة التي تجاوزت حصتها تلقائياً
                </div>
              </div>
              <input
                type="checkbox"
                checked={planDraft.foregroundMonitorEnabled}
                onChange={(e) =>
                  setPlanDraft((p) => ({ ...p, foregroundMonitorEnabled: e.target.checked }))
                }
                className="mt-1 w-4 h-4 rounded border-slate-300 text-teal-700"
              />
            </label>

            <label className="flex items-start justify-between gap-4 cursor-pointer">
              <div>
                <div className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  تفعيل التنبيه وتقييد السرعة عند نفاد الباقة
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  تطبيق وضع التوفير لمنع الاستهلاك المفاجئ بعد تجاوز الحد الشهري
                </div>
              </div>
              <input
                type="checkbox"
                checked={planDraft.autoBlockWhenExceeded}
                onChange={(e) =>
                  setPlanDraft((p) => ({ ...p, autoBlockWhenExceeded: e.target.checked }))
                }
                className="mt-1 w-4 h-4 rounded border-slate-300 text-teal-700"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => onSaveQuotaPlan(planDraft)}
              className="px-5 py-2 text-sm font-medium rounded-lg bg-teal-700 hover:bg-teal-800 text-white cursor-pointer"
            >
              حفظ إعدادات الباقة
            </button>
          </div>
        </section>

        {/* Admin Password */}
        <section className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] p-6">
          <div className="flex items-center gap-2 mb-4">
            <KeyRound className="w-4 h-4 text-slate-500" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              تغيير كلمة مرور صفحة الراوتر
            </h2>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                كلمة المرور الحالية
              </label>
              <input
                type="password"
                dir="ltr"
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-mono text-left text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                كلمة المرور الجديدة
              </label>
              <input
                type="password"
                dir="ltr"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-mono text-left text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                تأكيد كلمة المرور الجديدة
              </label>
              <input
                type="password"
                dir="ltr"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-mono text-left text-slate-900 dark:text-slate-100"
              />
            </div>

            {passError && (
              <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">
                {passError}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white text-sm font-medium transition-colors cursor-pointer"
            >
              تحديث كلمة مرور الإدارة
            </button>
          </form>
        </section>
      </div>

      {/* MAC Filter Blacklist */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            القائمة السوداء للعناوين (MAC Filter Blacklist)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            إضافة عنوان MAC يدوياً لحظر الجهاز فوراً من الاتصال بالواي فاي حتى لو كان يملك كلمة المرور.
          </p>
        </div>

        <form onSubmit={handleAddMac} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <input
              type="text"
              dir="ltr"
              value={manualMac}
              onChange={(e) => setManualMac(e.target.value)}
              placeholder="AA:BB:CC:DD:EE:FF"
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-mono text-left text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="md:col-span-5">
            <input
              type="text"
              value={manualLabel}
              onChange={(e) => setManualLabel(e.target.value)}
              placeholder="وصف الجهاز (اختياري)"
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
          <button
            type="submit"
            className="md:col-span-2 h-10 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>حظر MAC</span>
          </button>
        </form>
        {macError && (
          <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">
            {macError}
          </p>
        )}

        {blockedDevices.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-3">
            لا توجد عناوين MAC محظورة حالياً.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {blockedDevices.map((dev) => (
              <li
                key={dev.id}
                className="py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div>
                  <div className="font-medium text-slate-900 dark:text-slate-100">{dev.name}</div>
                  <div className="font-mono text-xs text-slate-500 dark:text-slate-400 code-ltr">
                    {dev.mac}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleBlock(dev.id)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>إزالة من الحظر</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* System Actions */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] p-6">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
          صيانة النظام والنسخ الاحتياطي
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={onExportBackup}
            className="flex items-center justify-center gap-2 h-11 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>تصدير نسخة الإعدادات (JSON)</span>
          </button>

          <button
            type="button"
            onClick={onResetAll}
            className="flex items-center justify-center gap-2 h-11 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>استعادة البيانات الافتراضية</span>
          </button>

          <button
            type="button"
            onClick={onOpenReboot}
            className="flex items-center justify-center gap-2 h-11 rounded-lg bg-red-700 hover:bg-red-800 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>إعادة تشغيل {routerIp}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
