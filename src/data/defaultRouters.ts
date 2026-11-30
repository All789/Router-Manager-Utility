import { RouterCredentialItem } from '../types';

export const COMMON_GATEWAYS = [
  { ip: '192.168.1.1', label: '192.168.1.1 (Most common - TP-Link, ASUS, Cisco, Linksys)' },
  { ip: '192.168.0.1', label: '192.168.0.1 (Common - D-Link, Netgear, Tenda)' },
  { ip: '192.168.1.254', label: '192.168.1.254 (Common - BT Home Hub, Alcatel, Thomson)' },
  { ip: '10.0.0.1', label: '10.0.0.1 (Comcast Xfinity, Apple AirPort, Cisco)' },
  { ip: '192.168.100.1', label: '192.168.100.1 (Huawei, Motorola, Fiber ONTs)' },
  { ip: '192.168.8.1', label: '192.168.8.1 (Huawei 4G/5G Mobile Routers)' },
  { ip: '192.168.31.1', label: '192.168.31.1 (Xiaomi Mi WiFi Routers)' },
  { ip: '192.168.2.1', label: '192.168.2.1 (Belkin, SMC, Philips)' },
  { ip: '192.168.10.1', label: '192.168.10.1 (Trendnet, Wireless Extenders)' },
  { ip: '192.168.88.1', label: '192.168.88.1 (MikroTik RouterOS)' },
];

