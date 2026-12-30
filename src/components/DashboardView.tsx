import {
  ArrowDown,
  ArrowUp,
  EyeOff,
  Eye,
  RefreshCw,
  ShieldBan,
  Gauge,
  Code2,
  Plus,
} from 'lucide-react';
import {
  LineDiagnostics,
  NavTab,
  NetworkDevice,
  QuotaPlan,
  RequestLogEntry,
  RouterModel,
  TrafficPoint,
  WifiConfig,
} from '../types/router';
import { formatUptime } from '../data/initialState';
import { TrafficChart } from './TrafficChart';

interface DashboardViewProps {
  model: RouterModel;
  diagnostics: LineDiagnostics;
  devices: NetworkDevice[];
  wifi: WifiConfig;
  quotaPlan: QuotaPlan;
  traffic: TrafficPoint[];
  logs: RequestLogEntry[];
  onOpenReboot: () => void;
  onToggleHideWifi: () => void;
  onToggleGuestWifi: () => void;
  onSimulateUsage: () => void;
  onNavigate: (tab: NavTab) => void;
}

export function DashboardView({
  model,
  diagnostics,
  devices,
  wifi,
  quotaPlan,
  traffic,
  logs,
  onOpenReboot,
  onToggleHideWifi,
  onToggleGuestWifi,
  onSimulateUsage,
  onNavigate,
}: DashboardViewProps) {
  const activeCount = devices.filter((d) => d.connected && !d.blocked).length;
  const blockedCount = devices.filter((d) => d.blocked).length;
  const quotaPercent = Math.min(
    100,
    Math.round((quotaPlan.consumedGb / Math.max(quotaPlan.monthlyLimitGb, 1)) * 100)
  );
  const quotaWarning = quotaPercent >= quotaPlan.warningThresholdPercent;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            لوحة التحكم
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {model.name} · <span className="font-mono">{diagnostics.gatewayIp}</span> ·{' '}
            {diagnostics.lineType} · مدة التشغيل {formatUptime(diagnostics.uptimeSeconds)}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium whitespace-nowrap shrink-0">
          <span>حالة الخط: {diagnostics.status}</span>
        </div>
      </div>

      {/* 4-column KPI strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>سرعة التحميل الحالية</span>
            <ArrowDown className="w-4 h-4 text-teal-700 dark:text-teal-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {diagnostics.actualDownMbps.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-slate-500">Mbps</span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            أقصى قدرة للخط: {diagnostics.maxDownMbps.toFixed(1)} Mbps
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>سرعة الرفع الحالية</span>
            <ArrowUp className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {diagnostics.actualUpMbps.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-slate-500">Mbps</span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            أقصى قدرة للرفع: {diagnostics.maxUpMbps.toFixed(1)} Mbps
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>الأجهزة المتصلة</span>
            <ShieldBan className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {activeCount}
            </span>
            <span className="text-xs text-slate-500">من {devices.length} أجهزة</span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {blockedCount} محظور عبر MAC Filter
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>استهلاك الباقة الشهرية</span>
            <Gauge
              className={`w-4 h-4 ${
                quotaWarning ? 'text-amber-700 dark:text-amber-400' : 'text-teal-700 dark:text-teal-400'
              }`}
            />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {quotaPlan.consumedGb.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-slate-500">
              / {quotaPlan.monthlyLimitGb} GB
            </span>
          </div>
          <div className="mt-2.5 w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full ${
                quotaPercent >= 95
                  ? 'bg-red-700'
                  : quotaWarning
                  ? 'bg-amber-600'
                  : 'bg-teal-700'
              }`}
              style={{ width: `${quotaPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Main split: Live chart + Line diagnostics */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                حركة البيانات اللحظية
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                معدل التحميل والرفع على مستوى الخط الرئيسي بالميجابت/ثانية
              </p>
            </div>
            <button
              type="button"
              onClick={onSimulateUsage}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>محاكاة +5 GB</span>
            </button>
          </div>
          <TrafficChart data={traffic} maxDownMbps={diagnostics.maxDownMbps} />
        </div>

        <div className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
              قراءات جودة الخط
            </h2>
            <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400 text-xs">عنوان WAN IP</dt>
                <dd className="font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100">
                  {diagnostics.wanIp}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400 text-xs">SNR تحميل / رفع</dt>
                <dd className="font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100">
                  {diagnostics.snrDownDb} / {diagnostics.snrUpDb} dB
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400 text-xs">التشويش (Attenuation)</dt>
                <dd className="font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100">
                  {diagnostics.attenuationDownDb} / {diagnostics.attenuationUpDb} dB
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400 text-xs">DNS الأساسي</dt>
                <dd className="font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100">
                  {diagnostics.dnsPrimary}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400 text-xs">شبكة 2.4GHz</dt>
                <dd className="text-xs font-medium text-slate-900 dark:text-slate-100">
                  {wifi.band24.hidden ? 'مخفية' : 'ظاهرة'} · حد {wifi.band24.maxClients} جهاز
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400 text-xs">حصة الباقة المتبقية</dt>
                <dd className="font-mono text-xs tabular-nums font-medium text-slate-900 dark:text-slate-100">
                  {Math.max(0, quotaPlan.monthlyLimitGb - quotaPlan.consumedGb).toFixed(1)} GB
                </dd>
              </div>
            </dl>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('inspector')}
            className="mt-5 w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>فتح مفتش الطلبات وأكواد Kotlin</span>
          </button>
        </div>
      </section>

      {/* Quick actions + Recent HTTP requests */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] p-5 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
            اختصارات سريعة
          </h2>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onToggleHideWifi}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer text-right"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-slate-800 dark:text-slate-100">
                {wifi.band24.hidden ? (
                  <Eye className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                ) : (
                  <EyeOff className="w-4 h-4 text-slate-500" />
                )}
                {wifi.band24.hidden ? 'إظهار شبكة الواي فاي' : 'إخفاء شبكة الواي فاي'}
              </span>
              <span className="text-xs text-slate-500">
                {wifi.band24.hidden ? 'مخفية حالياً' : 'ظاهرة حالياً'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleGuestWifi}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer text-right"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-slate-800 dark:text-slate-100">
                <ShieldBan className="w-4 h-4 text-slate-500" />
                {wifi.guestEnabled ? 'إيقاف شبكة الضيوف' : 'تفعيل شبكة الضيوف'}
              </span>
              <span className="text-xs text-slate-500">
                {wifi.guestEnabled ? 'مفعّلة' : 'مغلقة'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('devices')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer text-right"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-slate-800 dark:text-slate-100">
                <Gauge className="w-4 h-4 text-slate-500" />
                إدارة الأجهزة وحدود السرعة
              </span>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {activeCount} متصل
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenReboot}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-red-50/70 dark:hover:bg-red-950/30 transition-colors cursor-pointer text-right"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-red-700 dark:text-red-400">
                <RefreshCw className="w-4 h-4" />
                إعادة تشغيل الراوتر
              </span>
              <span className="text-xs text-slate-500">Reboot</span>
            </button>
          </div>
        </div>

        <div className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              آخر طلبات الشبكة المرسلة للراوتر
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('inspector')}
              className="text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
            >
              عرض السجل الكامل
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pl-3 text-right font-medium">الإجراء</th>
                  <th className="py-2.5 px-3 text-left font-medium">الطلب</th>
                  <th className="py-2.5 px-3 text-left font-medium">الحالة</th>
                  <th className="py-2.5 pr-3 text-left font-medium">الوقت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {logs.slice(0, 5).map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 pl-3 text-xs font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {entry.actionLabel}
                    </td>
                    <td className="py-3 px-3 text-left code-ltr font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[230px]">
                      {entry.method} {new URL(entry.url).pathname}
                    </td>
                    <td className="py-3 px-3 text-left font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
                      {entry.statusCode}
                    </td>
                    <td className="py-3 pr-3 text-left font-mono text-xs tabular-nums text-slate-500">
                      {entry.timestamp}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
