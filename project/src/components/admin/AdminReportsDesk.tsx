import React, { useState } from "react";
import {
  FileText,
  Download,
  Printer,
  Calendar,
  Filter,
  Users,
  GraduationCap,
  CreditCard,
  Building2,
  CalendarCheck,
  Award,
  Sparkles,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { adminErpService } from "@/services/adminErpService";

export function AdminReportsDesk() {
  const { isDarkMode } = useTheme();
  const { notify } = useToast();

  const [reportType, setReportType] = useState<
    "enrollment" | "attendance" | "faculty" | "financial" | "examinations" | "facilities"
  >("enrollment");

  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const stats = adminErpService.getOverviewStats();
  const students = adminErpService.getStudents();
  const faculty = adminErpService.getFaculty();
  const ledger = adminErpService.getFeeLedger();
  const deficits = adminErpService.getAttendanceDeficitStudents();

  const handleDownloadCSV = () => {
    let headers: string[] = [];
    let rows: any[][] = [];
    const filename = `report_${reportType}_${new Date().toISOString().split("T")[0]}.csv`;

    if (reportType === "enrollment") {
      headers = ["Year", "Total_Enrolled", "B.Tech", "M.Tech", "MBA"];
      rows = stats.enrollmentTrend.map((e) => [e.year, e.count, e.btech, e.mtech, e.mba]);
    } else if (reportType === "attendance") {
      headers = ["Roll_Number", "Full_Name", "Department", "Semester", "Attended", "Total", "Percentage"];
      rows = deficits.map((d) => [d.rollNumber, `"${d.fullName}"`, `"${d.department}"`, d.semester, d.attendedClasses, d.totalClasses, `${d.percentage}%`]);
    } else if (reportType === "financial") {
      headers = ["Student_Name", "Roll_Number", "Department", "Total_Fee", "Paid", "Balance", "Status"];
      rows = ledger.map((l) => [`"${l.studentName}"`, l.rollNumber, `"${l.department}"`, l.totalFee, l.paidAmount, l.balanceAmount, l.status]);
    } else {
      headers = ["Employee_ID", "Faculty_Name", "Department", "Designation", "Workload_Hours", "Attendance_Rate"];
      rows = faculty.map((f) => [f.employeeId, `"${f.fullName}"`, `"${f.department}"`, f.designation, f.weeklyWorkloadHours, `${f.attendanceRate}%`]);
    }

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify(`Generated & downloaded ${reportType.toUpperCase()} official audit report`);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-emerald-400" />
            <span>Institutional Reports & Statistical Audits</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Generate and export university statutory reports for AICTE, NAAC, NIRF, and Board of Governors
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => window.print()}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all ${
              isDarkMode ? "bg-slate-900 border-slate-700 text-slate-300 hover:text-white" : "bg-white border-slate-300"
            }`}
          >
            <Printer className="w-3.5 h-3.5 text-cyan-400" />
            <span>Print Preview</span>
          </button>

          <button
            onClick={handleDownloadCSV}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-500/20"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV Report</span>
          </button>
        </div>
      </div>

      {/* Report Categories Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { id: "enrollment", label: "Student Enrollment", icon: Users },
          { id: "attendance", label: "Attendance Deficit", icon: CalendarCheck },
          { id: "faculty", label: "Faculty Workload", icon: GraduationCap },
          { id: "financial", label: "Finance & Fee Audit", icon: CreditCard },
          { id: "examinations", label: "Exam & Grade Roster", icon: Award },
          { id: "facilities", label: "Facility Assets", icon: Building2 },
        ].map((item) => {
          const Icon = item.icon;
          const isSelected = reportType === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setReportType(item.id as any)}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                isSelected
                  ? "bg-emerald-500/15 border-emerald-500 text-emerald-300 shadow-lg shadow-emerald-500/10"
                  : isDarkMode
                  ? "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800"
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-900"
              }`}
            >
              <Icon className="w-4 h-4 mb-2 text-cyan-400" />
              <p className="text-xs font-bold leading-snug">{item.label}</p>
            </button>
          );
        })}
      </div>

      {/* Report Preview Panel */}
      <div
        className={`p-6 rounded-2xl border shadow-xl space-y-4 ${
          isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Official Institutional Statement
            </span>
            <h3 className="text-base font-bold text-white mt-1 uppercase">
              {reportType} Comprehensive Analysis
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">Generated: {new Date().toISOString().split("T")[0]}</span>
        </div>

        {/* Dynamic Content Table depending on Report Type */}
        {reportType === "enrollment" && (
          <div className="space-y-4">
            <p className="text-xs text-slate-300">
              Summary of 5-year longitudinal student admissions by degree level (AICTE Annual Compliance format):
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-800/50 text-slate-400 font-mono text-[11px]">
                    <th className="p-3">Academic Term</th>
                    <th className="p-3">Total Admissions</th>
                    <th className="p-3">B.Tech Engineering</th>
                    <th className="p-3">M.Tech Postgrad</th>
                    <th className="p-3">MBA Management</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {stats.enrollmentTrend.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-800/30">
                      <td className="p-3 font-bold text-white">AY {row.year}</td>
                      <td className="p-3 font-bold text-cyan-300">{row.count}</td>
                      <td className="p-3">{row.btech}</td>
                      <td className="p-3">{row.mtech}</td>
                      <td className="p-3">{row.mba}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {reportType === "attendance" && (
          <div className="space-y-4">
            <p className="text-xs text-slate-300">
              Statutory attendance shortage list (&lt;75%) requiring Condonation Board hearing:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-800/50 text-slate-400 font-mono text-[11px]">
                    <th className="p-3">Roll Number</th>
                    <th className="p-3">Student Name</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Attended</th>
                    <th className="p-3">Total</th>
                    <th className="p-3">Attendance %</th>
                    <th className="p-3">Recovery Needed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {deficits.map((d) => (
                    <tr key={d.studentId} className="hover:bg-slate-800/30">
                      <td className="p-3 font-mono font-bold text-cyan-300">{d.rollNumber}</td>
                      <td className="p-3 font-bold text-white">{d.fullName}</td>
                      <td className="p-3 text-slate-300">{d.department}</td>
                      <td className="p-3 font-mono">{d.attendedClasses}</td>
                      <td className="p-3 font-mono">{d.totalClasses}</td>
                      <td className="p-3 font-mono font-bold text-red-400">{d.percentage}%</td>
                      <td className="p-3 font-mono text-amber-300">+{d.classesNeededFor75} Classes</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {reportType === "financial" && (
          <div className="space-y-4">
            <p className="text-xs text-slate-300">Institutional fee collection and outstanding balances:</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-800/50 text-slate-400 font-mono text-[11px]">
                    <th className="p-3">Candidate</th>
                    <th className="p-3">Roll</th>
                    <th className="p-3">Total Dues</th>
                    <th className="p-3">Paid</th>
                    <th className="p-3">Outstanding</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {ledger.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-800/30">
                      <td className="p-3 font-bold text-white">{l.studentName}</td>
                      <td className="p-3 text-cyan-300">{l.rollNumber}</td>
                      <td className="p-3">₹{l.totalFee.toLocaleString("en-IN")}</td>
                      <td className="p-3 text-emerald-400">₹{l.paidAmount.toLocaleString("en-IN")}</td>
                      <td className="p-3 text-amber-400">₹{l.balanceAmount.toLocaleString("en-IN")}</td>
                      <td className="p-3">{l.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {reportType === "faculty" && (
          <div className="space-y-4">
            <p className="text-xs text-slate-300">Faculty workload allocation and attendance compliance audit:</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-800/50 text-slate-400 font-mono text-[11px]">
                    <th className="p-3">Employee ID</th>
                    <th className="p-3">Faculty Name</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Designation</th>
                    <th className="p-3">Weekly Hours</th>
                    <th className="p-3">Attendance Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {faculty.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-800/30">
                      <td className="p-3 text-cyan-300 font-bold">{f.employeeId}</td>
                      <td className="p-3 font-bold text-white">{f.fullName}</td>
                      <td className="p-3 text-slate-300">{f.department}</td>
                      <td className="p-3">{f.designation}</td>
                      <td className="p-3">{f.weeklyWorkloadHours} / {f.maxWorkloadHours} Hrs</td>
                      <td className="p-3 text-emerald-400 font-bold">{f.attendanceRate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
