import { useState, useEffect } from 'react';
import { Eye, EyeOff, Save, Info } from 'lucide-react';
import { RouterModel, SecurityMode, WifiConfig } from '../types/router';

interface WifiSettingsViewProps {
  model: RouterModel;
  routerIp: string;
  wifi: WifiConfig;
  onSaveWifi: (next: WifiConfig, bandLabel: string) => void;
}

const CHANNELS_24 = ['تلقائي (6)', '1', '3', '6', '9', '11'];
const CHANNELS_5 = ['تلقائي', '36', '40', '44', '48', '149'];
const SECURITY_MODES: SecurityMode[] = ['WPA2-PSK', 'WPA/WPA2-PSK', 'WPA3-Personal'];

function getPasswordStrength(pw: string): { label: string; colorClass: string; percent: number } {
  if (pw.length < 8) return { label: 'ضعيفة (أقل من 8 أحرف)', colorClass: 'text-red-700 dark:text-red-400', percent: 25 };
  let score = 0;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { label: 'متوسطة', colorClass: 'text-amber-700 dark:text-amber-400', percent: 55 };
  if (score === 2) return { label: 'جيدة', colorClass: 'text-teal-700 dark:text-teal-400', percent: 78 };
  return { label: 'قوية', colorClass: 'text-emerald-700 dark:text-emerald-400', percent: 100 };
}

