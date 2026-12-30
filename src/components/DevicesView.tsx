import { useState, Fragment } from 'react';
import {
  Smartphone,
  Laptop,
  Tv,
  Gamepad2,
  Tablet,
  Camera,
  Search,
  ShieldBan,
  ShieldCheck,
  SlidersHorizontal,
  Plus,
  X,
  Info,
} from 'lucide-react';
import { DeviceKind, NetworkDevice, RouterModel } from '../types/router';

interface DevicesViewProps {
  model: RouterModel;
  devices: NetworkDevice[];
  onToggleBlock: (deviceId: string) => void;
  onUpdateRules: (
    deviceId: string,
    patch: {
      name: string;
      speedLimitMbps: number | null;
      quotaGb: number | null;
      autoBlockOnQuota: boolean;
    }
  ) => void;
  onSimulateDeviceData: (deviceId: string, addGb: number) => void;
}

type FilterMode = 'all' | 'connected' | 'blocked' | 'limited';

function DeviceIcon({ kind }: { kind: DeviceKind }) {
  const cls = 'w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0';
  switch (kind) {
    case 'phone':
      return <Smartphone className={cls} />;
    case 'laptop':
      return <Laptop className={cls} />;
    case 'tv':
      return <Tv className={cls} />;
    case 'console':
      return <Gamepad2 className={cls} />;
    case 'tablet':
      return <Tablet className={cls} />;
    default:
      return <Camera className={cls} />;
  }
}

