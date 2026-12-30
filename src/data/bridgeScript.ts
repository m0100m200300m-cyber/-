export const LOCAL_BRIDGE_FILENAME = 'router-bridge.mjs';

export const LOCAL_BRIDGE_SCRIPT = `// router-bridge.mjs — جسر محلي بدون مكتبات خارجية (Node.js 18+)
// التشغيل: node router-bridge.mjs
// يربط المتصفح براوترك المحلي (192.168.1.1) مباشرة عبر شبكتك المنزلية.

import http from 'node:http';
import crypto from 'node:crypto';

const PORT = Number(process.env.BRIDGE_PORT || 8787);

// ذاكرة جلسات مؤقتة لكل عنوان راوتر (لا تُحفظ على القرص)
const sessions = new Map();

function setCorsHeaders(req, res) {
  const origin = req.headers.origin || '*';
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Session-Id');
  res.setHeader('Access-Control-Allow-Private-Network', 'true');
  res.setHeader('Vary', 'Origin');
}

function sendJson(req, res, status, data) {
  setCorsHeaders(req, res);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) req.destroy(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function isPrivateIpv4(ip) {
  return (
    /^192\\.168\\.\\d{1,3}\\.\\d{1,3}$/.test(ip) ||
    /^10\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}$/.test(ip) ||
    /^172\\.(1[6-9]|2\\d|3[0-1])\\.\\d{1,3}\\.\\d{1,3}$/.test(ip) ||
    ip === '127.0.0.1'
  );
}

function extractCookies(headers, existing = {}) {
  const out = { ...existing };
  const setCookie = headers.getSetCookie ? headers.getSetCookie() : [];
  const rawSingle = headers.get('set-cookie');
  const list = setCookie.length ? setCookie : rawSingle ? [rawSingle] : [];
  for (const item of list) {
    const pair = item.split(';')[0];
    const idx = pair.indexOf('=');
    if (idx > 0) {
      out[pair.slice(0, idx).trim()] = pair.slice(idx + 1).trim();
    }
  }
  return out;
}

function cookieHeader(map) {
  return Object.entries(map)
    .map(([k, v]) => \`\${k}=\${v}\`)
    .join('; ');
}

function extractCsrfFromHtml(html) {
  const metaMatch = html.match(/name=["']csrf_token["']\\s+content=["']([^"']+)["']/i);
  if (metaMatch) return metaMatch[1];
  const inputMatch = html.match(/name=["'](?:_sessionTOKEN|csrf_token)["'][^>]*value=["']([^"']+)["']/i);
  if (inputMatch) return inputMatch[1];
  return '';
}

async function routerFetch(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

async function probeRouter(ip) {
  const base = \`http://\${ip}\`;
  const resp = await routerFetch(base + '/', { redirect: 'manual' });
  const text = await resp.text().catch(() => '');
  const titleMatch = text.match(/<title[^>]*>([^<]+)<\\/title>/i);
  const server = resp.headers.get('server') || '';
  return {
    reachable: true,
    status: resp.status,
    title: titleMatch ? titleMatch[1].trim() : '',
    server,
    hasCsrfMeta: /csrf_token/i.test(text),
    cookies: extractCookies(resp.headers),
    csrfToken: extractCsrfFromHtml(text),
    snippet: text.slice(0, 600),
  };
}

async function attemptLogin({ routerIp, username, password, modelId }) {
  const base = \`http://\${routerIp}\`;
  const probe = await probeRouter(routerIp);
  let cookies = probe.cookies;
  let csrfToken = probe.csrfToken;

  if (modelId === 'we-hg630-v2') {
    const loginUrl = \`\${base}/api/system/user_login\`;
    const body = JSON.stringify({
      UserName: username,
      Password: password,
      csrf: csrfToken ? { csrf_param: '', csrf_token: csrfToken } : undefined,
    });
    const resp = await routerFetch(loginUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Requested-With': 'XMLHttpRequest',
        Referer: \`\${base}/\`,
        ...(Object.keys(cookies).length ? { Cookie: cookieHeader(cookies) } : {}),
        ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
      },
      body,
    });
    cookies = extractCookies(resp.headers, cookies);
    const raw = await resp.text();
    let parsed = null;
    try {
      parsed = JSON.parse(raw.replace(/^\\/\\*.*\\*\\//, '').trim());
    } catch {
      parsed = null;
    }
    const ok =
      resp.ok &&
      parsed &&
      (parsed.errorCategory === 'ok' || parsed.errcode === 0 || parsed.csrf_token);
    return {
      ok: Boolean(ok),
      status: resp.status,
      cookies,
      csrfToken: parsed?.csrf_token || csrfToken,
      probe,
      raw: raw.slice(0, 1200),
      endpoint: loginUrl,
      error: ok
        ? null
        : 'الراوتر رفض بيانات الدخول أو يستخدم إصدار حماية مختلف. افحص الرد الخام في مفتش الطلبات.',
    };
  }

  if (modelId === 'mikrotik-routeros') {
    const auth = Buffer.from(\`\${username}:\${password}\`).toString('base64');
    const url = \`\${base}/rest/system/identity\`;
    const resp = await routerFetch(url, {
      headers: { Authorization: \`Basic \${auth}\` },
    });
    const raw = await resp.text();
    const ok = resp.status === 200;
    return {
      ok,
      status: resp.status,
      cookies: {},
      basicAuth: auth,
      probe,
      raw: raw.slice(0, 1200),
      endpoint: url,
      error: ok ? null : 'فشل التحقق من اسم المستخدم أو كلمة المرور في MikroTik.',
    };
  }

  // ZTE / TP-Link / Generic HTTP Basic or Reachability verification
  const auth = Buffer.from(\`\${username}:\${password}\`).toString('base64');
  const resp = await routerFetch(base + '/', {
    headers: { Authorization: \`Basic \${auth}\` },
  });
  const raw = await resp.text().catch(() => '');
  const isBasicRejected = resp.status === 401 || resp.status === 403;
  return {
    ok: false,
    status: resp.status,
    cookies: extractCookies(resp.headers, cookies),
    probe,
    raw: raw.slice(0, 1200),
    endpoint: base + '/',
    error: isBasicRejected
      ? 'الراوتر رفض كلمة المرور (HTTP 401/403).'
      : \`تم الوصول لراوترك فعلياً (\${probe.title || routerIp})، لكن موديل \${modelId} يتطلب توقيع دخول خاص بنظام الفيرموير (Challenge/AES). استخدم مفتش الطلبات لعرض الرد الخام.\`,
  };
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    setCorsHeaders(req, res);
    res.writeHead(204);
    res.end();
    return;
  }

  const reqUrl = new URL(req.url || '/', \`http://localhost:\${PORT}\`);

  try {
    if (req.method === 'GET' && reqUrl.pathname === '/health') {
      return sendJson(req, res, 200, { ok: true, bridge: 'router-bridge', version: '1.0' });
    }

    if (req.method === 'POST' && reqUrl.pathname === '/api/router/probe') {
      const { routerIp } = await readBody(req);
      if (!isPrivateIpv4(routerIp || '')) {
        return sendJson(req, res, 400, { ok: false, error: 'مسموح فقط بعناوين الشبكة المحلية (192.168.x.x / 10.x.x.x).' });
      }
      const probe = await probeRouter(routerIp);
      return sendJson(req, res, 200, { ok: true, probe });
    }

    if (req.method === 'POST' && reqUrl.pathname === '/api/router/login') {
      const { routerIp, username, password, modelId } = await readBody(req);
      if (!isPrivateIpv4(routerIp || '')) {
        return sendJson(req, res, 400, { ok: false, error: 'مسموح فقط بعناوين الشبكة المحلية.' });
      }
      if (!username || !password) {
        return sendJson(req, res, 400, { ok: false, error: 'أدخل اسم المستخدم وكلمة المرور.' });
      }
      const result = await attemptLogin({ routerIp, username, password, modelId });
      if (!result.ok) {
        return sendJson(req, res, 401, {
          ok: false,
          error: result.error,
          status: result.status,
          probe: result.probe,
          endpoint: result.endpoint,
          raw: result.raw,
        });
      }
      const sessionId = crypto.randomBytes(16).toString('hex');
      sessions.set(sessionId, {
        routerIp,
        modelId,
        cookies: result.cookies,
        csrfToken: result.csrfToken || '',
        basicAuth: result.basicAuth || '',
      });
      return sendJson(req, res, 200, {
        ok: true,
        sessionId,
        routerIp,
        modelId,
        probe: result.probe,
        endpoint: result.endpoint,
        raw: result.raw,
      });
    }

    if (req.method === 'POST' && reqUrl.pathname === '/api/router/request') {
      const sessionId = req.headers['x-session-id'];
      const sess = sessionId ? sessions.get(String(sessionId)) : null;
      if (!sess) {
        return sendJson(req, res, 401, { ok: false, error: 'لا توجد جلسة راوتر نشطة. أعد تسجيل الدخول.' });
      }
      const { path, method = 'GET', payload } = await readBody(req);
      if (!path || typeof path !== 'string' || !path.startsWith('/')) {
        return sendJson(req, res, 400, { ok: false, error: 'مسار غير صالح.' });
      }
      const targetUrl = \`http://\${sess.routerIp}\${path}\`;
      const headers = {
        'X-Requested-With': 'XMLHttpRequest',
        Referer: \`http://\${sess.routerIp}/\`,
      };
      if (sess.basicAuth) headers.Authorization = \`Basic \${sess.basicAuth}\`;
      if (Object.keys(sess.cookies || {}).length) headers.Cookie = cookieHeader(sess.cookies);
      if (sess.csrfToken) headers['X-CSRF-Token'] = sess.csrfToken;
      if (method !== 'GET' && payload) headers['Content-Type'] = 'application/json; charset=UTF-8';

      const resp = await routerFetch(targetUrl, {
        method,
        headers,
        body: method === 'GET' ? undefined : payload,
      });
      const raw = await resp.text();
      return sendJson(req, res, 200, {
        ok: resp.ok,
        status: resp.status,
        url: targetUrl,
        raw: raw.slice(0, 4000),
      });
    }

    return sendJson(req, res, 404, { ok: false, error: 'Not found' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return sendJson(req, res, 502, {
      ok: false,
      error: \`تعذّر الوصول للراوتر: \${message}\`,
    });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(\`Router Bridge يعمل الآن على http://127.0.0.1:\${PORT}\`);
  console.log('اترك هذه النافذة مفتوحة ثم اضغط "اتصال حقيقي" في واجهة التطبيق.');
});
`;
