import { useState } from 'react';
import { Shield, CheckCircle2, XCircle, AlertTriangle, Copy, Check, Info, Smartphone, Code2 } from 'lucide-react';
import { AndroidPermissionItem } from '../types';

const ANDROID_PERMISSIONS: AndroidPermissionItem[] = [
  {
    name: 'Access Fine Location',
    constant: 'android.permission.ACCESS_FINE_LOCATION',
    apiLevel: 'API 1+ (Android 6.0+ Runtime)',
    required: true,
    category: 'Location',
    purpose: 'Mandatory on Android 6.0 to 12 for scanning Wi-Fi networks and reading SSID/BSSID. Wi-Fi AP beacons could otherwise expose precise geographic location.',
    whyLocationNeeded: true
  },
  {
    name: 'Access Coarse Location',
    constant: 'android.permission.ACCESS_COARSE_LOCATION',
    apiLevel: 'API 1+ (Android 6.0+ Runtime)',
    required: true,
    category: 'Location',
    purpose: 'Required companion permission alongside ACCESS_FINE_LOCATION for Wi-Fi scan results.',
    whyLocationNeeded: true
  },
  {
    name: 'Nearby Wi-Fi Devices',
    constant: 'android.permission.NEARBY_WIFI_DEVICES',
    apiLevel: 'API 33+ (Android 13+)',
    required: false,
    category: 'Nearby',
    purpose: 'Modern Android 13+ permission. Allows Wi-Fi scanning with android:usesPermissionFlags="neverForLocation" if location is not otherwise used.',
    whyLocationNeeded: false
  },
  {
    name: 'Access Wi-Fi State',
    constant: 'android.permission.ACCESS_WIFI_STATE',
    apiLevel: 'API 1+ (Normal)',
    required: true,
    category: 'WiFi',
    purpose: 'Allows accessing information about Wi-Fi networks: DhcpInfo (Gateway IP, Netmask, DNS), link speed, and connection status.',
    whyLocationNeeded: false
  },
  {
    name: 'Change Wi-Fi State',
    constant: 'android.permission.CHANGE_WIFI_STATE',
    apiLevel: 'API 1+ (Normal)',
    required: true,
    category: 'WiFi',
    purpose: 'Allows triggering Wi-Fi scans via WifiManager.startScan() and connecting to access points.',
    whyLocationNeeded: false
  },
  {
    name: 'Internet Access',
    constant: 'android.permission.INTERNET',
    apiLevel: 'API 1+ (Normal)',
    required: true,
    category: 'Internet',
    purpose: 'Required for opening the router admin page via browser/WebView, executing speed tests, and fetching WAN IP telemetry.',
    whyLocationNeeded: false
  },
  {
    name: 'Access Network State',
    constant: 'android.permission.ACCESS_NETWORK_STATE',
    apiLevel: 'API 1+ (Normal)',
    required: true,
    category: 'Internet',
    purpose: 'Allows monitoring connectivity changes via ConnectivityManager and NetworkCallback.',
    whyLocationNeeded: false
  }
];

