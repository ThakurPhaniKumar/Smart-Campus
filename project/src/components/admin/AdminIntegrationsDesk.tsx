import React, { useState } from "react";
import {
  Activity,
  CheckCircle,
  ExternalLink,
  Globe,
  Key,
  Layers,
  Power,
  RefreshCw,
  Search,
  ShieldCheck,
  Zap,
  AlertTriangle,
} from "lucide-react";
import { adminAdvancedErpService } from "@/services/adminAdvancedErpService";
import { ThirdPartyIntegrationRecord } from "@/types/adminErp.types";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";

export function AdminIntegrationsDesk() {
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  const [integrations, setIntegrations] = useState<ThirdPartyIntegrationRecord[]>(() =>
    adminAdvancedErpService.getIntegrations()
  );
  const [testingId, setTestingId] = useState<string | null>(null);

  const handleToggle = (id: string, current: boolean) => {
    adminAdvancedErpService.toggleIntegration(id, !current);
    setIntegrations(adminAdvancedErpService.getIntegrations());
    notify(`Integration ${!current ? "enabled" : "disabled"}`);
  };

  const handleTestPing = (id: string) => {
    setTestingId(id);
    setTimeout(() => {
      const res = adminAdvancedErpService.testIntegrationPing(id);
      setTestingId(null);
      setIntegrations(adminAdvancedErpService.getIntegrations());
      notify(res.message);
    }, 800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
            <Globe className="w-5 h-5 text-cyan-400" />
            <span>Centralized Third-Party Integration Management Center</span>
          </h2>
          <p className="text-xs text-slate-400">
            Payment gateways, biometric attendance timeclocks, SMS/WhatsApp dispatchers, LMS sync, and National DigiLocker API
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {integrations.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-2xl border backdrop-blur-md flex flex-col justify-between transition-all hover:border-cyan-500/40"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  {item.category}
                </span>
                <div className="flex items-center space-x-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      item.health === "Healthy" ? "bg-emerald-400 shadow-sm shadow-emerald-500/50" : "bg-amber-400"
                    }`}
                  />
                  <span className="text-[11px] font-mono font-bold text-slate-300">{item.health}</span>
                </div>
              </div>

              <h3 className="text-base font-bold text-slate-100 mb-1">{item.name}</h3>
              <div className="text-[11px] font-mono text-cyan-400 mb-3 truncate" title={item.endpointUrl}>
                {item.endpointUrl}
              </div>

              <div className="space-y-2 text-xs text-slate-400 mb-4 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                <div className="flex justify-between items-center">
                  <span>API Key Token:</span>
                  <span className="font-mono text-slate-300">{item.maskedSecret}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Sync Interval:</span>
                  <span className="font-mono text-slate-200">{item.syncInterval}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Last Handshake:</span>
                  <span className="font-mono text-slate-200">{item.lastPingTimestamp}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
              <button
                disabled={testingId === item.id}
                onClick={() => handleTestPing(item.id)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition-colors disabled:opacity-50"
              >
                <Activity className={`w-3.5 h-3.5 ${testingId === item.id ? "animate-spin text-cyan-400" : "text-cyan-400"}`} />
                <span>{testingId === item.id ? "Pinging..." : "Test Ping"}</span>
              </button>

              <button
                onClick={() => handleToggle(item.id, item.isEnabled)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors ${
                  item.isEnabled
                    ? "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30"
                    : "bg-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>{item.isEnabled ? "Active" : "Disabled"}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
