import React, { useState, useEffect } from "react";
import {
  Users,
  UserCheck,
  Building2,
  GraduationCap,
  CalendarCheck,
  CreditCard,
  ClipboardList,
  AlertTriangle,
  Clock,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Megaphone,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  Calendar,
  Sparkles,
  Bot,
  FileText,
  DollarSign,
  Download,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Activity,
  Layers,
  Briefcase,
  Award,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { adminErpService } from "@/services/adminErpService";
import { adminAdvancedErpService } from "@/services/adminAdvancedErpService";
import type { AdminStats, AttendanceDeficitStudent, DashboardWidgetConfig } from "@/types/adminErp.types";
import type { Profile, TabId } from "@/types";
import { IdentityDashboardOverview } from "./identity/IdentityDashboardOverview";
import { AccreditationRiskDesk } from "./identity/AccreditationRiskDesk";

interface AdminMainDashboardProps {
  profile: Profile;
  onNavigateTab: (tab: TabId) => void;
}

export function AdminMainDashboard({ profile, onNavigateTab }: AdminMainDashboardProps) {
  const { isDarkMode, isNatureDark } = useTheme();
  const { notify } = useToast();

  const [stats, setStats] = useState<AdminStats>(adminErpService.getOverviewStats());
  const [deficits, setDeficits] = useState<AttendanceDeficitStudent[]>(adminErpService.getAttendanceDeficitStudents());
  const [loading, setLoading] = useState(false);
  const [dashboardView, setDashboardView] = useState<"executive" | "identity" | "accreditation">("executive");

  // Advanced Configurable Widgets
  const [widgetConfigs, setWidgetConfigs] = useState<DashboardWidgetConfig[]>(() =>
    adminAdvancedErpService.getDashboardWidgetsConfig()
  );
  const [isCustomizing, setIsCustomizing] = useState(false);

  const pendingWorkflows = adminAdvancedErpService.getWorkflowItems().filter((w) => w.status === "Pending");
  const riskAlerts = adminAdvancedErpService.getAcademicRiskAlerts().filter((a) => a.status !== "Resolved");
  const placementDrives = adminAdvancedErpService.getPlacementDrives();
  const telemetry = adminAdvancedErpService.getSystemHealthTelemetry();

  const isWidgetEnabled = (id: string) => {
    const w = widgetConfigs.find((c) => c.id === id);
    return w ? w.enabled : true;
  };

  const toggleWidget = (id: string) => {
    const updated = widgetConfigs.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c));
    setWidgetConfigs(updated);
    adminAdvancedErpService.saveDashboardWidgetsConfig(updated);
  };

  const reloadData = () => {
    setLoading(true);
    setTimeout(() => {
      setStats(adminErpService.getOverviewStats());
      setDeficits(adminErpService.getAttendanceDeficitStudents());
      setLoading(false);
      notify("Dashboard metrics synchronized with University ERP Database");
    }, 400);
  };

  const pendingLeaves = adminErpService.getLeaves().filter((l) => l.status === "Pending");
  const upcomingExams = adminErpService.getExaminations().filter((e) => e.status === "Scheduled");
  const calendarEvents = adminErpService.getAcademicCalendar().slice(0, 3);
  const auditLogs = adminErpService.getAuditLogs().slice(0, 4);

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <section
        className={`relative overflow-hidden rounded-[2rem] border p-6 sm:p-8 transition-all shadow-xl ${
          isNatureDark
            ? "border-emerald-800/60 bg-gradient-to-br from-[#04140F] via-[#08211A] to-[#0C2C23] text-emerald-100"
            : isDarkMode
            ? "border-slate-800 bg-gradient-to-br from-[#030712] via-[#0B1120] to-[#0F172A] text-slate-100"
            : "border-blue-100 bg-gradient-to-br from-[#EEF4FF] via-white to-[#DBEAFE]/50 text-slate-900 shadow-blue-500/5"
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border tracking-wider uppercase font-mono shadow-sm bg-cyan-500/10 text-cyan-300 border-cyan-500/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Smart Campus ERP &bull; Executive Command Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              Welcome back, {profile.full_name}
            </h1>
            <p className="text-xs sm:text-sm max-w-2xl text-slate-400">
              Central University ERP Management System &bull; Live operational telemetry across{" "}
              <span className="font-semibold text-slate-200">{stats.totalDepartments} academic departments</span>,{" "}
              <span className="font-semibold text-slate-200">{stats.totalFaculty.toLocaleString()} faculty & staff</span>, and{" "}
              <span className="font-semibold text-slate-200">{stats.totalStudents.toLocaleString()} students</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsCustomizing(true)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-all shadow-sm ${
                isDarkMode
                  ? "bg-slate-900/80 hover:bg-slate-800 text-slate-300 border-slate-700"
                  : "bg-white hover:bg-slate-50 text-slate-700 border-slate-300"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
              <span>Customize Widgets</span>
            </button>

            <button
              onClick={reloadData}
              disabled={loading}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-all shadow-sm ${
                isDarkMode
                  ? "bg-slate-900/80 hover:bg-slate-800 text-slate-300 border-slate-700"
                  : "bg-white hover:bg-slate-50 text-slate-700 border-slate-300"
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-cyan-400" : ""}`} />
              <span>Refresh Stats</span>
            </button>

            <button
              onClick={() => onNavigateTab("admin_ai")}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 transition-all shadow-lg shadow-cyan-500/20"
            >
              <Bot className="w-4 h-4" />
              <span>Ask AI Assistant</span>
            </button>
          </div>
        </div>
      </section>

      {/* View Switcher: Executive Telemetry vs. University Identity Registry */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDashboardView("executive")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              dashboardView === "executive"
                ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20"
                : isDarkMode
                ? "bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800"
                : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Executive Command Center</span>
          </button>

          <button
            onClick={() => setDashboardView("identity")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              dashboardView === "identity"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : isDarkMode
                ? "bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800"
                : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Identity Registry Master (1,500 Students & 1,000 Faculty)</span>
          </button>

          <button
            onClick={() => setDashboardView("accreditation")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              dashboardView === "accreditation"
                ? "bg-purple-500 text-slate-950 shadow-md shadow-purple-500/20"
                : isDarkMode
                ? "bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800"
                : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Accreditation & Risk Analytics (NAAC A++)</span>
          </button>
        </div>

        <button
          onClick={() => onNavigateTab("admin_calendar")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
            isDarkMode
              ? "bg-slate-900/40 text-slate-300 hover:bg-slate-800 border-slate-800"
              : "bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200"
          }`}
        >
          <Calendar className="w-3.5 h-3.5 text-cyan-400" />
          <span>Master Academic Calendar</span>
          <ArrowRight className="w-3 h-3 text-slate-400" />
        </button>
      </div>

      {dashboardView === "identity" ? (
        <IdentityDashboardOverview
          onNavigateToStudents={() => onNavigateTab("admin_students")}
          onNavigateToFaculty={() => onNavigateTab("admin_faculty")}
          onNavigateToDepartments={() => onNavigateTab("admin_academics")}
        />
      ) : dashboardView === "accreditation" ? (
        <AccreditationRiskDesk />
      ) : (
        <>
      {/* 2. Critical Attendance Deficit Warning Banner (<75%) */}
      {deficits.length > 0 && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Attendance Deficit Warning
                </span>
                <span className="text-xs text-amber-300/80 font-semibold">
                  {deficits.length} students currently below mandatory 75%
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Students below 75% aggregate attendance face examination bar under university statute. Action required:
                review deficit lists and dispatch formal condonation notices.
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab("admin_attendance")}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-all shrink-0 shadow"
          >
            <span>Review Deficit Watchlist</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3. 12 Master KPI Overview Cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
            University Vital Statistics
          </h2>
          <span className="text-[11px] text-slate-500">Live term: 2025-2026 Even Semester</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {/* 1. Total Students */}
          <div
            onClick={() => onNavigateTab("admin_students")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] shadow-sm ${
              isDarkMode ? "bg-slate-900/60 hover:bg-slate-800/80 border-slate-800" : "bg-white hover:bg-slate-50 border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Total Enrolled</span>
              <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats.totalStudents.toLocaleString()}</div>
            <div className="text-[11px] text-cyan-400 font-semibold mt-0.5 flex items-center gap-1">
              <span>Verified profiles</span> &bull; <span>Active</span>
            </div>
          </div>

          {/* 2. Total Faculty */}
          <div
            onClick={() => onNavigateTab("admin_faculty")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] shadow-sm ${
              isDarkMode ? "bg-slate-900/60 hover:bg-slate-800/80 border-slate-800" : "bg-white hover:bg-slate-50 border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Faculty Members</span>
              <div className="w-8 h-8 rounded-lg bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
                <UserCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats.totalFaculty}</div>
            <div className="text-[11px] text-indigo-400 font-semibold mt-0.5">Professors & Instructors</div>
          </div>

          {/* 3. Today's Attendance */}
          <div
            onClick={() => onNavigateTab("admin_attendance")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] shadow-sm ${
              isDarkMode ? "bg-slate-900/60 hover:bg-slate-800/80 border-slate-800" : "bg-white hover:bg-slate-50 border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Today's Attendance</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <CalendarCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats.todayAttendancePercentage}%</div>
            <div className="text-[11px] text-emerald-400 font-semibold mt-0.5">Above 75% target threshold</div>
          </div>

          {/* 4. Total Fee Collection */}
          <div
            onClick={() => onNavigateTab("admin_fees")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] shadow-sm ${
              isDarkMode ? "bg-slate-900/60 hover:bg-slate-800/80 border-slate-800" : "bg-white hover:bg-slate-50 border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Fee Collected</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats.totalFeeCollectionFormatted}</div>
            <div className="text-[11px] text-emerald-400 font-semibold mt-0.5">88% of term billing</div>
          </div>

          {/* 5. Pending Fee Payments */}
          <div
            onClick={() => onNavigateTab("admin_fees")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] shadow-sm ${
              isDarkMode ? "bg-slate-900/60 hover:bg-slate-800/80 border-slate-800" : "bg-white hover:bg-slate-50 border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Pending Fees</span>
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats.pendingFeePayments}</div>
            <div className="text-[11px] text-amber-400 font-semibold mt-0.5">Accounts with dues</div>
          </div>

          {/* 6. Upcoming Examinations */}
          <div
            onClick={() => onNavigateTab("admin_examinations")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] shadow-sm ${
              isDarkMode ? "bg-slate-900/60 hover:bg-slate-800/80 border-slate-800" : "bg-white hover:bg-slate-50 border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Upcoming Exams</span>
              <div className="w-8 h-8 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center">
                <ClipboardList className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats.upcomingExaminations}</div>
            <div className="text-[11px] text-purple-400 font-semibold mt-0.5">Mid-2 starts Nov 24</div>
          </div>

          {/* 7. Pending Admissions */}
          <div
            onClick={() => onNavigateTab("admin_admissions")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] shadow-sm ${
              isDarkMode ? "bg-slate-900/60 hover:bg-slate-800/80 border-slate-800" : "bg-white hover:bg-slate-50 border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">New Admissions</span>
              <div className="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-400 flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats.pendingStudentApplications}</div>
            <div className="text-[11px] text-blue-400 font-semibold mt-0.5">Applications to review</div>
          </div>

          {/* 8. Pending Faculty Leaves */}
          <div
            onClick={() => onNavigateTab("admin_faculty")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] shadow-sm ${
              isDarkMode ? "bg-slate-900/60 hover:bg-slate-800/80 border-slate-800" : "bg-white hover:bg-slate-50 border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Faculty Leaves</span>
              <div className="w-8 h-8 rounded-lg bg-pink-500/15 text-pink-400 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats.pendingLeaveRequests}</div>
            <div className="text-[11px] text-pink-400 font-semibold mt-0.5">Pending Dean approval</div>
          </div>

          {/* 9. Academic Departments */}
          <div
            onClick={() => onNavigateTab("admin_academics")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] shadow-sm ${
              isDarkMode ? "bg-slate-900/60 hover:bg-slate-800/80 border-slate-800" : "bg-white hover:bg-slate-50 border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Departments</span>
              <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats.totalDepartments}</div>
            <div className="text-[11px] text-cyan-400 font-semibold mt-0.5">CSE, ECE, MECH, CIVIL, AI</div>
          </div>

          {/* 10. Active Classes */}
          <div
            onClick={() => onNavigateTab("admin_timetable")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] shadow-sm ${
              isDarkMode ? "bg-slate-900/60 hover:bg-slate-800/80 border-slate-800" : "bg-white hover:bg-slate-50 border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Active Slots</span>
              <div className="w-8 h-8 rounded-lg bg-teal-500/15 text-teal-400 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats.totalActiveClasses}</div>
            <div className="text-[11px] text-teal-400 font-semibold mt-0.5">Timetable Pro Scheduler</div>
          </div>

          {/* 11. Support Complaints */}
          <div
            onClick={() => onNavigateTab("admin_communications")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] shadow-sm ${
              isDarkMode ? "bg-slate-900/60 hover:bg-slate-800/80 border-slate-800" : "bg-white hover:bg-slate-50 border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Open Tickets</span>
              <div className="w-8 h-8 rounded-lg bg-orange-500/15 text-orange-400 flex items-center justify-center">
                <Megaphone className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-white mt-2">{stats.unresolvedComplaints}</div>
            <div className="text-[11px] text-orange-400 font-semibold mt-0.5">Campus grievances</div>
          </div>

          {/* 12. System Health */}
          <div
            onClick={() => onNavigateTab("admin_settings")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] shadow-sm ${
              isDarkMode ? "bg-slate-900/60 hover:bg-slate-800/80 border-slate-800" : "bg-white hover:bg-slate-50 border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">System Health</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-emerald-400 mt-2 uppercase">Optimal</div>
            <div className="text-[11px] text-emerald-400/80 font-semibold mt-0.5">Cloud ERP &bull; 99.98% uptime</div>
          </div>
        </div>
      </div>

      {/* 4. Interactive Visual Analytics & Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Enrollment Growth Trend */}
        <div
          className={`p-6 rounded-2xl border shadow-xl ${
            isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                <span>Student Enrollment Growth (5-Year Trajectory)</span>
              </h3>
              <p className="text-xs text-slate-400">Total undergraduate and postgraduate admitted students</p>
            </div>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
              +27.4%
            </span>
          </div>

          <div className="space-y-3 pt-2">
            {stats.enrollmentTrend.map((item) => {
              const maxVal = 1600;
              const pct = (item.count / maxVal) * 100;
              return (
                <div key={item.year} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-300">Academic Year {item.year}</span>
                    <span className="font-mono text-cyan-400">
                      {item.count} students &bull; B.Tech: {item.btech} | PG: {item.mtech + item.mba}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden flex">
                    <div
                      style={{ width: `${(item.btech / maxVal) * 100}%` }}
                      className="bg-cyan-500 transition-all duration-500"
                      title={`B.Tech: ${item.btech}`}
                    />
                    <div
                      style={{ width: `${(item.mtech / maxVal) * 100}%` }}
                      className="bg-indigo-500 transition-all duration-500"
                      title={`M.Tech: ${item.mtech}`}
                    />
                    <div
                      style={{ width: `${(item.mba / maxVal) * 100}%` }}
                      className="bg-purple-500 transition-all duration-500"
                      title={`MBA: ${item.mba}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-6 mt-5 text-[11px] text-slate-400 font-semibold border-t border-slate-800/80 pt-3">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" /> B.Tech Undergraduate
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> M.Tech Postgraduate
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> MBA Management
            </span>
          </div>
        </div>

        {/* Chart 2: Department-wise Distribution */}
        <div
          className={`p-6 rounded-2xl border shadow-xl ${
            isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-400" />
                <span>Department Student Distribution & Faculty Ratios</span>
              </h3>
              <p className="text-xs text-slate-400">Student enrollment and faculty staffing allocations</p>
            </div>
            <button
              onClick={() => onNavigateTab("admin_academics")}
              className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
            >
              <span>Manage</span> <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-3 pt-2">
            {stats.departmentDistribution.map((dept) => {
              const maxDept = 500;
              const ratio = Math.round((dept.students / dept.faculty) * 10) / 10;
              return (
                <div key={dept.code} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-300">
                      {dept.name} ({dept.code})
                    </span>
                    <span className="text-slate-400 font-mono text-[11px]">
                      {dept.students} students &bull; {dept.faculty} faculty &bull;{" "}
                      <span className="text-emerald-400">{ratio}:1 SFR</span>
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${(dept.students / maxDept) * 100}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
            <span>Overall University Student-to-Faculty Ratio (SFR):</span>
            <span className="font-mono font-bold text-emerald-300">18.7 : 1 (AICTE Compliant &bull; Target &lt; 20:1)</span>
          </div>
        </div>
      </div>

      {/* 5. Quick Administrative Workspaces & Operational Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2/3): Fast Navigation Tiles */}
        <div
          className={`lg:col-span-2 p-6 rounded-2xl border shadow-xl space-y-4 ${
            isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              Administrative Command Portals
            </h3>
            <span className="text-xs text-slate-400">Direct module access</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {/* Student Directory */}
            <button
              onClick={() => onNavigateTab("admin_students")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <Users className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-cyan-300 transition-colors">
                Student Directory
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Enrolments, profiles & CSV import/export</p>
            </button>

            {/* Faculty & Staff */}
            <button
              onClick={() => onNavigateTab("admin_faculty")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <UserCheck className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-indigo-300 transition-colors">
                Faculty & Staff HR
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Workload & leave approval desk</p>
            </button>

            {/* Attendance & Deficit */}
            <button
              onClick={() => onNavigateTab("admin_attendance")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <CalendarCheck className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-emerald-300 transition-colors">
                Attendance Deficit
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">&lt;75% warnings & corrections</p>
            </button>

            {/* Timetable Pro */}
            <button
              onClick={() => onNavigateTab("admin_timetable")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <Calendar className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-purple-300 transition-colors">
                Timetable Pro
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Master schedule & conflict engine</p>
            </button>

            {/* Examinations & Marks */}
            <button
              onClick={() => onNavigateTab("admin_examinations")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <ClipboardList className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-amber-300 transition-colors">
                Exams & Results
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Grade publishing & mark sheets</p>
            </button>

            {/* Fees & Finance */}
            <button
              onClick={() => onNavigateTab("admin_fees")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <CreditCard className="w-5 h-5 text-teal-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-teal-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-teal-300 transition-colors">
                Fees & Finance
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Ledger, payments & receipts</p>
            </button>

            {/* Admissions */}
            <button
              onClick={() => onNavigateTab("admin_admissions")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <GraduationCap className="w-5 h-5 text-blue-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-blue-300 transition-colors">
                Admissions Desk
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Applications & 1-click enroll</p>
            </button>

            {/* Campus Services */}
            <button
              onClick={() => onNavigateTab("admin_campus_services")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <Building2 className="w-5 h-5 text-pink-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-pink-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-pink-300 transition-colors">
                Campus Services
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Hostels, buses, library & labs</p>
            </button>

            {/* Reports & Analytics */}
            <button
              onClick={() => onNavigateTab("admin_reports")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <FileText className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-emerald-300 transition-colors">
                Reports & Analytics
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Download CSV & print reports</p>
            </button>

            {/* University Governance */}
            <button
              onClick={() => onNavigateTab("admin_univ_admin")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <ShieldCheck className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-indigo-300 transition-colors">
                University Governance
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">NAAC/NIRF, bylaws & alumni</p>
            </button>

            {/* Advanced Academics */}
            <button
              onClick={() => onNavigateTab("admin_advanced_academics")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <GraduationCap className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-cyan-300 transition-colors">
                Advanced Academics
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Add/drop, exam halls & audits</p>
            </button>

            {/* Campus Operations */}
            <button
              onClick={() => onNavigateTab("admin_campus_ops")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <Building2 className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-amber-300 transition-colors">
                Campus Operations
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Visitors, passes, assets & POs</p>
            </button>

            {/* Student Lifecycle */}
            <button
              onClick={() => onNavigateTab("admin_student_lifecycle")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <Users className="w-5 h-5 text-pink-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-pink-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-pink-300 transition-colors">
                Student Lifecycle
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Risk alerts & no-dues console</p>
            </button>

            {/* Central Approval Workflows */}
            <button
              onClick={() => onNavigateTab("admin_workflows")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <Layers className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-purple-300 transition-colors">
                Workflow Approvals
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Multi-tier central queue</p>
            </button>

            {/* Data Migration Center */}
            <button
              onClick={() => onNavigateTab("admin_data_center")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <FileText className="w-5 h-5 text-teal-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-teal-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-teal-300 transition-colors">
                Data Management
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Bulk CSV, archiving & backups</p>
            </button>

            {/* Third-Party Integrations */}
            <button
              onClick={() => onNavigateTab("admin_integrations")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <Activity className="w-5 h-5 text-blue-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-blue-300 transition-colors">
                Integration Center
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Payment gateways, SMS & LMS</p>
            </button>

            {/* Security SOC */}
            <button
              onClick={() => onNavigateTab("admin_security")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <ShieldCheck className="w-5 h-5 text-rose-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-rose-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-rose-300 transition-colors">
                Security & 2FA SOC
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Active sessions & lockout rules</p>
            </button>

            {/* Infrastructure Health */}
            <button
              onClick={() => onNavigateTab("admin_system_health")}
              className="p-4 rounded-xl border border-slate-800 bg-slate-800/40 hover:bg-slate-800 transition-all text-left group"
            >
              <div className="flex items-center justify-between">
                <Activity className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h4 className="text-sm font-bold text-white mt-2 group-hover:text-emerald-300 transition-colors">
                System Telemetry
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Uptime, DB pool & API latency</p>
            </button>
          </div>
        </div>

        {/* Right Column (1/3): Upcoming Events & Recent Audits */}
        <div className="space-y-6">
          {/* Upcoming Academic Milestones */}
          <div
            className={`p-5 rounded-2xl border shadow-xl space-y-3 ${
              isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cyan-400" />
                <span>Upcoming Milestones</span>
              </h3>
              <button
                onClick={() => onNavigateTab("admin_academics")}
                className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300"
              >
                Calendar &rarr;
              </button>
            </div>

            <div className="space-y-2.5">
              {calendarEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{evt.title}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      {evt.type}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {evt.startDate} to {evt.endDate}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Security & Audit Logs Feed */}
          <div
            className={`p-5 rounded-2xl border shadow-xl space-y-3 ${
              isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Recent Audit Trail</span>
              </h3>
              <button
                onClick={() => onNavigateTab("admin_audit")}
                className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300"
              >
                View all &rarr;
              </button>
            </div>

            <div className="space-y-2">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800/80 text-[11px] space-y-1"
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-cyan-300 font-mono text-[10px]">{log.action}</span>
                    <span className="text-slate-500 text-[10px]">{log.timestamp.split(" ")[1]}</span>
                  </div>
                  <p className="text-slate-300 truncate">
                    {log.actorName} &bull; {log.module}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 6. Dynamic Configurable Advanced Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Widget: Pending Approvals */}
        {isWidgetEnabled("pending_approvals") && (
          <div
            className={`p-6 rounded-2xl border shadow-xl space-y-3 ${
              isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span>Pending Central Approvals Queue</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300">
                  {pendingWorkflows.length}
                </span>
              </h3>
              <button
                onClick={() => onNavigateTab("admin_workflows")}
                className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300"
              >
                Approval Desk &rarr;
              </button>
            </div>
            <div className="space-y-2">
              {pendingWorkflows.slice(0, 3).map((w) => (
                <div key={w.id} className="p-3 rounded-xl bg-slate-800/40 border border-slate-800/80 text-xs flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-100 flex items-center space-x-1.5">
                      <span className="font-mono text-cyan-300">{w.trackingId}</span>
                      <span>&bull;</span>
                      <span>{w.requestType}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">{w.requesterName} &bull; Step: {w.currentStep}</div>
                  </div>
                  <button
                    onClick={() => onNavigateTab("admin_workflows")}
                    className="px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-semibold"
                  >
                    Review
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Widget: Academic Risk Alerts */}
        {isWidgetEnabled("student_risk") && (
          <div
            className={`p-6 rounded-2xl border shadow-xl space-y-3 ${
              isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                <span>Academic Risk Early Warnings</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300">
                  {riskAlerts.length}
                </span>
              </h3>
              <button
                onClick={() => onNavigateTab("admin_student_lifecycle")}
                className="text-[11px] font-bold text-rose-400 hover:text-rose-300"
              >
                Lifecycle Desk &rarr;
              </button>
            </div>
            <div className="space-y-2">
              {riskAlerts.slice(0, 3).map((a) => (
                <div key={a.id} className="p-3 rounded-xl bg-slate-800/40 border border-slate-800/80 text-xs flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-100">{a.studentName} ({a.rollNumber})</div>
                    <div className="text-[11px] text-rose-300">{a.riskFactor}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    {a.severity}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Widget: Placement Highlights */}
        {isWidgetEnabled("placement_stats") && (
          <div
            className={`p-6 rounded-2xl border shadow-xl space-y-3 ${
              isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-emerald-400" />
                <span>Placement Recruitment Highlights</span>
              </h3>
              <button
                onClick={() => onNavigateTab("admin_univ_admin")}
                className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300"
              >
                Placements &rarr;
              </button>
            </div>
            <div className="space-y-2">
              {placementDrives.map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-slate-800/40 border border-slate-800/80 text-xs flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-100">{p.companyName}</div>
                    <div className="text-[11px] text-slate-400">{p.roleTitle} &bull; {p.registeredCount} Applied</div>
                  </div>
                  <span className="font-mono font-bold text-emerald-400 text-xs">{p.ctcLpaFormatted}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Widget: Live System Health Telemetry */}
        {isWidgetEnabled("live_telemetry") && (
          <div
            className={`p-6 rounded-2xl border shadow-xl space-y-3 ${
              isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>Live System Health & Infrastructure</span>
              </h3>
              <button
                onClick={() => onNavigateTab("admin_system_health")}
                className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300"
              >
                Telemetry &rarr;
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800/80">
                <div className="text-slate-400 text-[11px]">Server Status</div>
                <div className="font-bold font-mono text-emerald-400 text-sm mt-0.5">{telemetry.serverStatus}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800/80">
                <div className="text-slate-400 text-[11px]">API Latency</div>
                <div className="font-bold font-mono text-amber-400 text-sm mt-0.5">{telemetry.avgApiLatencyMs} ms</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800/80">
                <div className="text-slate-400 text-[11px]">Database Pool</div>
                <div className="font-bold font-mono text-cyan-400 text-sm mt-0.5">{telemetry.dbPoolActive} / {telemetry.dbPoolMax}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800/80">
                <div className="text-slate-400 text-[11px]">CPU Usage</div>
                <div className="font-bold font-mono text-purple-400 text-sm mt-0.5">{telemetry.serverCpuUsagePercent}%</div>
              </div>
            </div>
          </div>
        )}
      </div>
        </>
      )}

      {/* WIDGET CUSTOMIZATION DRAWER / MODAL */}
      {isCustomizing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-lg p-6 rounded-2xl border shadow-2xl relative"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="flex items-center justify-between mb-4 border-b pb-3" style={{ borderColor: "var(--theme-border)" }}>
              <div className="flex items-center space-x-2">
                <SlidersHorizontal className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-slate-100">Customize Dashboard Widgets</h3>
              </div>
              <button onClick={() => setIsCustomizing(false)} className="text-slate-400 hover:text-slate-200">
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Toggle widget visibility to personalize your Executive Command Center layout. Preferences persist across sessions.
            </p>

            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {widgetConfigs.map((cfg) => (
                <div
                  key={cfg.id}
                  onClick={() => toggleWidget(cfg.id)}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 cursor-pointer transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-xs font-bold text-slate-200">{cfg.label}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-400">
                      {cfg.category}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1.5 text-xs font-semibold">
                    {cfg.enabled ? (
                      <span className="text-emerald-400 flex items-center space-x-1">
                        <Eye className="w-3.5 h-3.5" />
                        <span>Visible</span>
                      </span>
                    ) : (
                      <span className="text-slate-500 flex items-center space-x-1">
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hidden</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => {
                  setIsCustomizing(false);
                  notify("Dashboard widget preferences saved");
                }}
                className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm"
              >
                Save Layout Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