export function WifiSettingsView({ model, routerIp, wifi, onSaveWifi }: WifiSettingsViewProps) {
  const [activeBand, setActiveBand] = useState<'band24' | 'band5'>('band24');
  const [draft, setDraft] = useState<WifiConfig>(wifi);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(wifi);
  }, [wifi]);

  const current = draft[activeBand];
  const strength = getPasswordStrength(current.password);
  const is5Disabled = activeBand === 'band5' && !model.capabilities.dualBand;

  const updateCurrent = (patch: Partial<typeof current>) => {
    setDraft((prev) => ({
      ...prev,
      [activeBand]: { ...prev[activeBand], ...patch },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (is5Disabled) return;
    if (!current.ssid.trim()) {
      setError('يجب إدخال اسم الشبكة (SSID).');
      return;
    }
    if (current.password.length < 8) {
      setError('كلمة مرور الواي فاي يجب ألا تقل عن 8 أحرف.');
      return;
    }
    setError(null);
    onSaveWifi(draft, activeBand === 'band24' ? '2.4 GHz' : '5 GHz');
  };

  const previewEndpoint = `http://${routerIp}${model.endpoints.wifi}`;
  const previewPayload =
    model.id === 'we-hg630-v2'
      ? JSON.stringify(
          {
            Band: activeBand === 'band24' ? '2.4GHz' : '5GHz',
            Enable: current.enabled,
            Ssid: current.ssid,
            HideBroadcast: current.hidden,
            BeaconType: current.security,
            MaxClients: current.maxClients,
            Channel: current.channel,
            PreSharedKey: '••••••••',
          },
          null,
          2
        )
      : `SSID=${encodeURIComponent(current.ssid)}&Hide=${current.hidden ? 1 : 0}&Auth=${encodeURIComponent(
          current.security
        )}&MaxSta=${current.maxClients}&Channel=${encodeURIComponent(current.channel)}&Key=••••••••`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            إعدادات الواي فاي
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            تغيير الاسم وكلمة المرور، إخفاء الشبكة، وتحديد الحد الأقصى للأجهزة المسموح باتصالها.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 self-start">
          <button
            type="button"
            onClick={() => setActiveBand('band24')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeBand === 'band24'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            نطاق 2.4 GHz
          </button>
          <button
            type="button"
            onClick={() => setActiveBand('band5')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeBand === 'band5'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            نطاق 5 GHz
          </button>
        </div>
      </div>

      {is5Disabled && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex items-start gap-3 text-sm text-amber-900 dark:text-amber-200">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
          <p className="leading-relaxed">
            الموديل المحدد (<span className="font-medium">{model.name}</span>) لا يدعم نطاق 5 GHz. يمكنك التبديل إلى نطاق 2.4 GHz أو تغيير الموديل من القائمة الجانبية لتجربة إعدادات 5 GHz.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                الشبكة الأساسية ({activeBand === 'band24' ? '2.4 GHz' : '5 GHz'})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                التعديلات تُرسل مباشرة إلى صفحة WLAN داخل الراوتر
              </p>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                disabled={is5Disabled}
                checked={current.enabled}
                onChange={(e) => updateCurrent({ enabled: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300 text-teal-700"
              />
              <span>{current.enabled ? 'مفعّلة' : 'متوقفة'}</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="wifi-ssid"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                اسم الشبكة (SSID)
              </label>
              <input
                id="wifi-ssid"
                type="text"
                dir="ltr"
                disabled={is5Disabled}
                value={current.ssid}
                onChange={(e) => updateCurrent({ ssid: e.target.value })}
                className="w-full h-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-mono text-left text-slate-900 dark:text-slate-100 disabled:opacity-50 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="wifi-security"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                نوع الحماية
              </label>
              <select
                id="wifi-security"
                disabled={is5Disabled}
                value={current.security}
                onChange={(e) => updateCurrent({ security: e.target.value as SecurityMode })}
                className="w-full h-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-50 focus:border-teal-600 focus:outline-none"
              >
                {SECURITY_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="wifi-pass"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              كلمة مرور الواي فاي
            </label>
            <div className="relative">
              <input
                id="wifi-pass"
                type={showPass ? 'text' : 'password'}
                dir="ltr"
                disabled={is5Disabled}
                value={current.password}
                onChange={(e) => updateCurrent({ password: e.target.value })}
                className="w-full h-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-3.5 text-sm font-mono text-left text-slate-900 dark:text-slate-100 disabled:opacity-50 focus:border-teal-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                aria-label={showPass ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className={strength.colorClass}>قوة كلمة المرور: {strength.label}</span>
              <span className="font-mono text-slate-400 tabular-nums">{current.password.length} حرف</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="wifi-max-clients"
                  className="text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  الحد الأقصى للأجهزة المتصلة
                </label>
                <span className="font-mono text-xs font-medium tabular-nums text-teal-700 dark:text-teal-400">
                  {current.maxClients} جهاز
                </span>
              </div>
              <input
                id="wifi-max-clients"
                type="range"
                min={2}
                max={32}
                disabled={is5Disabled}
                value={current.maxClients}
                onChange={(e) => updateCurrent({ maxClients: Number(e.target.value) })}
                className="w-full"
              />
            </div>

            <div>
              <label
                htmlFor="wifi-channel"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                القناة (Channel)
              </label>
              <select
                id="wifi-channel"
                disabled={is5Disabled}
                value={current.channel}
                onChange={(e) => updateCurrent({ channel: e.target.value })}
                className="w-full h-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-50 focus:border-teal-600 focus:outline-none"
              >
                {(activeBand === 'band24' ? CHANNELS_24 : CHANNELS_5).map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <label className="flex items-start justify-between gap-4 cursor-pointer">
              <div>
                <div className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  إخفاء الشبكة (Hide Broadcast SSID)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  لن يظهر اسم الشبكة في قائمة البحث لدى الجيران أو الأجهزة الجديدة
                </div>
              </div>
              <input
                type="checkbox"
                disabled={is5Disabled}
                checked={current.hidden}
                onChange={(e) => updateCurrent({ hidden: e.target.checked })}
                className="mt-1 w-4 h-4 rounded border-slate-300 text-teal-700"
              />
            </label>

            <label className="flex items-start justify-between gap-4 cursor-pointer pt-2">
              <div>
                <div className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  شبكة الضيوف ({draft.guestSsid})
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  توفير اتصال منفصل للضيوف مع إمكانية إيقافه في أي وقت
                </div>
              </div>
              <input
                type="checkbox"
                checked={draft.guestEnabled}
                onChange={(e) => setDraft((prev) => ({ ...prev, guestEnabled: e.target.checked }))}
                className="mt-1 w-4 h-4 rounded border-slate-300 text-teal-700"
              />
            </label>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setDraft(wifi)}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              تراجع
            </button>
            <button
              type="submit"
              disabled={is5Disabled}
              className="px-5 py-2 text-sm font-medium rounded-lg bg-teal-700 hover:bg-teal-800 text-white inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>حفظ وتطبيق الإعدادات</span>
            </button>
          </div>
        </form>

        {/* Live HTTP Request Preview */}
        <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              معاينة طلب التحديث المرسل للراوتر
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              هكذا يبدو الطلب الفعلي لموديل {model.name} عند الضغط على حفظ:
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 code-ltr">
            <div className="text-[11px] font-mono text-teal-700 dark:text-teal-400 font-medium break-all">
              POST {previewEndpoint}
            </div>
            <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Content-Type: {model.endpoints.contentType}
            </div>
            <pre className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-all leading-relaxed">
              {previewPayload}
            </pre>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {model.notes}
          </p>
        </div>
      </div>
    </div>
  );
}
