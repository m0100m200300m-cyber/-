/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  Wifi,
  Smartphone,
  Code2,
  Settings,
  LogOut,
  Sun,
  Moon,
  RefreshCw,
  Menu,
  X,
} from 'lucide-react';
import {
  ConnectionMode,
  LineDiagnostics,
  NavTab,
  NetworkDevice,
  QuotaPlan,
  RequestLogEntry,
  RouterModelId,
  SavedSession,
  TrafficPoint,
  WifiConfig,
} from './types/router';
import { ROUTER_MODELS, getRouterModel } from './data/routerModels';
import {
  INITIAL_DEVICES,
  INITIAL_DIAGNOSTICS,
  INITIAL_QUOTA_PLAN,
  INITIAL_REQUEST_LOGS,
  INITIAL_TRAFFIC_SERIES,
  INITIAL_WIFI_CONFIG,
  formatShortTimeNow,
} from './data/initialState';
import {
  loadFromStorage,
  obfuscateForDemo,
  removeFromStorage,
  saveToStorage,
} from './utils/storage';
import { createRequestLog } from './utils/requestBuilder';
import { LoginScreen } from './components/LoginScreen';
import { DashboardView } from './components/DashboardView';
import { WifiSettingsView } from './components/WifiSettingsView';
import { DevicesView } from './components/DevicesView';
import { InspectorView } from './components/InspectorView';
import { AdvancedView } from './components/AdvancedView';
import { RebootModal } from './components/RebootModal';
import { RouterImage } from './components/RouterImage';
import { Toast, ToastMessage } from './components/Toast';

const KEYS = {
  session: 'rc_session_v1',
  wifi: 'rc_wifi_v1',
  devices: 'rc_devices_v1',
  quota: 'rc_quota_v1',
  logs: 'rc_logs_v1',
  theme: 'rc_theme_v1',
};

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
  { id: 'wifi', label: 'إعدادات الواي فاي', icon: Wifi },
  { id: 'devices', label: 'الأجهزة المتصلة', icon: Smartphone },
  { id: 'inspector', label: 'مفتش الطلبات', icon: Code2 },
  { id: 'advanced', label: 'الإعدادات المتقدمة', icon: Settings },
];

