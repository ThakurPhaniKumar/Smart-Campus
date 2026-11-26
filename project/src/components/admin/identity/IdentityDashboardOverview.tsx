import React, { useState } from "react";
import {
  Users,
  UserCheck,
  Building2,
  QrCode,
  Plus,
  Upload,
  Download,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  BarChart3,
  Layers,
  ArrowRight,
  RefreshCw,
  Search,
} from "lucide-react";
import { identityRegistryService } from "@/services/identityRegistryService";
import { QrVerificationModal } from "./QrVerificationModal";

interface IdentityDashboardOverviewProps {
  onNavigateToStudents: () => void;
  onNavigateToFaculty: () => void;
  onNavigateToDepartments: () => void;
  onOpenAddStudent?: () => void;
  onOpenAddFaculty?: () => void;
  onOpenImport?: () => void;
}

export function IdentityDashboardOverview({
  onNavigateToStudents,
  onNavigateToFaculty,
  onNavigateToDepartments,
  onOpenAddStudent,
  onOpenAddFaculty,
  onOpenImport,
}: IdentityDashboardOverviewProps) {
  const [stats, setStats] = useState(() => identityRegistryService.getIdentityDashboardStats());
  const [isVerifierOpen, setIsVerifierOpen] = useState(false);

  const handleRefresh = () => {
    setStats(identityRegistryService.getIdentityDashboardStats());
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        <div
          onClick={onNavigateToStudents}
          className="p-5 rounded-2xl border border-slate-800 bg-slate-900/50 hover:border-cyan-500/40 hover:bg-slate-900/80 transition-all cursor-pointer relative overflow-hidden group shadow-lg"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Enrolled Students</span>
            <div className="w-8 h-8 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center group-hover:scale-110 transition">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white mt-2">{stats.totalStudents.toLocaleString()}</div>
          <div className="flex items-center justify-between mt-2 text-[10.5px]">
            <span className="text-emerald-400 font-semibold">{stats.activeStudents} Active</span>
            <span className="text-slate-500 font-mono">{stats.inactiveStudents} Inactive / Suspended</span>
          </div>
        </div>

        {/* Total Faculty */}
        <div
          onClick={onNavigateToFaculty}
          className="p-5 rounded-2xl border border-slate-800 bg-slate-900/50 hover:border-emerald-500/40 hover:bg-slate-900/80 transition-all cursor-pointer relative overflow-hidden group shadow-lg"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Faculty & Staff</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white mt-2">{stats.totalFaculty.toLocaleString()}</div>
          <div className="flex items-center justify-between mt-2 text-[10.5px]">
            <span className="text-emerald-400 font-semibold">{stats.activeFaculty} Active Duties</span>
            <span className="text-slate-500 font-mono">{stats.inactiveFaculty} On Leave / Sabbatical</span>
          </div>
        </div>

        {/* Total Departments */}
        <div
          onClick={onNavigateToDepartments}
          className="p-5 rounded-2xl border border-slate-800 bg-slate-900/50 hover:border-purple-500/40 hover:bg-slate-900/80 transition-all cursor-pointer relative overflow-hidden group shadow-lg"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Academic Departments</span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center group-hover:scale-110 transition">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white mt-2">{stats.totalDepartments}</div>
          <div className="flex items-center justify-between mt-2 text-[10.5px]">
            <span className="text-purple-300 font-medium">12 Core Schools</span>
            <span className="text-slate-400 font-mono">100% Configured</span>
          </div>
        </div>

        {/* Student-to-Faculty Ratio */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/50 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Institutional S:F Ratio</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white mt-2">{stats.overallRatio} : 1</div>
          <div className="flex items-center justify-between mt-2 text-[10.5px]">
            <span className="text-emerald-400 font-semibold">Tier-1 Optimal Benchmark</span>
            <span className="text-slate-500 font-mono">&lt; 15:1 Standard</span>
          </div>
        </div>
      </div>

      {/* Interactive Action Launchpad */}
      <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/40 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2 text-xs text-slate-300">
          <span className="font-bold text-white flex items-center space-x-1.5">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Master Identity Actions:</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onNavigateToStudents}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
          >
            <Users className="w-3.5 h-3.5 text-cyan-400" />
            <span>Student Registry (1,500)</span>
          </button>

          <button
            onClick={onNavigateToFaculty}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
          >
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Faculty Registry (1,000)</span>
          </button>

          <button
            onClick={onNavigateToDepartments}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
          >
            <Building2 className="w-3.5 h-3.5 text-purple-400" />
            <span>Department Matrix</span>
          </button>

          <button
            onClick={() => setIsVerifierOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md transition"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>Verify QR Token</span>
          </button>
        </div>
      </div>

      {/* Visual Distribution Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Distribution Bar Chart */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                <BarChart3 className="w-4 h-4 text-cyan-400" />
                <span>Department-wise Student & Faculty Allocation</span>
              </h4>
              <p className="text-xs text-slate-400">Synthetic census distribution across 12 engineering schools</p>
            </div>
            <span className="text-[10px] font-mono text-slate-400">1,500 Stu / 1,000 Fac</span>
          </div>

          <div className="space-y-2.5">
            {stats.studentsByDepartment.map((dept) => {
              const maxStudent = 220;
              const stuPct = Math.round((dept.students / maxStudent) * 100);
              const facPct = Math.round((dept.faculty / 145) * 100);

              return (
                <div key={dept.code} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">{dept.name} ({dept.code})</span>
                    <div className="flex items-center space-x-3 text-[10px] font-mono">
                      <span className="text-cyan-300 font-bold">{dept.students} Students</span>
                      <span className="text-slate-500">|</span>
                      <span className="text-emerald-300 font-bold">{dept.faculty} Faculty</span>
                      <span className="text-slate-500">|</span>
                      <span className="text-purple-300 font-semibold">{dept.ratio} : 1</span>
                    </div>
                  </div>
                  <div className="flex h-2 space-x-1 rounded-full overflow-hidden bg-slate-800/60">
                    <div className="bg-cyan-500 rounded-l-full" style={{ width: `${stuPct * 0.6}%` }} />
                    <div className="bg-emerald-500 rounded-r-full" style={{ width: `${facPct * 0.4}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Semester & Designation Analytics */}
        <div className="space-y-6">
          {/* Students by Semester */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center space-x-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>Student Population by Semester (Semesters 1 to 8)</span>
            </h4>

            <div className="grid grid-cols-4 gap-2 text-center">
              {stats.studentsBySemester.map((s) => (
                <div key={s.semester} className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">{s.semester}</span>
                  <span className="text-base font-extrabold text-cyan-300 mt-0.5 block">{s.count}</span>
                  <span className="text-[9.5px] text-slate-500 block">students</span>
                </div>
              ))}
            </div>
          </div>

          {/* Faculty by Designation */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center space-x-2">
              <UserCheck className="w-4 h-4 text-purple-400" />
              <span>Faculty Academic Cadre Distribution</span>
            </h4>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {stats.facultyByDesignation.map((f) => (
                <div key={f.designation} className="p-2.5 rounded-xl bg-slate-950/40 border border-slate-800/80 flex items-center justify-between">
                  <span className="text-slate-300 font-medium">{f.designation}</span>
                  <span className="font-mono font-bold text-emerald-400">{f.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* QR Verifier Modal */}
      <QrVerificationModal
        isOpen={isVerifierOpen}
        onClose={() => setIsVerifierOpen(false)}
      />
    </div>
  );
}
