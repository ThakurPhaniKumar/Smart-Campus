import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle,
  Key,
  Lock,
  LogOut,
  Monitor,
  Shield,
  ShieldAlert,
  Smartphone,
  UserCheck,
  XCircle,
  Clock,
} from "lucide-react";
import { adminAdvancedErpService } from "@/services/adminAdvancedErpService";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";

export function AdminSecurityOperationsDesk() {
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  const [activeTab, setActiveTab] = useState<"sessions" | "failed_logins" | "policy">("sessions");

  const [sessions, setSessions] = useState(() => adminAdvancedErpService.getUserSessions());
  const [failedLogins, setFailedLogins] = useState(() => adminAdvancedErpService.getFailedLogins());
  const [policy, setPolicy] = useState(() => adminAdvancedErpService.getSecurityPolicy());

  const handleRevokeSession = (id: string) => {
    adminAdvancedErpService.revokeUserSession(id);
    setSessions(adminAdvancedErpService.getUserSessions());
    notify("Session revoked immediately. User forced to re-authenticate.");
  };

  const handleTogglePolicy = (key: keyof typeof policy, val: any) => {
    const updated = adminAdvancedErpService.updateSecurityPolicy({ [key]: val });
    setPolicy(updated);
    notify("Security governance policy updated");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
            <Shield className="w-5 h-5 text-cyan-400" />
            <span>Advanced Security Operations Center (SOC) & Session Governance</span>
          </h2>
          <p className="text-xs text-slate-400">
            Real-time session authorization, brute-force defense logs, 2FA governance, and institutional lockout policies
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b pb-3" style={{ borderColor: "var(--theme-border)" }}>
        {[
          { id: "sessions", label: "Active User Sessions", icon: Monitor },
          { id: "failed_logins", label: "Failed Logins & Threat Radar", icon: ShieldAlert },
          { id: "policy", label: "Security & Lockout Policies", icon: Lock },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-sm"
                  : isDarkMode
                  ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. ACTIVE SESSIONS */}
      {activeTab === "sessions" && (
        <div className="space-y-4">
          <div
            className="rounded-xl border overflow-hidden shadow-sm"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">User & Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Device / Browser</th>
                    <th className="px-4 py-3">IP Address</th>
                    <th className="px-4 py-3">Login Time</th>
                    <th className="px-4 py-3">Last Active</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {sessions.map((sess) => (
                    <tr key={sess.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-100">{sess.userName}</div>
                        <div className="font-mono text-[11px] text-slate-400">{sess.userEmail}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {sess.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        <div className="flex items-center space-x-1.5">
                          {sess.deviceType === "Mobile" ? (
                            <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                          ) : (
                            <Monitor className="w-3.5 h-3.5 text-cyan-400" />
                          )}
                          <span>{sess.browser}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-cyan-300">{sess.ipAddress}</td>
                      <td className="px-4 py-3 font-mono text-slate-400">{sess.loginTime}</td>
                      <td className="px-4 py-3 font-mono text-slate-300">{sess.lastActiveTime}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            sess.status === "Active"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                          }`}
                        >
                          {sess.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {sess.status === "Active" && !sess.isCurrent ? (
                          <button
                            onClick={() => handleRevokeSession(sess.id)}
                            className="px-2.5 py-1 rounded bg-rose-600/20 text-rose-300 hover:bg-rose-600/30 border border-rose-500/30 text-[11px]"
                          >
                            Revoke
                          </button>
                        ) : sess.isCurrent ? (
                          <span className="text-emerald-400 text-[11px] font-mono">This Session</span>
                        ) : (
                          <span className="text-slate-500 text-[11px]">Revoked</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. FAILED LOGINS */}
      {activeTab === "failed_logins" && (
        <div className="space-y-4">
          <div
            className="rounded-xl border overflow-hidden shadow-sm"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Attempt ID</th>
                    <th className="px-4 py-3">Target Email</th>
                    <th className="px-4 py-3">Origin IP Address</th>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">Trigger Reason</th>
                    <th className="px-4 py-3 text-right">Automated Mitigation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {failedLogins.map((fl) => (
                    <tr key={fl.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-slate-400">{fl.id}</td>
                      <td className="px-4 py-3 font-mono text-cyan-300">{fl.attemptedEmail}</td>
                      <td className="px-4 py-3 font-mono text-amber-400">{fl.ipAddress}</td>
                      <td className="px-4 py-3 font-mono text-slate-400">{fl.timestamp}</td>
                      <td className="px-4 py-3 font-semibold text-rose-300">{fl.reason}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          {fl.actionTaken}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. POLICY */}
      {activeTab === "policy" && (
        <div className="space-y-4">
          <div
            className="p-6 rounded-xl border backdrop-blur-md max-w-2xl space-y-5"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Lock className="w-5 h-5 text-cyan-400" />
              <span>Campus Security & Account Lockout Enforcement</span>
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                <div>
                  <div className="font-semibold text-slate-100">Mandate Two-Factor Authentication (2FA)</div>
                  <div className="text-slate-400">Require TOTP authenticator app tokens for all Admin and Faculty logins</div>
                </div>
                <button
                  onClick={() => handleTogglePolicy("requireTwoFactor", !policy.requireTwoFactor)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                    policy.requireTwoFactor ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {policy.requireTwoFactor ? "Enforced" : "Optional"}
                </button>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                <div>
                  <div className="font-semibold text-slate-100">Max Failed Login Attempts Before Lockout</div>
                  <div className="text-slate-400">Lock user account upon reaching threshold</div>
                </div>
                <span className="font-mono font-bold text-cyan-400 text-sm">{policy.maxFailedLogins} Attempts</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                <div>
                  <div className="font-semibold text-slate-100">Automatic Account Lockout Duration</div>
                  <div className="text-slate-400">Temporary freeze interval before re-enabling login form</div>
                </div>
                <span className="font-mono font-bold text-cyan-400 text-sm">{policy.lockoutMinutes} Minutes</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                <div>
                  <div className="font-semibold text-slate-100">Session Idle Timeout</div>
                  <div className="text-slate-400">Automatically expire inactive sessions</div>
                </div>
                <span className="font-mono font-bold text-cyan-400 text-sm">{policy.sessionTimeoutMinutes} Minutes</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
