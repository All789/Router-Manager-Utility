import { useState, useRef, useEffect } from 'react';
import { Play, Square, Download, Upload, Activity, Clock, Trash2, FileDown, Wifi, Sparkles, CheckCircle2 } from 'lucide-react';
import { SpeedTestProgress, SpeedTestRunner } from '../utils/speedTest';
import { SpeedTestResult } from '../types';

interface SpeedTestViewProps {
  history: SpeedTestResult[];
  onSaveResult: (result: SpeedTestResult) => void;
  onClearHistory: () => void;
}

export function SpeedTestView({ history, onSaveResult, onClearHistory }: SpeedTestViewProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [selectedServer, setSelectedServer] = useState('Cloudflare Global Edge');
  const [currentProgress, setCurrentProgress] = useState<SpeedTestProgress>({
    phase: 'idle',
    currentSpeed: 0,
    downloadSpeed: 0,
    uploadSpeed: 0,
    ping: 0,
    jitter: 0,
    progressPercent: 0,
    bytesTransferred: 0,
    serverName: 'Cloudflare Global Edge'
  });
  const [speedHistoryPoints, setSpeedHistoryPoints] = useState<number[]>([]);
  const runnerRef = useRef<SpeedTestRunner | null>(null);

  const startTest = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setSpeedHistoryPoints([]);

    const runner = new SpeedTestRunner();
    runnerRef.current = runner;

    try {
      const result = await runner.run(selectedServer, (progress) => {
        setCurrentProgress(progress);
        if (progress.phase === 'download' || progress.phase === 'upload') {
          setSpeedHistoryPoints((prev) => [...prev.slice(-30), progress.currentSpeed]);
        }
      });
      onSaveResult(result);
    } catch {
      // Handled in runner
    } finally {
      setIsRunning(false);
      runnerRef.current = null;
    }
  };

  const cancelTest = () => {
    if (runnerRef.current) {
      runnerRef.current.abort();
      setIsRunning(false);
    }
  };

  // Export history to CSV
  const exportCsv = () => {
    if (history.length === 0) return;
    const headers = 'Date,Time,Server,Ping (ms),Jitter (ms),Download (Mbps),Upload (Mbps),Data Transferred (MB)\n';
    const rows = history.map(h => {
      const d = new Date(h.timestamp);
      const dateStr = d.toISOString().split('T')[0];
      const timeStr = d.toLocaleTimeString();
      const mb = (h.bytesTransferred / (1024 * 1024)).toFixed(1);
      return `"${dateStr}","${timeStr}","${h.serverName}",${h.ping},${h.jitter},${h.download},${h.upload},${mb}`;
    }).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `router_speed_test_history_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Speedometer calculation
  // Gauge scale: 0 to 200+ Mbps
  const maxScale = 200;
  const displaySpeed = currentProgress.phase === 'download' || currentProgress.phase === 'upload'
    ? currentProgress.currentSpeed
    : currentProgress.downloadSpeed || 0;
  
  // Angle: -120 deg (0 Mbps) to +120 deg (200 Mbps)
  const clampedSpeed = Math.min(maxScale, displaySpeed);
  const needleAngle = -120 + (clampedSpeed / maxScale) * 240;

  // Determine performance rating
  const getSpeedRating = (dl: number) => {
    if (dl >= 150) return { label: 'Ultra High-Speed (8K / Cloud Gaming)', color: 'text-cyan-400' };
    if (dl >= 75) return { label: 'Fast (4K Streaming / Fast Downloads)', color: 'text-emerald-400' };
    if (dl >= 25) return { label: 'Good (Full HD Video / Multi-Device)', color: 'text-blue-400' };
    if (dl > 0) return { label: 'Standard (Browsing / Basic Streaming)', color: 'text-amber-400' };
    return { label: 'Ready to test', color: 'text-slate-400' };
  };

  const rating = getSpeedRating(currentProgress.downloadSpeed || (history[0]?.download ?? 0));

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
            Real-Time Network Telemetry
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-white">
            Wi-Fi Speed & Latency Analyzer
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Measures your gateway throughput, broadband download capacity, upload bandwidth, and connection jitter.
          </p>
        </div>

        {/* Server Selector */}
        <div className="flex items-center gap-3">
          <label className="text-xs text-slate-400">Target Node:</label>
          <select
            value={selectedServer}
            onChange={(e) => setSelectedServer(e.target.value)}
            disabled={isRunning}
            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer disabled:opacity-60"
          >
            <option value="Cloudflare Global Edge">Cloudflare Global Edge (Multi-CDN)</option>
            <option value="AWS CloudFront Edge">AWS CloudFront Global</option>
            <option value="Fastly Network Edge">Fastly Network Edge</option>
            <option value="Local Gateway Router">Local Gateway & ISP Hop</option>
          </select>
        </div>
      </div>

      {/* Main Speedometer Console */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 lg:p-10 relative overflow-hidden">
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b0a_1px,transparent_1px),linear-gradient(to_bottom,#1e293b0a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

        <div className="relative flex flex-col items-center justify-center space-y-6">
          {/* Radial Speed Dial */}
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
            {/* Outer Circular SVG Track */}
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 200 200">
              {/* Background Arc */}
              <circle
                cx="100"
                cy="100"
                r="78"
                fill="none"
                stroke="#1e293b"
                strokeWidth="12"
                strokeDasharray="360 130"
                strokeLinecap="round"
              />
              {/* Active Progress Arc */}
              <circle
                cx="100"
                cy="100"
                r="78"
                fill="none"
                stroke={currentProgress.phase === 'upload' ? '#3b82f6' : '#06b6d4'}
                strokeWidth="12"
                strokeDasharray={`${(clampedSpeed / maxScale) * 360} 500`}
                strokeLinecap="round"
                className="transition-all duration-150 ease-out"
              />
            </svg>

            {/* Inner Dashboard Readout */}
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-xs uppercase font-semibold tracking-wider text-slate-400">
                {currentProgress.phase === 'ping' && 'Testing Latency...'}
                {currentProgress.phase === 'download' && 'Downloading...'}
                {currentProgress.phase === 'upload' && 'Uploading...'}
                {currentProgress.phase === 'complete' && 'Test Complete'}
                {currentProgress.phase === 'idle' && 'Internet Speed'}
                {currentProgress.phase === 'error' && 'Test Interrupted'}
              </span>

              <div className="text-5xl sm:text-6xl font-bold font-mono text-white tracking-tight tabular-nums mt-1">
                {displaySpeed.toFixed(1)}
              </div>

              <div className="text-xs uppercase tracking-wider font-semibold text-cyan-400 mt-1">
                Mbps
              </div>

              {/* Progress Bar for Overall Run */}
              {isRunning && (
                <div className="w-32 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-4">
                  <div
                    className="h-full bg-cyan-400 transition-all duration-200"
                    style={{ width: `${currentProgress.progressPercent}%` }}
                  />
                </div>
              )}
            </div>

            {/* Simulated Needle */}
            <div
              className="absolute w-1 h-32 bg-cyan-400 origin-bottom rounded-full transition-transform duration-100 ease-out shadow-[0_0_10px_rgba(6,182,212,0.8)] pointer-events-none"
              style={{
                top: 'calc(50% - 128px)',
                left: 'calc(50% - 2px)',
                transform: `rotate(${needleAngle}deg)`,
                transformOrigin: 'bottom center',
                opacity: isRunning ? 0.9 : 0.3
              }}
            />
            {/* Center Pivot */}
            <div className="absolute w-4 h-4 rounded-full bg-slate-950 border-2 border-cyan-400 shadow-md" />
          </div>

          {/* Start / Cancel Action Button */}
          <div className="flex items-center gap-4">
            {!isRunning ? (
              <button
                onClick={startTest}
                className="px-8 py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl transition-all shadow-xl shadow-cyan-500/25 flex items-center gap-2.5 text-sm cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Start Speed Test</span>
              </button>
            ) : (
              <button
                onClick={cancelTest}
                className="px-6 py-3.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-xl transition-all flex items-center gap-2 text-sm cursor-pointer"
              >
                <Square className="w-4 h-4 fill-white" />
                <span>Stop Test</span>
              </button>
            )}
          </div>

          {/* Rating Tag */}
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <span>Network Assessment:</span>
            <span className={`font-semibold ${rating.color}`}>
              {rating.label}
            </span>
          </div>
        </div>

        {/* Live Sparkline Graph (During Test) */}
        {speedHistoryPoints.length > 1 && (
          <div className="mt-8 pt-6 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>Throughput Stability Wave</span>
              <span className="font-mono text-cyan-400">
                Peak: {Math.max(...speedHistoryPoints).toFixed(1)} Mbps
              </span>
            </div>
            <div className="h-14 flex items-end gap-1.5 bg-slate-950/50 p-2 rounded-lg border border-slate-800/60">
              {speedHistoryPoints.map((pt, i) => {
                const maxVal = Math.max(...speedHistoryPoints, 10);
                const heightPct = Math.max(8, (pt / maxVal) * 100);
                return (
                  <div
                    key={i}
                    className="flex-1 bg-cyan-500/80 rounded-t-sm transition-all duration-100"
                    style={{ height: `${heightPct}%` }}
                    title={`${pt.toFixed(1)} Mbps`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Key Metrics Strip (Ping, Jitter, Download, Upload) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800">
          {/* Ping */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Latency (Ping)</span>
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white tabular-nums">
              {currentProgress.ping || (history[0]?.ping ?? 0)}
              <span className="text-xs font-normal text-slate-400 ml-1">ms</span>
            </div>
            <span className="text-[11px] text-slate-500 block">
              {currentProgress.ping > 0 && currentProgress.ping < 30 ? 'Low latency' : 'Standard hop'}
            </span>
          </div>

          {/* Jitter */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Jitter</span>
              <Activity className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white tabular-nums">
              {currentProgress.jitter || (history[0]?.jitter ?? 0)}
              <span className="text-xs font-normal text-slate-400 ml-1">ms</span>
            </div>
            <span className="text-[11px] text-slate-500 block">
              Deviation between pings
            </span>
          </div>

          {/* Download */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Download</span>
              <Download className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
              {currentProgress.downloadSpeed || (history[0]?.download ?? 0)}
              <span className="text-xs font-normal text-slate-400 ml-1">Mbps</span>
            </div>
            <span className="text-[11px] text-slate-500 block">
              Peak broadband stream
            </span>
          </div>

          {/* Upload */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Upload</span>
              <Upload className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-blue-400 tabular-nums">
              {currentProgress.uploadSpeed || (history[0]?.upload ?? 0)}
              <span className="text-xs font-normal text-slate-400 ml-1">Mbps</span>
            </div>
            <span className="text-[11px] text-slate-500 block">
              Outbound throughput
            </span>
          </div>
        </div>
      </div>

      {/* Speed Test History Log */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Test Log & Performance History
            </h2>
            <p className="text-xs text-slate-400">
              Persistent record of all speed tests performed on this device.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={exportCsv}
              disabled={history.length === 0}
              className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={onClearHistory}
              disabled={history.length === 0}
              className="px-3 py-1.5 text-xs font-medium text-rose-400 hover:text-rose-300 bg-rose-950/40 hover:bg-rose-950/70 rounded-lg transition-colors border border-rose-900/50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Log</span>
            </button>
          </div>
        </div>

        {history.length > 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4">Date & Time</th>
                    <th className="py-3 px-4">Server Node</th>
                    <th className="py-3 px-4 text-right">Ping</th>
                    <th className="py-3 px-4 text-right">Jitter</th>
                    <th className="py-3 px-4 text-right">Download</th>
                    <th className="py-3 px-4 text-right">Upload</th>
                    <th className="py-3 px-4 text-right">Data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {history.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap text-slate-300">
                        {new Date(item.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-slate-400">
                        {item.serverName}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-right font-mono text-cyan-300 tabular-nums">
                        {item.ping} ms
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-right font-mono text-slate-400 tabular-nums">
                        {item.jitter} ms
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-right font-mono font-semibold text-emerald-400 tabular-nums">
                        {item.download.toFixed(1)} Mbps
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-right font-mono font-semibold text-blue-400 tabular-nums">
                        {item.upload.toFixed(1)} Mbps
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-right font-mono text-slate-400 tabular-nums">
                        {(item.bytesTransferred / (1024 * 1024)).toFixed(1)} MB
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center bg-slate-900/30 border border-slate-800 rounded-xl space-y-2">
            <Activity className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-sm text-slate-400">No test results recorded yet.</p>
            <p className="text-xs text-slate-500">Run your first test above to record connection latency and speeds.</p>
          </div>
        )}
      </section>
    </div>
  );
}
