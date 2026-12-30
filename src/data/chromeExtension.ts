import { ZipEntry } from '../utils/zipBuilder';

export const CHROME_EXTENSION_ZIP_NAME = 'router-control-extension.zip';

export const CHROME_EXTENSION_FILES: ZipEntry[] = [
  {
    path: 'manifest.json',
    content: JSON.stringify(
      {
        manifest_version: 3,
        name: 'راوتر كنترول — اتصال مباشر بالراوتر',
        version: '1.0.0',
        description:
          'يتصل مباشرة براوترك المحلي (192.168.1.1 / 192.168.0.1) بدون Node.js أو سيرفر خارجي.',
        permissions: ['storage'],
        host_permissions: [
          'http://192.168.1.1/*',
          'http://192.168.0.1/*',
          'http://192.168.88.1/*',
          'http://192.168.100.1/*',
        ],
        action: {
          default_title: 'راوتر كنترول',
          default_popup: 'popup.html',
        },
      },
      null,
      2
    ),
  },
  {
    path: 'popup.html',
    content: `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>راوتر كنترول</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <header class="top">
    <strong>راوتر كنترول</strong>
    <span class="sub">اتصال محلي مباشر</span>
  </header>

  <main>
    <div class="field">
      <label for="model">موديل الراوتر</label>
      <select id="model">
        <option value="we-hg630-v2">WE / Huawei HG630 V2</option>
        <option value="zte-h168n">ZTE ZXHN H168N</option>
        <option value="tplink-archer-c6">TP-Link Archer</option>
        <option value="mikrotik">MikroTik RouterOS</option>
      </select>
    </div>

    <div class="field">
      <label for="ip">عنوان الراوتر (IP)</label>
      <input id="ip" dir="ltr" value="192.168.1.1" />
    </div>

    <div class="row">
      <div class="field">
        <label for="user">المستخدم</label>
        <input id="user" dir="ltr" value="admin" />
      </div>
      <div class="field">
        <label for="pass">كلمة المرور</label>
        <input id="pass" type="password" dir="ltr" placeholder="كلمة مرور الراوتر" />
      </div>
    </div>

    <div class="actions">
      <button id="btnProbe" class="btn secondary">فحص الراوتر</button>
      <button id="btnLogin" class="btn primary">تسجيل دخول حقيقي</button>
    </div>

    <div id="status" class="status hidden"></div>

    <section id="panel" class="panel hidden">
      <div class="actions">
        <button id="btnDevices" class="btn secondary">قراءة الأجهزة</button>
        <button id="btnReboot" class="btn danger">إعادة تشغيل</button>
      </div>
    </section>

    <pre id="output" class="output hidden" dir="ltr"></pre>

    <a id="openRouter" class="link" href="http://192.168.1.1" target="_blank" rel="noopener noreferrer">
      فتح صفحة الراوتر الرسمية ↗
    </a>
  </main>

  <script src="popup.js"></script>
</body>
</html>`,
  },
  {
    path: 'styles.css',
    content: `* { box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif; }
body { width: 360px; margin: 0; background: #f6f7f9; color: #0f172a; }
.top { padding: 12px 14px; background: #fff; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; }
.sub { font-size: 11px; color: #0f766e; font-weight: 600; }
main { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.field { display: flex; flex-direction: column; gap: 4px; }
label { font-size: 12px; color: #334155; font-weight: 600; }
input, select { height: 36px; border: 1px solid #cbd5e1; border-radius: 8px; padding: 0 10px; font-size: 13px; background: #fff; color: #0f172a; }
.actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.btn { height: 36px; border-radius: 8px; border: 1px solid transparent; font-size: 12px; font-weight: 600; cursor: pointer; }
.btn.primary { background: #0f766e; color: #fff; }
.btn.secondary { background: #fff; border-color: #cbd5e1; color: #0f172a; }
.btn.danger { background: #b91c1c; color: #fff; }
.status { font-size: 12px; padding: 9px 10px; border-radius: 8px; line-height: 1.5; }
.status.ok { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
.status.err { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
.panel { display: flex; flex-direction: column; gap: 8px; padding-top: 4px; border-top: 1px solid #e2e8f0; }
.output { margin: 0; padding: 10px; border-radius: 8px; background: #0f172a; color: #e2e8f0; font-family: ui-monospace, monospace; font-size: 11px; max-height: 170px; overflow: auto; white-space: pre-wrap; word-break: break-all; }
.link { text-align: center; font-size: 12px; color: #0f766e; text-decoration: none; padding-top: 4px; }
.hidden { display: none; }`,
  },
  {
    path: 'popup.js',
    content: `const $ = (id) => document.getElementById(id);
let csrfToken = '';

function showStatus(msg, ok = true) {
  const el = $('status');
  el.textContent = msg;
  el.className = 'status ' + (ok ? 'ok' : 'err');
}

function showOutput(text) {
  const el = $('output');
  el.textContent = (text || '').slice(0, 2000);
  el.classList.remove('hidden');
}

function extractCsrf(html) {
  const m = html.match(/name=["']csrf_token["']\\s+content=["']([^"']+)["']/i);
  return m ? m[1] : '';
}

function syncLink() {
  const ip = $('ip').value.trim();
  $('openRouter').href = 'http://' + ip;
}

$('ip').addEventListener('input', syncLink);

chrome.storage?.local?.get(['routerIp', 'routerUser', 'routerModel'], (data) => {
  if (data.routerIp) $('ip').value = data.routerIp;
  if (data.routerUser) $('user').value = data.routerUser;
  if (data.routerModel) $('model').value = data.routerModel;
  syncLink();
});

$('btnProbe').addEventListener('click', async () => {
  const ip = $('ip').value.trim();
  try {
    const resp = await fetch('http://' + ip + '/', { credentials: 'include' });
    const html = await resp.text();
    const title = (html.match(/<title[^>]*>([^<]+)<\\/title>/i) || [])[1] || 'بدون عنوان';
    csrfToken = extractCsrf(html);
    showStatus('الراوتر شغال وتم الوصول إليه مباشرة: ' + title.trim(), true);
    showOutput('HTTP ' + resp.status + '\\nTitle: ' + title.trim() + (csrfToken ? '\\nCSRF: ' + csrfToken : '') + '\\n\\n' + html.slice(0, 500));
  } catch (err) {
    showStatus('تعذر الوصول إلى ' + ip + ' — تأكد أنك متصل بالواي فاي الخاص بالراوتر.', false);
  }
});

$('btnLogin').addEventListener('click', async () => {
  const model = $('model').value;
  const ip = $('ip').value.trim();
  const user = $('user').value.trim();
  const pass = $('pass').value;
  if (!user || !pass) return showStatus('أدخل اسم المستخدم وكلمة المرور.', false);

  chrome.storage?.local?.set({ routerIp: ip, routerUser: user, routerModel: model });

  try {
    const base = 'http://' + ip;
    if (model === 'we-hg630-v2') {
      const homeHtml = await (await fetch(base + '/', { credentials: 'include' })).text();
      csrfToken = extractCsrf(homeHtml);
      const resp = await fetch(base + '/api/system/user_login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json; charset=UTF-8',
          'X-Requested-With': 'XMLHttpRequest',
          ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
        },
        body: JSON.stringify({ UserName: user, Password: pass }),
      });
      const text = await resp.text();
      showOutput('HTTP ' + resp.status + '\\n' + text);
      if (resp.ok && (text.includes('"ok"') || text.includes('"errcode":0') || text.includes('csrf_token'))) {
        showStatus('تم تسجيل الدخول الحقيقي بنجاح داخل راوتر WE/Huawei.', true);
        $('panel').classList.remove('hidden');
      } else {
        showStatus('الراوتر رفض كلمة المرور أو يطلب توقيع تشفير خاص بالفيرموير. راجع الرد بالأسفل.', false);
      }
      return;
    }

    if (model === 'mikrotik') {
      const resp = await fetch(base + '/rest/system/identity', {
        headers: { Authorization: 'Basic ' + btoa(user + ':' + pass) },
      });
      const text = await resp.text();
      showOutput('HTTP ' + resp.status + '\\n' + text);
      if (resp.ok) {
        showStatus('تم الاتصال الحقيقي براوتر MikroTik.', true);
        $('panel').classList.remove('hidden');
      } else {
        showStatus('رفض MikroTik بيانات الدخول (HTTP ' + resp.status + ').', false);
      }
      return;
    }

    // ZTE / TP-Link: real probe + show exact page details for adapter
    const resp = await fetch(base + '/', { credentials: 'include' });
    const html = await resp.text();
    const title = (html.match(/<title[^>]*>([^<]+)<\\/title>/i) || [])[1] || ip;
    showOutput('HTTP ' + resp.status + '\\nTitle: ' + title + '\\n' + html.slice(0, 900));
    showStatus('تم الوصول الحقيقي لراوترك (' + title.trim() + '). هذا الموديل يستخدم تشفير دخول خاص (AES/SHA256) — افتح رابط الراوتر الرسمي بالأسفل أو استخدم بيانات الرد لربط صفحة الدخول.', true);
    $('panel').classList.remove('hidden');
  } catch {
    showStatus('فشل الاتصال المباشر بـ ' + ip + '. تأكد من الشبكة.', false);
  }
});

$('btnDevices').addEventListener('click', async () => {
  const ip = $('ip').value.trim();
  const model = $('model').value;
  const path = model === 'mikrotik' ? '/rest/ip/dhcp-server/lease' : '/api/system/HostInfo';
  try {
    const resp = await fetch('http://' + ip + path, {
      credentials: 'include',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
    });
    showOutput('GET ' + path + ' → HTTP ' + resp.status + '\\n' + (await resp.text()));
  } catch {
    showStatus('تعذرت قراءة قائمة الأجهزة.', false);
  }
});

$('btnReboot').addEventListener('click', async () => {
  const ip = $('ip').value.trim();
  const model = $('model').value;
  const path = model === 'mikrotik' ? '/rest/system/reboot' : '/api/service/reboot.cgi';
  try {
    const resp = await fetch('http://' + ip + path, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
      },
      body: '{}',
    });
    showOutput('POST ' + path + ' → HTTP ' + resp.status + '\\n' + (await resp.text()));
    showStatus('تم إرسال أمر إعادة التشغيل إلى الراوتر.', resp.ok);
  } catch {
    showStatus('فشل إرسال أمر إعادة التشغيل.', false);
  }
});`,
  },
  {
    path: 'README.txt',
    content: `طريقة التثبيت (بدون Node.js وبدون تيرمينال):

على الكمبيوتر (Chrome أو Edge):
1. فك الضغط عن هذا الملف في مجلد.
2. افتح الرابط: chrome://extensions  (أو edge://extensions)
3. فعّل "وضع المطوّر" (Developer mode).
4. اضغط "تحميل إضافة مفكوكة" (Load unpacked) واختر المجلد.
5. افتح إضافة "راوتر كنترول" بجانب شريط العنوان وستتصل مباشرة بـ 192.168.1.1!

على أندرويد:
- استخدم متصفح Kiwi Browser أو Lemur Browser وقم بتثبيت ملف ZIP مباشرة من صفحة الإضافات (Load .zip).`,
  },
];
