import React, { useState } from "react";
import {
  CalendarCheck,
  AlertTriangle,
  Search,
  Filter,
  Download,
  Mail,
  Printer,
  CheckCircle2,
  XCircle,
  FileText,
  Clock,
  ArrowRight,
  TrendingUp,
  UserCheck,
  Building2,
  Sparkles,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { adminErpService } from "@/services/adminErpService";
import type { AttendanceDeficitStudent, AttendanceCorrectionRequest } from "@/types/adminErp.types";

export function AdminAttendanceDesk() {
  const { isDarkMode } = useTheme();
  const { notify } = useToast();

  const [activeTab, setActiveTab] = useState<"deficit" | "corrections" | "analytics">("deficit");
  const [deficits, setDeficits] = useState<AttendanceDeficitStudent[]>(adminErpService.getAttendanceDeficitStudents());
  const [corrections, setCorrections] = useState<AttendanceCorrectionRequest[]>(adminErpService.getAttendanceCorrections());

  const [warningLetterStudent, setWarningLetterStudent] = useState<AttendanceDeficitStudent | null>(null);

  const handleDispatchWarning = (student: AttendanceDeficitStudent) => {
    student.warningNoticeSent = true;
    notify(`Official Attendance Deficit Notice (<75%) dispatched to ${student.fullName} and Parent (${student.parentContact})`);
  };

  const handleCorrectionDecision = (id: string, status: "Approved" | "Rejected") => {
    const ok = adminErpService.updateCorrectionStatus(id, status);
    if (ok) {
      setCorrections(adminErpService.getAttendanceCorrections());
      notify(`Attendance correction request marked as "${status}"`);
    }
  };

  const handleExportDeficitCSV = () => {
    if (deficits.length === 0) {
      notify("No deficit students to export");
      return;
    }
    const headers = [
      "Roll_Number",
      "Full_Name",
      "Department",
      "Semester",
      "Section",
      "Attended_Classes",
      "Total_Classes",
      "Percentage",
      "Classes_Needed_For_75%",
      "Parent_Contact",
      "Notice_Issued",
    ];
    const rows = deficits.map((d) => [
      d.rollNumber,
      `"${d.fullName}"`,
      `"${d.department}"`,
      d.semester,
      d.section,
      d.attendedClasses,
      d.totalClasses,
      `${d.percentage}%`,
      d.classesNeededFor75,
      d.parentContact,
      d.warningNoticeSent ? "Yes" : "No",
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `smart_campus_attendance_deficit_report_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify(`Exported ${deficits.length} attendance deficit records to CSV`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-emerald-400" />
            <span>Attendance Governance & Deficit Compliance Watchlist</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Statutory 75% attendance threshold monitoring, automated condonation notices, and correction request desk
          </p>
        </div>

        {/* Tab Pills */}
        <div className="flex items-center gap-3">
          <div className="flex items-center p-1 rounded-xl bg-slate-800/80 border border-slate-700">
            <button
              onClick={() => setActiveTab("deficit")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "deficit" ? "bg-amber-500 text-slate-950 font-black shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Deficit Watchlist ({deficits.length})</span>
            </button>
            <button
              onClick={() => setActiveTab("corrections")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === "corrections" ? "bg-cyan-600 text-white shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              Correction Requests ({corrections.filter((c) => c.status === "Pending").length})
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === "analytics" ? "bg-cyan-600 text-white shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              Department Metrics
            </button>
          </div>

          <button
            onClick={handleExportDeficitCSV}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all ${
              isDarkMode
                ? "bg-slate-900/80 hover:bg-slate-800 text-slate-300 border-slate-700"
                : "bg-white hover:bg-slate-50 text-slate-700 border-slate-300"
            }`}
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* VIEW 1: DEFICIT WATCHLIST (<75%) */}
      {/* ==================================================================== */}
      {activeTab === "deficit" && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              <span>
                <strong>University Statutory Rule:</strong> Any student maintaining aggregate attendance below 75% is
                disqualified from appearing in the Semester End External Examinations (SEE) without approved Dean
                condonation.
              </span>
            </div>
            <span className="font-mono font-bold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">
              Threshold: 75.0%
            </span>
          </div>

          <div
            className={`rounded-2xl border shadow-xl overflow-hidden ${
              isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/50 text-slate-400 uppercase font-mono text-[11px]">
                  <th className="py-3 px-4 font-bold">Candidate Details</th>
                  <th className="py-3 px-4 font-bold">Dept & Class</th>
                  <th className="py-3 px-4 font-bold">Attended / Total</th>
                  <th className="py-3 px-4 font-bold">Current %</th>
                  <th className="py-3 px-4 font-bold">Deficit Recovery</th>
                  <th className="py-3 px-4 font-bold">Notice Status</th>
                  <th className="py-3 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {deficits.map((d) => (
                  <tr key={d.studentId} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-white text-sm">{d.fullName}</p>
                      <p className="font-mono text-cyan-300 text-[11px] mt-0.5">{d.rollNumber}</p>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-200">{d.department}</p>
                      <p className="text-[11px] text-slate-400">
                        Semester {d.semester} (Section {d.section})
                      </p>
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold text-slate-300">
                      {d.attendedClasses} / {d.totalClasses} Classes
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold px-2.5 py-1 rounded-lg text-xs bg-red-500/20 text-red-300 border border-red-500/40">
                        {d.percentage}%
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="space-y-0.5">
                        <span className="font-bold text-amber-400 font-mono text-xs">
                          +{d.classesNeededFor75} Classes Needed
                        </span>
                        <p className="text-[10px] text-slate-400">Without missing any session</p>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      {d.warningNoticeSent ? (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          Notice Dispatched
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                          Pending Dispatch
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setWarningLetterStudent(d)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs flex items-center gap-1.5"
                          title="Generate Formal Warning Notice"
                        >
                          <FileText className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Letter</span>
                        </button>

                        <button
                          onClick={() => handleDispatchWarning(d)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Send Notice</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* VIEW 2: CORRECTION REQUESTS DESK */}
      {/* ==================================================================== */}
      {activeTab === "corrections" && (
        <div className="space-y-4">
          <div
            className={`p-5 rounded-2xl border shadow-xl ${
              isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  Student & Faculty Attendance Dispute Desk
                </h3>
                <p className="text-xs text-slate-400">
                  Review submitted appeals for On-Duty (OD), medical leave, or biometric device recording errors
                </p>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                {corrections.length} Total Petitions
              </span>
            </div>

            <div className="space-y-3">
              {corrections.map((req) => {
                const isPending = req.status === "Pending";
                return (
                  <div
                    key={req.id}
                    className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 space-y-3 text-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/60 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-white text-sm">{req.studentName}</h4>
                          <span className="font-mono text-cyan-300 text-xs font-bold">({req.rollNumber})</span>
                          <span className="text-slate-500">&bull;</span>
                          <span className="text-slate-300 font-semibold">{req.subjectName}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Session Date: <span className="font-mono text-slate-200 font-bold">{req.sessionDate}</span> &bull; Slot:{" "}
                          <span className="text-slate-200">{req.slot}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-mono text-red-400 font-bold px-2 py-0.5 rounded bg-red-500/15 border border-red-500/30">
                          Was: {req.recordedStatus}
                        </span>
                        <span className="text-slate-500">&rarr;</span>
                        <span className="font-mono text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30">
                          Req: {req.requestedStatus}
                        </span>
                        <span
                          className={`ml-2 px-2.5 py-0.5 rounded-full font-bold text-xs ${
                            req.status === "Approved"
                              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                              : req.status === "Rejected"
                              ? "bg-red-500/15 text-red-300 border border-red-500/30"
                              : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300 text-[11px] leading-relaxed">
                      <span className="text-slate-400 font-bold block mb-0.5">Dispute Justification:</span>
                      "{req.reason}"
                    </div>

                    {isPending ? (
                      <div className="flex items-center justify-end gap-2.5 pt-1">
                        <button
                          onClick={() => handleCorrectionDecision(req.id, "Rejected")}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 font-bold text-xs"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject Dispute</span>
                        </button>
                        <button
                          onClick={() => handleCorrectionDecision(req.id, "Approved")}
                          className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve & Update Attendance</span>
                        </button>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500 italic text-right">
                        Decision finalized on official institutional register.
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
      {/* VIEW 3: DEPARTMENT METRICS */}
      {/* ==================================================================== */}
      {activeTab === "analytics" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            className={`p-5 rounded-2xl border shadow-xl space-y-4 ${
              isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              Department Attendance Compliance
            </h3>
            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-white">Computer Science & Engineering</span>
                  <span className="text-emerald-400 font-mono">89.5%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="w-[89.5%] h-full rounded-full bg-emerald-500" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-white">Electronics & Communication</span>
                  <span className="text-emerald-400 font-mono">86.2%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="w-[86.2%] h-full rounded-full bg-emerald-500" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-white">Mechanical Engineering</span>
                  <span className="text-cyan-400 font-mono">83.6%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="w-[83.6%] h-full rounded-full bg-cyan-500" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-white">Civil Engineering</span>
                  <span className="text-amber-400 font-mono">81.4%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="w-[81.4%] h-full rounded-full bg-amber-500" />
                </div>
              </div>
            </div>
          </div>

          <div
            className={`p-5 rounded-2xl border shadow-xl space-y-4 ${
              isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              Biometric Attendance Rules & Condonation
            </h3>
            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Minimum 75% Mandatory</p>
                  <p className="text-[11px] text-slate-400">Regular eligibility for university examinations.</p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">65% - 74.9% (Condonation Band)</p>
                  <p className="text-[11px] text-slate-400">
                    Requires medical documentation or university duty approval with condonation fee (₹1,500).
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Below 65% (Detained Status)</p>
                  <p className="text-[11px] text-slate-400">Candidate must repeat the semester in the next academic year.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: FORMAL ATTENDANCE WARNING LETTER GENERATOR */}
      {/* ==================================================================== */}
      {warningLetterStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-700 bg-white text-slate-900 p-6 sm:p-8 space-y-6 shadow-2xl">
            {/* University Letterhead */}
            <div className="text-center border-b-2 border-slate-900 pb-4 space-y-1">
              <h2 className="text-xl font-black uppercase tracking-tight">Smart Campus Institute of Advanced Technology</h2>
              <p className="text-[11px] font-mono font-bold text-slate-600 uppercase">
                Office of the Dean (Academic Affairs) &bull; Reg No: SCIAT-AICTE-094
              </p>
              <p className="text-[10px] text-slate-500">University Boulevard, Knowledge Corridor, Warangal Urban, Telangana - 505102</p>
            </div>

            {/* Letter Content */}
            <div className="space-y-4 text-xs leading-relaxed text-slate-800">
              <div className="flex justify-between items-start font-mono text-[11px]">
                <div>
                  <p><strong>Ref:</strong> SCIAT/ACAD/ATT-WARN/2026/094</p>
                  <p><strong>Date:</strong> {new Date().toISOString().split("T")[0]}</p>
                </div>
                <div className="text-right">
                  <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold border border-red-300">
                    URGENT STATUTORY NOTICE
                  </span>
                </div>
              </div>

              <div>
                <p><strong>To:</strong></p>
                <p className="font-bold text-slate-950">{warningLetterStudent.fullName} (Roll No: {warningLetterStudent.rollNumber})</p>
                <p>Semester {warningLetterStudent.semester}, Department of {warningLetterStudent.department}</p>
                <p>Parent Contact: {warningLetterStudent.parentContact}</p>
              </div>

              <p className="font-bold border-l-4 border-amber-500 pl-2 text-slate-950">
                SUBJECT: Shortage of Attendance below Statutory 75% for Academic Session 2025-2026 — Regarding.
              </p>

              <p>Dear Student and Respected Parent,</p>

              <p>
                This is to officially inform you that according to the biometric and class attendance records of the University,
                student <strong>{warningLetterStudent.fullName}</strong> has registered an aggregate attendance of only{" "}
                <span className="font-bold text-red-600 font-mono">{warningLetterStudent.percentage}%</span> ({warningLetterStudent.attendedClasses} out of {warningLetterStudent.totalClasses} scheduled periods),
                which falls strictly below the statutory University threshold of <strong>75.0%</strong>.
              </p>

              <p>
                To regain regular examination eligibility, the student is required to attend a minimum of{" "}
                <strong className="text-slate-950 font-mono">+{warningLetterStudent.classesNeededFor75} consecutive periods</strong> without further absence.
                Failure to rectify this deficit before the final cutoff will result in detention from Semester End External Examinations (SEE).
              </p>

              <div className="pt-6 flex justify-between items-end text-[11px] font-bold">
                <div>
                  <p>Faculty Coordinator</p>
                  <p className="text-slate-500 text-[10px]">Dept of {warningLetterStudent.department}</p>
                </div>
                <div className="text-right">
                  <p>Dean of Academic Affairs</p>
                  <p className="text-slate-500 text-[10px]">Smart Campus Institute</p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 flex items-center justify-end gap-3 text-xs">
              <button
                onClick={() => setWarningLetterStudent(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
              >
                Close
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Official Letter</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