export function DevicesView({
  model,
  devices,
  onToggleBlock,
  onUpdateRules,
  onSimulateDeviceData,
}: DevicesViewProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [editName, setEditName] = useState('');
  const [editSpeedEnabled, setEditSpeedEnabled] = useState(false);
  const [editSpeedVal, setEditSpeedVal] = useState(10);
  const [editQuotaEnabled, setEditQuotaEnabled] = useState(false);
  const [editQuotaVal, setEditQuotaVal] = useState(30);
  const [editAutoBlock, setEditAutoBlock] = useState(true);

  const startEdit = (dev: NetworkDevice) => {
    if (editingId === dev.id) {
      setEditingId(null);
      return;
    }
    setEditingId(dev.id);
    setEditName(dev.name);
    setEditSpeedEnabled(dev.speedLimitMbps !== null);
    setEditSpeedVal(dev.speedLimitMbps ?? 10);
    setEditQuotaEnabled(dev.quotaGb !== null);
    setEditQuotaVal(dev.quotaGb ?? 30);
    setEditAutoBlock(dev.autoBlockOnQuota);
  };

  const saveEdit = (deviceId: string) => {
    onUpdateRules(deviceId, {
      name: editName.trim() || 'جهاز غير مسمى',
      speedLimitMbps: editSpeedEnabled ? Math.max(1, editSpeedVal) : null,
      quotaGb: editQuotaEnabled ? Math.max(1, editQuotaVal) : null,
      autoBlockOnQuota: editAutoBlock,
    });
    setEditingId(null);
  };

  const filtered = devices.filter((d) => {
    if (filter === 'connected' && (!d.connected || d.blocked)) return false;
    if (filter === 'blocked' && !d.blocked) return false;
    if (filter === 'limited' && d.speedLimitMbps === null && d.quotaGb === null) return false;

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        d.name.toLowerCase().includes(q) ||
        d.ip.includes(q) ||
        d.mac.toLowerCase().includes(q) ||
        d.hostname.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filterTabs: { id: FilterMode; label: string; count: number }[] = [
    { id: 'all', label: 'الكل', count: devices.length },
    { id: 'connected', label: 'متصل', count: devices.filter((d) => d.connected && !d.blocked).length },
    { id: 'blocked', label: 'محظور', count: devices.filter((d) => d.blocked).length },
    {
      id: 'limited',
      label: 'بحدود',
      count: devices.filter((d) => d.speedLimitMbps !== null || d.quotaGb !== null).length,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            الأجهزة المتصلة
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            حظر وفك حظر الأجهزة عبر MAC Filter، وتحديد السرعة (QoS)، وحصة الجيجابايت لكل جهاز مع الحظر التلقائي.
          </p>
        </div>
      </div>

      {(!model.capabilities.qosBandwidth || !model.capabilities.nativeQuota) && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] p-4 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-teal-700 dark:text-teal-400" />
          <div>
            في موديل <span className="font-medium text-slate-900 dark:text-slate-100">{model.name}</span>:
            {!model.capabilities.qosBandwidth && ' تحديد السرعة لكل جهاز غير مدعوم أصلياً في هذا الموديل (تُعرض كقاعدة محاكاة).'}
            {!model.capabilities.nativeQuota && ' حصة الجيجابايت تُنفذ عبر مراقبة الاستهلاك في الخلفية (Foreground Service) ثم حظر عنوان MAC تلقائياً عند الوصول للحد.'}
          </div>
        </div>
      )}

      {/* Search + Segmented Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 self-start overflow-x-auto max-w-full">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                filter === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="بحث بالاسم أو IP أو MAC..."
            className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pr-9 pl-3 text-sm text-slate-900 dark:text-slate-100 focus:border-teal-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              لا توجد أجهزة مطابقة لعوامل التصفية الحالية.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setQuery('');
              }}
              className="mt-3 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              إعادة ضبط البحث
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/50">
                  <th className="py-3 px-4 text-right font-medium">الجهاز</th>
                  <th className="py-3 px-4 text-left font-medium">IP / MAC</th>
                  <th className="py-3 px-4 text-right font-medium">الحالة والسرعة</th>
                  <th className="py-3 px-4 text-right font-medium">حد السرعة (QoS)</th>
                  <th className="py-3 px-4 text-right font-medium">الاستهلاك / الحصة</th>
                  <th className="py-3 px-4 text-left font-medium">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((dev) => {
                  const pct = dev.quotaGb
                    ? Math.min(100, Math.round((dev.usedGb / dev.quotaGb) * 100))
                    : 0;
                  const nearLimit = dev.quotaGb !== null && pct >= 85;
                  const isEditing = editingId === dev.id;

                  return (
                    <Fragment key={dev.id}>
                      <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/35 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <DeviceIcon kind={dev.kind} />
                            <div className="min-w-0">
                              <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                                {dev.name}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {dev.band} · {dev.lastSeen}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-left code-ltr">
                          <div className="font-mono text-xs text-slate-800 dark:text-slate-200 tabular-nums">
                            {dev.ip}
                          </div>
                          <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                            {dev.mac}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {dev.blocked ? (
                            <div className="text-xs font-medium text-red-700 dark:text-red-400">
                              محظور (MAC Filter)
                            </div>
                          ) : (
                            <div>
                              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                متصل
                              </div>
                              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                                ↓ {dev.downMbps.toFixed(1)} · ↑ {dev.upMbps.toFixed(1)} Mbps
                              </div>
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {dev.speedLimitMbps ? `${dev.speedLimitMbps} Mbps` : 'مفتوحة'}
                        </td>

                        <td className="py-3.5 px-4 min-w-[160px]">
                          <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                            <span
                              className={`font-mono ${
                                nearLimit
                                  ? 'text-amber-700 dark:text-amber-400 font-medium'
                                  : 'text-slate-800 dark:text-slate-200'
                              }`}
                            >
                              {dev.usedGb.toFixed(1)}
                              {dev.quotaGb ? ` / ${dev.quotaGb} GB` : ' GB'}
                            </span>
                            {!dev.blocked && (
                              <button
                                type="button"
                                onClick={() => onSimulateDeviceData(dev.id, 3)}
                                title="محاكاة استهلاك +3 GB لاختبار الحظر التلقائي"
                                className="text-[11px] text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                              >
                                <Plus className="w-3 h-3" />
                                3G
                              </button>
                            )}
                          </div>
                          {dev.quotaGb !== null && (
                            <div className="mt-1.5 w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full ${
                                  pct >= 100
                                    ? 'bg-red-700'
                                    : nearLimit
                                    ? 'bg-amber-600'
                                    : 'bg-teal-700'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(dev)}
                              aria-label="تعديل الحدود"
                              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5" />
                              <span>الحدود</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleBlock(dev.id)}
                              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                dev.blocked
                                  ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                                  : 'border border-red-200 dark:border-red-900/70 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30'
                              }`}
                            >
                              {dev.blocked ? (
                                <>
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  <span>فك الحظر</span>
                                </>
                              ) : (
                                <>
                                  <ShieldBan className="w-3.5 h-3.5" />
                                  <span>حظر</span>
                                </>
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>

                      {isEditing && (
                        <tr className="bg-slate-50/90 dark:bg-slate-900/70">
                          <td colSpan={6} className="p-5">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                              <div>
                                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                  الاسم الظاهر للجهاز
                                </label>
                                <input
                                  type="text"
                                  value={editName}
                                  onChange={(e) => setEditName(e.target.value)}
                                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100"
                                />
                              </div>

                              <div>
                                <label className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 cursor-pointer">
                                  <span>تحديد السرعة (QoS)</span>
                                  <input
                                    type="checkbox"
                                    checked={editSpeedEnabled}
                                    onChange={(e) => setEditSpeedEnabled(e.target.checked)}
                                    className="w-4 h-4 rounded border-slate-300 text-teal-700"
                                  />
                                </label>
                                <div className="flex items-center gap-3">
                                  <input
                                    type="range"
                                    min={1}
                                    max={60}
                                    disabled={!editSpeedEnabled}
                                    value={editSpeedVal}
                                    onChange={(e) => setEditSpeedVal(Number(e.target.value))}
                                    className="flex-1 disabled:opacity-40"
                                  />
                                  <span className="font-mono text-xs tabular-nums w-16 text-left text-slate-700 dark:text-slate-300">
                                    {editSpeedEnabled ? `${editSpeedVal} Mbps` : 'مفتوحة'}
                                  </span>
                                </div>
                              </div>

                              <div>
                                <label className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 cursor-pointer">
                                  <span>حصة الجيجابايت (Data Quota)</span>
                                  <input
                                    type="checkbox"
                                    checked={editQuotaEnabled}
                                    onChange={(e) => setEditQuotaEnabled(e.target.checked)}
                                    className="w-4 h-4 rounded border-slate-300 text-teal-700"
                                  />
                                </label>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="number"
                                    min={1}
                                    max={1000}
                                    disabled={!editQuotaEnabled}
                                    value={editQuotaVal}
                                    onChange={(e) => setEditQuotaVal(Number(e.target.value))}
                                    className="w-24 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 disabled:opacity-40"
                                  />
                                  <span className="text-xs text-slate-500">GB</span>
                                  <label className="mr-auto flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      disabled={!editQuotaEnabled}
                                      checked={editAutoBlock}
                                      onChange={(e) => setEditAutoBlock(e.target.checked)}
                                      className="w-3.5 h-3.5 rounded border-slate-300 text-teal-700"
                                    />
                                    <span>حظر تلقائي عند النفاد</span>
                                  </label>
                                </div>
                              </div>
                            </div>

                            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                إلغاء
                              </button>
                              <button
                                type="button"
                                onClick={() => saveEdit(dev.id)}
                                className="px-4 py-1.5 text-xs font-medium rounded-lg bg-teal-700 hover:bg-teal-800 text-white cursor-pointer"
                              >
                                حفظ القواعد
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
