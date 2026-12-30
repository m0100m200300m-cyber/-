import { HttpMethod, RequestLogEntry, RouterModel } from '../types/router';
import { formatTimeNow } from '../data/initialState';

export function createRequestLog(params: {
  model: RouterModel;
  routerIp: string;
  sessionToken: string;
  actionLabel: string;
  endpointKey: keyof Omit<RouterModel['endpoints'], 'contentType'>;
  method: HttpMethod;
  payloadObj?: Record<string, unknown>;
  responseObj?: Record<string, unknown>;
  statusCode?: number;
}): RequestLogEntry {
  const {
    model,
    routerIp,
    sessionToken,
    actionLabel,
    endpointKey,
    method,
    payloadObj,
    responseObj,
    statusCode = 200,
  } = params;

  const rawPath = model.endpoints[endpointKey].replace('{TOKEN}', sessionToken.slice(0, 10));
  const scheme = model.id === 'mikrotik-routeros' ? 'https' : 'http';
  const url = `${scheme}://${routerIp}${rawPath}`;

  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
    Referer: `${scheme}://${routerIp}/`,
  };

  if (model.id === 'we-hg630-v2') {
    headers['Content-Type'] = model.endpoints.contentType;
    headers['Cookie'] = `SessionID_R3=${sessionToken}`;
    headers['X-CSRF-Token'] = `cs_${sessionToken.slice(0, 12)}`;
  } else if (model.id === 'zte-h168n') {
    headers['Content-Type'] = model.endpoints.contentType;
    headers['Cookie'] = `SID=${sessionToken}`;
  } else if (model.id === 'tplink-archer-c6') {
    headers['Content-Type'] = model.endpoints.contentType;
    headers['Cookie'] = `sysauth=${sessionToken.slice(0, 16)}`;
  } else {
    headers['Content-Type'] = 'application/json';
    headers['Authorization'] = `Basic ${btoa('admin:••••••')}`;
  }

  let payload = '';
  if (payloadObj && method !== 'GET') {
    if (model.endpoints.contentType.includes('x-www-form-urlencoded')) {
      const formEntries = Object.entries(payloadObj).map(
        ([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`
      );
      if (model.id === 'zte-h168n') {
        formEntries.push(`_sessionTOKEN=${sessionToken.slice(0, 10)}`);
      }
      payload = formEntries.join('&');
    } else {
      payload = JSON.stringify(payloadObj, null, 2);
    }
  }

  const defaultResponse: Record<string, unknown> =
    model.id === 'zte-h168n'
      ? { IF_ERRORID: 0, IF_ERRORSTR: 'SUCC', sessionToken: sessionToken.slice(0, 10) }
      : { ok: true, status: 'applied', model: model.id };

  return {
    id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: formatTimeNow(),
    actionLabel,
    routerModelId: model.id,
    method,
    url,
    statusCode,
    durationMs: 65 + Math.floor(Math.random() * 140),
    headers,
    payload,
    responseBody: JSON.stringify(responseObj ?? defaultResponse, null, 2),
  };
}
