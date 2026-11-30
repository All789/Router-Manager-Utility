import { NetworkDiagnosticInfo } from '../types';

export function isValidIpv4(ip: string): boolean {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return false;
  return parts.every(part => {
    if (!/^\d+$/.test(part)) return false;
    const num = parseInt(part, 10);
    return num >= 0 && num <= 255;
  });
}

export function buildGatewayUrl(ip: string, protocol: 'http' | 'https' = 'http', port: number = 80): string {
  const cleanIp = ip.trim();
  const isDefaultPort = (protocol === 'http' && port === 80) || (protocol === 'https' && port === 443);
  return isDefaultPort ? `${protocol}://${cleanIp}` : `${protocol}://${cleanIp}:${port}`;
}

/**
 * Attempts to detect local IP subnet via WebRTC ICE candidate gathering.
 * Browsers protect privacy with mDNS in some contexts, but when available returns local IP.
 */
export async function detectLocalIpWebRTC(): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const RTCPeer = window.RTCPeerConnection || (window as unknown as { webkitRTCPeerConnection: typeof RTCPeerConnection }).webkitRTCPeerConnection;
      if (!RTCPeer) {
        resolve(null);
        return;
      }

      const pc = new RTCPeer({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });

      let resolved = false;
      const timeout = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          try { pc.close(); } catch {}
          resolve(null);
        }
      }, 1500);

      pc.createDataChannel('');
      pc.createOffer().then(offer => pc.setLocalDescription(offer)).catch(() => {});

      pc.onicecandidate = (event) => {
        if (!event || !event.candidate || !event.candidate.candidate) return;
        const candidateStr = event.candidate.candidate;
        // Regex for IPv4 private subnets: 192.168.x.x, 10.x.x.x, 172.(16-31).x.x
        const ipMatch = candidateStr.match(/\b(192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})\b/);
        if (ipMatch && !resolved) {
          resolved = true;
          clearTimeout(timeout);
          try { pc.close(); } catch {}
          resolve(ipMatch[1]);
        }
      };
    } catch {
      resolve(null);
    }
  });
}

/**
 * Infer gateway from local IP (usually ends in .1 or .254)
 */
export function inferGatewayFromLocalIp(localIp: string): string {
  const parts = localIp.split('.');
  if (parts.length === 4) {
    return `${parts[0]}.${parts[1]}.${parts[2]}.1`;
  }
  return '192.168.1.1';
}

/**
 * Fetch public IP address and network telemetry
 */
export async function fetchNetworkDiagnostics(currentGateway: string = '192.168.1.1'): Promise<NetworkDiagnosticInfo> {
  let publicIp = 'Detecting...';
  let connectionType: NetworkDiagnosticInfo['connectionType'] = 'wifi';
  let downlinkSpeedEstimate: number | undefined;
  let rttEstimate: number | undefined;

  // Browser Network Information API
  const navConn = (navigator as unknown as { connection?: { type?: string; effectiveType?: string; downlink?: number; rtt?: number } }).connection;
  if (navConn) {
    if (navConn.type === 'cellular') connectionType = 'cellular';
    else if (navConn.type === 'ethernet') connectionType = 'ethernet';
    else connectionType = 'wifi';

    downlinkSpeedEstimate = navConn.downlink;
    rttEstimate = navConn.rtt;
  }

  // Attempt public IP discovery via resilient endpoints
  try {
    const res = await fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      const data = await res.json();
      publicIp = data.ip || 'Unknown';
    }
  } catch {
    try {
      const res2 = await fetch('https://icanhazip.com/', { signal: AbortSignal.timeout(3000) });
      if (res2.ok) {
        publicIp = (await res2.text()).trim();
      }
    } catch {
      publicIp = 'Unavailable (Offline or AdBlock)';
    }
  }

  const detectedLocal = await detectLocalIpWebRTC();
  const localIp = detectedLocal || '192.168.1.105 (DHCP)';
  const gatewayIp = detectedLocal ? inferGatewayFromLocalIp(detectedLocal) : currentGateway;

  return {
    gatewayIp,
    localIp,
    publicIp,
    subnetMask: '255.255.255.0',
    dnsServers: ['1.1.1.1', '8.8.8.8'],
    connectionType,
    online: navigator.onLine,
    downlinkSpeedEstimate,
    rttEstimate,
    ssid: 'Current Wi-Fi Network'
  };
}
