import { useState } from 'react';
import { Copy, Check, Download, ShieldCheck } from 'lucide-react';
import appIconPath from '../assets/images/app_launcher_icon_hq_1791645997771.jpg';
import featureGraphicPath from '../assets/images/playstore_feature_graphic_1791645981177.jpg';
import { DEVELOPER_INFO, PRIVACY_POLICY_TEXT } from '../data/privacyPolicy';

export function PlayStoreKit() {
  const [copiedPolicy, setCopiedPolicy] = useState(false);
  const [copiedShortDesc, setCopiedShortDesc] = useState(false);
  const [copiedFullDesc, setCopiedFullDesc] = useState(false);
  const [activeTab, setActiveTab] = useState<'policy' | 'listing' | 'datasafety'>('policy');

  const shortDescription = 'Access router gateway admin, test Wi-Fi speeds & store router passwords.';

  const fullDescription = `${DEVELOPER_INFO.appName} (by ${DEVELOPER_INFO.name}) is the complete utility application to configure your wireless network, find your router gateway IP, and test broadband speed.

KEY FEATURES:

1. ONE-CLICK ROUTER ADMIN ACCESS
• Automatically extracts your active gateway IP (192.168.1.1, 192.168.0.1, 10.0.0.1, etc.)
• One-tap direct launch into your router's web admin configuration panel
• Quick copy buttons for gateway IP and full HTTP/HTTPS management URLs

2. COMPREHENSIVE DEFAULT ROUTER PASSWORDS DIRECTORY
• Searchable database covering major router models (TP-Link, Netgear, ASUS, D-Link, Huawei, Xiaomi, Linksys, Cisco, MikroTik, Tenda, ZTE)

3. WI-FI & BROADBAND SPEED TEST
• Latency (Ping) and Jitter measurement
• Real-time download and upload speed test in Mbps

4. ROUTER CREDENTIALS & NOTES VAULT
• Store your custom router login passwords, Wi-Fi keys, and login steps locally on your device

5. DEVELOPER & SUPPORT
• Developer: ${DEVELOPER_INFO.name} (${DEVELOPER_INFO.country})
• Email: ${DEVELOPER_INFO.email}
• Website: ${DEVELOPER_INFO.website}`;

  const privacyPolicy = PRIVACY_POLICY_TEXT;

  const copyText = (text: string, type: 'policy' | 'short' | 'full') => {
    navigator.clipboard.writeText(text);
    if (type === 'policy') {
      setCopiedPolicy(true);
      setTimeout(() => setCopiedPolicy(false), 2000);
    } else if (type === 'short') {
      setCopiedShortDesc(true);
      setTimeout(() => setCopiedShortDesc(false), 2000);
    } else {
      setCopiedFullDesc(true);
      setTimeout(() => setCopiedFullDesc(false), 2000);
    }
  };

  const downloadPolicy = (format: 'md' | 'html') => {
    let content = privacyPolicy;
    let filename = 'privacy_policy.md';
    let mime = 'text/markdown';

    if (format === 'html') {
      filename = 'privacy_policy.html';
      mime = 'text/html';
      content = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Privacy Policy - Router Admin Setup & WiFi Speed Test</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.6; color: #333; }
    h1, h2, h3 { color: #111; }
    code { background: #f4f4f4; padding: 2px 5px; border-radius: 4px; font-size: 0.9em; }
    hr { border: 0; border-top: 1px solid #ddd; margin: 30px 0; }
  </style>
</head>
<body>
  <pre style="white-space: pre-wrap; font-family: inherit;">${privacyPolicy}</pre>
</body>
</html>`;
    }

    const blob = new Blob([content], { type: `${mime};charset=utf-8;` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1 pb-2">
        <div className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
          Google Play Store Readiness Kit
        </div>
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-white">
          App Assets, Store Listing & Privacy Policy
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl">
          Complete submission toolkit for publishing to Google Play Store, including high-res 512x512 app icons, feature banners, Data Safety answers, and a compliant Privacy Policy document.
        </p>
      </div>

      {/* Visual Assets Showcase (App Icon & Feature Graphic) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* App Icon 512x512 */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Official App Icon (512 × 512)
              </span>
              <span className="text-[11px] text-slate-400 font-mono">PNG / JPG</span>
            </div>

            <div className="flex items-center gap-6 py-2">
              <div className="w-28 h-28 rounded-2xl overflow-hidden border border-slate-700 shadow-xl shrink-0 bg-slate-950">
                <img
                  src={appIconPath}
                  alt="Router Admin App Icon"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="font-semibold text-white">Router Admin & Speed Pro</div>
                <div className="text-slate-400 text-[11px]">
                  • High-res 512x512 32-bit color<br />
                  • Compliant with Google Play squircle mask<br />
                  • Crisp contrast for dark and light Android themes
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">Ready for Play Console asset upload</span>
            <a
              href={appIconPath}
              download="ic_launcher_512.jpg"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Icon</span>
            </a>
          </div>
        </div>

        {/* Feature Graphic Banner */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Play Store Feature Graphic (1024 × 500)
              </span>
              <span className="text-[11px] text-slate-400 font-mono">16:9 Banner</span>
            </div>

            <div className="w-full h-40 sm:h-44 rounded-xl overflow-hidden border border-slate-700 shadow-xl bg-slate-950">
              <img
                src={featureGraphicPath}
                alt="Router Admin Feature Graphic"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">Featured promo header for Google Play Store</span>
            <a
              href={featureGraphicPath}
              download="feature_graphic_1024x500.jpg"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Banner</span>
            </a>
          </div>
        </div>
      </div>

      {/* Tabs: Privacy Policy, Listing Metadata, Data Safety */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('policy')}
            className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              activeTab === 'policy'
                ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-800/80 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Privacy Policy Document
          </button>
          <button
            onClick={() => setActiveTab('listing')}
            className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              activeTab === 'listing'
                ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-800/80 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Play Store Listing Copy
          </button>
          <button
            onClick={() => setActiveTab('datasafety')}
            className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              activeTab === 'datasafety'
                ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-800/80 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Google Play Data Safety Answers
          </button>
        </div>

        {/* Tab 1: Privacy Policy */}
        {activeTab === 'policy' && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-cyan-400" />
                  <span>Google Play Compliant Privacy Policy</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Required URL link for Google Play Console submission. Covers location permissions and zero-cloud password storage.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => copyText(privacyPolicy, 'policy')}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedPolicy ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPolicy ? 'Copied Policy' : 'Copy Text'}</span>
                </button>
                <button
                  onClick={() => downloadPolicy('md')}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .md</span>
                </button>
                <button
                  onClick={() => downloadPolicy('html')}
                  className="px-3 py-1.5 bg-cyan-950/70 hover:bg-cyan-900/80 text-cyan-300 text-xs font-medium rounded-lg border border-cyan-800/60 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .html</span>
                </button>
              </div>
            </div>

            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 max-h-[500px] overflow-y-auto text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed">
              {privacyPolicy}
            </div>
          </div>
        )}

        {/* Tab 2: Store Listing Copy */}
        {activeTab === 'listing' && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-white">App Title (Max 30 characters)</h3>
                  <p className="text-xs text-slate-400">Primary brand name on Google Play</p>
                </div>
                <span className="font-mono text-xs text-cyan-400 font-semibold">
                  Router Admin & WiFi Speed Pro
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white">Short Description (Max 80 characters)</h3>
                    <p className="text-xs text-slate-400">Current length: {shortDescription.length} / 80 characters</p>
                  </div>
                  <button
                    onClick={() => copyText(shortDescription, 'short')}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copiedShortDesc ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedShortDesc ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs text-slate-200">
                  {shortDescription}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white">Full Store Description</h3>
                    <p className="text-xs text-slate-400">Optimized for Google Play SEO & search visibility</p>
                  </div>
                  <button
                    onClick={() => copyText(fullDescription, 'full')}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copiedFullDesc ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedFullDesc ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-xs text-slate-300 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                  {fullDescription}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Data Safety Answers */}
        {activeTab === 'datasafety' && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-white">
                Google Play Console Data Safety Questionnaire Answers
              </h3>
              <p className="text-xs text-slate-400">
                Use these exact responses when filling out the Data Safety form in Play Console to avoid review rejections.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-lg space-y-1">
                <span className="font-bold text-white block">Does your app collect or share user data?</span>
                <p className="text-slate-300">
                  <span className="text-emerald-400 font-semibold">Answer: NO.</span> The app operates entirely locally. It does not collect, transmit, or share personal user data with servers.
                </p>
              </div>

              <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-lg space-y-1">
                <span className="font-bold text-white block">Why does the app request Location permission?</span>
                <p className="text-slate-300">
                  <span className="text-cyan-400 font-semibold">Answer:</span> Android OS requires Location permission to display the active Wi-Fi network name (SSID). Location data is ephemeral, processed exclusively on device, and never collected or sent off the device.
                </p>
              </div>

              <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-lg space-y-1">
                <span className="font-bold text-white block">Are router passwords collected or shared?</span>
                <p className="text-slate-300">
                  <span className="text-emerald-400 font-semibold">Answer: NO.</span> Passwords in the Credentials Vault are stored solely in isolated on-device sandbox storage.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