function generateSessionToken(): string {
  return Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    loadFromStorage<boolean>(KEYS.theme, false)
  );
  const [session, setSession] = useState<SavedSession | null>(() =>
    loadFromStorage<SavedSession | null>(KEYS.session, null)
  );
  const [connectionMode, setConnectionMode] = useState<ConnectionMode>('demo');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [rebootOpen, setRebootOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [modelId, setModelId] = useState<RouterModelId>(
    () => session?.modelId ?? 'we-hg630-v2'
  );
  const [routerIp, setRouterIp] = useState<string>(
    () => session?.routerIp ?? '192.168.1.1'
  );
  const [wifi, setWifi] = useState<WifiConfig>(() =>
    loadFromStorage<WifiConfig>(KEYS.wifi, INITIAL_WIFI_CONFIG)
  );
  const [devices, setDevices] = useState<NetworkDevice[]>(() =>
    loadFromStorage<NetworkDevice[]>(KEYS.devices, INITIAL_DEVICES)
  );
  const [quotaPlan, setQuotaPlan] = useState<QuotaPlan>(() =>
    loadFromStorage<QuotaPlan>(KEYS.quota, INITIAL_QUOTA_PLAN)
  );
  const [logs, setLogs] = useState<RequestLogEntry[]>(() =>
    loadFromStorage<RequestLogEntry[]>(KEYS.logs, INITIAL_REQUEST_LOGS)
  );
  const [diagnostics, setDiagnostics] = useState<LineDiagnostics>(INITIAL_DIAGNOSTICS);
  const [traffic, setTraffic] = useState<TrafficPoint[]>(INITIAL_TRAFFIC_SERIES);

  const activeModel = getRouterModel(modelId);
  const sessionToken = session?.sessionToken ?? 'a8f4c12e9d07b31a';

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    setToast({ id: `${Date.now()}`, text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    saveToStorage(KEYS.theme, darkMode);
  }, [darkMode]);

  useEffect(() => saveToStorage(KEYS.wifi, wifi), [wifi]);
  useEffect(() => saveToStorage(KEYS.devices, devices), [devices]);
  useEffect(() => saveToStorage(KEYS.quota, quotaPlan), [quotaPlan]);
  useEffect(() => saveToStorage(KEYS.logs, logs.slice(0, 40)), [logs]);

  // Subtle realistic live traffic simulation
  useEffect(() => {
    if (!isLoggedIn) return;
    const interval = window.setInterval(() => {
      setDiagnostics((prev) => {
        const downDelta = (Math.random() - 0.5) * 6;
        const upDelta = (Math.random() - 0.5) * 1.4;
        const nextDown = Math.max(8, Math.min(prev.maxDownMbps - 4, prev.actualDownMbps + downDelta));
        const nextUp = Math.max(1.2, Math.min(prev.maxUpMbps - 2, prev.actualUpMbps + upDelta));

        setTraffic((series) => [
          ...series.slice(-11),
          {
            time: formatShortTimeNow(),
            down: Number(nextDown.toFixed(1)),
            up: Number(nextUp.toFixed(1)),
          },
        ]);

        return {
          ...prev,
          actualDownMbps: Number(nextDown.toFixed(1)),
          actualUpMbps: Number(nextUp.toFixed(1)),
          uptimeSeconds: prev.uptimeSeconds + 4,
        };
      });
    }, 4500);
    return () => window.clearInterval(interval);
  }, [isLoggedIn]);

  const appendLog = useCallback(
    (entry: RequestLogEntry) => {
      setLogs((prev) => [entry, ...prev].slice(0, 40));
    },
    []
  );

  const sendBridgeRequest = useCallback(
    async (actionLabel: string, path: string, method: 'GET' | 'POST' = 'GET', payload?: string) => {
      if (connectionMode !== 'live' || !session?.bridgeUrl || !session?.bridgeSessionId) return;
      try {
        const resp = await fetch(`${session.bridgeUrl}/api/router/request`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Session-Id': session.bridgeSessionId,
          },
          body: JSON.stringify({ path, method, payload }),
        });
        const data = await resp.json().catch(() => ({}));
        appendLog({
          id: `live-${Date.now()}`,
          timestamp: new Date().toTimeString().slice(0, 8),
          actionLabel: `[حقيقي] ${actionLabel}`,
          routerModelId: modelId,
          method,
          url: data.url || `http://${routerIp}${path}`,
          statusCode: data.status || resp.status,
          durationMs: 0,
          headers: { 'X-Bridge': session.bridgeUrl },
          payload: payload || '',
          responseBody: typeof data.raw === 'string' ? data.raw : JSON.stringify(data, null, 2),
        });
        if (!data.ok) {
          notify(`الراوتر لم يقبل الطلب (${data.status || resp.status}). راجع مفتش الطلبات.`, 'warning');
        }
      } catch {
        notify('انقطع الاتصال بالجسر المحلي. تأكد من استمرار تشغيل router-bridge.mjs.', 'warning');
      }
    },
    [connectionMode, session, modelId, routerIp, appendLog, notify]
  );

  const handleConnectLive = (data: {
    routerIp: string;
    username: string;
    password: string;
    modelId: RouterModelId;
    rememberEncrypted: boolean;
    bridgeUrl: string;
    bridgeSessionId: string;
    rawResponse: string;
    endpoint: string;
  }) => {
    const model = getRouterModel(data.modelId);
    const nextSession: SavedSession = {
      routerIp: data.routerIp,
      username: data.username,
      passwordEncoded: '',
      rememberEncrypted: data.rememberEncrypted,
      modelId: data.modelId,
      sessionToken: data.bridgeSessionId,
      connectionMode: 'live',
      bridgeUrl: data.bridgeUrl,
      bridgeSessionId: data.bridgeSessionId,
    };

    setSession(nextSession);
    setConnectionMode('live');
    setModelId(data.modelId);
    setRouterIp(data.routerIp);
    setDiagnostics((prev) => ({ ...prev, gatewayIp: data.routerIp }));
    setIsLoggedIn(true);
    setActiveTab('inspector');

    if (data.rememberEncrypted) {
      saveToStorage(KEYS.session, {
        ...nextSession,
        bridgeSessionId: undefined,
      });
    } else {
      removeFromStorage(KEYS.session);
    }

    appendLog({
      id: `live-login-${Date.now()}`,
      timestamp: new Date().toTimeString().slice(0, 8),
      actionLabel: `[حقيقي] تسجيل الدخول في ${model.name}`,
      routerModelId: data.modelId,
      method: 'POST',
      url: data.endpoint,
      statusCode: 200,
      durationMs: 0,
      headers: { 'X-Bridge': data.bridgeUrl },
      payload: JSON.stringify({ username: data.username, password: '••••••••' }, null, 2),
      responseBody: data.rawResponse,
    });

    notify(`تم التحقق والاتصال الفعلي براوترك (${data.routerIp}).`);
    void sendBridgeRequest('قراءة معلومات الأجهزة', model.endpoints.devices, 'GET');
  };

  const handleEnterDemo = (data: {
    routerIp: string;
    username: string;
    modelId: RouterModelId;
  }) => {
    const token = generateSessionToken();
    const model = getRouterModel(data.modelId);
    setSession({
      routerIp: data.routerIp,
      username: data.username,
      passwordEncoded: '',
      rememberEncrypted: false,
      modelId: data.modelId,
      sessionToken: token,
      connectionMode: 'demo',
    });
    setConnectionMode('demo');
    setModelId(data.modelId);
    setRouterIp(data.routerIp);
    setDiagnostics((prev) => ({ ...prev, gatewayIp: data.routerIp }));
    setIsLoggedIn(true);
    setActiveTab('dashboard');
    notify(`تم فتح المعاينة التجريبية (${model.name}) ببيانات افتراضية.`, 'info');
  };

  const handleSwitchModel = (nextId: RouterModelId) => {
    const nextModel = getRouterModel(nextId);
    setModelId(nextId);
    setRouterIp(nextModel.defaultIp);
    setDiagnostics((prev) => ({ ...prev, gatewayIp: nextModel.defaultIp }));
    if (session?.rememberEncrypted) {
      const updated = { ...session, modelId: nextId, routerIp: nextModel.defaultIp };
      setSession(updated);
      saveToStorage(KEYS.session, updated);
    }
    appendLog(
      createRequestLog({
        model: nextModel,
        routerIp: nextModel.defaultIp,
        sessionToken,
        actionLabel: `تبديل ملف التعريف إلى ${nextModel.vendor}`,
        endpointKey: 'stats',
        method: 'GET',
      })
    );
    notify(`تم التبديل إلى ملف ${nextModel.name}.`, 'info');
  };

  const handleSaveWifi = (next: WifiConfig, bandLabel: string) => {
    setWifi(next);
    const band = bandLabel === '5 GHz' ? next.band5 : next.band24;
    appendLog(
      createRequestLog({
        model: activeModel,
        routerIp,
        sessionToken,
        actionLabel: `تحديث إعدادات الواي فاي (${bandLabel})`,
        endpointKey: 'wifi',
        method: 'POST',
        payloadObj: {
          Band: bandLabel,
          SSID: band.ssid,
          Security: band.security,
          Hidden: band.hidden,
          MaxClients: band.maxClients,
          Channel: band.channel,
          GuestEnabled: next.guestEnabled,
        },
      })
    );
    notify(`تم حفظ وتطبيق إعدادات واي فاي ${bandLabel} بنجاح.`);
  };

  const handleToggleHideWifi = () => {
    const nextHidden = !wifi.band24.hidden;
    const nextWifi: WifiConfig = {
      ...wifi,
      band24: { ...wifi.band24, hidden: nextHidden },
    };
    setWifi(nextWifi);
    appendLog(
      createRequestLog({
        model: activeModel,
        routerIp,
        sessionToken,
        actionLabel: nextHidden ? 'إخفاء شبكة الواي فاي' : 'إظهار شبكة الواي فاي',
        endpointKey: 'wifi',
        method: 'POST',
        payloadObj: { SSID: nextWifi.band24.ssid, HideBroadcast: nextHidden },
      })
    );
    notify(nextHidden ? 'تم إخفاء اسم شبكة الواي فاي (2.4 GHz).' : 'تم إظهار شبكة الواي فاي للبحث.');
  };

  const handleToggleGuestWifi = () => {
    const nextGuest = !wifi.guestEnabled;
    setWifi((prev) => ({ ...prev, guestEnabled: nextGuest }));
    appendLog(
      createRequestLog({
        model: activeModel,
        routerIp,
        sessionToken,
        actionLabel: nextGuest ? 'تفعيل شبكة الضيوف' : 'إيقاف شبكة الضيوف',
        endpointKey: 'wifi',
        method: 'POST',
        payloadObj: { GuestSSID: wifi.guestSsid, Enable: nextGuest },
      })
    );
    notify(nextGuest ? 'تم تفعيل شبكة الضيوف.' : 'تم إيقاف شبكة الضيوف.');
  };

  const handleToggleBlock = (deviceId: string) => {
    const target = devices.find((d) => d.id === deviceId);
    if (!target) return;
    const nextBlocked = !target.blocked;

    setDevices((prev) =>
      prev.map((d) =>
        d.id === deviceId
          ? {
              ...d,
              blocked: nextBlocked,
              connected: !nextBlocked,
              downMbps: nextBlocked ? 0 : 6.4,
              upMbps: nextBlocked ? 0 : 0.9,
              lastSeen: nextBlocked ? 'محظور الآن' : 'الآن',
            }
          : d
      )
    );

    appendLog(
      createRequestLog({
        model: activeModel,
        routerIp,
        sessionToken,
        actionLabel: nextBlocked
          ? `حظر الجهاز ${target.name} (MAC Filter)`
          : `فك حظر الجهاز ${target.name}`,
        endpointKey: 'macFilter',
        method: 'POST',
        payloadObj: {
          Mode: 'Blacklist',
          Action: nextBlocked ? 'ADD' : 'DELETE',
          MACAddress: target.mac,
          DeviceName: target.name,
        },
      })
    );

    notify(
      nextBlocked
        ? `تم إضافة ${target.mac} إلى القائمة السوداء وحظر الجهاز.`
        : `تم فك الحظر عن ${target.name}.`,
      nextBlocked ? 'warning' : 'success'
    );
  };

  const handleUpdateRules = (
    deviceId: string,
    patch: {
      name: string;
      speedLimitMbps: number | null;
      quotaGb: number | null;
      autoBlockOnQuota: boolean;
    }
  ) => {
    const target = devices.find((d) => d.id === deviceId);
    if (!target) return;

    setDevices((prev) =>
      prev.map((d) => (d.id === deviceId ? { ...d, ...patch } : d))
    );

    appendLog(
      createRequestLog({
        model: activeModel,
        routerIp,
        sessionToken,
        actionLabel: `تحديث حدود السرعة والحصة (${patch.name})`,
        endpointKey: 'qos',
        method: 'POST',
        payloadObj: {
          MACAddress: target.mac,
          MaxDownMbps: patch.speedLimitMbps ?? 'unlimited',
          QuotaGB: patch.quotaGb ?? 'unlimited',
          AutoBlockOnQuota: patch.autoBlockOnQuota,
        },
      })
    );
    notify(`تم تحديث حدود الجهاز "${patch.name}".`);
  };

  const handleSimulateDeviceData = (deviceId: string, addGb: number) => {
    const target = devices.find((d) => d.id === deviceId);
    if (!target) return;

    const nextUsed = Number((target.usedGb + addGb).toFixed(1));
    const reachedQuota =
      target.quotaGb !== null &&
      target.autoBlockOnQuota &&
      nextUsed >= target.quotaGb;

    setDevices((prev) =>
      prev.map((d) =>
        d.id === deviceId
          ? {
              ...d,
              usedGb: nextUsed,
              blocked: reachedQuota ? true : d.blocked,
              connected: reachedQuota ? false : d.connected,
              downMbps: reachedQuota ? 0 : d.downMbps,
              upMbps: reachedQuota ? 0 : d.upMbps,
              lastSeen: reachedQuota ? 'محظور (نفاد الحصة)' : d.lastSeen,
            }
          : d
      )
    );

    setQuotaPlan((prev) => ({
      ...prev,
      consumedGb: Number((prev.consumedGb + addGb).toFixed(1)),
    }));

    if (reachedQuota) {
      appendLog(
        createRequestLog({
          model: activeModel,
          routerIp,
          sessionToken,
          actionLabel: `حظر تلقائي بعد نفاد الحصة (${target.name})`,
          endpointKey: 'macFilter',
          method: 'POST',
          payloadObj: {
            Trigger: 'QuotaExceeded',
            UsedGB: nextUsed,
            QuotaGB: target.quotaGb,
            MACAddress: target.mac,
            Action: 'ADD_BLACKLIST',
          },
        })
      );
      notify(
        `وصل "${target.name}" إلى حده (${target.quotaGb} GB) وتم حظره تلقائياً عبر MAC Filter.`,
        'warning'
      );
    } else {
      notify(`تمت محاكاة استهلاك +${addGb} GB للجهاز "${target.name}".`, 'info');
    }
  };

  const handleSimulatePlanUsage = () => {
    setQuotaPlan((prev) => {
      const next = Number((prev.consumedGb + 5).toFixed(1));
      const pct = Math.round((next / Math.max(prev.monthlyLimitGb, 1)) * 100);
      if (pct >= prev.warningThresholdPercent) {
        notify(`تنبيه: بلغ استهلاك الباقة ${pct}% (${next} / ${prev.monthlyLimitGb} GB).`, 'warning');
      } else {
        notify(`تمت إضافة 5 GB لاستهلاك المحاكاة (${next} GB).`, 'info');
      }
      return { ...prev, consumedGb: next };
    });
  };

  const handleAddManualMacBlock = (mac: string, label: string) => {
    if (devices.some((d) => d.mac.toUpperCase() === mac.toUpperCase())) {
      notify('هذا العنوان موجود بالفعل في قائمة الأجهزة.', 'warning');
      return;
    }
    const newDev: NetworkDevice = {
      id: `dev-manual-${Date.now()}`,
      name: label,
      hostname: 'manual-entry',
      kind: 'iot',
      ip: '—',
      mac,
      band: '2.4 GHz',
      connected: false,
      blocked: true,
      downMbps: 0,
      upMbps: 0,
      speedLimitMbps: null,
      usedGb: 0,
      quotaGb: null,
      autoBlockOnQuota: false,
      lastSeen: 'محظور يدوياً',
      signalDbm: null,
    };
    setDevices((prev) => [newDev, ...prev]);
    appendLog(
      createRequestLog({
        model: activeModel,
        routerIp,
        sessionToken,
        actionLabel: `حظر يدوي لعنوان ${mac}`,
        endpointKey: 'macFilter',
        method: 'POST',
        payloadObj: { Mode: 'Blacklist', Action: 'ADD', MACAddress: mac, Label: label },
      })
    );
    notify(`تم إضافة ${mac} إلى القائمة السوداء.`);
  };

  const handleSaveQuotaPlan = (next: QuotaPlan) => {
    setQuotaPlan(next);
    notify('تم حفظ إعدادات الباقة الشهرية ومراقب الاستهلاك.');
  };

  const handleChangeAdminPassword = (_currentPass: string, newPass: string) => {
    if (session) {
      const updated = { ...session, passwordEncoded: obfuscateForDemo(newPass) };
      setSession(updated);
      if (updated.rememberEncrypted) saveToStorage(KEYS.session, updated);
    }
    appendLog(
      createRequestLog({
        model: activeModel,
        routerIp,
        sessionToken,
        actionLabel: 'تغيير كلمة مرور صفحة الراوتر',
        endpointKey: 'adminPassword',
        method: 'POST',
        payloadObj: { UserName: session?.username ?? 'admin', NewPassword: '••••••••' },
      })
    );
    notify('تم تحديث كلمة مرور صفحة إدارة الراوتر بنجاح.');
  };

  const handleRebootComplete = () => {
    setRebootOpen(false);
    setDiagnostics((prev) => ({ ...prev, uptimeSeconds: 12, status: 'متصل' }));
    if (connectionMode === 'live') {
      void sendBridgeRequest(
        'إعادة تشغيل الراوتر (Reboot)',
        activeModel.endpoints.reboot,
        'POST',
        JSON.stringify({ action: 'reboot' })
      );
    } else {
      appendLog(
        createRequestLog({
          model: activeModel,
          routerIp,
          sessionToken,
          actionLabel: 'إعادة تشغيل الراوتر (Reboot)',
          endpointKey: 'reboot',
          method: 'POST',
          payloadObj: { action: 'reboot' },
        })
      );
    }
    notify('اكتملت إعادة تشغيل الراوتر واستعادة اتصال الخط.');
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      model: activeModel.id,
      routerIp,
      wifi,
      quotaPlan,
      devices: devices.map(({ id, name, mac, blocked, speedLimitMbps, quotaGb, autoBlockOnQuota }) => ({
        id,
        name,
        mac,
        blocked,
        speedLimitMbps,
        quotaGb,
        autoBlockOnQuota,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `router-backup-${activeModel.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('تم تصدير ملف النسخة الاحتياطية (JSON).');
  };

  const handleResetAll = () => {
    setWifi(INITIAL_WIFI_CONFIG);
    setDevices(INITIAL_DEVICES);
    setQuotaPlan(INITIAL_QUOTA_PLAN);
    setLogs(INITIAL_REQUEST_LOGS);
    setDiagnostics(INITIAL_DIAGNOSTICS);
    setTraffic(INITIAL_TRAFFIC_SERIES);
    notify('تمت استعادة البيانات الافتراضية.', 'info');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setMobileMenuOpen(false);
    notify('تم تسجيل الخروج من جلسة الراوتر.', 'info');
  };

  if (!isLoggedIn) {
    return (
      <>
        <LoginScreen
          initialIp={session?.routerIp ?? '192.168.1.1'}
          initialUsername={session?.username ?? 'admin'}
          initialModelId={session?.modelId ?? 'we-hg630-v2'}
          initialRemember={session?.rememberEncrypted ?? true}
          initialBridgeUrl={session?.bridgeUrl ?? 'http://127.0.0.1:8787'}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onConnectLive={handleConnectLive}
          onEnterDemo={handleEnterDemo}
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  const currentNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'لوحة التحكم';

  return (
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#0B0F14] text-slate-900 dark:text-slate-100 flex">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar (Right side in RTL) */}
      <aside
        className={`fixed inset-y-0 right-0 z-50 w-64 bg-white dark:bg-[#0F141B] border-l border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-lg font-bold tracking-tight whitespace-nowrap shrink-0 font-[var(--font-display)]">
            راوتر كنترول
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="إغلاق القائمة"
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-teal-50 dark:bg-teal-950/45 text-teal-800 dark:text-teal-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Router Profile Switcher in Sidebar Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-3">
            <RouterImage
              src={activeModel.image}
              alt={activeModel.name}
              className="w-11 h-11 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                {activeModel.vendor}
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate code-ltr">
                {routerIp}
              </div>
            </div>
          </div>

          <select
            aria-label="تبديل موديل الراوتر"
            value={modelId}
            onChange={(e) => handleSwitchModel(e.target.value as RouterModelId)}
            className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 text-xs text-slate-700 dark:text-slate-200 focus:border-teal-600 focus:outline-none"
          >
            {ROUTER_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0F141B]/95 backdrop-blur-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="فتح القائمة"
              className="lg:hidden p-2 -mr-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 dark:text-slate-400 truncate whitespace-nowrap">
              <span>{activeModel.name}</span>
              <span className="mx-2 text-slate-300 dark:text-slate-600">/</span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {currentNavLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setRebootOpen(true)}
              className="px-3.5 py-2 text-xs font-medium rounded-lg bg-teal-700 hover:bg-teal-800 text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">إعادة تشغيل</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1320px] w-full mx-auto">
          {connectionMode === 'demo' ? (
            <div className="mb-5 rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/80 dark:bg-amber-950/35 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
              <span>
                <strong>وضع المعاينة التجريبي:</strong> البيانات المعروضة الآن افتراضية وليست من راوترك الحقيقي.
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="font-medium underline hover:text-amber-950 dark:hover:text-amber-100 cursor-pointer self-start sm:self-auto whitespace-nowrap"
              >
                الانتقال للاتصال الحقيقي
              </button>
            </div>
          ) : (
            <div className="mb-5 rounded-xl border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/70 dark:bg-emerald-950/30 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-emerald-900 dark:text-emerald-200">
              <span>
                <strong>متصل فعلياً براوترك ({routerIp})</strong> عبر الجسر المحلي — افتح «مفتش الطلبات» لمراجعة الرد الخام من الراوتر.
              </span>
              <button
                type="button"
                onClick={() => void sendBridgeRequest('فحص الأجهزة من الراوتر', activeModel.endpoints.devices, 'GET')}
                className="font-medium underline cursor-pointer self-start sm:self-auto whitespace-nowrap"
              >
                إرسال طلب قراءة حقيقي الآن
              </button>
            </div>
          )}

          {activeTab === 'dashboard' && (
            <DashboardView
              model={activeModel}
              diagnostics={diagnostics}
              devices={devices}
              wifi={wifi}
              quotaPlan={quotaPlan}
              traffic={traffic}
              logs={logs}
              onOpenReboot={() => setRebootOpen(true)}
              onToggleHideWifi={handleToggleHideWifi}
              onToggleGuestWifi={handleToggleGuestWifi}
              onSimulateUsage={handleSimulatePlanUsage}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'wifi' && (
            <WifiSettingsView
              model={activeModel}
              routerIp={routerIp}
              wifi={wifi}
              onSaveWifi={handleSaveWifi}
            />
          )}

          {activeTab === 'devices' && (
            <DevicesView
              model={activeModel}
              devices={devices}
              onToggleBlock={handleToggleBlock}
              onUpdateRules={handleUpdateRules}
              onSimulateDeviceData={handleSimulateDeviceData}
            />
          )}

          {activeTab === 'inspector' && (
            <InspectorView
              model={activeModel}
              logs={logs}
              onClearLogs={() => {
                setLogs([]);
                notify('تم مسح سجل الطلبات.', 'info');
              }}
              onNotify={(text) => notify(text, 'info')}
            />
          )}

          {activeTab === 'advanced' && (
            <AdvancedView
              model={activeModel}
              routerIp={routerIp}
              quotaPlan={quotaPlan}
              devices={devices}
              onSaveQuotaPlan={handleSaveQuotaPlan}
              onChangeAdminPassword={handleChangeAdminPassword}
              onOpenReboot={() => setRebootOpen(true)}
              onAddManualMacBlock={handleAddManualMacBlock}
              onToggleBlock={handleToggleBlock}
              onExportBackup={handleExportBackup}
              onResetAll={handleResetAll}
            />
          )}
        </main>
      </div>

      <RebootModal
        open={rebootOpen}
        routerName={activeModel.name}
        routerIp={routerIp}
        onCancel={() => setRebootOpen(false)}
        onComplete={handleRebootComplete}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
