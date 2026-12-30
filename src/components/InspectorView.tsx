import { useState } from 'react';
import { Copy, Check, Trash2 } from 'lucide-react';
import {
  ANDROID_ENCRYPTED_PREFS_SNIPPET,
  ANDROID_GATEWAY_SNIPPET,
  PROTOCOL_GUIDE,
  buildCurlSnippet,
  buildKotlinOkHttpSnippet,
  getRouterModel,
} from '../data/routerModels';
import { RequestLogEntry, RouterModel } from '../types/router';

interface InspectorViewProps {
  model: RouterModel;
  logs: RequestLogEntry[];
  onClearLogs: () => void;
  onNotify: (text: string) => void;
}

type CodeTab = 'http' | 'curl' | 'kotlin' | 'gateway' | 'prefs';

export function InspectorView({ model, logs, onClearLogs, onNotify }: InspectorViewProps) {
  const [selectedId, setSelectedId] = useState<string>(logs[0]?.id ?? '');
  const [codeTab, setCodeTab] = useState<CodeTab>('http');
  const [copied, setCopied] = useState(false);

  const selected = logs.find((l) => l.id === selectedId) ?? logs[0] ?? null;

  const getSnippet = (): string => {
    if (codeTab === 'gateway') return ANDROID_GATEWAY_SNIPPET;
    if (codeTab === 'prefs') return ANDROID_ENCRYPTED_PREFS_SNIPPET;
    if (!selected) return '// نفّذ أي إجراء داخل لوحة التحكم لعرض الطلب الفعلي هنا';

    if (codeTab === 'curl') {
      return buildCurlSnippet({
        method: selected.method,
        url: selected.url,
        headers: selected.headers,
        payload: selected.payload,
      });
    }
    if (codeTab === 'kotlin') {
      return buildKotlinOkHttpSnippet({
        model: getRouterModel(selected.routerModelId),
        method: selected.method,
        url: selected.url,
        payload: selected.payload,
        actionLabel: selected.actionLabel,
      });
    }
    return '';
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onNotify('تم نسخ الكود إلى الحافظة.');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      onNotify('تعذّر النسخ التلقائي — حدد النص واضغط Ctrl+C.');
    }
  };

  const codeTabs: { id: CodeTab; label: string }[] = [
    { id: 'http', label: 'الطلب والاستجابة' },
    { id: 'curl', label: 'cURL' },
    { id: 'kotlin', label: 'Kotlin (OkHttp)' },
    { id: 'gateway', label: 'اكتشاف IP' },
    { id: 'prefs', label: 'تشفير البيانات' },
  ];

  const activeCodeText = getSnippet();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            مفتش طلبات الشبكة والأكواد
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            كل إجراء تنفّذه في التطبيق يُسجّل هنا بطلب HTTP المطابق لموديل {model.name} مع كود Android Kotlin وcURL جاهز للنسخ.
          </p>
        </div>

        <button
          type="button"
          onClick={onClearLogs}
          className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer self-start whitespace-nowrap shrink-0"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>مسح السجل</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Request list */}
        <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-slate-800 dark:text-slate-200">سجل الطلبات</span>
            <span className="font-mono tabular-nums">{logs.length} طلب</span>
          </div>
          {logs.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              السجل فارغ حالياً. جرّب تغيير إعدادات الواي فاي أو حظر جهاز لتسجيل الطلب.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[460px] overflow-y-auto">
              {logs.map((entry) => {
                const active = selected?.id === entry.id;
                let pathOnly = entry.url;
                try {
                  pathOnly = new URL(entry.url).pathname;
                } catch {
                  // fallback
                }
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(entry.id)}
                      className={`w-full text-right px-4 py-3.5 transition-colors cursor-pointer ${
                        active
                          ? 'bg-teal-50/80 dark:bg-teal-950/35'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                          {entry.actionLabel}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-emerald-700 dark:text-emerald-400 shrink-0">
                          {entry.statusCode} · {entry.durationMs}ms
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        <span className="truncate code-ltr">
                          {entry.method} {pathOnly}
                        </span>
                        <span className="tabular-nums shrink-0">{entry.timestamp}</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Detail + Code Generator */}
        <div className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/90 overflow-x-auto max-w-full">
              {codeTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCodeTab(tab.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    codeTab === tab.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {codeTab !== 'http' && (
              <button
                type="button"
                onClick={() => handleCopy(activeCodeText)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'تم النسخ' : 'نسخ الكود'}</span>
              </button>
            )}
          </div>

          <div className="p-5">
            {codeTab === 'http' ? (
              selected ? (
                <div className="space-y-4">
                  <div className="code-ltr rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5">
                    <div className="text-xs font-mono font-medium text-teal-700 dark:text-teal-400 break-all">
                      {selected.method} {selected.url}
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-mono text-slate-500 mb-1">Headers</div>
                      <pre className="text-[11px] font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-all leading-relaxed">
                        {Object.entries(selected.headers)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join('\n')}
                      </pre>
                    </div>
                    {selected.payload && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800">
                        <div className="text-[11px] font-mono text-slate-500 mb-1">Request Body</div>
                        <pre className="text-[11px] font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-all leading-relaxed">
                          {selected.payload}
                        </pre>
                      </div>
                    )}
                  </div>

                  <div className="code-ltr rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5">
                    <div className="flex items-center justify-between text-[11px] font-mono mb-1.5">
                      <span className="text-slate-500">Response Body</span>
                      <span className="text-emerald-700 dark:text-emerald-400">
                        HTTP {selected.statusCode} OK · {selected.durationMs}ms
                      </span>
                    </div>
                    <pre className="text-[11px] font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-all leading-relaxed">
                      {selected.responseBody}
                    </pre>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
                  اختر طلباً من القائمة لعرض تفاصيله.
                </p>
              )
            ) : (
              <pre className="code-ltr rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 p-4 text-xs font-mono leading-relaxed overflow-x-auto max-h-[420px]">
                {activeCodeText}
              </pre>
            )}
          </div>
        </div>
      </div>

      {/* Protocol comparison matrix */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            مقارنة طرق التحكم في الراوتر
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            ملخص البروتوكولات المتاحة وكيفية اختيار الأنسب لكل شركة راوتر
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/50">
                <th className="py-3 px-5 text-right font-medium">الطريقة / البروتوكول</th>
                <th className="py-3 px-5 text-right font-medium">الانتشار</th>
                <th className="py-3 px-5 text-right font-medium">الميزة</th>
                <th className="py-3 px-5 text-right font-medium">العيب</th>
                <th className="py-3 px-5 text-right font-medium">الأنسب لـ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {PROTOCOL_GUIDE.map((row) => (
                <tr key={row.name}>
                  <td className="py-3.5 px-5 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.name}
                  </td>
                  <td className="py-3.5 px-5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {row.support}
                  </td>
                  <td className="py-3.5 px-5 text-slate-600 dark:text-slate-300 leading-relaxed min-w-[200px]">
                    {row.pros}
                  </td>
                  <td className="py-3.5 px-5 text-slate-600 dark:text-slate-300 leading-relaxed min-w-[200px]">
                    {row.cons}
                  </td>
                  <td className="py-3.5 px-5 font-medium text-teal-700 dark:text-teal-400 whitespace-nowrap">
                    {row.bestFor}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