export function PermissionsGuide() {
  const [copiedManifest, setCopiedManifest] = useState(false);
  const [copiedKotlin, setCopiedKotlin] = useState(false);
  
  // Interactive Simulator State
  const [permissionStates, setPermissionStates] = useState<Record<string, boolean>>({
    'android.permission.ACCESS_FINE_LOCATION': true,
    'android.permission.ACCESS_COARSE_LOCATION': true,
    'android.permission.ACCESS_WIFI_STATE': true,
    'android.permission.CHANGE_WIFI_STATE': true,
    'android.permission.INTERNET': true,
    'android.permission.ACCESS_NETWORK_STATE': true,
    'android.permission.NEARBY_WIFI_DEVICES': true
  });

  const togglePermission = (key: string) => {
    setPermissionStates(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const grantAll = () => {
    const all: Record<string, boolean> = {};
    ANDROID_PERMISSIONS.forEach(p => { all[p.constant] = true; });
    setPermissionStates(all);
  };

  const resetAll = () => {
    const all: Record<string, boolean> = {};
    ANDROID_PERMISSIONS.forEach(p => { all[p.constant] = false; });
    setPermissionStates(all);
  };

  const hasLocation = permissionStates['android.permission.ACCESS_FINE_LOCATION'];
  const hasWifiState = permissionStates['android.permission.ACCESS_WIFI_STATE'];
  const hasInternet = permissionStates['android.permission.INTERNET'];

  const manifestCode = `<!-- AndroidManifest.xml -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.example.routeradmin.speedtest">

    <!-- Normal permissions automatically granted upon install -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
    <uses-permission android:name="android.permission.CHANGE_WIFI_STATE" />

    <!-- Runtime permissions for Wi-Fi scanning & SSID inspection -->
    <!-- Android 6.0 to Android 12 requirement -->
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />

    <!-- Android 13+ (API 33+) nearby Wi-Fi permission -->
    <uses-permission
        android:name="android.permission.NEARBY_WIFI_DEVICES"
        android:usesPermissionFlags="neverForLocation" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:theme="@style/Theme.RouterAdminSpeed"
        android:usesCleartextTraffic="true"> <!-- Cleartext traffic enabled for local http:// router IPs -->
        
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`;

  const kotlinPermissionCode = `// MainActivity.kt - Runtime Permission Request Flow
import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat

class MainActivity : ComponentActivity() {

    // Modern ActivityResultLauncher for multiple permissions
    private val requestPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        val fineLocationGranted = permissions[Manifest.permission.ACCESS_FINE_LOCATION] ?: false
        val nearbyWifiGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            permissions[Manifest.permission.NEARBY_WIFI_DEVICES] ?: false
        } else true

        if (fineLocationGranted || nearbyWifiGranted) {
            // Permissions granted: Read Wi-Fi SSID & gateway details
            viewModel.loadCurrentNetworkInfo()
        } else {
            // Permission denied: Fall back to gateway IP without SSID name
            viewModel.showPermissionRationaleDialog()
        }
    }

    fun checkAndRequestWifiPermissions() {
        val permissionsToRequest = mutableListOf<String>()

        if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) 
            != PackageManager.PERMISSION_GRANTED) {
            permissionsToRequest.add(Manifest.permission.ACCESS_FINE_LOCATION)
            permissionsToRequest.add(Manifest.permission.ACCESS_COARSE_LOCATION)
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.NEARBY_WIFI_DEVICES) 
                != PackageManager.PERMISSION_GRANTED) {
                permissionsToRequest.add(Manifest.permission.NEARBY_WIFI_DEVICES)
            }
        }

        if (permissionsToRequest.isNotEmpty()) {
            requestPermissionLauncher.launch(permissionsToRequest.toTypedArray())
        } else {
            viewModel.loadCurrentNetworkInfo()
        }
    }
}`;

  const copyCode = (code: string, type: 'manifest' | 'kotlin') => {
    navigator.clipboard.writeText(code);
    if (type === 'manifest') {
      setCopiedManifest(true);
      setTimeout(() => setCopiedManifest(false), 2000);
    } else {
      setCopiedKotlin(true);
      setTimeout(() => setCopiedKotlin(false), 2000);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="space-y-1 pb-2">
        <div className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
          Android Architecture & Security Compliance
        </div>
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-white">
          Wi-Fi & Location Permissions Guide
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl">
          Complete breakdown of why Google requires Location permissions to scan Wi-Fi on Android, how to request them gracefully, and how to configure your manifest.
        </p>
      </div>

      {/* Why Location is Needed Deep-Dive Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 lg:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-800/80 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
            <Info className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-white">
              Why does Android mandate Location Permission to scan Wi-Fi?
            </h2>
            <div className="text-xs text-slate-300 space-y-2.5 leading-relaxed">
              <p>
                Starting in <strong>Android 6.0 (Marshmallow)</strong> and strictly enforced through <strong>Android 10, 11, and 12</strong>, the Android operating system prevents applications from discovering nearby Wi-Fi Access Points or reading the active network's <strong>SSID</strong> (network name) and <strong>BSSID</strong> (MAC address) without <code className="text-cyan-300 font-mono">ACCESS_FINE_LOCATION</code>.
              </p>
              <p>
                <strong>The Privacy Threat Model:</strong> Because Wi-Fi routers have unique MAC addresses registered in global geolocation databases (like Google Location Services and Skyhook), an app could silently determine the user's exact physical coordinates simply by looking at nearby Wi-Fi beacons—even if the GPS is turned off. To prevent apps from bypassing location permissions, Google classified all Wi-Fi scanning APIs as location-sensitive.
              </p>
              <p>
                <strong>Android 13+ (API 33) Update:</strong> Google introduced the <code className="text-cyan-300 font-mono">NEARBY_WIFI_DEVICES</code> runtime permission with the flag <code className="text-cyan-300 font-mono">android:usesPermissionFlags="neverForLocation"</code>. This allows utility apps to manage routers without requesting physical GPS coordinates on newer devices.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Permission Simulator */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-base font-bold text-white">
              Runtime Permission State Simulator
            </h2>
            <p className="text-xs text-slate-400">
              Toggle permission states below to see how the app features respond.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={grantAll}
              className="px-3 py-1.5 text-xs font-medium text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800/60 rounded-lg transition-colors cursor-pointer"
            >
              Grant All
            </button>
            <button
              onClick={resetAll}
              className="px-3 py-1.5 text-xs font-medium text-rose-300 bg-rose-950/60 hover:bg-rose-900/60 border border-rose-800/60 rounded-lg transition-colors cursor-pointer"
            >
              Revoke All
            </button>
          </div>
        </div>

        {/* Permissions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {ANDROID_PERMISSIONS.map((perm) => {
            const isGranted = !!permissionStates[perm.constant];
            return (
              <div
                key={perm.constant}
                onClick={() => togglePermission(perm.constant)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-2.5 ${
                  isGranted
                    ? 'bg-slate-950/80 border-cyan-800/60 shadow-sm'
                    : 'bg-slate-950/30 border-slate-800 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-white block">
                      {perm.name}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono truncate block mt-0.5">
                      {perm.constant.replace('android.permission.', '')}
                    </span>
                  </div>
                  <span className={`text-xs ${isGranted ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {isGranted ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {perm.purpose}
                </p>

                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800/60">
                  <span>{perm.apiLevel}</span>
                  <span className={perm.whyLocationNeeded ? 'text-amber-400 font-medium' : 'text-slate-400'}>
                    {perm.whyLocationNeeded ? 'Location Sensitive' : perm.category}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live App Capability Status */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
            Simulated App Capabilities
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className={`p-3 rounded-lg border flex items-center gap-2.5 ${
              hasWifiState ? 'bg-emerald-950/20 border-emerald-800/40 text-emerald-300' : 'bg-rose-950/20 border-rose-800/40 text-rose-300'
            }`}>
              {hasWifiState ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
              <div>
                <span className="font-semibold block">Gateway IP Extraction</span>
                <span className="text-[11px] opacity-80">{hasWifiState ? 'Ready (DhcpInfo)' : 'Blocked (Missing Wi-Fi state)'}</span>
              </div>
            </div>

            <div className={`p-3 rounded-lg border flex items-center gap-2.5 ${
              hasLocation ? 'bg-emerald-950/20 border-emerald-800/40 text-emerald-300' : 'bg-amber-950/20 border-amber-800/40 text-amber-300'
            }`}>
              {hasLocation ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
              <div>
                <span className="font-semibold block">Wi-Fi SSID Display</span>
                <span className="text-[11px] opacity-80">{hasLocation ? 'Accessible (<unknown ssid> avoided)' : 'Hidden by OS without Location'}</span>
              </div>
            </div>

            <div className={`p-3 rounded-lg border flex items-center gap-2.5 ${
              hasInternet ? 'bg-emerald-950/20 border-emerald-800/40 text-emerald-300' : 'bg-rose-950/20 border-rose-800/40 text-rose-300'
            }`}>
              {hasInternet ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
              <div>
                <span className="font-semibold block">Speed Test & Admin Launch</span>
                <span className="text-[11px] opacity-80">{hasInternet ? 'Full Internet Sockets' : 'Offline / No Sockets'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Manifest & Kotlin Code Previews */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Manifest */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
            <span className="text-xs font-mono font-semibold text-slate-300 flex items-center gap-2">
              <Code2 className="w-4 h-4 text-cyan-400" />
              <span>AndroidManifest.xml</span>
            </span>
            <button
              onClick={() => copyCode(manifestCode, 'manifest')}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              {copiedManifest ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedManifest ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="p-4 text-[11px] font-mono text-cyan-200/90 bg-slate-950/80 overflow-x-auto flex-1 leading-relaxed">
            {manifestCode}
          </pre>
        </div>

        {/* Kotlin Request Flow */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
            <span className="text-xs font-mono font-semibold text-slate-300 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-blue-400" />
              <span>MainActivity.kt (Permission Request)</span>
            </span>
            <button
              onClick={() => copyCode(kotlinPermissionCode, 'kotlin')}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              {copiedKotlin ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKotlin ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="p-4 text-[11px] font-mono text-blue-200/90 bg-slate-950/80 overflow-x-auto flex-1 leading-relaxed">
            {kotlinPermissionCode}
          </pre>
        </div>
      </div>
    </div>
  );
}
