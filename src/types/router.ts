export type RouterModelId =
  | 'we-hg630-v2'
  | 'zte-h168n'
  | 'tplink-archer-c6'
  | 'mikrotik-routeros';

export type NavTab =
  | 'dashboard'
  | 'wifi'
  | 'devices'
  | 'inspector'
  | 'advanced';

export type SecurityMode = 'WPA2-PSK' | 'WPA/WPA2-PSK' | 'WPA3-Personal';

export type DeviceKind = 'phone' | 'laptop' | 'tv' | 'console' | 'tablet' | 'iot';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface RouterCapabilities {
  dualBand: boolean;
  macFilter: boolean;
  qosBandwidth: boolean;
  nativeQuota: boolean;
  snmp: boolean;
  sshTelnet: boolean;
  tr069: boolean;
}

export interface RouterEndpointSpec {
  login: string;
  stats: string;
  wifi: string;
  devices: string;
  macFilter: string;
  qos: string;
  reboot: string;
  adminPassword: string;
  contentType: string;
}

export interface RouterModel {
  id: RouterModelId;
  name: string;
  vendor: string;
  image: string;
  defaultIp: string;
  defaultUser: string;
  protocol: string;
  authMethod: string;
  description: string;
  notes: string;
  capabilities: RouterCapabilities;
  endpoints: RouterEndpointSpec;
}

export interface WifiBandConfig {
  enabled: boolean;
  ssid: string;
  password: string;
  security: SecurityMode;
  hidden: boolean;
  maxClients: number;
  channel: string;
}

export interface WifiConfig {
  band24: WifiBandConfig;
  band5: WifiBandConfig;
  guestEnabled: boolean;
  guestSsid: string;
}

export interface NetworkDevice {
  id: string;
  name: string;
  hostname: string;
  kind: DeviceKind;
  ip: string;
  mac: string;
  band: '2.4 GHz' | '5 GHz' | 'LAN';
  connected: boolean;
  blocked: boolean;
  downMbps: number;
  upMbps: number;
  speedLimitMbps: number | null; // null = unlimited
  usedGb: number;
  quotaGb: number | null; // null = unlimited
  autoBlockOnQuota: boolean;
  lastSeen: string;
  signalDbm: number | null;
}

export interface QuotaPlan {
  monthlyLimitGb: number;
  consumedGb: number;
  resetDay: number;
  foregroundMonitorEnabled: boolean;
  warningThresholdPercent: number;
  autoBlockWhenExceeded: boolean;
}

export interface LineDiagnostics {
  status: 'متصل' | 'جاري الإعادة' | 'غير متصل';
  wanIp: string;
  gatewayIp: string;
  dnsPrimary: string;
  dnsSecondary: string;
  lineType: string;
  maxDownMbps: number;
  maxUpMbps: number;
  actualDownMbps: number;
  actualUpMbps: number;
  snrDownDb: number;
  snrUpDb: number;
  attenuationDownDb: number;
  attenuationUpDb: number;
  uptimeSeconds: number;
}

export interface TrafficPoint {
  time: string;
  down: number;
  up: number;
}

export interface RequestLogEntry {
  id: string;
  timestamp: string;
  actionLabel: string;
  routerModelId: RouterModelId;
  method: HttpMethod;
  url: string;
  statusCode: number;
  durationMs: number;
  headers: Record<string, string>;
  payload: string;
  responseBody: string;
}

export type ConnectionMode = 'live' | 'demo';

export interface SavedSession {
  routerIp: string;
  username: string;
  passwordEncoded: string;
  rememberEncrypted: boolean;
  modelId: RouterModelId;
  sessionToken: string;
  connectionMode: ConnectionMode;
  bridgeUrl?: string;
  bridgeSessionId?: string;
}