export const DEFAULT_ROUTER_DATABASE: RouterCredentialItem[] = [
  {
    id: 'tplink-archer',
    brand: 'TP-Link',
    model: 'Archer / Deco / Wireless N',
    defaultIp: '192.168.0.1',
    defaultUsername: 'admin',
    defaultPassword: 'admin',
    protocol: 'http',
    port: 80,
    notes: 'Modern TP-Link models prompt to set a new password on first login or use tplinkwifi.net'
  },
  {
    id: 'tplink-alt',
    brand: 'TP-Link',
    model: 'DSL Modem / Router',
    defaultIp: '192.168.1.1',
    defaultUsername: 'admin',
    defaultPassword: 'admin',
    protocol: 'http',
    port: 80,
    notes: 'Access via 192.168.1.1 or http://tplinkmodem.net'
  },
  {
    id: 'netgear-nighthawk',
    brand: 'Netgear',
    model: 'Nighthawk / Orbi',
    defaultIp: '192.168.1.1',
    defaultUsername: 'admin',
    defaultPassword: 'password',
    protocol: 'http',
    port: 80,
    notes: 'Access via routerlogin.net or 192.168.1.1. Default password is "password".'
  },
  {
    id: 'asus-rt',
    brand: 'ASUS',
    model: 'RT-AX / RT-AC Gaming Series',
    defaultIp: '192.168.1.1',
    defaultUsername: 'admin',
    defaultPassword: 'admin',
    protocol: 'http',
    port: 80,
    notes: 'Or visit http://router.asus.com. First boot asks to create a custom admin credential.'
  },
  {
    id: 'dlink-dir',
    brand: 'D-Link',
    model: 'DIR Series / Covr',
    defaultIp: '192.168.0.1',
    defaultUsername: 'Admin',
    defaultPassword: '',
    protocol: 'http',
    port: 80,
    notes: 'Default password is often completely BLANK (leave empty). Or visit dlinkrouter.local'
  },
  {
    id: 'linksys-ea',
    brand: 'Linksys',
    model: 'Velop / EA Series',
    defaultIp: '192.168.1.1',
    defaultUsername: 'admin',
    defaultPassword: 'admin',
    protocol: 'http',
    port: 80,
    notes: 'Also accessible at http://linksyssmartwifi.com'
  },
  {
    id: 'huawei-echolife',
    brand: 'Huawei',
    model: 'EchoLife / OptiXstar ONT',
    defaultIp: '192.168.100.1',
    defaultUsername: 'telecomadmin',
    defaultPassword: 'admintelecom',
    protocol: 'http',
    port: 80,
    notes: 'Standard ISP optical gateway login. For mobile 4G/5G routers try 192.168.8.1 with admin/admin'
  },
  {
    id: 'huawei-mobile',
    brand: 'Huawei',
    model: '4G/5G Mobile Router (B310, B535)',
    defaultIp: '192.168.8.1',
    defaultUsername: 'admin',
    defaultPassword: 'admin',
    protocol: 'http',
    port: 80,
    notes: 'Default password printed on router bottom sticker'
  },
  {
    id: 'xiaomi-mi',
    brand: 'Xiaomi',
    model: 'Mi Router 4A / AX3000',
    defaultIp: '192.168.31.1',
    defaultUsername: 'admin',
    defaultPassword: '',
    protocol: 'http',
    port: 80,
    notes: 'Access via 192.168.31.1 or miwifi.com. Initial password setup required during onboarding.'
  },
  {
    id: 'tenda-ac',
    brand: 'Tenda',
    model: 'AC Series / Nova Mesh',
    defaultIp: '192.168.0.1',
    defaultUsername: 'admin',
    defaultPassword: 'admin',
    protocol: 'http',
    port: 80,
    notes: 'Or tendawifi.com. Some models have no password on fresh install.'
  },
  {
    id: 'mikrotik-rb',
    brand: 'MikroTik',
    model: 'RouterOS / hAP / hEX',
    defaultIp: '192.168.88.1',
    defaultUsername: 'admin',
    defaultPassword: '',
    protocol: 'http',
    port: 80,
    notes: 'Default password is blank. Also accessible via Winbox port 8291.'
  },
  {
    id: 'cisco-rv',
    brand: 'Cisco',
    model: 'Small Business / RV Series',
    defaultIp: '192.168.1.1',
    defaultUsername: 'cisco',
    defaultPassword: 'cisco',
    protocol: 'https',
    port: 443,
    notes: 'Cisco RV series frequently enforces HTTPS by default.'
  },
  {
    id: 'arris-touchstone',
    brand: 'Arris',
    model: 'Touchstone / Surfboard',
    defaultIp: '192.168.0.1',
    defaultUsername: 'admin',
    defaultPassword: 'password',
    protocol: 'http',
    port: 80,
    notes: 'Default Wi-Fi and admin credentials printed on cable modem label'
  },
  {
    id: 'zte-f670',
    brand: 'ZTE',
    model: 'F660 / F670 GPON ONT',
    defaultIp: '192.168.1.1',
    defaultUsername: 'admin',
    defaultPassword: 'admin',
    protocol: 'http',
    port: 80,
    notes: 'ISP specific: some use user/user or admin/zte'
  },
  {
    id: 'ubiquiti-edgerouter',
    brand: 'Ubiquiti',
    model: 'EdgeRouter / UniFi Gateway',
    defaultIp: '192.168.1.1',
    defaultUsername: 'ubnt',
    defaultPassword: 'ubnt',
    protocol: 'https',
    port: 443,
    notes: 'UniFi Cloud Key / OS accessible at unifi.ui.com or 192.168.1.1:8443'
  },
  {
    id: 'zyxel-armor',
    brand: 'Zyxel',
    model: 'Armor / VMG Series',
    defaultIp: '192.168.1.1',
    defaultUsername: 'admin',
    defaultPassword: '1234',
    protocol: 'http',
    port: 80,
    notes: 'Zyxel traditionally uses 1234 as the factory PIN password'
  }
];

export const DEFAULT_LOGIN_STEPS = [
  'Verify your phone or computer is connected to your router Wi-Fi network.',
  'Open your router gateway address (e.g., http://192.168.1.1) in your browser.',
  'Enter the router admin username and password (check router label if defaults fail).',
  'Navigate to "Wireless Settings" or "WLAN" to update your network SSID and WPA3/WPA2 password.',
  'For security, change your router default admin password in "Administration" / "System Tools".',
  'Click "Save and Apply", and reconnect all devices if Wi-Fi password was changed.'
];
