import React, { useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  Building2,
  ChevronDown,
  ChevronUp,
  BarChart2,
  Sparkles,
  TrendingUp,
  GraduationCap,
  Layers,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import type { FacultyMasterRecord } from "@/types/identityRegistry.types";
import { identityRegistryService, INITIAL_DEPARTMENTS } from "@/services/identityRegistryService";

interface FacultyDashboardStatsProps {
  totalRecords: number;
  selectedDepartment: string;
  onSelectDepartment: (deptName: string) => void;
}

export function FacultyDashboardStats({
  totalRecords,
  selectedDepartment,
  onSelectDepartment,
}: FacultyDashboardStatsProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const stats = identityRegistryService.getFacultyDashboardStats();
  const {
    totalFaculty,
    activeFaculty,
    onLeaveFaculty,
    sabbaticalFaculty,
    resignedFaculty,
    avgWorkloadHours,
    departmentStats,
  } = stats;

  const activePct = Math.round((activeFaculty / (totalFaculty || 1)) * 100);
  const inactiveTotal = onLeaveFaculty + sabbaticalFaculty + resignedFaculty;

  return (
    <div className="space-y-4">
      {/* Top 4 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Faculty */}
        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 shadow-lg relative overflow-hidden group hover:border-slate-700 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Registered Faculty</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-white">{totalFaculty.toLocaleString()}</span>
            <span className="text-xs text-emerald-400 font-medium">Across 12 Depts</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Full-time: {Math.round(totalFaculty * 0.93)}</span>
            <span>Adjunct: {Math.round(totalFaculty * 0.07)}</span>
          </div>
        </div>

        {/* Active Faculty */}
        <div className="p-4 rounded-2xl border border-emerald-900/40 bg-emerald-950/20 shadow-lg relative overflow-hidden group hover:border-emerald-700/50 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-300">Active on Duty</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-emerald-400">{activeFaculty.toLocaleString()}</span>
            <span className="text-xs font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full">
              {activePct}%
            </span>
          </div>
          <div className="mt-2 text-[11px] text-emerald-400/70 flex items-center justify-between">
            <span>In Classrooms / Labs</span>
            <span>98.2% Attendance</span>
          </div>
        </div>

        {/* Inactive / On Leave / Sabbatical */}
        <div className="p-4 rounded-2xl border border-amber-900/40 bg-amber-950/20 shadow-lg relative overflow-hidden group hover:border-amber-700/50 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-300">On Leave / Sabbatical</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-amber-400">{inactiveTotal}</span>
            <span className="text-xs text-amber-300/80">Authorized Leave</span>
          </div>
          <div className="mt-2 text-[11px] text-amber-400/70 flex items-center justify-between">
            <span>Leave: {onLeaveFaculty}</span>
            <span>Sabbatical: {sabbaticalFaculty}</span>
          </div>
        </div>

        {/* Avg Teaching Workload */}
        <div className="p-4 rounded-2xl border border-cyan-900/40 bg-cyan-950/20 shadow-lg relative overflow-hidden group hover:border-cyan-700/50 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-cyan-300">Avg Weekly Workload</span>
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-cyan-300">{avgWorkloadHours}</span>
            <span className="text-xs text-slate-400">Hrs / Week</span>
          </div>
          <div className="mt-2 text-[11px] text-cyan-400/70 flex items-center justify-between">
            <span>Optimal Range: 14 - 18h</span>
            <span>Max Cap: 20h</span>
          </div>
        </div>
      </div>

      {/* Department-Wise Interactive Statistics Grid */}
      <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/50 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Department-Wise Faculty Distribution & Cadre Management
            </h3>
            <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700">
              12 Academic Units
            </span>
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center space-x-1 text-xs text-slate-400 hover:text-white transition"
          >
            <span>{isExpanded ? "Collapse Overview" : "Expand All 12 Departments"}</span>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {isExpanded && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 pt-1">
            {/* "All Departments" quick tile */}
            <button
              type="button"
              onClick={() => onSelectDepartment("ALL")}
              className={`p-3 rounded-xl border text-left transition ${
                selectedDepartment === "ALL"
                  ? "border-emerald-500 bg-emerald-950/30 ring-1 ring-emerald-500"
                  : "border-slate-800 bg-slate-950/50 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-xs font-extrabold text-emerald-400">ALL</span>
                <span className="text-[10px] text-slate-500">Global</span>
              </div>
              <div className="text-sm font-bold text-white">{totalFaculty} Faculty</div>
              <div className="text-[10px] text-slate-400 mt-1">Entire University Roster</div>
            </button>

            {departmentStats.map((dept) => {
              const isSelected =
                selectedDepartment === dept.name ||
                selectedDepartment.toLowerCase() === dept.name.toLowerCase();

              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => onSelectDepartment(dept.name)}
                  className={`p-3 rounded-xl border text-left transition group ${
                    isSelected
                      ? "border-emerald-500 bg-emerald-950/30 ring-1 ring-emerald-500"
                      : "border-slate-800 bg-slate-950/50 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-xs font-bold text-cyan-300">{dept.code}</span>
                    <span className="text-[10px] font-mono text-emerald-400 font-bold">
                      SFR {dept.sfr}:1
                    </span>
                  </div>
                  <div className="text-sm font-extrabold text-white truncate" title={dept.name}>
                    {dept.totalFaculty} Faculty
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5 truncate" title={`HOD: ${dept.hodName}`}>
                    HOD: {dept.hodName.split(" ").slice(-1)[0]}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800/80">
                    <span>{dept.activeFaculty} Active</span>
                    <span className="text-cyan-400/80">{dept.avgWorkload}h avg</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
