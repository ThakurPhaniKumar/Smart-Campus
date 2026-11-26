import React, { useState } from "react";
import {
  CheckCircle,
  Clock,
  Filter,
  Search,
  ShieldCheck,
  XCircle,
  ArrowUpRight,
  History,
  AlertCircle,
  FileText,
  User,
  Building,
} from "lucide-react";
import { adminAdvancedErpService } from "@/services/adminAdvancedErpService";
import { WorkflowApprovalItem } from "@/types/adminErp.types";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";

export function AdminWorkflowEngineDesk() {
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  const [workflows, setWorkflows] = useState<WorkflowApprovalItem[]>(() => adminAdvancedErpService.getWorkflowItems());
  const [filterType, setFilterType] = useState<string>("All");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  // History timeline modal
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowApprovalItem | null>(null);

  // Rejection modal
  const [rejectingItem, setRejectingItem] = useState<WorkflowApprovalItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const handleApprove = (id: string) => {
    adminAdvancedErpService.processWorkflowStep(id, "Approved", "Executive Administrator", "Approved per institutional delegation of power.");
    setWorkflows(adminAdvancedErpService.getWorkflowItems());
    notify("Workflow step approved successfully");
  };

  const handleEscalate = (id: string) => {
    adminAdvancedErpService.processWorkflowStep(id, "Escalated", "Executive Administrator", "Escalated to Vice Chancellor / Board of Governors.");
    setWorkflows(adminAdvancedErpService.getWorkflowItems());
    notify("Workflow request escalated to Dean/Registrar");
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingItem) return;
    adminAdvancedErpService.processWorkflowStep(
      rejectingItem.id,
      "Rejected",
      "Executive Administrator",
      rejectionReason || "Criteria not satisfied per statutory guidelines."
    );
    setWorkflows(adminAdvancedErpService.getWorkflowItems());
    notify("Workflow request rejected");
    setRejectingItem(null);
    setRejectionReason("");
  };

  const filtered = workflows.filter((w) => {
    if (filterType !== "All" && w.requestType !== filterType) return false;
    if (filterStatus !== "All" && w.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        w.trackingId.toLowerCase().includes(q) ||
        w.requesterName.toLowerCase().includes(q) ||
        w.detailsSummary.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <span>Centralized Administrative Workflow & Approval Engine</span>
          </h2>
          <p className="text-xs text-slate-400">
            Multi-tier institutional authorizations, audit escalation logs, and delegation history across all departments
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="p-4 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-4"
        style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
      >
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search tracking ID, requester, or summary..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="All">All Categories</option>
            <option value="Faculty Leave">Faculty Leave</option>
            <option value="Purchase Order">Purchase Orders</option>
            <option value="Student Add/Drop">Student Add/Drop</option>
            <option value="Fee Concession">Fee Concessions</option>
            <option value="Certificate Bonafide">Certificates</option>
            <option value="Exam Revaluation">Exam Revaluations</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending Review</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Escalated">Escalated</option>
          </select>
        </div>
      </div>

      {/* Workflows Table */}
      <div
        className="rounded-xl border overflow-hidden shadow-sm"
        style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
              <tr>
                <th className="px-4 py-3">Tracking ID</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Requester</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Submission Details</th>
                <th className="px-4 py-3">Current Step</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-cyan-400">{item.trackingId}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {item.requestType}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-100">
                    {item.requesterName} <span className="text-slate-500 font-normal">({item.requesterRole})</span>
                  </td>
                  <td className="px-4 py-3 text-slate-400">{item.department}</td>
                  <td className="px-4 py-3 text-slate-300 max-w-xs truncate" title={item.detailsSummary}>
                    {item.detailsSummary}
                  </td>
                  <td className="px-4 py-3 font-mono text-cyan-300">{item.currentStep}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        item.status === "Approved"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : item.status === "Rejected"
                          ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                          : item.status === "Escalated"
                          ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                          : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      onClick={() => setSelectedWorkflow(item)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] transition-colors inline-flex items-center space-x-1"
                    >
                      <History className="w-3 h-3" />
                      <span>Timeline</span>
                    </button>
                    {item.status === "Pending" && (
                      <>
                        <button
                          onClick={() => handleApprove(item.id)}
                          className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleEscalate(item.id)}
                          className="px-2.5 py-1 rounded bg-purple-600 hover:bg-purple-500 text-white text-[11px] transition-colors"
                        >
                          Escalate
                        </button>
                        <button
                          onClick={() => setRejectingItem(item)}
                          className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] transition-colors"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* TIMELINE HISTORY MODAL */}
      {selectedWorkflow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-lg p-6 rounded-2xl border shadow-2xl relative"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="flex items-center justify-between mb-4 border-b pb-3" style={{ borderColor: "var(--theme-border)" }}>
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                  <History className="w-5 h-5 text-cyan-400" />
                  <span>Workflow Audit Timeline: {selectedWorkflow.trackingId}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedWorkflow.requestType} &bull; Requested by {selectedWorkflow.requesterName}
                </p>
              </div>
              <button onClick={() => setSelectedWorkflow(null)} className="text-slate-400 hover:text-slate-200">
                ✕
              </button>
            </div>

            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-300 mb-4">
              <span className="font-semibold text-slate-100">Summary:</span> {selectedWorkflow.detailsSummary}
            </div>

            <div className="space-y-3 relative before:absolute before:inset-0 before:left-3 before:w-0.5 before:bg-slate-800 pl-8">
              {selectedWorkflow.history.map((h, i) => (
                <div key={i} className="relative">
                  <div
                    className={`absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full border-2 ${
                      h.decision === "Approved"
                        ? "bg-emerald-500 border-slate-900"
                        : h.decision === "Rejected"
                        ? "bg-rose-500 border-slate-900"
                        : h.decision === "Escalated"
                        ? "bg-purple-500 border-slate-900"
                        : "bg-cyan-500 border-slate-900"
                    }`}
                  />
                  <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-800/80 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-200">{h.step}</span>
                      <span className="font-mono text-[10px] text-slate-400">{h.date}</span>
                    </div>
                    <div className="text-slate-400 mb-1">
                      Action By: <span className="text-cyan-300 font-semibold">{h.actor}</span> &bull; Decision:{" "}
                      <span className="font-semibold text-slate-200">{h.decision}</span>
                    </div>
                    <p className="text-slate-300 italic">{h.remarks}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setSelectedWorkflow(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
              >
                Close Audit Timeline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REJECTION REASON MODAL */}
      {rejectingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-md p-6 rounded-2xl border shadow-2xl relative"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <h3 className="text-base font-bold text-rose-400 mb-3 flex items-center space-x-2">
              <XCircle className="w-5 h-5" />
              <span>Reject Workflow Petition: {rejectingItem.trackingId}</span>
            </h3>

            <form onSubmit={handleConfirmReject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Mandatory Rejection Remarks</label>
                <textarea
                  rows={3}
                  required
                  placeholder="State the regulatory, budgetary, or academic reason for rejection..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setRejectingItem(null)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold">
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
