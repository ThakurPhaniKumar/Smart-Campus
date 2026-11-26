import React from "react";
import {
  X,
  Printer,
  Download,
  Building2,
  FileText,
  CheckCircle2,
  Calendar,
  Users,
} from "lucide-react";
import type { FacultyMasterRecord } from "@/types/identityRegistry.types";
import { useToast } from "@/context/ToastContext";

interface FacultyPrintableReportModalProps {
  facultyList: FacultyMasterRecord[];
  totalCount: number;
  activeFilterSummary?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function FacultyPrintableReportModal({
  facultyList,
  totalCount,
  activeFilterSummary = "All Registered Faculty Members",
  isOpen,
  onClose,
}: FacultyPrintableReportModalProps) {
  const { notify } = useToast();

  if (!isOpen) return null;

  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const activeCount = facultyList.filter((f) => f.status === "Active").length;
  const onLeaveCount = facultyList.filter((f) => f.status === "On Leave").length;
  const phdCount = facultyList.filter((f) => (f.qualification || "").includes("Ph.D")).length;
  const avgExp = (
    facultyList.reduce((acc, f) => acc + (f.experienceYears || 0), 0) /
    (facultyList.length || 1)
  ).toFixed(1);

  const handlePrint = () => {
    window.print();
    notify("Printing Faculty Directory Master Report...");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in print:p-0 print:bg-white">
      <div className="w-full max-w-5xl rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl flex flex-col max-h-[95vh] overflow-hidden text-slate-100 print:max-h-none print:border-none print:shadow-none print:bg-white print:text-black">
        {/* Modal Controls (Hidden in Print) */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 print:hidden">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Official Institutional Faculty Report</h3>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-900/30 transition flex items-center space-x-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-8 overflow-y-auto space-y-6 flex-1 print:p-0 print:overflow-visible">
          {/* Institution Header */}
          <div className="text-center border-b-2 border-slate-700 pb-5 print:border-black">
            <div className="flex items-center justify-center space-x-3 mb-2">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-700 flex items-center justify-center text-white font-bold text-xl print:border print:border-black print:text-black">
                SC
              </div>
              <div>
                <h1 className="text-xl font-black tracking-wider uppercase text-white print:text-black">
                  Smart Campus University
                </h1>
                <p className="text-xs font-semibold text-emerald-400 tracking-widest uppercase print:text-gray-700">
                  Office of Academic Affairs & Human Resources
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-400 print:text-gray-600">
              Accredited by National Academic Regulatory Council • AICTE & UGC Recognized
            </p>
          </div>

          {/* Report Title & Metadata */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs border-b border-slate-800 pb-4 gap-2 print:border-gray-300">
            <div>
              <span className="text-slate-400 font-medium">REPORT TYPE:</span>
              <h2 className="text-base font-black text-white uppercase print:text-black">
                Faculty & Academic Staff Master Roster
              </h2>
              <span className="text-cyan-400 font-mono text-[11px] print:text-gray-700">
                Scope: {activeFilterSummary}
              </span>
            </div>
            <div className="text-right text-[11px] text-slate-400 print:text-gray-600">
              <div>Date Generated: <span className="font-bold text-slate-200 print:text-black">{today}</span></div>
              <div>Total Listed: <span className="font-bold text-emerald-400 print:text-black">{facultyList.length} of {totalCount}</span></div>
              <div>Security Hash: <span className="font-mono text-slate-500">SC-HR-2026-FACS</span></div>
            </div>
          </div>

          {/* Executive Summary Metrics Grid */}
          <div className="grid grid-cols-4 gap-3 print:border print:border-gray-400 print:p-2">
            <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/60 text-center print:bg-white print:border-none">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Roster Size</span>
              <span className="text-lg font-black text-white print:text-black">{facultyList.length}</span>
            </div>
            <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/60 text-center print:bg-white print:border-none">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Active Duty</span>
              <span className="text-lg font-black text-emerald-400 print:text-black">{activeCount}</span>
            </div>
            <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/60 text-center print:bg-white print:border-none">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Ph.D Holders</span>
              <span className="text-lg font-black text-cyan-400 print:text-black">{phdCount}</span>
            </div>
            <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/60 text-center print:bg-white print:border-none">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Avg Experience</span>
              <span className="text-lg font-black text-purple-400 print:text-black">{avgExp} Yrs</span>
            </div>
          </div>

          {/* Tabular Roster */}
          <div className="border border-slate-800 rounded-xl overflow-hidden print:border-gray-400">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-semibold uppercase text-[10px] border-b border-slate-800 print:bg-gray-100 print:text-black print:border-gray-400">
                <tr>
                  <th className="py-2 px-3">Faculty ID</th>
                  <th className="py-2 px-3">Faculty Name</th>
                  <th className="py-2 px-3">Department</th>
                  <th className="py-2 px-3">Designation</th>
                  <th className="py-2 px-3">Highest Degree</th>
                  <th className="py-2 px-3">Exp</th>
                  <th className="py-2 px-3">Workload</th>
                  <th className="py-2 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 print:divide-gray-300">
                {facultyList.slice(0, 80).map((fac) => (
                  <tr key={fac.id} className="hover:bg-slate-800/30 print:hover:bg-transparent">
                    <td className="py-2 px-3 font-mono font-bold text-emerald-400 print:text-black">
                      {fac.id}
                    </td>
                    <td className="py-2 px-3 font-medium text-white print:text-black">
                      {fac.fullName}
                      <span className="block text-[10px] text-slate-500 print:text-gray-600">
                        {fac.email}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-slate-300 print:text-gray-800">
                      {fac.department}
                    </td>
                    <td className="py-2 px-3 text-slate-300 print:text-gray-800">
                      {fac.designation}
                    </td>
                    <td className="py-2 px-3 text-slate-400 print:text-gray-700">
                      {fac.qualification}
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-300 print:text-black">
                      {fac.experienceYears}y
                    </td>
                    <td className="py-2 px-3 font-mono text-cyan-300 print:text-black">
                      {fac.weeklyWorkloadHours}h
                    </td>
                    <td className="py-2 px-3">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          fac.status === "Active"
                            ? "bg-emerald-500/10 text-emerald-300 print:text-black"
                            : "bg-amber-500/10 text-amber-300 print:text-black"
                        }`}
                      >
                        {fac.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {facultyList.length > 80 && (
            <p className="text-center text-[11px] text-slate-500 print:text-gray-600">
              * Showing first 80 of {facultyList.length} records in printed summary. Full export available via Excel/CSV.
            </p>
          )}

          {/* Institutional Verification Signatures */}
          <div className="pt-10 border-t border-slate-800 grid grid-cols-3 gap-6 text-center text-xs print:pt-16 print:border-gray-400">
            <div>
              <div className="border-b border-slate-700 w-36 mx-auto mb-2 print:border-black" />
              <span className="font-bold text-white print:text-black">Prepared By</span>
              <span className="block text-[10px] text-slate-500 print:text-gray-600">
                Institutional Data Registrar
              </span>
            </div>

            <div>
              <div className="border-b border-slate-700 w-36 mx-auto mb-2 print:border-black" />
              <span className="font-bold text-white print:text-black">Dean of Faculty Affairs</span>
              <span className="block text-[10px] text-slate-500 print:text-gray-600">
                Academic Administration Board
              </span>
            </div>

            <div>
              <div className="border-b border-slate-700 w-36 mx-auto mb-2 print:border-black" />
              <span className="font-bold text-white print:text-black">Vice-Chancellor</span>
              <span className="block text-[10px] text-slate-500 print:text-gray-600">
                Smart Campus University
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
