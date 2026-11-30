export interface RouterCredentialItem {
  id: string;
  brand: string;
  model: string;
  defaultIp: string;
  defaultUsername: string;
  defaultPassword: string;
  protocol: 'http' | 'https';
  port: number;
  notes?: string;
}

export interface StoredRouterProfile {
  id: string;
  name: string;
  gatewayIp: string;
  protocol: 'http' | 'https';
  port: number;
  adminUsername: string;
  adminPassword: string;
  wifiSsid?: string;
  wifiPassword?: string;
  notes?: string;
  brand?: string;
  loginSteps: string[];
  createdAt: number;
  updatedAt: number;
}

export interface SpeedTestResult {
  id: string;
  timestamp: number;
  ping: number; // ms
  jitter: number; // ms
  download: number; // Mbps
  upload: number; // Mbps
  bytesTransferred: number; // Bytes
  serverName: string;
  ipAddress?: string;
}

export interface NetworkDiagnosticInfo {
  gatewayIp: string;
  localIp: string;
  publicIp: string;
  subnetMask: string;
  dnsServers: string[];
  connectionType: 'wifi' | 'ethernet' | 'cellular' | 'unknown';
  online: boolean;
  downlinkSpeedEstimate?: number; // Mbps
  rttEstimate?: number; // ms
  ssid?: string;
}

export interface AndroidPermissionItem {
  name: string;
  constant: string;
  apiLevel: string;
  required: boolean;
  category: 'WiFi' | 'Location' | 'Internet' | 'Nearby';
  purpose: string;
  whyLocationNeeded: boolean;
}
