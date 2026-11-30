import { useState, useMemo } from 'react';
import { ExternalLink, Copy, Check, Search, ShieldCheck, RefreshCw, AlertCircle, ArrowUpRight } from 'lucide-react';
import { COMMON_GATEWAYS, DEFAULT_ROUTER_DATABASE, DEFAULT_LOGIN_STEPS } from '../data/defaultRouters';
import { buildGatewayUrl, isValidIpv4 } from '../utils/network';
import { NetworkDiagnosticInfo, RouterCredentialItem } from '../types';

interface GatewayManagerProps {
  gatewayIp: string;
  setGatewayIp: (ip: string) => void;
  networkInfo: NetworkDiagnosticInfo | null;
  refreshNetwork: () => void;
  onOpenAdmin: (ip: string, protocol?: 'http' | 'https', port?: number) => void;
}

export function GatewayManager({
  gatewayIp,
  setGatewayIp,
  networkInfo,
  refreshNetwork,
  onOpenAdmin,
}: GatewayManagerProps) {
  const [protocol, setProtocol] = useState<'http' | 'https'>('http');
  const [port, setPort] = useState<number>(80);
  const [copiedIp, setCopiedIp] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedPassId, setCopiedPassId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrandFilter, setSelectedBrandFilter] = useState('all');

  const fullUrl = buildGatewayUrl(gatewayIp, protocol, port);
  const isIpValid = isValidIpv4(gatewayIp);

  const handleCopy = (text: string, type: 'ip' | 'url') => {
    navigator.clipboard.writeText(text);
    if (type === 'ip') {
      setCopiedIp(true);
      setTimeout(() => setCopiedIp(false), 2000);
    } else {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  const handleCopyPassword = (pass: string, id: string) => {
    navigator.clipboard.writeText(pass || '');
    setCopiedPassId(id);
    setTimeout(() => setCopiedPassId(null), 2000);
  };

  // Filtered brands
  const filteredRouters = useMemo(() => {
    return DEFAULT_ROUTER_DATABASE.filter(item => {
      const matchesSearch =
        item.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.defaultIp.includes(searchQuery) ||
        item.defaultUsername.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesBrand = selectedBrandFilter === 'all' || item.brand.toLowerCase() === selectedBrandFilter.toLowerCase();
      return matchesSearch && matchesBrand;
    });
  }, [searchQuery, selectedBrandFilter]);

  const uniqueBrands = useMemo(() => {
    return Array.from(new Set(DEFAULT_ROUTER_DATABASE.map(r => r.brand)));
  }, []);

  return (
    <div className="space-y-8">
      {/* Hero & Gateway Direct Access Card */}
      <section className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 lg:p-8 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
              Gateway Detection & Administration
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-white">
              Router Admin Gateway
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">
              Extracts the current router gateway IP address, provides instant browser launch to the configuration panel, and checks network routing status.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={refreshNetwork}
              className="px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700/80 rounded-lg transition-colors border border-slate-700 cursor-pointer flex items-center gap-2"
              title="Refresh network information"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Probe</span>
            </button>
          </div>
        </div>

        {/* IP Control Console */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
                <span>Active Router Gateway IP</span>
                <span className="text-slate-400 font-mono text-[11px]">
                  {isIpValid ? 'Valid IPv4 Address' : 'Invalid IPv4 Format'}
                </span>
              </label>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={gatewayIp}
                    onChange={(e) => setGatewayIp(e.target.value.trim())}
                    placeholder="192.168.1.1"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-lg font-mono font-semibold text-cyan-300 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                  />
                  {!isIpValid && (
                    <span className="absolute right-3 top-3.5 text-xs text-rose-400 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={protocol}
                    onChange={(e) => setProtocol(e.target.value as 'http' | 'https')}
                    className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-3 text-xs font-medium text-slate-300 focus:outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    <option value="http">http://</option>
                    <option value="https">https://</option>
                  </select>

                  <input
                    type="number"
                    value={port}
                    onChange={(e) => setPort(parseInt(e.target.value, 10) || 80)}
                    placeholder="80"
                    className="w-20 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-3 text-xs font-mono text-center text-slate-300 focus:outline-none focus:border-cyan-500"
                    title="Port"
                  />
                </div>
              </div>
            </div>

            {/* Quick Common Gateway Dropdown */}
            <div className="space-y-1.5">
              <span className="text-xs text-slate-400">Quick Select Standard Gateway:</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {COMMON_GATEWAYS.slice(0, 4).map((g) => (
                  <button
                    key={g.ip}
                    onClick={() => {
                      setGatewayIp(g.ip);
                      setPort(80);
                      setProtocol('http');
                    }}
                    className={`px-3 py-2 text-xs font-mono rounded-lg border text-left transition-colors cursor-pointer ${
                      gatewayIp === g.ip
                        ? 'bg-cyan-950/60 border-cyan-500 text-cyan-300'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="font-semibold block">{g.ip}</span>
                    <span className="text-[10px] text-slate-400 truncate block">
                      {g.ip === '192.168.1.1' ? 'TP-Link/ASUS' : g.ip === '192.168.0.1' ? 'Netgear/D-Link' : g.ip === '192.168.1.254' ? 'BT/Thomson' : 'Xfinity/Cisco'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onOpenAdmin(gatewayIp, protocol, port)}
                disabled={!isIpValid}
                className="flex-1 min-w-[200px] px-6 py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-lg transition-all shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>Open Router Admin Page</span>
                <ExternalLink className="w-4 h-4" />
              </button>

              <button
                onClick={() => handleCopy(gatewayIp, 'ip')}
                className="px-4 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition-colors flex items-center gap-2 cursor-pointer"
                title="Copy Gateway IP"
              >
                {copiedIp ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedIp ? 'Copied IP' : 'Copy IP'}</span>
              </button>

              <button
                onClick={() => handleCopy(fullUrl, 'url')}
                className="px-4 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition-colors flex items-center gap-2 cursor-pointer"
                title="Copy Full Gateway URL"
              >
                {copiedUrl ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedUrl ? 'Copied URL' : 'Copy URL'}</span>
              </button>
            </div>
          </div>

          {/* Network Diagnostics Mini-Card */}
          <div className="lg:col-span-5 bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Live Subnet Telemetry
              </span>
              <span className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                <span>Connected</span>
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400">Target Gateway URL</span>
                <a
                  href={fullUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-cyan-400 hover:underline flex items-center gap-1"
                >
                  {fullUrl}
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400">Client Local IP</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {networkInfo?.localIp || '192.168.1.105 (DHCP)'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400">Subnet Mask</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {networkInfo?.subnetMask || '255.255.255.0'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400">Public WAN IP</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {networkInfo?.publicIp || 'Resolving...'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-slate-400">DNS Resolvers</span>
                <span className="font-mono text-slate-300">
                  {networkInfo?.dnsServers.join(', ') || '1.1.1.1, 8.8.8.8'}
                </span>
              </div>
            </div>

            <div className="p-3 bg-cyan-950/30 border border-cyan-800/40 rounded-lg text-[11px] text-cyan-200 leading-relaxed">
              <strong>Android Implementation Note:</strong> In Android, extracting the gateway IP is achieved through{' '}
              <code className="text-cyan-300 font-mono">WifiManager.dhcpInfo.gateway</code> or modern{' '}
              <code className="text-cyan-300 font-mono">LinkProperties.routes</code>. See the Kotlin tab for the complete snippet.
            </div>
          </div>
        </div>
      </section>

      {/* Default Router Passwords Database */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Default Router Credentials Directory
            </h2>
            <p className="text-xs text-slate-400">
              Factory default login usernames, passwords, and standard IP addresses across major router manufacturers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search brand, model, IP..."
                className="bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 w-48 sm:w-64"
              />
            </div>

            {/* Brand Filter */}
            <select
              value={selectedBrandFilter}
              onChange={(e) => setSelectedBrandFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="all">All Brands ({DEFAULT_ROUTER_DATABASE.length})</option>
              {uniqueBrands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Credentials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredRouters.map((item) => (
            <div
              key={item.id}
              className="bg-slate-900/60 border border-slate-800 hover:border-slate-700 rounded-xl p-5 space-y-3.5 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {item.brand}
                  </h3>
                  <span className="text-xs text-slate-400">
                    {item.model}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setGatewayIp(item.defaultIp);
                    setProtocol(item.protocol);
                    setPort(item.port);
                    onOpenAdmin(item.defaultIp, item.protocol, item.port);
                  }}
                  className="px-2.5 py-1 text-[11px] font-medium text-cyan-400 hover:text-cyan-300 bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-800/50 rounded-md transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                  title={`Set IP to ${item.defaultIp} and open`}
                >
                  <span>Launch</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/60 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase">Default IP</span>
                  <button
                    onClick={() => setGatewayIp(item.defaultIp)}
                    className="font-mono text-cyan-400 hover:underline cursor-pointer truncate block text-left"
                    title="Click to apply this IP"
                  >
                    {item.defaultIp}
                  </button>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 block uppercase">Username</span>
                  <span className="font-mono text-slate-200 truncate block">
                    {item.defaultUsername || '<none>'}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 block uppercase">Password</span>
                  <div className="flex items-center gap-1">
                    <span className="font-mono text-amber-300 truncate">
                      {item.defaultPassword === '' ? '(Blank)' : item.defaultPassword}
                    </span>
                    {item.defaultPassword && (
                      <button
                        onClick={() => handleCopyPassword(item.defaultPassword, item.id)}
                        className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
                        title="Copy password"
                      >
                        {copiedPassId === item.id ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {item.notes && (
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                  {item.notes}
                </p>
              )}
            </div>
          ))}
        </div>

        {filteredRouters.length === 0 && (
          <div className="text-center py-12 bg-slate-900/30 border border-slate-800 rounded-xl space-y-2">
            <p className="text-sm text-slate-400">No router credentials match "{searchQuery}"</p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedBrandFilter('all'); }}
              className="text-xs text-cyan-400 hover:underline cursor-pointer"
            >
              Reset search filters
            </button>
          </div>
        )}
      </section>

      {/* Step-by-Step Login Checklist Card */}
      <section className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-semibold text-white">
            Recommended Router Setup & Administration Sequence
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {DEFAULT_LOGIN_STEPS.map((step, idx) => (
            <div
              key={idx}
              className="bg-slate-950/50 border border-slate-800/80 rounded-lg p-3.5 flex items-start gap-3"
            >
              <span className="w-5 h-5 rounded-full bg-slate-800 text-cyan-400 text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                {step}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
