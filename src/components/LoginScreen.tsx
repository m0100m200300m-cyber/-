import { useState } from 'react';
import {
  ExternalLink,
  Copy,
  Check,
  Download,
  Sun,
  Moon,
  ArrowLeft,
  ChevronDown,
  AlertCircle,
  CheckCircle2,
  Minus,
} from 'lucide-react';
import { ROUTER_MODELS, getRouterModel } from '../data/routerModels';
import { ANDROID_PROJECT_FILES, ANDROID_ZIP_NAME } from '../data/androidProject';
import { CHROME_EXTENSION_FILES, CHROME_EXTENSION_ZIP_NAME } from '../data/chromeExtension';
import { LOCAL_BRIDGE_FILENAME, LOCAL_BRIDGE_SCRIPT } from '../data/bridgeScript';
import { createZipBlob, triggerDownloadBlob } from '../utils/zipBuilder';
import { RouterModelId } from '../types/router';
import { RouterImage } from './RouterImage';

interface LoginScreenProps {
  initialIp: string;
  initialUsername: string;
  initialModelId: RouterModelId;
  initialRemember: boolean;
  initialBridgeUrl: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onConnectLive: (data: {
    routerIp: string;
    username: string;
    password: string;
    modelId: RouterModelId;
    rememberEncrypted: boolean;
    bridgeUrl: string;
    bridgeSessionId: string;
    rawResponse: string;
    endpoint: string;
  }) => void;
  onEnterDemo: (data: {
    routerIp: string;
    username: string;
    modelId: RouterModelId;
  }) => void;
}

type EntryTab = 'extension' | 'direct' | 'android';

