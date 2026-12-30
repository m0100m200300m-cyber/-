import {
  LineDiagnostics,
  NetworkDevice,
  QuotaPlan,
  RequestLogEntry,
  TrafficPoint,
  WifiConfig,
} from '../types/router';

export const INITIAL_WIFI_CONFIG: WifiConfig = {
  band24: {
    enabled: true,
    ssid: 'Home_Fiber_2.4G',
    password: 'StrongHome#2026',
    security: 'WPA2-PSK',
    hidden: false,
    maxClients: 16,
    channel: 'تلقائي (6)',
  },
  band5: {
    enabled: true,
    ssid: 'Home_Fiber_5G',
    password: 'StrongHome#2026',
    security: 'WPA2-PSK',
    hidden: false,
    maxClients: 12,
    channel: '36',
  },
  guestEnabled: false,
  guestSsid: 'Home_Guests',
};

export const INITIAL_DEVICES: NetworkDevice[] = [
  {
    id: 'dev-1',
    name: 'هاتف أحمد (Pixel 9)',
    hostname: 'Pixel-9-Pro',
    kind: 'phone',
    ip: '192.168.1.101',
    mac: 'A4:83:E7:2B:41:90',
    band: '5 GHz',
    connected: true,
    blocked: false,
    downMbps: 14.2,
    upMbps: 1.8,
    speedLimitMbps: null,
    usedGb: 38.4,
    quotaGb: 80,
    autoBlockOnQuota: true,
    lastSeen: 'الآن',
    signalDbm: -51,
  },
  {
    id: 'dev-2',
    name: 'لابتوب العمل (MacBook)',
    hostname: 'MacBook-Air-M3',
    kind: 'laptop',
    ip: '192.168.1.104',
    mac: 'F0:18:98:6D:12:CA',
    band: '5 GHz',
    connected: true,
    blocked: false,
    downMbps: 22.6,
    upMbps: 4.1,
    speedLimitMbps: 30,
    usedGb: 54.2,
    quotaGb: 100,
    autoBlockOnQuota: false,
    lastSeen: 'الآن',
    signalDbm: -46,
  },
  {
    id: 'dev-3',
    name: 'شاشة الصالة الذكية',
    hostname: 'LG-WebOS-TV',
    kind: 'tv',
    ip: '192.168.1.112',
    mac: '3C:BD:D8:9A:05:3E',
    band: '2.4 GHz',
    connected: true,
    blocked: false,
    downMbps: 18.4,
    upMbps: 0.4,
    speedLimitMbps: 20,
    usedGb: 46.8,
    quotaGb: 50,
    autoBlockOnQuota: true,
    lastSeen: 'الآن',
    signalDbm: -62,
  },
  {
    id: 'dev-4',
    name: 'بلايستيشن 5',
    hostname: 'PS5-LivingRoom',
    kind: 'console',
    ip: '192.168.1.118',
    mac: '2C:CC:44:7F:B2:11',
    band: 'LAN',
    connected: true,
    blocked: false,
    downMbps: 3.1,
    upMbps: 0.7,
    speedLimitMbps: null,
    usedGb: 29.5,
    quotaGb: 60,
    autoBlockOnQuota: true,
    lastSeen: 'الآن',
    signalDbm: null,
  },
  {
    id: 'dev-5',
    name: 'تابلت الأطفال',
    hostname: 'Galaxy-Tab-A9',
    kind: 'tablet',
    ip: '192.168.1.125',
    mac: '88:36:6C:4E:81:0D',
    band: '2.4 GHz',
    connected: false,
    blocked: true,
    downMbps: 0,
    upMbps: 0,
    speedLimitMbps: 5,
    usedGb: 15.0,
    quotaGb: 15,
    autoBlockOnQuota: true,
    lastSeen: 'منذ 35 دقيقة',
    signalDbm: null,
  },
  {
    id: 'dev-6',
    name: 'كاميرا المدخل',
    hostname: 'IPC-FrontDoor',
    kind: 'iot',
    ip: '192.168.1.132',
    mac: '50:C7:BF:3A:99:74',
    band: '2.4 GHz',
    connected: true,
    blocked: false,
    downMbps: 0.6,
    upMbps: 2.4,
    speedLimitMbps: 4,
    usedGb: 11.7,
    quotaGb: null,
    autoBlockOnQuota: false,
    lastSeen: 'الآن',
    signalDbm: -68,
  },
];

