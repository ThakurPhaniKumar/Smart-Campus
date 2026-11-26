import { useState, useEffect, useMemo } from "react";
import {
  CalendarCheck,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  FileSpreadsheet,
  Printer,
  RotateCcw,
  Search,
  Plus,
  X,
  ExternalLink,
  BarChart3,
  PieChart,
  MapPin,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

export interface WeeklyAttendanceDay {
  id: number | string;
  date: string;
  dayName: string;
  held: number;
  attend: number;
}

export interface CourseAttendanceItem {
  id: number | string;
  code: string;
  name: string;
  faculty?: string;
  ltp: number;
  held: number;
  pr: number;
  dateLogs?: Array<{
    date: string;
    slot: string;
    status: "Present" | "Absent" | "Late";
    venue?: string;
  }>;
}

const initialWeeklyData: WeeklyAttendanceDay[] = [
  { id: 1, date: "06-11-2026", dayName: "Friday", held: 6, attend: 6 },
  { id: 2, date: "04-11-2026", dayName: "Wednesday", held: 3, attend: 3 },
  { id: 3, date: "03-11-2026", dayName: "Tuesday", held: 3, attend: 3 },
  { id: 4, date: "02-11-2026", dayName: "Monday", held: 2, attend: 2 },
  { id: 5, date: "30-10-2026", dayName: "Friday", held: 4, attend: 4 },
];

const initialCoursesData: CourseAttendanceItem[] = [
  {
    id: 1,
    code: "CS-701",
    name: "QUANTUM COMPUTING",
    faculty: "Dr. Arvind Swaminathan",
    ltp: 48,
    held: 31,
    pr: 28,
    dateLogs: [
      { date: "06-11-2026", slot: "09:00 - 10:00 AM", status: "Present", venue: "LH-201 Quantum Lab" },
      { date: "04-11-2026", slot: "10:15 - 11:15 AM", status: "Present", venue: "LH-201 Quantum Lab" },
      { date: "03-11-2026", slot: "02:00 - 03:00 PM", status: "Present", venue: "LH-201 Quantum Lab" },
      { date: "30-10-2026", slot: "09:00 - 10:00 AM", status: "Absent", venue: "LH-201 Quantum Lab" },
    ],
  },
  {
    id: 2,
    code: "CS-702",
    name: "AUGMENTED AND VIRTUAL REALITY",
    faculty: "Prof. Meera Kulkarni",
    ltp: 48,
    held: 25,
    pr: 23,
    dateLogs: [
      { date: "06-11-2026", slot: "11:30 - 12:30 PM", status: "Present", venue: "VR Immersion Studio" },
      { date: "04-11-2026", slot: "02:00 - 03:00 PM", status: "Present", venue: "VR Immersion Studio" },
      { date: "02-11-2026", slot: "11:30 - 12:30 PM", status: "Present", venue: "VR Immersion Studio" },
    ],
  },
  {
    id: 3,
    code: "CS-703",
    name: "REINFORCEMENT LEARNING",
    faculty: "Dr. Rajeshwar Rao",
    ltp: 48,
    held: 36,
    pr: 33,
    dateLogs: [
      { date: "06-11-2026", slot: "01:30 - 02:30 PM", status: "Present", venue: "AI Compute Center" },
      { date: "04-11-2026", slot: "09:00 - 10:00 AM", status: "Present", venue: "AI Compute Center" },
      { date: "03-11-2026", slot: "11:30 - 12:30 PM", status: "Present", venue: "AI Compute Center" },
    ],
  },
  {
    id: 4,
    code: "CS-704",
    name: "DATA CENTER OPERATIONS AND INFRASTRUCTURE",
    faculty: "Prof. S. N. Varma",
    ltp: 36,
    held: 24,
    pr: 19,
    dateLogs: [
      { date: "06-11-2026", slot: "02:45 - 03:45 PM", status: "Present", venue: "Cloud Server Room" },
      { date: "03-11-2026", slot: "09:00 - 10:00 AM", status: "Absent", venue: "Cloud Server Room" },
      { date: "02-11-2026", slot: "02:45 - 03:45 PM", status: "Present", venue: "Cloud Server Room" },
    ],
  },
];

function getThresholdAdvice(held: number, pr: number, targetPct: number) {
  const target = targetPct / 100;
  const currentPct = held > 0 ? (pr / held) * 100 : 0;

  if (currentPct >= targetPct) {
    const maxMisses = Math.floor(pr / target - held);
    if (maxMisses <= 0) {
      return {
        status: "borderline" as const,
        safeSkips: 0,
        text: `On the ${targetPct}% boundary — attend next class to stay safe.`,
      };
    }
    return {
      status: "safe" as const,
      safeSkips: maxMisses,
      text: `Safe Buffer: Can miss up to ${maxMisses} upcoming ${maxMisses === 1 ? "class" : "classes"} and stay ≥ ${targetPct}%.`,
    };
  } else {
    const needed = Math.ceil((target * held - pr) / (1 - target));
    return {
      status: "warning" as const,
      safeSkips: -needed,
      text: `Action Needed: Attend next ${needed} consecutive ${needed === 1 ? "class" : "classes"} to reach ${targetPct}%.`,
    };
  }
}

export function StudentAttendance() {
  const { profile } = useAuth();
  const { isDarkMode } = useTheme();

  // State management
  const [viewMode, setViewMode] = useState<"both" | "subjects-only" | "weekly-only">("both");
  const [targetPct, setTargetPct] = useState<number>(75);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"default" | "high" | "low" | "held">("default");
  const [weekly, setWeekly] = useState<WeeklyAttendanceDay[]>(initialWeeklyData);
  const [courses, setCourses] = useState<CourseAttendanceItem[]>(initialCoursesData);
  const [selectedAuditCourse, setSelectedAuditCourse] = useState<CourseAttendanceItem | null>(null);

  // Form states for adding days and courses
  const [newWeekDate, setNewWeekDate] = useState("07-11-2026");
  const [newWeekHeld, setNewWeekHeld] = useState(4);
  const [newWeekAttend, setNewWeekAttend] = useState(4);

  const [newCourseName, setNewCourseName] = useState("");
  const [newCourseLtp, setNewCourseLtp] = useState(36);
  const [newCourseHeld, setNewCourseHeld] = useState(20);
  const [newCoursePr, setNewCoursePr] = useState(18);

  // Sync with faculty roll-call
  const [syncedTodayStatus, setSyncedTodayStatus] = useState<string>(() => {
    return (typeof window !== "undefined" && localStorage.getItem("unipulse_student_today_status")) || "P";
  });

  useEffect(() => {
    const updateHandler = () => {
      const stored = localStorage.getItem("unipulse_student_today_status");
      if (stored) setSyncedTodayStatus(stored);
    };
    window.addEventListener("unipulse_attendance_updated", updateHandler);
    window.addEventListener("storage", updateHandler);
    return () => {
      window.removeEventListener("unipulse_attendance_updated", updateHandler);
      window.removeEventListener("storage", updateHandler);
    };
  }, []);

  // Aggregate KPI metrics
  const totalWeekHeld = useMemo(() => weekly.reduce((acc, d) => acc + d.held, 0), [weekly]);
  const totalWeekAttend = useMemo(() => weekly.reduce((acc, d) => acc + d.attend, 0), [weekly]);
  const weekPct = totalWeekHeld > 0 ? (totalWeekAttend / totalWeekHeld) * 100 : 0;

  const totalLtp = useMemo(() => courses.reduce((acc, c) => acc + c.ltp, 0), [courses]);
  const totalHeld = useMemo(() => courses.reduce((acc, c) => acc + c.held, 0), [courses]);
  const totalPr = useMemo(() => courses.reduce((acc, c) => acc + c.pr, 0), [courses]);
  const totalAbsent = Math.max(0, totalHeld - totalPr);
  const totalRem = Math.max(0, totalLtp - totalHeld);
  const overallPct = totalHeld > 0 ? (totalPr / totalHeld) * 100 : 0;
  const overallAdvice = getThresholdAdvice(totalHeld, totalPr, targetPct);
  const isExamEligible = overallPct >= targetPct;

  // Highest & lowest course stats
  const sortedByPct = useMemo(() => {
    return [...courses].sort((a, b) => (b.pr / b.held) - (a.pr / a.held));
  }, [courses]);

  const highestCourse = sortedByPct[0] || null;
  const lowestCourse = sortedByPct[sortedByPct.length - 1] || null;

  // Filtered and sorted courses for subject cards
  const filteredCourses = useMemo(() => {
    const list = courses.filter(
      (c) =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.code.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (sortBy === "high") {
      list.sort((a, b) => b.pr / b.held - a.pr / a.held);
    } else if (sortBy === "low") {
      list.sort((a, b) => a.pr / a.held - b.pr / b.held);
    } else if (sortBy === "held") {
      list.sort((a, b) => b.held - a.held);
    }
    return list;
  }, [courses, searchQuery, sortBy]);

  // What-If Simulator Handler
  const handleSimulateClass = (courseId: number | string, action: "present" | "absent") => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id === courseId) {
          const nextHeld = c.held + 1;
          const nextPr = action === "present" ? c.pr + 1 : c.pr;
          return { ...c, held: nextHeld, pr: nextPr };
        }
        return c;
      })
    );
  };

  // Add a weekly day log
  const handleAddWeeklyDay = (e: React.FormEvent) => {
    e.preventDefault();
    const held = Math.max(1, Number(newWeekHeld) || 1);
    const attend = Math.min(held, Math.max(0, Number(newWeekAttend) || 0));

    const newDay: WeeklyAttendanceDay = {
      id: Date.now(),
      date: newWeekDate.trim() || "07-11-2026",
      dayName: "Logged Entry",
      held,
      attend,
    };
    setWeekly((prev) => [newDay, ...prev]);
  };

  // Add custom course
  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const name = (newCourseName.trim() || "NEW ELECTIVE COURSE").toUpperCase();
    const ltp = Math.max(1, Number(newCourseLtp) || 36);
    const held = Math.min(ltp, Math.max(1, Number(newCourseHeld) || 20));
    const pr = Math.min(held, Math.max(0, Number(newCoursePr) || 18));

    const newCourse: CourseAttendanceItem = {
      id: Date.now(),
      code: `CS-70${courses.length + 1}`,
      name,
      faculty: "Faculty Advisor",
      ltp,
      held,
      pr,
      dateLogs: [],
    };
    setCourses((prev) => [...prev, newCourse]);
    setNewCourseName("");
  };

  // Reset to initial dataset
  const handleResetData = () => {
    setWeekly(initialWeeklyData);
    setCourses(initialCoursesData);
    setSearchQuery("");
  };

  // Export CSV Report
  const handleExportCsv = () => {
    const lines = [
      "ACADEMIC ATTENDANCE PRO - OFFICIAL REPORT",
      `Student Name: ${profile?.full_name || "Saiteja Ginne"}`,
      `Roll Number: ${profile?.institution_id || "2303A51526"}`,
      `Department: B.Tech Computer Science & AI`,
      `Export Timestamp: ${new Date().toLocaleString()}`,
      "",
      "SECTION 1: COURSE-WISE ATTENDANCE BREAKDOWN",
      "S.No,Course Code,Course Name,LTP Classes,Held Classes,Present (PR),Absent,Attendance %",
    ];

    courses.forEach((c, idx) => {
      const pct = c.held > 0 ? ((c.pr / c.held) * 100).toFixed(2) : "0.00";
      lines.push(`${idx + 1},${c.code},"${c.name}",${c.ltp},${c.held},${c.pr},${c.held - c.pr},${pct}%`);
    });

    lines.push("");
    lines.push("SECTION 2: WEEKLY ATTENDANCE LOG");
    lines.push("S.No,Date,Day,Held,Attended,Daily %");

    weekly.forEach((w, idx) => {
      const pct = w.held > 0 ? ((w.attend / w.held) * 100).toFixed(2) : "0.00";
      lines.push(`${idx + 1},${w.date},${w.dayName || "Logged"},${w.held},${w.attend},${pct}%`);
    });

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Attendance-Report-${profile?.institution_id || "2303A51526"}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Status configuration for today's faculty check
  const statusConfig = {
    P: {
      emoji: "🟢",
      label: "Present (Verified & Recorded)",
      badgeColor: isDarkMode
        ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
        : "bg-emerald-100 text-emerald-800 border-emerald-300",
      bannerBg: isDarkMode
        ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
        : "bg-emerald-50 border-emerald-200 text-emerald-900",
      description: "Marked Present by Dr. Arvind Swaminathan. Roll call verified & credit added to Semester VI exam eligibility.",
    },
    A: {
      emoji: "🔴",
      label: "Absent (Shortfall Logged)",
      badgeColor: isDarkMode
        ? "bg-rose-500/20 text-rose-400 border-rose-500/40"
        : "bg-rose-100 text-rose-800 border-rose-300",
      bannerBg: isDarkMode
        ? "bg-rose-950/40 border-rose-500/40 text-rose-300"
        : "bg-rose-50 border-rose-200 text-rose-900",
      description: "Marked Absent for Period 1. Shortage recorded. Safe buffer decreased; maintain consecutive attendance.",
    },
    L: {
      emoji: "🟡",
      label: "Late (Grace Granted)",
      badgeColor: isDarkMode
        ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
        : "bg-amber-100 text-amber-800 border-amber-300",
      bannerBg: isDarkMode
        ? "bg-amber-950/40 border-amber-500/40 text-amber-300"
        : "bg-amber-50 border-amber-200 text-amber-900",
      description: "Arrival recorded with 10-minute grace period; session counted as partial attendance.",
    },
    OD: {
      emoji: "🔵",
      label: "On-Duty (Approved Campus Duty)",
      badgeColor: isDarkMode
        ? "bg-blue-500/20 text-blue-400 border-blue-500/40"
        : "bg-blue-100 text-blue-800 border-blue-300",
      bannerBg: isDarkMode
        ? "bg-blue-950/40 border-blue-500/40 text-blue-300"
        : "bg-blue-50 border-blue-200 text-blue-900",
      description: "Marked On-Duty for university technical symposium. Attendance waived without shortage penalty.",
    },
  }[syncedTodayStatus] || {
    emoji: "🟢",
    label: "Present (Verified & Recorded)",
    badgeColor: isDarkMode
      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
      : "bg-emerald-100 text-emerald-800 border-emerald-300",
    bannerBg: isDarkMode
      ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
      : "bg-emerald-50 border-emerald-200 text-emerald-900",
    description: "Roll call recorded by faculty for CS601 Distributed Systems.",
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Executive Top Header ── */}
      <header
        className={`rounded-3xl border shadow-lg p-5 flex flex-wrap items-center justify-between gap-4 transition-all ${
          isDarkMode
            ? "border-[#29394F] bg-gradient-to-r from-[#101A2B] via-[#172438] to-[#101A2B] text-white shadow-black/40"
            : "border-slate-200 bg-white text-slate-900 shadow-slate-900/5"
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold shadow-md border border-emerald-400/30">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className={`font-extrabold text-lg tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                Academic Attendance Pro
              </h2>
              <span
                className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                  isExamEligible
                    ? isDarkMode
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/40"
                      : "bg-emerald-100 text-emerald-800 border-emerald-300"
                    : isDarkMode
                    ? "bg-rose-500/20 text-rose-300 border-rose-400/40"
                    : "bg-rose-100 text-rose-800 border-rose-300"
                }`}
              >
                {isExamEligible ? "✓ Exam Eligible" : "⚠ Shortage Alert"}
              </span>
            </div>
            <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              {profile?.full_name || "Saiteja Ginne"} &bull; B.Tech CS &amp; AI &bull; Roll: {profile?.institution_id || "2303A51526"} &bull; Live Portal Sync
            </p>
          </div>
        </div>

        {/* View Mode Switcher Tabs */}
        <div
          className={`flex flex-wrap items-center p-1 rounded-2xl border gap-1 no-print ${
            isDarkMode ? "bg-[#101A2B]/90 border-[#29394F]" : "bg-slate-100 border-slate-200"
          }`}
        >
          <button
            type="button"
            onClick={() => setViewMode("both")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              viewMode === "both"
                ? "bg-emerald-600 text-white shadow-sm"
                : isDarkMode
                ? "text-slate-300 hover:text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Weekly + Subject View
          </button>
          <button
            type="button"
            onClick={() => setViewMode("subjects-only")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              viewMode === "subjects-only"
                ? "bg-emerald-600 text-white shadow-sm"
                : isDarkMode
                ? "text-slate-300 hover:text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Only Subject Attendance
          </button>
          <button
            type="button"
            onClick={() => setViewMode("weekly-only")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              viewMode === "weekly-only"
                ? "bg-emerald-600 text-white shadow-sm"
                : isDarkMode
                ? "text-slate-300 hover:text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Only Weekly Log
          </button>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2 no-print">
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs ${
              isDarkMode
                ? "bg-[#101A2B]/90 border-[#29394F] text-slate-300"
                : "bg-slate-100 border-slate-200 text-slate-700"
            }`}
          >
            <span className={isDarkMode ? "text-slate-400" : "text-slate-500"}>Target:</span>
            <select
              value={targetPct}
              onChange={(e) => setTargetPct(Number(e.target.value))}
              className={`font-bold focus:outline-none cursor-pointer rounded px-1.5 py-0.5 border text-xs transition-colors ${
                isDarkMode
                  ? "bg-[#172438] text-white border-[#29394F]"
                  : "bg-white text-slate-900 border-slate-300 shadow-sm"
              }`}
            >
              <option value={75}>75% Min</option>
              <option value={80}>80% Goal</option>
              <option value={85}>85% Safe</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
              isDarkMode
                ? "border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300"
                : "border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
            }`}
          >
            <FileSpreadsheet size={14} /> Export CSV
          </button>

          <button
            type="button"
            onClick={handleResetData}
            className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-all flex items-center gap-1.5 ${
              isDarkMode
                ? "border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200"
                : "border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-700"
            }`}
            title="Reset to default official portal values"
          >
            <RotateCcw size={13} /> Reset
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-sm transition-all flex items-center gap-1.5"
          >
            <Printer size={14} /> Print
          </button>

          <a
            href="/attendance-pro.html"
            target="_blank"
            rel="noreferrer"
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-all flex items-center gap-1 ${
              isDarkMode
                ? "border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200"
                : "border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-700"
            }`}
            title="Open standalone HTML page"
          >
            <ExternalLink size={13} /> Standalone
          </a>
        </div>
      </header>

      {/* ── Today's Live Roll-Call Status Banner (Synchronized) ── */}
      <div
        className={`p-4 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md transition-all ${statusConfig.bannerBg}`}
      >
        <div className="flex items-start sm:items-center gap-3">
          <div className="text-2xl shrink-0">{statusConfig.emoji}</div>
          <div>
            <div className="font-bold text-sm flex items-center gap-2 flex-wrap">
              <span>Today's Live Roll-Call:</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider border ${statusConfig.badgeColor}`}>
                {statusConfig.label}
              </span>
            </div>
            <p className="text-[11px] opacity-90 mt-0.5">{statusConfig.description}</p>
          </div>
        </div>
        <div
          className={`flex items-center gap-2 self-start sm:self-auto font-mono text-[11px] px-3 py-1.5 rounded-xl border shrink-0 ${
            isDarkMode
              ? "bg-[#101A2B]/90 border-[#29394F] text-slate-200"
              : "bg-white border-slate-200 text-slate-700 shadow-sm"
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Synced with Faculty Register</span>
        </div>
      </div>

      {/* ── 4 Top Executive KPI Cards ── */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Overall Subject % */}
        <div
          className={`rounded-2xl p-5 border shadow-sm transition-all hover:-translate-y-0.5 ${
            isDarkMode ? "bg-slate-900/80 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider opacity-60">Overall Subject %</span>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                isExamEligible
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                  : "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30"
              }`}
            >
              {isExamEligible ? `Above ${targetPct}%` : `Below ${targetPct}%`}
            </span>
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-extrabold font-mono text-indigo-600 dark:text-indigo-400">
              {overallPct.toFixed(2)}%
            </span>
            <span
              className={`text-xs font-bold ${
                overallAdvice.safeSkips >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"
              }`}
            >
              {overallAdvice.safeSkips >= 0 ? `+${overallAdvice.safeSkips} Safe Buffer` : `${overallAdvice.safeSkips} Needed`}
            </span>
          </div>
          <p className="text-xs opacity-60 mt-1.5 font-medium">
            {totalPr} Present / {totalHeld} Held ({totalLtp} Total LTP)
          </p>
        </div>

        {/* KPI 2: Last Week Attendance */}
        <div
          className={`rounded-2xl p-5 border shadow-sm transition-all hover:-translate-y-0.5 ${
            isDarkMode ? "bg-slate-900/80 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider opacity-60">Last Week Attendance</span>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              5 Days Streak
            </span>
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
              {weekPct.toFixed(1)}%
            </span>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Perfect Week</span>
          </div>
          <p className="text-xs opacity-60 mt-1.5 font-medium">
            {totalWeekAttend} Attended / {totalWeekHeld} Held Classes
          </p>
        </div>

        {/* KPI 3: Top Performing Course */}
        <div
          className={`rounded-2xl p-5 border shadow-sm transition-all hover:-translate-y-0.5 ${
            isDarkMode ? "bg-slate-900/80 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider opacity-60">Top Performing Course</span>
            <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
              Rank #1
            </span>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-extrabold font-mono">
              {highestCourse ? `${((highestCourse.pr / highestCourse.held) * 100).toFixed(2)}%` : "0.00%"}
            </span>
          </div>
          <p className="text-xs opacity-60 truncate mt-1.5 font-medium">
            {highestCourse ? `${highestCourse.name} (${highestCourse.pr}/${highestCourse.held})` : "No courses"}
          </p>
        </div>

        {/* KPI 4: Priority Watch Subject */}
        <div
          className={`rounded-2xl p-5 border shadow-sm transition-all hover:-translate-y-0.5 ${
            isDarkMode ? "bg-slate-900/80 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider opacity-60">Priority Watch Subject</span>
            <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded">
              Closest to {targetPct}%
            </span>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-extrabold font-mono text-amber-600 dark:text-amber-400">
              {lowestCourse ? `${((lowestCourse.pr / lowestCourse.held) * 100).toFixed(2)}%` : "0.00%"}
            </span>
          </div>
          <p className="text-xs opacity-60 truncate mt-1.5 font-medium">
            {lowestCourse ? `${lowestCourse.name} (${lowestCourse.pr}/${lowestCourse.held})` : "No courses"}
          </p>
        </div>
      </section>

      {/* ── Visual Analytics Row (Subject Bar Breakdown + Class Distribution Doughnut) ── */}
      {viewMode !== "weekly-only" && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Subject-Wise Attendance vs Target Benchmark (8 cols) */}
          <div
            className={`lg:col-span-8 rounded-3xl border p-5 shadow-sm space-y-4 ${
              isDarkMode ? "bg-slate-900/80 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <BarChart3 size={16} className="text-indigo-500" />
                  <span>Subject-Wise Attendance vs. Target Benchmark</span>
                </h3>
                <p className="text-xs opacity-60">
                  Compares current attendance % (solid bar) with maximum possible projected final % (outlined bar)
                </p>
              </div>
              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                {courses.length} Core Subjects
              </span>
            </div>

            {/* SVG Interactive Comparative Bar Chart */}
            <div className="space-y-4 pt-2">
              {courses.map((c) => {
                const currentCoursePct = c.held > 0 ? (c.pr / c.held) * 100 : 0;
                const rem = Math.max(0, c.ltp - c.held);
                const maxFinalPct = (c.held + rem) > 0 ? (((c.pr + rem) / (c.held + rem)) * 100) : 100;
                const barColor =
                  currentCoursePct >= 85
                    ? "bg-emerald-500"
                    : currentCoursePct >= targetPct
                    ? "bg-amber-500"
                    : "bg-rose-500";

                return (
                  <div key={c.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="font-bold truncate max-w-md flex items-center gap-2">
                        <span className="font-mono text-[10px] text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">
                          {c.code}
                        </span>
                        <span>{c.name}</span>
                      </div>
                      <div className="flex items-center gap-3 font-mono text-[11px]">
                        <span className="font-bold">{currentCoursePct.toFixed(1)}%</span>
                        <span className="opacity-50">/ Max: {maxFinalPct.toFixed(1)}%</span>
                      </div>
                    </div>

                    {/* Progress Track */}
                    <div className="relative w-full h-4 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden border border-slate-200/50 dark:border-slate-700/50">
                      {/* Target Indicator Line */}
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-rose-500 z-10"
                        style={{ left: `${targetPct}%` }}
                        title={`Target Requirement: ${targetPct}%`}
                      />

                      {/* Max Projected Shadow Bar */}
                      <div
                        className="h-full bg-indigo-500/20 border-r border-indigo-500 transition-all"
                        style={{ width: `${Math.min(100, maxFinalPct)}%` }}
                      />

                      {/* Current Percentage Bar */}
                      <div
                        className={`absolute top-0 left-0 h-full ${barColor} rounded-xl transition-all shadow-sm`}
                        style={{ width: `${Math.min(100, currentCoursePct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              <div className="flex items-center justify-between text-[11px] opacity-60 pt-2 border-t border-slate-700/10">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span>≥ 85% Safe</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-amber-500" />
                    <span>≥ {targetPct}% Met</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-rose-500" />
                    <span>&lt; {targetPct}% Shortage</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-rose-500 font-bold">
                  <span className="w-2.5 h-0.5 bg-rose-500" />
                  <span>Target Threshold ({targetPct}%)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Semester Class Distribution (4 cols) */}
          <div
            className={`lg:col-span-4 rounded-3xl border p-5 shadow-sm flex flex-col justify-between ${
              isDarkMode ? "bg-slate-900/80 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div>
              <h3 className="text-sm font-bold flex items-center gap-2">
                <PieChart size={16} className="text-indigo-500" />
                <span>Semester Class Distribution</span>
              </h3>
              <p className="text-xs opacity-60">Breakdown of {totalLtp} total LTP syllabus hours</p>
            </div>

            {/* SVG Doughnut Ring Visualizer */}
            <div className="relative w-44 h-44 mx-auto my-3 flex items-center justify-center">
              <svg className="w-40 h-40 -rotate-90" viewBox="0 0 100 100">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="38" stroke="#e2e8f0" strokeWidth="12" fill="transparent" className="opacity-20" />
                {/* Attended Arc */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  stroke="#10b981"
                  strokeWidth="12"
                  fill="transparent"
                  strokeDasharray={`${(totalPr / totalLtp) * 238.76} 238.76`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute text-center">
                <span className="font-mono text-xl font-black block">{overallPct.toFixed(1)}%</span>
                <span className="text-[10px] opacity-60 uppercase tracking-wider">Overall</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs pt-3 border-t border-slate-700/10">
              <div className="p-2 rounded-xl bg-slate-500/5">
                <span className="text-[10px] opacity-60 block">Attended</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{totalPr} Cls</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-500/5">
                <span className="text-[10px] opacity-60 block">Missed</span>
                <span className="font-mono font-bold text-rose-500">{totalAbsent} Cls</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-500/5">
                <span className="text-[10px] opacity-60 block">Remaining</span>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{totalRem} Cls</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── VIEW 1: COMBINED PORTAL TABLES ── */}
      {viewMode !== "subjects-only" && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Last Week Attendance % (5 cols) */}
          <div
            className={`rounded-3xl border shadow-sm overflow-hidden ${
              viewMode === "weekly-only" ? "lg:col-span-12" : "lg:col-span-5"
            } ${isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"}`}
          >
            <div
              className={`px-5 py-3.5 flex items-center justify-between ${
                isDarkMode ? "bg-[#101A2B] text-white border-b border-[#29394F]" : "bg-slate-50 text-slate-900 border-b border-slate-200"
              }`}
            >
              <div>
                <h3 className="text-sm font-bold tracking-wide">Last Week Attendance %</h3>
                <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Daily Held vs. Attended Log</p>
              </div>
              <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                {totalWeekAttend} / {totalWeekHeld} ({weekPct.toFixed(0)}%)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-700/10 bg-slate-500/5 opacity-70 font-bold">
                    <th className="py-3 px-4">S.No</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-center">Held</th>
                    <th className="py-3 px-4 text-center">Attend</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/10">
                  {weekly.map((item, idx) => {
                    const dayPct = item.held > 0 ? (item.attend / item.held) * 100 : 0;
                    const badgeColor =
                      dayPct >= 90
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                        : dayPct >= 75
                        ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30"
                        : "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30";

                    return (
                      <tr key={item.id} className="hover:bg-slate-500/5 transition-all">
                        <td className="py-3 px-4 font-semibold opacity-60">{idx + 1}</td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-blue-600 dark:text-blue-400 font-mono">{item.date}</div>
                          <div className="text-[10px] opacity-60">{item.dayName}</div>
                        </td>
                        <td className="py-3 px-4 text-center font-semibold font-mono">{item.held}</td>
                        <td className="py-3 px-4 text-center font-semibold font-mono text-emerald-600 dark:text-emerald-400">
                          {item.attend}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-full border ${badgeColor}`}>
                            {dayPct.toFixed(0)}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-500/10 font-bold border-t-2 border-slate-700/20">
                    <td colSpan={2} className="py-3 px-4">Weekly Total</td>
                    <td className="py-3 px-4 text-center font-mono">{totalWeekHeld}</td>
                    <td className="py-3 px-4 text-center font-mono text-emerald-600 dark:text-emerald-400">
                      {totalWeekAttend}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-emerald-600 dark:text-emerald-400">
                      {weekPct.toFixed(2)}%
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Add Weekly Day Log Form */}
            <form
              onSubmit={handleAddWeeklyDay}
              className="p-4 bg-slate-500/5 border-t border-slate-700/15 flex flex-wrap items-end gap-2 no-print"
            >
              <div className="flex-1 min-w-[120px]">
                <label className="block text-[11px] font-bold opacity-70 mb-1">Log Date (DD-MM-YYYY)</label>
                <input
                  type="text"
                  value={newWeekDate}
                  onChange={(e) => setNewWeekDate(e.target.value)}
                  placeholder="07-11-2026"
                  className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 bg-white dark:bg-slate-900 font-mono"
                />
              </div>
              <div className="w-20">
                <label className="block text-[11px] font-bold opacity-70 mb-1">Held</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={newWeekHeld}
                  onChange={(e) => setNewWeekHeld(Number(e.target.value))}
                  className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 bg-white dark:bg-slate-900 font-mono"
                />
              </div>
              <div className="w-20">
                <label className="block text-[11px] font-bold opacity-70 mb-1">Attend</label>
                <input
                  type="number"
                  min={0}
                  max={12}
                  value={newWeekAttend}
                  onChange={(e) => setNewWeekAttend(Number(e.target.value))}
                  className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 bg-white dark:bg-slate-900 font-mono"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1"
              >
                <Plus size={14} /> Add Day
              </button>
            </form>
          </div>

          {/* Right Panel: Course Wise Attendance % (7 cols) */}
          {viewMode !== "weekly-only" && (
            <div
              className={`lg:col-span-7 rounded-3xl border shadow-sm overflow-hidden ${
                isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div
                className={`px-5 py-3.5 flex items-center justify-between ${
                  isDarkMode ? "bg-[#101A2B] text-white border-b border-[#29394F]" : "bg-slate-50 text-slate-900 border-b border-slate-200"
                }`}
              >
                <div>
                  <h3 className="text-sm font-bold tracking-wide">Course Wise Attendance %</h3>
                  <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Official Subject Wise Portal Breakdown</p>
                </div>
                <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-xl bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
                  {totalPr} / {totalHeld} ({overallPct.toFixed(2)}%)
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-700/10 bg-slate-500/5 opacity-70 font-bold">
                      <th className="py-3 px-3.5">S.No</th>
                      <th className="py-3 px-3.5">Course Name</th>
                      <th className="py-3 px-3 text-center">LTP Cls</th>
                      <th className="py-3 px-3 text-center">Held Cls</th>
                      <th className="py-3 px-3 text-center">PR</th>
                      <th className="py-3 px-3 text-center">Absent</th>
                      <th className="py-3 px-3.5 text-right">Attendance %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/10">
                    {courses.map((c, idx) => {
                      const pct = c.held > 0 ? (c.pr / c.held) * 100 : 0;
                      const absent = Math.max(0, c.held - c.pr);
                      const pillClass =
                        pct >= 85
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                          : pct >= targetPct
                          ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30"
                          : "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30";
                      const barColor = pct >= 85 ? "bg-emerald-500" : pct >= targetPct ? "bg-amber-500" : "bg-rose-500";

                      return (
                        <tr
                          key={c.id}
                          onClick={() => setSelectedAuditCourse(c)}
                          className="hover:bg-slate-500/5 transition-all cursor-pointer"
                          title="Click to view session audit logs"
                        >
                          <td className="py-3.5 px-3.5 font-semibold opacity-60">{idx + 1}</td>
                          <td className="py-3.5 px-3.5">
                            <div className="font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                              <span>{c.name}</span>
                              <span className="font-mono text-[10px] opacity-60">({c.code})</span>
                            </div>
                            <div className="w-32 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mt-1">
                              <div className={`h-full ${barColor} rounded-full`} style={{ width: `${Math.min(100, pct)}%` }} />
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-center font-mono opacity-70">{c.ltp}</td>
                          <td className="py-3.5 px-3 text-center font-mono font-semibold">{c.held}</td>
                          <td className="py-3.5 px-3 text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            {c.pr}
                          </td>
                          <td className="py-3.5 px-3 text-center font-mono text-rose-500">{absent}</td>
                          <td className="py-3.5 px-3.5 text-right">
                            <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded-full border ${pillClass}`}>
                              {pct.toFixed(2)}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-500/10 font-bold border-t-2 border-slate-700/20">
                      <td colSpan={2} className="py-3 px-3.5">Total All Courses</td>
                      <td className="py-3 px-3 text-center font-mono">{totalLtp}</td>
                      <td className="py-3 px-3 text-center font-mono">{totalHeld}</td>
                      <td className="py-3 px-3 text-center font-mono text-emerald-600 dark:text-emerald-400">{totalPr}</td>
                      <td className="py-3 px-3 text-center font-mono text-rose-500">{totalAbsent}</td>
                      <td className="py-3 px-3.5 text-right font-mono text-indigo-600 dark:text-indigo-400">
                        {overallPct.toFixed(2)}%
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ── VIEW 2: SEPARATE ONLY SUBJECT ATTENDANCE CARDS + SIMULATOR ── */}
      {viewMode !== "weekly-only" && (
        <section className="space-y-4">
          <div
            className={`rounded-3xl border p-5 shadow-sm flex flex-wrap items-center justify-between gap-4 ${
              isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                  Individual Subject Cards
                </span>
                <span className="text-xs opacity-60">&bull; Course Analyzer &amp; Bunk Calculator</span>
              </div>
              <h3 className="text-lg font-black mt-1">Individual Subject Attendance Breakdown</h3>
              <p className="text-xs opacity-60">
                Simulate upcoming classes with <code className="font-mono text-emerald-600 font-bold">+1 Present</code> or{" "}
                <code className="font-mono text-rose-500 font-bold">+1 Absent</code>, or filter and sort courses below.
              </p>
            </div>

            {/* Filter & Sort Controls */}
            <div className="flex flex-wrap items-center gap-2 no-print">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
                <Search size={14} className="opacity-50" />
                <input
                  type="text"
                  placeholder="Search subject..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-none outline-none text-xs w-36"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="text-xs rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 bg-white dark:bg-slate-900 font-bold focus:outline-none"
              >
                <option value="default">Sort: Portal Order</option>
                <option value="high">Sort: Highest % First</option>
                <option value="low">Sort: Lowest % First</option>
                <option value="held">Sort: Most Classes Held</option>
              </select>
            </div>
          </div>

          {/* Subject Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredCourses.map((c, idx) => {
              const pct = c.held > 0 ? (c.pr / c.held) * 100 : 0;
              const absent = Math.max(0, c.held - c.pr);
              const remainingLtp = Math.max(0, c.ltp - c.held);
              const maxPossiblePct =
                c.held + remainingLtp > 0
                  ? (((c.pr + remainingLtp) / (c.held + remainingLtp)) * 100).toFixed(1)
                  : "100.0";
              const advice = getThresholdAdvice(c.held, c.pr, targetPct);

              const strokeColor = pct >= 85 ? "#10b981" : pct >= targetPct ? "#f59e0b" : "#f43f5e";
              const barColor = pct >= 85 ? "bg-emerald-500" : pct >= targetPct ? "bg-amber-500" : "bg-rose-500";
              const adviceBg =
                advice.status === "safe"
                  ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300"
                  : advice.status === "borderline"
                  ? "bg-amber-500/10 border-amber-500/25 text-amber-700 dark:text-amber-300"
                  : "bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300";

              // Circular SVG gauge parameters
              const radius = 28;
              const circumference = 2 * Math.PI * radius;
              const offset = circumference - (Math.min(100, pct) / 100) * circumference;

              return (
                <div
                  key={c.id}
                  className={`rounded-3xl border p-5 shadow-sm transition-all hover:shadow-md flex flex-col justify-between space-y-4 ${
                    isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
                  }`}
                >
                  <div className="space-y-3.5">
                    {/* Card Header with Radial Gauge */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                            {c.code || `SUB-0${idx + 1}`}
                          </span>
                          <span className="text-[11px] opacity-60">Max Final: {maxPossiblePct}%</span>
                        </div>
                        <h4
                          onClick={() => setSelectedAuditCourse(c)}
                          className="text-base font-black mt-1 leading-snug cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition-all"
                        >
                          {c.name}
                        </h4>
                        <p className="text-[11px] opacity-60 mt-0.5">Faculty: {c.faculty || "Faculty Advisor"}</p>
                      </div>

                      {/* Radial Ring Gauge */}
                      <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 68 68">
                          <circle cx="34" cy="34" r={radius} stroke="#e2e8f0" strokeWidth="6" fill="transparent" className="opacity-20" />
                          <circle
                            cx="34"
                            cy="34"
                            r={radius}
                            stroke={strokeColor}
                            strokeWidth="6"
                            strokeDasharray={circumference.toFixed(1)}
                            strokeDashoffset={offset.toFixed(1)}
                            strokeLinecap="round"
                            fill="transparent"
                            className="transition-all duration-500"
                          />
                        </svg>
                        <span className="absolute font-mono text-xs font-black">{pct.toFixed(1)}%</span>
                      </div>
                    </div>

                    {/* Linear Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] opacity-60">
                        <span>
                          Syllabus: {c.held} of {c.ltp} LTP hrs ({((c.held / c.ltp) * 100).toFixed(0)}%)
                        </span>
                        <span className="font-mono font-bold">{pct.toFixed(2)}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div className={`h-full ${barColor} rounded-full transition-all`} style={{ width: `${Math.min(100, pct)}%` }} />
                      </div>
                    </div>

                    {/* 4-Column Stat Pills */}
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div className="p-2 rounded-xl bg-slate-500/5 border border-slate-700/10">
                        <span className="text-[10px] uppercase font-bold opacity-60 block">Present (PR)</span>
                        <span className="font-mono text-sm font-extrabold text-emerald-600 dark:text-emerald-400">{c.pr}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-500/5 border border-slate-700/10">
                        <span className="text-[10px] uppercase font-bold opacity-60 block">Held Cls</span>
                        <span className="font-mono text-sm font-extrabold">{c.held}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-500/5 border border-slate-700/10">
                        <span className="text-[10px] uppercase font-bold opacity-60 block">Absent</span>
                        <span className="font-mono text-sm font-extrabold text-rose-500">{absent}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-500/5 border border-slate-700/10">
                        <span className="text-[10px] uppercase font-bold opacity-60 block">Remaining</span>
                        <span className="font-mono text-sm font-extrabold text-indigo-600 dark:text-indigo-400">{remainingLtp}</span>
                      </div>
                    </div>

                    {/* Smart Bunk / Target Advice */}
                    <div className={`rounded-xl p-3 border text-xs font-medium flex items-center justify-between gap-2 ${adviceBg}`}>
                      <span>{advice.text}</span>
                    </div>
                  </div>

                  {/* Interactive What-If Class Simulator Footer */}
                  <div className="pt-3 border-t border-slate-700/10 flex flex-wrap items-center justify-between gap-2 no-print">
                    <span className="text-[11px] font-bold opacity-60 uppercase tracking-wider">What-If Simulator:</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSimulateClass(c.id, "present")}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-1"
                        title="Simulate attending the next class"
                      >
                        <Plus size={13} /> 1 Present
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSimulateClass(c.id, "absent")}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 border border-rose-500/30 text-xs font-bold transition-all flex items-center gap-1"
                        title="Simulate missing the next class"
                      >
                        <Plus size={13} /> 1 Absent
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedAuditCourse(c)}
                        className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-500/10 text-xs font-bold transition-all"
                        title="View date-by-date session log"
                      >
                        Logs &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Custom Subject Bar */}
          <form
            onSubmit={handleAddCourse}
            className={`rounded-3xl border p-4 shadow-sm flex flex-wrap items-end gap-3 no-print ${
              isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="flex-1 min-w-[200px]">
              <label className="block text-[11px] font-bold uppercase tracking-wider opacity-60 mb-1">
                Add Another Subject / Lab
              </label>
              <input
                type="text"
                value={newCourseName}
                onChange={(e) => setNewCourseName(e.target.value)}
                placeholder="e.g. CLOUD COMPUTING LAB"
                className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 bg-white dark:bg-slate-900"
              />
            </div>
            <div className="w-24">
              <label className="block text-[11px] font-bold opacity-60 mb-1">LTP Cls</label>
              <input
                type="number"
                min={1}
                max={120}
                value={newCourseLtp}
                onChange={(e) => setNewCourseLtp(Number(e.target.value))}
                className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 bg-white dark:bg-slate-900 font-mono"
              />
            </div>
            <div className="w-24">
              <label className="block text-[11px] font-bold opacity-60 mb-1">Held Cls</label>
              <input
                type="number"
                min={1}
                max={120}
                value={newCourseHeld}
                onChange={(e) => setNewCourseHeld(Number(e.target.value))}
                className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 bg-white dark:bg-slate-900 font-mono"
              />
            </div>
            <div className="w-24">
              <label className="block text-[11px] font-bold opacity-60 mb-1">Present (PR)</label>
              <input
                type="number"
                min={0}
                max={120}
                value={newCoursePr}
                onChange={(e) => setNewCoursePr(Number(e.target.value))}
                className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 bg-white dark:bg-slate-900 font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
            >
              <Plus size={14} /> Add Subject
            </button>
          </form>
        </section>
      )}

      {/* ── Date-by-Date Session Audit Modal ── */}
      {selectedAuditCourse && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fade-in"
          onClick={() => setSelectedAuditCourse(null)}
        >
          <div
            className={`rounded-3xl max-w-2xl w-full border p-6 shadow-2xl space-y-4 relative max-h-[85vh] overflow-y-auto animate-slide-up ${
              isDarkMode ? "bg-slate-900 border-slate-700 text-slate-100" : "bg-white border-slate-200 text-slate-900"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-700/20 pb-3">
              <div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                  {selectedAuditCourse.code}
                </span>
                <h3 className="text-lg font-black mt-1">
                  Session Attendance Logs: {selectedAuditCourse.name}
                </h3>
                <p className="text-xs opacity-60">
                  Total Recorded: {selectedAuditCourse.pr} Attended / {selectedAuditCourse.held} Held &bull; Faculty:{" "}
                  {selectedAuditCourse.faculty || "Faculty Advisor"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAuditCourse(null)}
                className="p-1 rounded-lg hover:bg-slate-500/10 opacity-70 hover:opacity-100 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold opacity-60 uppercase tracking-wider mb-2">
                Biometric &amp; Faculty Session Logs:
              </div>

              {selectedAuditCourse.dateLogs && selectedAuditCourse.dateLogs.length > 0 ? (
                selectedAuditCourse.dateLogs.map((log, idx) => {
                  const isPresent = log.status === "Present";
                  const isLate = log.status === "Late";

                  return (
                    <div
                      key={idx}
                      className={`flex items-center justify-between p-3 rounded-2xl border text-xs ${
                        isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 font-mono">
                          <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                          <span>{log.date}</span>
                          <span className="opacity-40">&bull;</span>
                          <Clock className="w-3.5 h-3.5 text-indigo-400" />
                          <span>{log.slot}</span>
                        </div>
                        <div className="flex items-center gap-1.5 opacity-60 text-[11px]">
                          <MapPin className="w-3 h-3" />
                          <span>Venue: {log.venue || "Block 4 - Lecture Hall 201"}</span>
                        </div>
                      </div>

                      <div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold border ${
                            isPresent
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                              : isLate
                              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30"
                              : "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30"
                          }`}
                        >
                          {log.status}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-8 text-center text-xs opacity-60">
                  No date logs recorded for this course. Use the What-If Simulator on the card to project attendance.
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-700/20 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedAuditCourse(null)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-sm transition-all"
              >
                Close Audit Log
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
