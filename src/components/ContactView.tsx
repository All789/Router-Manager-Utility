import { useState } from 'react';
import { Mail, Globe, MapPin, User, Copy, Check, Send, ExternalLink, CheckCircle2 } from 'lucide-react';
import { DEVELOPER_INFO } from '../data/privacyPolicy';
import appIconPath from '../assets/images/app_launcher_icon_hq_1791645997771.jpg';

export function ContactView() {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('Router Manager Utility Support');
  const [message, setMessage] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const handleCopy = (val: string, field: string) => {
    navigator.clipboard.writeText(val);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const mailtoHref = `mailto:${DEVELOPER_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    `From: ${senderName || 'User'} (${senderEmail || 'No email provided'})\nApp: ${DEVELOPER_INFO.appName} v${DEVELOPER_INFO.versionName}\n\n${message}`
  )}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmittedMessage('Message prepared. Click "Open in Email App" below or copy your message to send directly to ' + DEVELOPER_INFO.email);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1 pb-2">
        <div className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
          Developer & Support
        </div>
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-white">
          Contact Developer
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">
          Direct contact details, developer profile, and support message form for {DEVELOPER_INFO.appName}.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Developer Profile Card */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-4 pb-4 border-b border-slate-800">
            <div className="w-16 h-16 rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 shrink-0">
              <img
                src={appIconPath}
                alt={DEVELOPER_INFO.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-cyan-400 font-semibold block">
                App Developer
              </span>
              <h2 className="text-lg font-bold text-white">
                {DEVELOPER_INFO.name}
              </h2>
              <span className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{DEVELOPER_INFO.country}</span>
              </span>
            </div>
          </div>

          {/* Direct Contact Details */}
          <div className="space-y-3 text-xs">
            <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <User className="w-4 h-4 text-cyan-400 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 uppercase block">Developer Name</span>
                  <span className="text-slate-200 font-medium truncate block">{DEVELOPER_INFO.name}</span>
                </div>
              </div>
              <span className="text-[11px] text-slate-400 shrink-0">{DEVELOPER_INFO.country}</span>
            </div>

            <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 uppercase block">Email Address</span>
                  <a
                    href={`mailto:${DEVELOPER_INFO.email}`}
                    className="text-cyan-400 hover:underline font-mono truncate block"
                  >
                    {DEVELOPER_INFO.email}
                  </a>
                </div>
              </div>
              <button
                onClick={() => handleCopy(DEVELOPER_INFO.email, 'email')}
                className="text-slate-400 hover:text-white p-1.5 rounded hover:bg-slate-800 cursor-pointer shrink-0"
                title="Copy email"
              >
                {copiedField === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 uppercase block">Official Website</span>
                  <a
                    href={DEVELOPER_INFO.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:underline font-mono truncate flex items-center gap-1"
                  >
                    <span className="truncate">{DEVELOPER_INFO.websiteDisplay}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              </div>
              <button
                onClick={() => handleCopy(DEVELOPER_INFO.website, 'website')}
                className="text-slate-400 hover:text-white p-1.5 rounded hover:bg-slate-800 cursor-pointer shrink-0"
                title="Copy website"
              >
                {copiedField === 'website' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="p-3 bg-slate-950/50 border border-slate-800 rounded-lg text-[11px] text-slate-400 space-y-1">
            <div><strong className="text-slate-300">Package ID:</strong> <code className="font-mono text-cyan-300">{DEVELOPER_INFO.androidPackageName}</code></div>
            <div><strong className="text-slate-300">Version:</strong> <code className="font-mono">v{DEVELOPER_INFO.versionName}</code></div>
          </div>
        </div>

        {/* Interactive Contact Form */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-xl p-6 space-y-5">
          <div className="pb-3 border-b border-slate-800">
            <h2 className="text-base font-bold text-white">Send a Message to Developer</h2>
            <p className="text-xs text-slate-400">
              Report bugs, suggest router models, or ask questions directly to {DEVELOPER_INFO.name}.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium block">Your Name</label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium block">Your Email</label>
                <input
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium block">Subject</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium block">Message</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your feedback, router model request, or support inquiry..."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            {submittedMessage && (
              <div className="bg-emerald-950/40 border border-emerald-800/60 rounded-lg p-3.5 text-emerald-200 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p>{submittedMessage}</p>
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold rounded-md transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Open in Email App</span>
                  </a>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <a
                href={DEVELOPER_INFO.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-cyan-400 hover:underline flex items-center gap-1"
              >
                <span>Visit {DEVELOPER_INFO.websiteDisplay}</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <button
                type="submit"
                className="px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Message</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