export const INITIAL_QUOTA_PLAN: QuotaPlan = {
  monthlyLimitGb: 250,
  consumedGb: 195.6,
  resetDay: 1,
  foregroundMonitorEnabled: true,
  warningThresholdPercent: 80,
  autoBlockWhenExceeded: false,
};

export const INITIAL_DIAGNOSTICS: LineDiagnostics = {
  status: 'متصل',
  wanIp: '156.208.44.112',
  gatewayIp: '192.168.1.1',
  dnsPrimary: '163.121.128.134',
  dnsSecondary: '163.121.128.135',
  lineType: 'VDSL2 (17a)',
  maxDownMbps: 78.4,
  maxUpMbps: 19.6,
  actualDownMbps: 58.9,
  actualUpMbps: 9.4,
  snrDownDb: 13.8,
  snrUpDb: 16.2,
  attenuationDownDb: 11.4,
  attenuationUpDb: 6.1,
  uptimeSeconds: 412860, // 4d 18h 41m
};

export const INITIAL_TRAFFIC_SERIES: TrafficPoint[] = [
  { time: '02:00', down: 34.2, up: 6.1 },
  { time: '02:02', down: 41.5, up: 7.4 },
  { time: '02:04', down: 38.8, up: 6.8 },
  { time: '02:06', down: 52.4, up: 8.9 },
  { time: '02:08', down: 47.0, up: 7.2 },
  { time: '02:10', down: 61.3, up: 10.5 },
  { time: '02:12', down: 55.6, up: 9.1 },
  { time: '02:14', down: 49.2, up: 8.0 },
  { time: '02:16', down: 57.8, up: 9.6 },
  { time: '02:18', down: 58.9, up: 9.4 },
];

export const INITIAL_REQUEST_LOGS: RequestLogEntry[] = [
  {
    id: 'req-init-2',
    timestamp: '02:17:04',
    actionLabel: 'جلب قائمة الأجهزة المتصلة',
    routerModelId: 'we-hg630-v2',
    method: 'GET',
    url: 'http://192.168.1.1/api/system/HostInfo',
    statusCode: 200,
    durationMs: 84,
    headers: {
      Cookie: 'SessionID_R3=a8f4c12e9d07b31a',
      'X-Requested-With': 'XMLHttpRequest',
      Referer: 'http://192.168.1.1/html/home/index.html',
    },
    payload: '',
    responseBody: JSON.stringify(
      {
        count: 6,
        activeCount: 5,
        blockedMacs: ['88:36:6C:4E:81:0D'],
      },
      null,
      2
    ),
  },
  {
    id: 'req-init-1',
    timestamp: '02:17:02',
    actionLabel: 'تسجيل الدخول وفتح الجلسة',
    routerModelId: 'we-hg630-v2',
    method: 'POST',
    url: 'http://192.168.1.1/api/system/user_login',
    statusCode: 200,
    durationMs: 142,
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Requested-With': 'XMLHttpRequest',
      'X-CSRF-Token': 'cs_98f12aa07e1b',
    },
    payload: JSON.stringify(
      {
        UserName: 'admin',
        Password: '••••••••',
        IsRemember: true,
      },
      null,
      2
    ),
    responseBody: JSON.stringify(
      {
        errorCategory: 'ok',
        sessionToken: 'SessionID_R3=a8f4c12e9d07b31a',
        csrfToken: 'cs_98f12aa07e1b',
      },
      null,
      2
    ),
  },
];

export function formatUptime(totalSeconds: number): string {
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  return `${days}ي ${hours}س ${mins}د`;
}

export function formatTimeNow(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

export function formatShortTimeNow(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 5);
}
