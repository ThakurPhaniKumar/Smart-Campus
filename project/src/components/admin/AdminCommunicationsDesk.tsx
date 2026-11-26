import React, { useState } from "react";
import {
  Megaphone,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Mail,
  Send,
  Pin,
  X,
  MessageSquare,
  ShieldAlert,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { adminErpService } from "@/services/adminErpService";
import type { CampusNoticeRecord, SupportTicketRecord } from "@/types/adminErp.types";

export function AdminCommunicationsDesk() {
  const { isDarkMode } = useTheme();
  const { notify } = useToast();

  const [activeTab, setActiveTab] = useState<"notices" | "tickets">("notices");

  const [notices, setNotices] = useState<CampusNoticeRecord[]>(adminErpService.getNotices());
  const [tickets, setTickets] = useState<SupportTicketRecord[]>(adminErpService.getTickets());

  // Modal states
  const [isAddNoticeOpen, setIsAddNoticeOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicketRecord | null>(null);
  const [resolutionText, setResolutionText] = useState("");

  const [noticeForm, setNoticeForm] = useState({
    title: "",
    category: "Academic" as CampusNoticeRecord["category"],
    targetAudience: "All" as CampusNoticeRecord["targetAudience"],
    targetDepartment: "",
    content: "",
    authorName: "Office of the Dean",
    isPinned: false,
  });

  const handleSaveNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeForm.title || !noticeForm.content) {
      notify("Please fill in circular Title and Content");
      return;
    }
    const created = adminErpService.addNotice(noticeForm);
    setNotices(adminErpService.getNotices());
    setIsAddNoticeOpen(false);
    notify(`Campus circular "${created.title}" broadcast to ${created.targetAudience}`);
  };

  const handleResolveTicket = (status: "In Progress" | "Resolved") => {
    if (!selectedTicket) return;
    adminErpService.updateTicketStatus(selectedTicket.id, status, resolutionText);
    setTickets(adminErpService.getTickets());
    setSelectedTicket(null);
    setResolutionText("");
    notify(`Ticket #${selectedTicket.ticketNumber} marked as ${status}`);
  };

  const openTicketsCount = tickets.filter((t) => t.status === "Open" || t.status === "In Progress").length;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-orange-400" />
            <span>Campus Communications & Grievance Redressal</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Targeted institutional circulars broadcasting, emergency notices, and support ticket resolution
          </p>
        </div>

        {/* Tab Pills */}
        <div className="flex items-center gap-3">
          <div className="flex items-center p-1 rounded-xl bg-slate-800/80 border border-slate-700">
            <button
              onClick={() => setActiveTab("notices")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === "notices" ? "bg-orange-600 text-white shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              Circulars & Notices ({notices.length})
            </button>
            <button
              onClick={() => setActiveTab("tickets")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "tickets" ? "bg-orange-600 text-white shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              <span>Grievance Desk</span>
              {openTicketsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500 text-slate-950 font-black">
                  {openTicketsCount}
                </span>
              )}
            </button>
          </div>

          {activeTab === "notices" && (
            <button
              onClick={() => setIsAddNoticeOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 shadow-md shadow-orange-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>Broadcast Circular</span>
            </button>
          )}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* VIEW 1: NOTICES & CIRCULARS */}
      {/* ==================================================================== */}
      {activeTab === "notices" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {notices.map((n) => (
              <div
                key={n.id}
                className={`p-5 rounded-2xl border shadow-xl space-y-3 ${
                  isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/30 uppercase">
                      {n.category}
                    </span>
                    {n.isPinned && (
                      <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        <Pin className="w-3 h-3" /> Pinned
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">{n.publishedDate}</span>
                </div>

                <h3 className="font-bold text-white text-base leading-snug">{n.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{n.content}</p>

                <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-xs text-slate-400">
                  <span className="text-[11px]">Issued by: {n.authorName}</span>
                  <span className="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-300 text-[10px] font-bold">
                    Target: {n.targetAudience}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* VIEW 2: GRIEVANCE & SUPPORT TICKETS */}
      {/* ==================================================================== */}
      {activeTab === "tickets" && (
        <div className="space-y-4">
          <div
            className={`p-5 rounded-2xl border shadow-xl space-y-3 ${
              isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Student & Faculty Support Petitions
              </h3>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                {tickets.length} Petitions Logged
              </span>
            </div>

            <div className="space-y-3">
              {tickets.map((tkt) => {
                const isOpen = tkt.status === "Open" || tkt.status === "In Progress";
                return (
                  <div
                    key={tkt.id}
                    className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 space-y-3 text-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/60 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-cyan-300 font-bold text-xs">{tkt.ticketNumber}</span>
                          <span className="text-slate-500">&bull;</span>
                          <h4 className="font-bold text-white text-sm">{tkt.subject}</h4>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Raised by: <span className="text-slate-200 font-semibold">{tkt.raisedBy}</span> ({tkt.userRole}) &bull; Category:{" "}
                          <span className="text-slate-200">{tkt.category}</span> &bull; {tkt.createdAt}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                            tkt.priority === "Urgent"
                              ? "bg-red-500/20 text-red-300 border border-red-500/40"
                              : tkt.priority === "High"
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                              : "bg-blue-500/20 text-blue-300 border border-blue-500/40"
                          }`}
                        >
                          {tkt.priority} Priority
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-bold text-xs ${
                            tkt.status === "Resolved"
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          }`}
                        >
                          {tkt.status}
                        </span>
                      </div>
                    </div>

                    <p className="text-slate-300 leading-relaxed text-[11px] p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                      {tkt.description}
                    </p>

                    {isOpen ? (
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          onClick={() => setSelectedTicket(tkt)}
                          className="px-4 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow"
                        >
                          Resolve Grievance
                        </button>
                      </div>
                    ) : (
                      <p className="text-[11px] text-emerald-400 font-semibold italic text-right">
                        Resolution: {tkt.resolutionNotes || "Issue investigated and resolved by Admin Desk."}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 1: BROADCAST CIRCULAR */}
      {/* ==================================================================== */}
      {isAddNoticeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 space-y-4 text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Broadcast University Circular</h3>
              <button onClick={() => setIsAddNoticeOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNotice} className="space-y-3">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Circular Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Schedule for Mid-Term 2 Practical Examinations"
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Category</label>
                  <select
                    value={noticeForm.category}
                    onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="Academic">Academic</option>
                    <option value="Examination">Examination</option>
                    <option value="Administrative">Administrative</option>
                    <option value="Placement">Placement</option>
                    <option value="Sports & Cultural">Sports & Cultural</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Target Audience</label>
                  <select
                    value={noticeForm.targetAudience}
                    onChange={(e) => setNoticeForm({ ...noticeForm, targetAudience: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="All">All University</option>
                    <option value="Students">Students Only</option>
                    <option value="Faculty">Faculty Only</option>
                    <option value="Staff">Staff Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Notice Content *</label>
                <textarea
                  required
                  rows={4}
                  value={noticeForm.content}
                  onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                  placeholder="Detailed circular text, deadlines, and instructions..."
                  className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="pinNotice"
                  checked={noticeForm.isPinned}
                  onChange={(e) => setNoticeForm({ ...noticeForm, isPinned: e.target.checked })}
                  className="rounded border-slate-700 text-orange-500"
                />
                <label htmlFor="pinNotice" className="text-slate-300 font-bold cursor-pointer">
                  Pin this circular to top of Student and Faculty dashboards
                </label>
              </div>

              <div className="border-t border-slate-800 pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddNoticeOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold shadow"
                >
                  Broadcast Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: RESOLVE TICKET */}
      {/* ==================================================================== */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 space-y-4 text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Resolve Grievance #{selectedTicket.ticketNumber}</h3>
              <button onClick={() => setSelectedTicket(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-800 space-y-1">
              <p className="font-bold text-white">{selectedTicket.subject}</p>
              <p className="text-[11px] text-slate-400">{selectedTicket.description}</p>
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1">Administrative Resolution Notes *</label>
              <textarea
                rows={3}
                value={resolutionText}
                onChange={(e) => setResolutionText(e.target.value)}
                placeholder="Enter actions taken or instructions provided to student/faculty..."
                className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="border-t border-slate-800 pt-3 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleResolveTicket("Resolved")}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow"
              >
                Finalize Resolution
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