export function LoginScreen({
  initialIp,
  initialUsername,
  initialModelId,
  initialRemember,
  initialBridgeUrl,
  darkMode,
  onToggleDarkMode,
  onConnectLive,
  onEnterDemo,
}: LoginScreenProps) {
  const [tab, setTab] = useState<EntryTab>('android');
  const [modelId, setModelId] = useState<RouterModelId>(initialModelId);
  const [routerIp, setRouterIp] = useState(initialIp || '192.168.1.1');

  // Android files viewer
  const [selectedFileName, setSelectedFileName] = useState(ANDROID_PROJECT_FILES[0].name);
  const [copiedFile, setCopiedFile] = useState(false);

  // Optional collapsed developer bridge
  const [bridgeUrl, setBridgeUrl] = useState(initialBridgeUrl || 'http://127.0.0.1:8787');
  const [username, setUsername] = useState(initialUsername || 'admin');
  const [password, setPassword] = useState('');
  const [bridgeStatus, setBridgeStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [bridgeError, setBridgeError] = useState<string | null>(null);

  const selectedModel = getRouterModel(modelId);
  const activeAndroidFile =
    ANDROID_PROJECT_FILES.find((f) => f.name === selectedFileName) ?? ANDROID_PROJECT_FILES[0];
  const safeIp = /^(\d{1,3}\.){3}\d{1,3}$/.test(routerIp.trim()) ? routerIp.trim() : '192.168.1.1';
  const cleanBridgeUrl = bridgeUrl.trim().replace(/\/+$/, '');

  const handleModelChange = (nextId: RouterModelId) => {
    setModelId(nextId);
    const nextModel = getRouterModel(nextId);
    setRouterIp(nextModel.defaultIp);
    setUsername(nextModel.defaultUser);
    setBridgeError(null);
  };

  const downloadFile = (name: string, content: string, mime = 'text/plain;charset=utf-8') => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadExtensionZip = () => {
    const zip = createZipBlob(CHROME_EXTENSION_FILES);
    triggerDownloadBlob(CHROME_EXTENSION_ZIP_NAME, zip);
  };

  const handleDownloadAndroidZip = () => {
    const zip = createZipBlob(
      ANDROID_PROJECT_FILES.map((f) => ({ path: f.path, content: f.content }))
    );
    triggerDownloadBlob(ANDROID_ZIP_NAME, zip);
  };

  const handleCopyAndroid = async () => {
    try {
      await navigator.clipboard.writeText(activeAndroidFile.content);
      setCopiedFile(true);
      window.setTimeout(() => setCopiedFile(false), 1600);
    } catch {
      // ignore
    }
  };

  const handleLiveBridgeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBridgeError(null);
    setBridgeStatus(null);
    if (!username.trim() || !password) {
      setBridgeError('أدخل اسم المستخدم وكلمة المرور.');
      return;
    }
    setSubmitting(true);
    try {
      const resp = await fetch(`${cleanBridgeUrl}/api/router/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          routerIp: safeIp,
          username: username.trim(),
          password,
          modelId,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.ok || !data?.sessionId) {
        setBridgeError(data?.error || 'الراوتر رفض الدخول أو تعذّر التحقق.');
        return;
      }
      setBridgeStatus('تم الاتصال بنجاح.');
      onConnectLive({
        routerIp: safeIp,
        username: username.trim(),
        password,
        modelId,
        rememberEncrypted: initialRemember,
        bridgeUrl: cleanBridgeUrl,
        bridgeSessionId: String(data.sessionId),
        rawResponse: typeof data.raw === 'string' ? data.raw : JSON.stringify(data, null, 2),
        endpoint: String(data.endpoint || `http://${safeIp}/`),
      });
    } catch {
      setBridgeError(`الجسر المحلي غير يعمل على ${cleanBridgeUrl}.`);
    } finally {
      setSubmitting(false);
    }
  };

  const capabilityRows = [
    { label: 'الواي فاي ثنائي النطاق (5GHz)', ok: selectedModel.capabilities.dualBand },
    { label: 'حظر الأجهزة عبر MAC Filter', ok: selectedModel.capabilities.macFilter },
    { label: 'تحديد السرعة لكل جهاز (QoS)', ok: selectedModel.capabilities.qosBandwidth },
    { label: 'حصة الجيجابايت من الراوتر مباشرة', ok: selectedModel.capabilities.nativeQuota },
    { label: 'قراءة الإحصائيات عبر SNMP', ok: selectedModel.capabilities.snmp },
  ];

  return (
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#0B0F14] text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="flex items-center justify-between gap-8 px-6 lg:px-10 h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B]">
        <span className="text-lg font-bold tracking-tight whitespace-nowrap shrink-0 font-[var(--font-display)]">
          راوتر كنترول
        </span>
        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن'}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          <span>{darkMode ? 'فاتح' : 'داكن'}</span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 lg:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 items-stretch rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] overflow-hidden">
          <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-between gap-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 leading-snug">
                التحكم في راوترك بدون تعقيد
              </h1>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                بسبب حماية المتصفح لا يمكن لصفحة ويب على الإنترنت قراءة <span className="font-mono">192.168.1.1</span> مباشرة. اختر الطريقة الأسهل لك:
              </p>

              <div className="mt-5 flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setTab('extension')}
                  className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    tab === 'extension'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  الحل الفوري (إضافة متصفح)
                </button>
                <button
                  type="button"
                  onClick={() => setTab('direct')}
                  className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    tab === 'direct'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  فتح مباشر
                </button>
                <button
                  type="button"
                  onClick={() => setTab('android')}
                  className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    tab === 'android'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  تطبيق أندرويد
                </button>
              </div>

              {tab === 'extension' ? (
                <div className="mt-5 space-y-4">
                  <div className="rounded-xl border border-teal-200 dark:border-teal-900/70 bg-teal-50/60 dark:bg-teal-950/30 p-4 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    <strong>ده الحل العملي المباشر بدون Node.js وبدون تيرمينال:</strong> إضافة متصفح صغيرة بصلاحية الوصول لـ <span className="font-mono">192.168.1.1</span> تتصل براوترك الحقيقي مباشرة على الواي فاي وتقرأ الأجهزة وتعيد تشغيله وتعمل على <strong>Chrome / Edge</strong> بالكمبيوتر وعلى <strong>Kiwi Browser</strong> بأندرويد.
                  </div>

                  <ol className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed pr-4 list-decimal">
                    <li>حمّل ملف الإضافة الجاهز بالأسفل وفك الضغط عنه.</li>
                    <li>افتح في المتصفح: <span className="font-mono text-slate-900 dark:text-slate-100">chrome://extensions</span> ثم فعّل <strong>وضع المطوّر</strong>.</li>
                    <li>اضغط <strong>Load unpacked</strong> واختر المجلد — وستظهر أيقونة «راوتر كنترول» وتتصل براوترك مباشرةً!</li>
                  </ol>

                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleDownloadExtensionZip}
                      className="w-full h-12 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>تحميل إضافة المتصفح جاهزة ({CHROME_EXTENSION_ZIP_NAME})</span>
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <a
                        href={`http://${safeIp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-10 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <span>فتح الراوتر ({safeIp})</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          onEnterDemo({
                            routerIp: safeIp,
                            username: selectedModel.defaultUser,
                            modelId,
                          })
                        }
                        className="h-10 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>معاينة تصميم اللوحة</span>
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : tab === 'direct' ? (
                <div className="mt-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="router-model"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        موديل الراوتر
                      </label>
                      <select
                        id="router-model"
                        value={modelId}
                        onChange={(e) => handleModelChange(e.target.value as RouterModelId)}
                        className="w-full h-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100 focus:border-teal-600 focus:outline-none"
                      >
                        {ROUTER_MODELS.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="router-ip"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        عنوان صفحة الراوتر
                      </label>
                      <input
                        id="router-ip"
                        type="text"
                        dir="ltr"
                        value={routerIp}
                        onChange={(e) => setRouterIp(e.target.value)}
                        className="w-full h-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-mono text-left text-slate-900 dark:text-slate-100 tabular-nums focus:border-teal-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>اختيار سريع:</span>
                    {['192.168.1.1', '192.168.0.1', '192.168.88.1'].map((ip) => (
                      <button
                        key={ip}
                        type="button"
                        onClick={() => setRouterIp(ip)}
                        className={`px-2.5 py-1 rounded border font-mono text-[11px] cursor-pointer transition-colors ${
                          routerIp === ip
                            ? 'border-teal-600 text-teal-700 dark:text-teal-300 bg-teal-50/70 dark:bg-teal-950/40'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {ip}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3 pt-1">
                    <a
                      href={`http://${safeIp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-12 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>فتح صفحة راوترك الحقيقية ({safeIp})</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        onEnterDemo({
                          routerIp: safeIp,
                          username: selectedModel.defaultUser,
                          modelId,
                        })
                      }
                      className="w-full h-11 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>معاينة تصميم لوحة التحكم (بيانات تجريبية)</span>
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    لو عايز تطبيق مخصص على تليفونك يدخل على <span className="font-mono">{safeIp}</span> مباشرة ويحفظ كلمة المرور ويحظر الأجهزة بدون Node.js ولا كمبيوتر، افتح تبويب <strong>«تطبيق أندرويد (بدون Node.js)»</strong> بالأعلى.
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  <div className="rounded-xl border border-teal-200 dark:border-teal-900/70 bg-teal-50/60 dark:bg-teal-950/30 p-3.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed space-y-2">
                    <p>
                      مشروع أندرويد كامل يدعم <strong>4 أنواع راوترات</strong> (WE / Huawei HG630 V2 وZTE H168N وTP-Link وMikroTik) ويتصل مباشرة براوترك بدون Node.js. يحتوي أيضاً على ملف <span className="font-mono">.github/workflows/build-apk.yml</span> لبناء الـ APK تلقائياً عند رفعه على GitHub.
                    </p>
                    <button
                      type="button"
                      onClick={handleDownloadAndroidZip}
                      className="w-full h-10 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>تحميل المشروع الكامل متعدد الراوترات ({ANDROID_ZIP_NAME})</span>
                    </button>
                    <ol className="text-[11px] text-slate-600 dark:text-slate-300 pr-4 list-decimal space-y-1 pt-1">
                      <li>فك الضغط عن الملف ثم افتح <a href="https://github.com/new" target="_blank" rel="noopener noreferrer" className="font-medium text-teal-700 dark:text-teal-400 underline">github.com/new</a> وأنشئ مستودعاً جديداً.</li>
                      <li>ارفع كل الملفات (ومجلد <span className="font-mono">.github</span>) إلى المستودع.</li>
                      <li>افتح تبويب <strong>Actions</strong> وبعد دقيقتين حمّل <strong>app-debug.apk</strong> وثبّته على تليفونك.</li>
                    </ol>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {ANDROID_PROJECT_FILES.map((file) => (
                      <button
                        key={file.name}
                        type="button"
                        onClick={() => {
                          setSelectedFileName(file.name);
                          setCopiedFile(false);
                        }}
                        className={`px-3 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                          activeAndroidFile.name === file.name
                            ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 font-medium'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {file.name}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{activeAndroidFile.description}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyAndroid}
                        className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedFile ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedFile ? 'تم النسخ' : 'نسخ'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadFile(activeAndroidFile.name, activeAndroidFile.content)}
                        className="px-2.5 py-1 rounded bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>تحميل</span>
                      </button>
                    </div>
                  </div>

                  <pre className="code-ltr rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 p-4 text-[11px] font-mono leading-relaxed overflow-auto max-h-72">
                    {activeAndroidFile.content}
                  </pre>
                </div>
              )}
            </div>

            {/* Quiet optional developer bridge tucked away */}
            <details className="pt-4 border-t border-slate-100 dark:border-slate-800 group">
              <summary className="list-none flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer select-none">
                <span>خيار متقدم للمطورين: ربط هذه الصفحة بجسر محلي (Node.js)</span>
                <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
              </summary>
              <form onSubmit={handleLiveBridgeSubmit} className="mt-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">اختياري فقط لو أردت تمرير الطلبات من الكمبيوتر:</span>
                  <button
                    type="button"
                    onClick={() =>
                      downloadFile(LOCAL_BRIDGE_FILENAME, LOCAL_BRIDGE_SCRIPT, 'text/javascript;charset=utf-8')
                    }
                    className="text-[11px] font-medium text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    تحميل {LOCAL_BRIDGE_FILENAME}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    dir="ltr"
                    value={bridgeUrl}
                    onChange={(e) => setBridgeUrl(e.target.value)}
                    placeholder="http://127.0.0.1:8787"
                    className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs font-mono text-left"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs font-mono text-left"
                  />
                  <input
                    type="password"
                    dir="ltr"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="كلمة المرور"
                    className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs font-mono text-left"
                  />
                </div>

                {bridgeError && (
                  <p className="text-xs text-red-700 dark:text-red-400 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{bridgeError}</span>
                  </p>
                )}
                {bridgeStatus && (
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{bridgeStatus}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'جاري التحقق...' : 'اتصال عبر الجسر'}
                </button>
              </form>
            </details>
          </div>

          <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-900/60 border-t lg:border-t-0 lg:border-r border-slate-200 dark:border-slate-800 flex flex-col">
            <div className="relative h-60 lg:h-64 overflow-hidden bg-slate-200 dark:bg-slate-800">
              <RouterImage
                src={selectedModel.image}
                alt={selectedModel.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-4 right-5 left-5 text-white">
                <p className="text-xs text-slate-200/90 mb-1">
                  {selectedModel.vendor} · <span className="font-mono">{selectedModel.defaultIp}</span>
                </p>
                <h2 className="text-lg font-bold leading-snug">{selectedModel.name}</h2>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-5">
              <div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedModel.description}
                </p>
                <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">
                    المزايا المدعومة في هذا الموديل
                  </h3>
                  <ul className="space-y-2">
                    {capabilityRows.map((row) => (
                      <li
                        key={row.label}
                        className="flex items-center justify-between gap-3 text-xs"
                      >
                        <span className="text-slate-600 dark:text-slate-300">{row.label}</span>
                        <span
                          className={`inline-flex items-center gap-1 font-medium whitespace-nowrap shrink-0 ${
                            row.ok
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {row.ok ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              مدعوم
                            </>
                          ) : (
                            <>
                              <Minus className="w-3.5 h-3.5" />
                              غير متاح
                            </>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-200 dark:border-slate-800">
                <span className="font-medium text-slate-700 dark:text-slate-300">المصادقة: </span>
                <span className="font-mono text-[11px]">{selectedModel.authMethod}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
