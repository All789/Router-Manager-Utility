import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import appIconPath from '../assets/images/app_launcher_icon_hq_1791645997771.jpg';
import { DEVELOPER_INFO } from '../data/privacyPolicy';

interface IntroSplashProps {
  onComplete: () => void;
}

export function IntroSplash({ onComplete }: IntroSplashProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 2200;

    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed >= duration) {
        clearInterval(timer);
        onComplete();
      }
    }, 30);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.12)_0%,transparent_65%)] pointer-events-none" />

      <div className="relative max-w-md w-full flex flex-col items-center text-center space-y-6">
        {/* App Icon */}
        <div className="w-28 h-28 rounded-3xl overflow-hidden border border-cyan-500/40 shadow-2xl shadow-cyan-500/20 bg-slate-900">
          <img
            src={appIconPath}
            alt={DEVELOPER_INFO.appName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        {/* App Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-white">
            {DEVELOPER_INFO.appName}
          </h1>
          <p className="text-xs font-mono text-slate-400">
            {DEVELOPER_INFO.requestedPackageName} · v{DEVELOPER_INFO.versionName}
          </p>
        </div>

        {/* Developer Credit */}
        <div className="w-full bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
            Developer by
          </span>
          <div className="text-base font-bold text-cyan-400">
            {DEVELOPER_INFO.name}
          </div>
          <div className="text-xs text-slate-400">
            {DEVELOPER_INFO.country} · {DEVELOPER_INFO.websiteDisplay}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full space-y-2">
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Initializing network utility...</span>
            <span className="font-mono tabular-nums">{progress}%</span>
          </div>
        </div>

        <button
          onClick={onComplete}
          className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <span>Continue</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
