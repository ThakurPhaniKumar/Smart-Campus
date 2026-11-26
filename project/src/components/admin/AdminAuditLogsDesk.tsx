import React, { useState, useMemo } from "react";
import {
  ShieldCheck,
  Search,
  Filter,
  Clock,
  Download,
  Eye,
  FileCode,
  CheckCircle2,
  AlertTriangle,
  X,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { adminErpService } from "@/services/adminErpService";
import type { AuditTrailRecord } from "@/types/adminErp.types";

export function AdminAuditLogsDesk() {
  const { isDarkMode } = useTheme();
  const { notify } = useToast();

  const [logs, setLogs] = useState<AuditTrailRecord[]>(adminErpService.getAuditLogs());
  const [searchTerm, setSearchTerm] = useState("");
  const [moduleFilter, setModuleFilter] = useState("ALL");
  const [selectedLog, setSelectedLog] = useState<AuditTrailRecord | null>(null);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchSearch =
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.actorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.recordId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.module.toLowerCase().includes(searchTerm.toLowerCase());

      const matchModule = moduleFilter === "ALL" || log.module === moduleFilter;
      return matchSearch && matchModule;
    });
  }, [logs, searchTerm, moduleFilter]);

  const handleExportLogs = () => {
    if (filteredLogs.length === 0) return;
    const headers = ["Timestamp", "Actor_Name", "Actor_Email", "Actor_Role", "Action", "Module", "Record_ID", "IP_Address"];
    const rows = filteredLogs.map((l) => [l.timestamp, `"${l.actorName}"`, l.actorEmail, l.actorRole, l.action, `"${l.module}"`, l.recordId, l.ipAddress]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `smart_campus_security_audit_logs_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify(`Exported ${filteredLogs.length} audit trail records to CSV`);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <span>Security Governance & System Audit Trail</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Tamper-evident activity logs recording administrative actions, role modifications, and grade publications
          </p>
        </div>

        <button
          onClick={handleExportLogs}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all ${
            isDarkMode ? "bg-slate-900 border-slate-700 text-slate-300 hover:text-white" : "bg-white border-slate-300"
          }`}
        >
          <Download className="w-3.5 h-3.5 text-emerald-400" />
          <span>Export Audit Logs</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div
        className={`p-4 rounded-2xl border shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by action, administrator name, record ID, or module..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border text-xs bg-slate-800/50 border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border text-xs bg-slate-800 border-slate-700 text-slate-300 focus:outline-none focus:border-emerald-500 font-semibold"
        >
          <option value="ALL">All Modules</option>
          <option value="Student Management">Student Management</option>
          <option value="Faculty HR">Faculty HR</option>
          <option value="Examinations & Grading">Examinations</option>
          <option value="Fees & Finance">Fees & Finance</option>
          <option value="Admissions Pipeline">Admissions</option>
          <option value="Communications">Communications</option>
          <option value="System Governance">Governance</option>
        </select>
      </div>

      {/* Logs Table */}
      <div
        className={`rounded-2xl border shadow-xl overflow-hidden ${
          isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-800/50 text-slate-400 uppercase font-mono text-[11px]">
              <th className="py-3 px-4 font-bold">Timestamp</th>
              <th className="py-3 px-4 font-bold">Actor</th>
              <th className="py-3 px-4 font-bold">Action Performed</th>
              <th className="py-3 px-4 font-bold">Module</th>
              <th className="py-3 px-4 font-bold">Target Record</th>
              <th className="py-3 px-4 font-bold">IP Address</th>
              <th className="py-3 px-4 font-bold text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono">
            {filteredLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                <td className="py-3 px-4 text-slate-400">{log.timestamp}</td>
                <td className="py-3 px-4">
                  <span className="font-bold text-white block">{log.actorName}</span>
                  <span className="text-[10px] text-slate-500">{log.actorEmail}</span>
                </td>
                <td className="py-3 px-4">
                  <span className="px-2 py-0.5 rounded font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    {log.action}
                  </span>
                </td>
                <td className="py-3 px-4 text-slate-300">{log.module}</td>
                <td className="py-3 px-4 text-slate-400 truncate max-w-[140px]">{log.recordId}</td>
                <td className="py-3 px-4 text-slate-500">{log.ipAddress}</td>
                <td className="py-3 px-4 text-right">
                  <button
                    onClick={() => setSelectedLog(log)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                    title="View Action Payload JSON"
                  >
                    <Eye className="w-3.5 h-3.5 text-cyan-400" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* JSON Payload Inspector Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900 p-6 space-y-4 text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold text-cyan-400">{selectedLog.action}</span>
                <h3 className="text-base font-bold text-white mt-0.5">Audit Action Inspector</h3>
              </div>
              <button onClick={() => setSelectedLog(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 font-mono text-[11px] text-cyan-300 overflow-x-auto border border-slate-800">
              <pre>{JSON.stringify(selectedLog.details, null, 2)}</pre>
            </div>

            <div className="border-t border-slate-800 pt-3 flex items-center justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
