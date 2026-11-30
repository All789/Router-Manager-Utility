interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenQuickRouter: () => void;
  gatewayIp: string;
}

export function Header({ activeTab, setActiveTab, onOpenQuickRouter, gatewayIp }: HeaderProps) {
  return (
    <header className="flex items-center justify-between gap-8 px-6 py-4 border-b border-slate-800 bg-slate-950/90 backdrop-blur sticky top-0 z-30">
      {/* Zone 1: Single text wordmark */}
      <div
        onClick={() => setActiveTab('gateway')}
        className="cursor-pointer text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
      >
        Router Manager Utility
      </div>

      {/* Zone 2: Clean single-line navigation links */}
      <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
        <button
          onClick={() => setActiveTab('gateway')}
          className={`hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'gateway' ? 'text-cyan-400 font-semibold' : 'text-slate-300'
          }`}
        >
          Gateway
        </button>
        <button
          onClick={() => setActiveTab('speedtest')}
          className={`hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'speedtest' ? 'text-cyan-400 font-semibold' : 'text-slate-300'
          }`}
        >
          Speed Test
        </button>
        <button
          onClick={() => setActiveTab('vault')}
          className={`hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'vault' ? 'text-cyan-400 font-semibold' : 'text-slate-300'
          }`}
        >
          Vault
        </button>
        <button
          onClick={() => setActiveTab('permissions')}
          className={`hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'permissions' ? 'text-cyan-400 font-semibold' : 'text-slate-300'
          }`}
        >
          Permissions
        </button>
        <button
          onClick={() => setActiveTab('playstore')}
          className={`hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'playstore' ? 'text-cyan-400 font-semibold' : 'text-slate-300'
          }`}
        >
          Privacy & Play
        </button>
        <button
          onClick={() => setActiveTab('code')}
          className={`hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'code' ? 'text-cyan-400 font-semibold' : 'text-slate-300'
          }`}
        >
          Kotlin APK
        </button>
        <button
          onClick={() => setActiveTab('contact')}
          className={`hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'contact' ? 'text-cyan-400 font-semibold' : 'text-slate-300'
          }`}
        >
          Contact
        </button>
      </nav>

      {/* Zone 3: 1 primary action button */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={onOpenQuickRouter}
          className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition-colors shadow-sm whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
          title={`Open ${gatewayIp} in browser`}
        >
          <span>Open Router</span>
          <span className="font-mono text-[11px] opacity-80">({gatewayIp})</span>
        </button>
      </div>
    </header>
  );
}
