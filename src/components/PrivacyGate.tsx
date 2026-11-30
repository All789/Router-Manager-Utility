import { useState } from 'react';
import { ShieldCheck, Lock, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { DEVELOPER_INFO, PRIVACY_POLICY_TEXT } from '../data/privacyPolicy';

interface PrivacyGateProps {
  onAccept: () => void;
}

export function PrivacyGate({ onAccept }: PrivacyGateProps) {
  const [hasReadChecked, setHasReadChecked] = useState(false);
  const [declined, setDeclined] = useState(false);

  if (declined) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900/90 border border-rose-900/60 rounded-2xl p-8 text-center space-y-5 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-rose-950/70 border border-rose-800/70 flex items-center justify-center mx-auto text-rose-400">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-bold text-white">
              Access Restricted
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              You declined the Privacy Policy for <strong className="text-slate-200">{DEVELOPER_INFO.appName}</strong>. Without accepting the Privacy Policy, the router utility, speed test, and credentials vault cannot be accessed.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={() => setDeclined(false)}
              className="w-full py-2.5 px-4 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Review & Accept Privacy Policy</span>
            </button>
          </div>

          <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-800">
            Developer: {DEVELOPER_INFO.name} ({DEVELOPER_INFO.country})
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-2xl w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5 shadow-2xl">
        {/* Header */}
        <div className="flex items-start gap-3.5 pb-4 border-b border-slate-800">
          <div className="w-11 h-11 rounded-xl bg-cyan-950/80 border border-cyan-800/70 flex items-center justify-center text-cyan-400 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400 block">
              Required Before Access
            </span>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Privacy Policy & Permission Disclosure
            </h1>
            <p className="text-xs text-slate-400">
              Please read the Privacy Policy below. You must accept it to enter <strong className="text-slate-200">{DEVELOPER_INFO.appName}</strong>.
            </p>
          </div>
        </div>

        {/* Scrollable Policy Body */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 sm:p-5 max-h-80 overflow-y-auto text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed">
          {PRIVACY_POLICY_TEXT}
        </div>

        {/* Consent Checkbox */}
        <label className="flex items-start gap-3 p-3.5 bg-slate-950/50 border border-slate-800/80 rounded-xl cursor-pointer select-none hover:border-slate-700 transition-colors">
          <input
            type="checkbox"
            checked={hasReadChecked}
            onChange={(e) => setHasReadChecked(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-cyan-400 rounded cursor-pointer"
          />
          <span className="text-xs text-slate-300 leading-relaxed">
            I have read and agree to the <strong className="text-white">Privacy Policy</strong> and understand that Wi-Fi / Location permissions are used solely to inspect local network & gateway info on my device.
          </span>
        </label>

        {/* Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-2">
          <button
            onClick={() => setDeclined(true)}
            className="w-full sm:w-auto px-5 py-2.5 bg-slate-800 hover:bg-rose-950/70 hover:text-rose-300 hover:border-rose-800/70 text-slate-300 border border-slate-700 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <XCircle className="w-4 h-4" />
            <span>Decline & Exit</span>
          </button>

          <button
            onClick={onAccept}
            disabled={!hasReadChecked}
            className="w-full sm:w-auto px-6 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Accept & Enter App</span>
          </button>
        </div>

        <div className="text-[11px] text-slate-500 text-center pt-2 border-t border-slate-800/60">
          Developed by {DEVELOPER_INFO.name} · {DEVELOPER_INFO.country} · {DEVELOPER_INFO.email}
        </div>
      </div>
    </div>
  );
}
