import { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { GatewayManager } from './components/GatewayManager';
import { SpeedTestView } from './components/SpeedTestView';
import { CredentialsVault } from './components/CredentialsVault';
import { PermissionsGuide } from './components/PermissionsGuide';
import { PlayStoreKit } from './components/PlayStoreKit';
import { AndroidCodeExport } from './components/AndroidCodeExport';
import { ContactView } from './components/ContactView';
import { IntroSplash } from './components/IntroSplash';
import { PrivacyGate } from './components/PrivacyGate';
import { fetchNetworkDiagnostics, buildGatewayUrl } from './utils/network';
import { NetworkDiagnosticInfo, SpeedTestResult, StoredRouterProfile } from './types';
import { DEVELOPER_INFO } from './data/privacyPolicy';
import { ExternalLink, ShieldAlert, X } from 'lucide-react';

const PRIVACY_ACCEPTED_KEY = 'router_manager_privacy_accepted_v1';

const INITIAL_PROFILES: StoredRouterProfile[] = [
  {
    id: 'prof-home',
    name: 'Home Living Room (TP-Link)',
    gatewayIp: '192.168.1.1',
    protocol: 'http',
    port: 80,
    adminUsername: 'admin',
    adminPassword: 'adminpassword123',
    wifiSsid: 'HomeFiber_5GHz',
    wifiPassword: 'SuperSecretWiFiKey2026',
    notes: 'Fiber ONT connected to Port 1 (WAN). Primary DNS set to Cloudflare 1.1.1.1.',
    loginSteps: [
      'Ensure phone or laptop is connected to HomeFiber_5GHz',
      'Open http://192.168.1.1 in Google Chrome or browser',
      'Enter admin username and saved password',
      'Under Wireless, check 5GHz channel bandwidth (80MHz)'
    ],
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 86400000 * 2
  }
];

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(PRIVACY_ACCEPTED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState('gateway');
  const [gatewayIp, setGatewayIp] = useState('192.168.1.1');
  const [networkInfo, setNetworkInfo] = useState<NetworkDiagnosticInfo | null>(null);
  const [profiles, setProfiles] = useState<StoredRouterProfile[]>(() => {
    try {
      const saved = localStorage.getItem('router_vault_profiles');
      return saved ? JSON.parse(saved) : INITIAL_PROFILES;
    } catch {
      return INITIAL_PROFILES;
    }
  });

  const [speedHistory, setSpeedHistory] = useState<SpeedTestResult[]>(() => {
    try {
      const saved = localStorage.getItem('router_speed_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Launch notification modal
  const [launchModal, setLaunchModal] = useState<{ open: boolean; url: string; ip: string } | null>(null);

  const loadNetwork = useCallback(async () => {
    try {
      const info = await fetchNetworkDiagnostics(gatewayIp);
      setNetworkInfo(info);
      if (info.gatewayIp && info.gatewayIp !== '192.168.1.1') {
        setGatewayIp(info.gatewayIp);
      }
    } catch (e) {
      console.error('Failed to probe network diagnostics', e);
    }
  }, [gatewayIp]);

  useEffect(() => {
    if (introDone && privacyAccepted) {
      loadNetwork();
    }
  }, [introDone, privacyAccepted, loadNetwork]);

  useEffect(() => {
    try {
      localStorage.setItem('router_vault_profiles', JSON.stringify(profiles));
    } catch (e) {
      console.error('Failed to save profiles to localStorage', e);
    }
  }, [profiles]);

  useEffect(() => {
    try {
      localStorage.setItem('router_speed_history', JSON.stringify(speedHistory));
    } catch (e) {
      console.error('Failed to save speed history', e);
    }
  }, [speedHistory]);

  const handleAcceptPrivacy = () => {
    try {
      localStorage.setItem(PRIVACY_ACCEPTED_KEY, 'true');
    } catch {}
    setPrivacyAccepted(true);
  };

  const handleResetGate = () => {
    try {
      localStorage.removeItem(PRIVACY_ACCEPTED_KEY);
    } catch {}
    setPrivacyAccepted(false);
    setIntroDone(false);
  };

  const handleOpenAdmin = (ip: string, protocol: 'http' | 'https' = 'http', port: number = 80) => {
    const url = buildGatewayUrl(ip, protocol, port);
    setLaunchModal({ open: true, url, ip });
  };

  const handleSaveProfile = (profile: StoredRouterProfile) => {
    setProfiles((prev) => {
      const exists = prev.some(p => p.id === profile.id);
      if (exists) {
        return prev.map(p => p.id === profile.id ? profile : p);
      }
      return [profile, ...prev];
    });
  };

  const handleDeleteProfile = (id: string) => {
    setProfiles((prev) => prev.filter(p => p.id !== id));
  };

  const handleSaveSpeedResult = (result: SpeedTestResult) => {
    setSpeedHistory((prev) => [result, ...prev]);
  };

  const handleClearSpeedHistory = () => {
    setSpeedHistory([]);
  };

  // Step 1: Intro Splash ("Developer by Ismail Nurul Islam")
  if (!introDone) {
    return <IntroSplash onComplete={() => setIntroDone(true)} />;
  }

  // Step 2: Mandatory Privacy Policy Gate (blocks access unless accepted)
  if (!privacyAccepted) {
    return <PrivacyGate onAccept={handleAcceptPrivacy} />;
  }

  // Step 3: Main Application
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/20 selection:text-cyan-200">
      {/* Top Bar (3-Zone Contract) */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenQuickRouter={() => handleOpenAdmin(gatewayIp)}
        gatewayIp={gatewayIp}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs for Mobile / Compact Displays */}
        <div className="flex md:hidden items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl mb-6 overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab('gateway')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'gateway' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400'
            }`}
          >
            Gateway
          </button>
          <button
            onClick={() => setActiveTab('speedtest')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'speedtest' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400'
            }`}
          >
            Speed Test
          </button>
          <button
            onClick={() => setActiveTab('vault')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'vault' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400'
            }`}
          >
            Vault
          </button>
          <button
            onClick={() => setActiveTab('permissions')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'permissions' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400'
            }`}
          >
            Permissions
          </button>
          <button
            onClick={() => setActiveTab('playstore')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'playstore' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400'
            }`}
          >
            Privacy & Play
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'code' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400'
            }`}
          >
            Kotlin APK
          </button>
          <button
            onClick={() => setActiveTab('contact')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'contact' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400'
            }`}
          >
            Contact
          </button>
        </div>

        {/* Tab Views */}
        {activeTab === 'gateway' && (
          <GatewayManager
            gatewayIp={gatewayIp}
            setGatewayIp={setGatewayIp}
            networkInfo={networkInfo}
            refreshNetwork={loadNetwork}
            onOpenAdmin={handleOpenAdmin}
          />
        )}

        {activeTab === 'speedtest' && (
          <SpeedTestView
            history={speedHistory}
            onSaveResult={handleSaveSpeedResult}
            onClearHistory={handleClearSpeedHistory}
          />
        )}

        {activeTab === 'vault' && (
          <CredentialsVault
            profiles={profiles}
            onSaveProfile={handleSaveProfile}
            onDeleteProfile={handleDeleteProfile}
            onOpenAdmin={handleOpenAdmin}
          />
        )}

        {activeTab === 'permissions' && (
          <PermissionsGuide />
        )}

        {activeTab === 'playstore' && (
          <PlayStoreKit />
        )}

        {activeTab === 'code' && (
          <AndroidCodeExport />
        )}

        {activeTab === 'contact' && (
          <ContactView />
        )}
      </main>

      {/* Gateway Launch Notification Modal */}
      {launchModal?.open && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-950/80 border border-cyan-800/80 flex items-center justify-center text-cyan-400">
                  <ExternalLink className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Opening Router Admin</h3>
                  <span className="font-mono text-xs text-cyan-400 block">{launchModal.url}</span>
                </div>
              </div>
              <button
                onClick={() => setLaunchModal(null)}
                className="text-slate-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-lg text-xs text-slate-300 space-y-2 leading-relaxed">
              <p>
                A new browser tab is ready for <strong className="text-white font-mono">{launchModal.ip}</strong>.
              </p>
              <div className="text-[11px] text-amber-300/90 flex items-start gap-1.5 pt-1 border-t border-slate-800/80">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Tip:</strong> Click the button below to navigate directly to your router's login panel.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setLaunchModal(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg cursor-pointer"
              >
                Close
              </button>
              <a
                href={launchModal.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setLaunchModal(null)}
                className="px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <span>Open in Tab</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950/90 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-400">{DEVELOPER_INFO.appName}</span>
            <span aria-hidden="true">·</span>
            <span>Developed by {DEVELOPER_INFO.name} ({DEVELOPER_INFO.country})</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{DEVELOPER_INFO.androidPackageName}</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <button onClick={() => setActiveTab('contact')} className="hover:text-cyan-400 cursor-pointer">Contact</button>
            <button onClick={() => setActiveTab('playstore')} className="hover:text-cyan-400 cursor-pointer">Privacy Policy</button>
            <button onClick={handleResetGate} className="hover:text-cyan-400 cursor-pointer">Replay Intro & Policy Gate</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
