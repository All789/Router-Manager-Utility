import { useState } from 'react';
import { Plus, Lock, Key, Copy, Check, Eye, EyeOff, Trash2, Edit3, ExternalLink, Shield, Download, Upload, FileText, CheckCircle2 } from 'lucide-react';
import { StoredRouterProfile } from '../types';
import { buildGatewayUrl } from '../utils/network';

interface CredentialsVaultProps {
  profiles: StoredRouterProfile[];
  onSaveProfile: (profile: StoredRouterProfile) => void;
  onDeleteProfile: (id: string) => void;
  onOpenAdmin: (ip: string, protocol?: 'http' | 'https', port?: number) => void;
}

export function CredentialsVault({
  profiles,
  onSaveProfile,
  onDeleteProfile,
  onOpenAdmin
}: CredentialsVaultProps) {
  const [showModal, setShowModal] = useState(false);
  const [editingProfile, setEditingProfile] = useState<StoredRouterProfile | null>(null);
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [gatewayIp, setGatewayIp] = useState('192.168.1.1');
  const [protocol, setProtocol] = useState<'http' | 'https'>('http');
  const [port, setPort] = useState(80);
  const [adminUsername, setAdminUsername] = useState('admin');
  const [adminPassword, setAdminPassword] = useState('');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [notes, setNotes] = useState('');
  const [stepInput, setStepInput] = useState('');
  const [steps, setSteps] = useState<string[]>([
    'Connect to local Wi-Fi network',
    'Open router IP address in browser',
    'Enter credentials to access configuration'
  ]);

  const openCreateModal = () => {
    setEditingProfile(null);
    setName('');
    setGatewayIp('192.168.1.1');
    setProtocol('http');
    setPort(80);
    setAdminUsername('admin');
    setAdminPassword('');
    setWifiSsid('');
    setWifiPassword('');
    setNotes('');
    setSteps([
      'Connect to local Wi-Fi network',
      'Open router IP address in browser',
      'Enter credentials to access configuration'
    ]);
    setShowModal(true);
  };

  const openEditModal = (p: StoredRouterProfile) => {
    setEditingProfile(p);
    setName(p.name);
    setGatewayIp(p.gatewayIp);
    setProtocol(p.protocol);
    setPort(p.port);
    setAdminUsername(p.adminUsername);
    setAdminPassword(p.adminPassword);
    setWifiSsid(p.wifiSsid || '');
    setWifiPassword(p.wifiPassword || '');
    setNotes(p.notes || '');
    setSteps(p.loginSteps || []);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const newProfile: StoredRouterProfile = {
      id: editingProfile ? editingProfile.id : `prof-${Date.now()}`,
      name: name.trim() || 'My Router',
      gatewayIp: gatewayIp.trim() || '192.168.1.1',
      protocol,
      port,
      adminUsername: adminUsername.trim(),
      adminPassword: adminPassword.trim(),
      wifiSsid: wifiSsid.trim() || undefined,
      wifiPassword: wifiPassword.trim() || undefined,
      notes: notes.trim() || undefined,
      loginSteps: steps.filter(s => s.trim().length > 0),
      createdAt: editingProfile ? editingProfile.createdAt : Date.now(),
      updatedAt: Date.now()
    };
    onSaveProfile(newProfile);
    setShowModal(false);
  };

  const togglePasswordVisibility = (id: string) => {
    setShowPasswords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const copyAndLaunch = (p: StoredRouterProfile) => {
    if (p.adminPassword) {
      navigator.clipboard.writeText(p.adminPassword);
    }
    onOpenAdmin(p.gatewayIp, p.protocol, p.port);
  };

  const exportVault = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(profiles, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `router_vault_backup_${Date.now()}.json`);
    downloadAnchor.click();
  };

  const importVault = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed)) {
            parsed.forEach(p => onSaveProfile(p));
          } else {
            setImportError('Invalid JSON backup format: expected a list of router profiles.');
          }
        } catch {
          setImportError('Invalid JSON backup file. Please select a valid vault export.');
        }
      };
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
            Secure Local Storage
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-white">
            Router Credentials & Notes Vault
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Safely store your gateway admin usernames, access passwords, Wi-Fi security keys, and custom setup steps on your device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700 cursor-pointer flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            <span>Import</span>
            <input type="file" accept=".json" onChange={importVault} className="hidden" />
          </label>
          <button
            onClick={exportVault}
            disabled={profiles.length === 0}
            className="px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Backup</span>
          </button>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors shadow-sm cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Router Profile</span>
          </button>
        </div>
      </div>

      {importError && (
        <div className="bg-rose-950/60 border border-rose-800/70 text-rose-200 text-xs rounded-xl px-4 py-3 flex items-center justify-between">
          <span>{importError}</span>
          <button
            onClick={() => setImportError(null)}
            className="text-rose-300 hover:text-white ml-4 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Profiles Cards Grid */}
      {profiles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {profiles.map((profile) => {
            const isRevealed = showPasswords[profile.id];
            const fullUrl = buildGatewayUrl(profile.gatewayIp, profile.protocol, profile.port);

            return (
              <div
                key={profile.id}
                className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-4 hover:border-slate-700 transition-colors flex flex-col justify-between"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-white tracking-tight">
                        {profile.name}
                      </h3>
                      <span className="font-mono text-xs text-cyan-400 block mt-0.5">
                        {fullUrl}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(profile)}
                        className="text-slate-400 hover:text-cyan-400 p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Edit profile"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteProfile(profile.id)}
                        className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Delete profile"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Credentials Box */}
                  <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-[11px]">Admin User</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-slate-200 font-medium">
                          {profile.adminUsername || '<none>'}
                        </span>
                        <button
                          onClick={() => copyToClipboard(profile.adminUsername, `${profile.id}-u`)}
                          className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
                          title="Copy Username"
                        >
                          {copiedId === `${profile.id}-u` ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-800/60">
                      <span className="text-slate-400 text-[11px]">Admin Password</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-amber-300 font-medium">
                          {isRevealed
                            ? profile.adminPassword || '<empty>'
                            : '••••••••'}
                        </span>
                        <button
                          onClick={() => togglePasswordVisibility(profile.id)}
                          className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
                          title={isRevealed ? 'Hide Password' : 'Show Password'}
                        >
                          {isRevealed ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                        <button
                          onClick={() => copyToClipboard(profile.adminPassword, `${profile.id}-p`)}
                          className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
                          title="Copy Password"
                        >
                          {copiedId === `${profile.id}-p` ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>

                    {profile.wifiSsid && (
                      <div className="flex items-center justify-between pt-1 border-t border-slate-800/60">
                        <span className="text-slate-400 text-[11px]">Wi-Fi Network</span>
                        <span className="font-mono text-slate-300">
                          {profile.wifiSsid}
                        </span>
                      </div>
                    )}

                    {profile.wifiPassword && (
                      <div className="flex items-center justify-between pt-1 border-t border-slate-800/60">
                        <span className="text-slate-400 text-[11px]">Wi-Fi Key</span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-slate-300">
                            {isRevealed ? profile.wifiPassword : '••••••••'}
                          </span>
                          <button
                            onClick={() => copyToClipboard(profile.wifiPassword || '', `${profile.id}-wp`)}
                            className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
                            title="Copy Wi-Fi Key"
                          >
                            {copiedId === `${profile.id}-wp` ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Notes snippet */}
                  {profile.notes && (
                    <div className="text-xs text-slate-400 bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/40 leading-relaxed">
                      <span className="text-[10px] text-slate-500 uppercase block font-semibold mb-0.5">Notes</span>
                      {profile.notes}
                    </div>
                  )}

                  {/* Steps preview */}
                  {profile.loginSteps && profile.loginSteps.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                        Login Checklist ({profile.loginSteps.length} steps)
                      </span>
                      <ol className="space-y-1 text-[11px] text-slate-300 list-decimal list-inside">
                        {profile.loginSteps.slice(0, 3).map((s, idx) => (
                          <li key={idx} className="truncate">{s}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-800 flex items-center gap-2">
                  <button
                    onClick={() => copyAndLaunch(profile)}
                    className="flex-1 py-2 px-3 bg-cyan-950/70 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-800/60 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Copy Pass & Launch</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-slate-900/40 border border-slate-800 rounded-xl space-y-4">
          <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center mx-auto text-cyan-400">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-white">Your Credentials Vault is Empty</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Save your primary router passwords and custom notes here to easily access them or copy credentials before opening the admin page.
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors cursor-pointer"
          >
            Create First Router Profile
          </button>
        </div>
      )}

      {/* Modal Dialog */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-5 my-8 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">
                {editingProfile ? 'Edit Router Profile' : 'New Router Profile'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                ✕ Cancel
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">Profile Name / Location</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Home Living Room (TP-Link)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-12 gap-3">
                <div className="col-span-6 space-y-1.5">
                  <label className="text-slate-300 font-medium">Gateway IP</label>
                  <input
                    type="text"
                    required
                    placeholder="192.168.1.1"
                    value={gatewayIp}
                    onChange={(e) => setGatewayIp(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono text-cyan-300 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="col-span-3 space-y-1.5">
                  <label className="text-slate-300 font-medium">Protocol</label>
                  <select
                    value={protocol}
                    onChange={(e) => setProtocol(e.target.value as 'http' | 'https')}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-slate-300 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="http">http://</option>
                    <option value="https">https://</option>
                  </select>
                </div>
                <div className="col-span-3 space-y-1.5">
                  <label className="text-slate-300 font-medium">Port</label>
                  <input
                    type="number"
                    value={port}
                    onChange={(e) => setPort(parseInt(e.target.value, 10) || 80)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 font-mono text-slate-300 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">Admin Username</label>
                  <input
                    type="text"
                    placeholder="admin"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">Admin Password</label>
                  <input
                    type="text"
                    placeholder="admin / password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">Wi-Fi SSID (Optional)</label>
                  <input
                    type="text"
                    placeholder="MyHome_5G"
                    value={wifiSsid}
                    onChange={(e) => setWifiSsid(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">Wi-Fi Security Key</label>
                  <input
                    type="text"
                    placeholder="WPA2/WPA3 password"
                    value={wifiPassword}
                    onChange={(e) => setWifiPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">Custom Notes & Configuration Details</label>
                <textarea
                  rows={2}
                  placeholder="e.g. PPPoE user, DNS set to 1.1.1.1, Guest network enabled on 2.4GHz"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-2 pt-1 border-t border-slate-800">
                <label className="text-slate-300 font-medium flex items-center justify-between">
                  <span>Login Checklist Steps</span>
                  <span className="text-[10px] text-slate-500">Add custom instructions</span>
                </label>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {steps.map((st, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="font-mono text-cyan-400 text-[10px] w-4">{i + 1}.</span>
                      <input
                        type="text"
                        value={st}
                        onChange={(e) => {
                          const updated = [...steps];
                          updated[i] = e.target.value;
                          setSteps(updated);
                        }}
                        className="flex-1 bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-slate-200 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setSteps(steps.filter((_, idx) => idx !== i))}
                        className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={stepInput}
                    onChange={(e) => setStepInput(e.target.value)}
                    placeholder="Add step (e.g. Open Port Forwarding tab)"
                    className="flex-1 bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-slate-300 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (stepInput.trim()) {
                        setSteps([...steps, stepInput.trim()]);
                        setStepInput('');
                      }
                    }}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold rounded-lg cursor-pointer"
                >
                  {editingProfile ? 'Save Changes' : 'Create Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
