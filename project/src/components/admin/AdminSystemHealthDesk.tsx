import React, { useState } from "react";
import {
  Activity,
  CheckCircle,
  Clock,
  Cpu,
  Database,
  HardDrive,
  Layers,
  RefreshCw,
  Server,
  ShieldCheck,
  Zap,
  AlertTriangle,
} from "lucide-react";
import { adminAdvancedErpService } from "@/services/adminAdvancedErpService";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";

export function AdminSystemHealthDesk() {
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  const [telemetry, setTelemetry] = useState(() => adminAdvancedErpService.getSystemHealthTelemetry());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setTelemetry(adminAdvancedErpService.getSystemHealthTelemetry());
      notify("System diagnostics telemetry refreshed");
    }, 600);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
            <Activity className="w-5 h-5 text-emerald-400" />
            <span>Infrastructure Health & System Telemetry Center</span>
          </h2>
          <p className="text-xs text-slate-400">
            Real-time backend heartbeats, connection pool quotas, API latency percentiles, and worker queue monitors
          </p>
        </div>
        <button
          onClick={handleRefresh}
          className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? "animate-spin" : ""}`} />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* Top Vital Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className="p-5 rounded-2xl border backdrop-blur-md"
          style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-semibold">Backend Engine</span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-500/50" />
          </div>
          <div className="text-2xl font-black font-mono text-emerald-400">{telemetry.serverStatus}</div>
          <div className="text-[11px] text-slate-400 mt-1">Uptime: {telemetry.uptimeFormatted}</div>
        </div>

        <div
          className="p-5 rounded-2xl border backdrop-blur-md"
          style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-semibold">Database Connection Pool</span>
            <Database className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black font-mono text-cyan-400">
            {telemetry.dbPoolActive}{" "}
            <span className="text-sm text-slate-400 font-normal">/ {telemetry.dbPoolMax} Active</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Postgres 16 &bull; Supabase Managed</div>
        </div>

        <div
          className="p-5 rounded-2xl border backdrop-blur-md"
          style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-semibold">API Round-Trip Latency</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black font-mono text-amber-400">{telemetry.avgApiLatencyMs} ms</div>
          <div className="text-[11px] text-slate-400 mt-1">p95 SLA Threshold: &lt; 120 ms</div>
        </div>

        <div
          className="p-5 rounded-2xl border backdrop-blur-md"
          style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-semibold">Storage Quota</span>
            <HardDrive className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black font-mono text-purple-400">
            {telemetry.storageUsedGb}{" "}
            <span className="text-sm text-slate-400 font-normal">/ {telemetry.storageLimitGb} GB</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">13.9% Storage Capacity Used</div>
        </div>
      </div>

      {/* Resource Utilization Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div
          className="p-6 rounded-2xl border backdrop-blur-md space-y-4"
          style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-slate-100">Server Compute & Memory Telemetry</h3>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400">
              Optimal
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>CPU Cluster Utilization</span>
                <span className="font-mono text-cyan-400 font-bold">{telemetry.serverCpuUsagePercent}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full rounded-full transition-all"
                  style={{ width: `${telemetry.serverCpuUsagePercent}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>RAM Allocation (8GB Dedicated Node)</span>
                <span className="font-mono text-purple-400 font-bold">{telemetry.serverRamUsagePercent}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full transition-all"
                  style={{ width: `${telemetry.serverRamUsagePercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div
          className="p-6 rounded-2xl border backdrop-blur-md space-y-4"
          style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-100">Background Worker Queues & Cron</h3>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400">
              {telemetry.backgroundJobsRunning} Workers Active
            </span>
          </div>

          <div className="space-y-2 text-xs text-slate-300">
            <div className="flex justify-between p-2 rounded bg-slate-900/60 border border-slate-800">
              <span>Attendance Deficit Notification Dispatcher:</span>
              <span className="text-emerald-400 font-mono">Running (Cron: 00:00 Daily)</span>
            </div>
            <div className="flex justify-between p-2 rounded bg-slate-900/60 border border-slate-800">
              <span>Biometric RFID Terminal Poller:</span>
              <span className="text-emerald-400 font-mono">Active (Every 5 mins)</span>
            </div>
            <div className="flex justify-between p-2 rounded bg-slate-900/60 border border-slate-800">
              <span>Automated Database Snapshot Archiver:</span>
              <span className="text-emerald-400 font-mono">Verified (02:00 UTC)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
