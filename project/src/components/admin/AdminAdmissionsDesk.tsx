import React, { useState } from "react";
import {
  GraduationCap,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  FileText,
  UserCheck,
  Award,
  Phone,
  Mail,
  ArrowRight,
  Sparkles,
  X,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { adminErpService } from "@/services/adminErpService";
import type { AdmissionApplicationRecord } from "@/types/adminErp.types";

export function AdminAdmissionsDesk() {
  const { isDarkMode } = useTheme();
  const { notify } = useToast();

  const [applications, setApplications] = useState<AdmissionApplicationRecord[]>(adminErpService.getAdmissions());
  const [selectedApp, setSelectedApp] = useState<AdmissionApplicationRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredApps = applications.filter((app) => {
    const matchSearch =
      app.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.applicationNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchStatus = statusFilter === "ALL" || app.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleUpdateStatus = (id: string, status: AdmissionApplicationRecord["status"]) => {
    adminErpService.updateAdmissionStatus(id, status);
    setApplications(adminErpService.getAdmissions());
    if (selectedApp && selectedApp.id === id) {
      setSelectedApp({ ...selectedApp, status });
    }
    notify(`Application status updated to "${status}"`);
  };

  const handleEnrollCandidate = (id: string) => {
    const newStudent = adminErpService.enrollApplicant(id);
    if (newStudent) {
      setApplications(adminErpService.getAdmissions());
      setIsDetailModalOpen(false);
      notify(`Candidate "${newStudent.fullName}" enrolled as active student! Generated Roll No: ${newStudent.rollNumber}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-blue-400" />
            <span>Admissions & Candidate Enrolment Pipeline</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Incoming undergraduate and postgraduate applicants, document verification, and one-click student enrolment
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
          <span className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700">
            Total Applications: <strong className="text-white">{applications.length}</strong>
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            Enrolled: <strong className="text-white">{applications.filter((a) => a.status === "Enrolled").length}</strong>
          </span>
        </div>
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
            placeholder="Search by applicant name, application number, or email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border text-xs bg-slate-800/50 border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border text-xs bg-slate-800 border-slate-700 text-slate-300 focus:outline-none focus:border-blue-500 font-semibold"
        >
          <option value="ALL">All Application Status</option>
          <option value="Submitted">Submitted</option>
          <option value="Under Review">Under Review</option>
          <option value="Document Verified">Document Verified</option>
          <option value="Approved">Approved for Enrolment</option>
          <option value="Enrolled">Enrolled</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {/* Applications Table */}
      <div
        className={`rounded-2xl border shadow-xl overflow-hidden ${
          isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-800/50 text-slate-400 uppercase font-mono text-[11px]">
              <th className="py-3 px-4 font-bold">Applicant Details</th>
              <th className="py-3 px-4 font-bold">Desired Program</th>
              <th className="py-3 px-4 font-bold">10th / 12th %</th>
              <th className="py-3 px-4 font-bold">Entrance Score</th>
              <th className="py-3 px-4 font-bold">Application Status</th>
              <th className="py-3 px-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredApps.map((app) => (
              <tr key={app.id} className="hover:bg-slate-800/30 transition-colors">
                <td className="py-3.5 px-4">
                  <p className="font-bold text-white text-sm">{app.fullName}</p>
                  <p className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                    <span className="font-mono text-cyan-300">{app.applicationNo}</span> &bull; <span>{app.phone}</span>
                  </p>
                </td>

                <td className="py-3.5 px-4">
                  <p className="font-semibold text-slate-200">{app.desiredProgram}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{app.desiredDepartment}</p>
                </td>

                <td className="py-3.5 px-4 font-mono">
                  <span className="text-slate-300">10th: {app.sscPercentage}%</span> &bull;{" "}
                  <span className="text-cyan-300 font-bold">Inter: {app.interPercentage}%</span>
                </td>

                <td className="py-3.5 px-4">
                  <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                    {app.entranceExam}: {app.entranceRankOrScore}
                  </span>
                </td>

                <td className="py-3.5 px-4">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                      app.status === "Enrolled"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : app.status === "Approved"
                        ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                        : app.status === "Document Verified"
                        ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                        : app.status === "Rejected"
                        ? "bg-red-500/20 text-red-300 border border-red-500/30"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    }`}
                  >
                    {app.status}
                  </span>
                </td>

                <td className="py-3.5 px-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => {
                        setSelectedApp(app);
                        setIsDetailModalOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5 text-blue-400" />
                      <span>Review</span>
                    </button>

                    {app.status === "Approved" && (
                      <button
                        onClick={() => handleEnrollCandidate(app.id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow flex items-center gap-1"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Enrol</span>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ==================================================================== */}
      {/* MODAL: APPLICANT REVIEW & ENROLMENT DRAWER */}
      {/* ==================================================================== */}
      {isDetailModalOpen && selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:p-8 space-y-5 text-xs text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="font-mono text-cyan-400 font-bold text-xs">Application #{selectedApp.applicationNo}</span>
                <h3 className="text-xl font-bold text-white mt-1">{selectedApp.fullName}</h3>
              </div>
              <button onClick={() => setIsDetailModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase">10th SSC</span>
                <span className="text-base font-bold text-white font-mono">{selectedApp.sscPercentage}%</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase">10+2 Inter</span>
                <span className="text-base font-bold text-cyan-400 font-mono">{selectedApp.interPercentage}%</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase">Entrance</span>
                <span className="text-xs font-bold text-emerald-400">{selectedApp.entranceRankOrScore}</span>
              </div>
            </div>

            {/* Program Details */}
            <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-1">
              <p className="font-bold text-white text-sm">{selectedApp.desiredProgram}</p>
              <p className="text-slate-400 text-xs">{selectedApp.desiredDepartment} &bull; Category: {selectedApp.category}</p>
            </div>

            {/* Submitted Documents */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase font-mono">Submitted Verification Documents:</span>
              <div className="flex flex-wrap gap-1.5">
                {selectedApp.documentsSubmitted.map((d, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 border border-slate-700 flex items-center gap-1.5 text-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{d}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Status Change Buttons */}
            <div className="space-y-2 border-t border-slate-800 pt-3">
              <span className="text-[11px] font-bold text-slate-400 uppercase font-mono block">Update Application Pipeline:</span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleUpdateStatus(selectedApp.id, "Document Verified")}
                  className="px-3 py-1.5 rounded-xl border border-purple-500/30 bg-purple-500/10 text-purple-300 font-bold hover:bg-purple-500/20"
                >
                  Verify Documents
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedApp.id, "Approved")}
                  className="px-3 py-1.5 rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-300 font-bold hover:bg-blue-500/20"
                >
                  Approve for Enrolment
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedApp.id, "Rejected")}
                  className="px-3 py-1.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 font-bold hover:bg-red-500/20"
                >
                  Reject
                </button>
              </div>
            </div>

            {/* Confirmation & One-Click Enroll Footer */}
            <div className="border-t border-slate-800 pt-3 flex items-center justify-between">
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 font-bold"
              >
                Close
              </button>

              {selectedApp.status !== "Enrolled" ? (
                <button
                  onClick={() => handleEnrollCandidate(selectedApp.id)}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold shadow-lg shadow-emerald-500/20"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Confirm Admission & Enrol</span>
                </button>
              ) : (
                <span className="font-mono font-bold text-emerald-400">
                  Enrolled (Roll: {selectedApp.enrolledRollNumber})
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
