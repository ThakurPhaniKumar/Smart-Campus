import React, { useState, useEffect, useMemo } from "react";
import {
  Award,
  TrendingUp,
  Layers,
  Calculator,
  Printer,
  LayoutGrid,
  Table2,
  Info,
  Sparkles,
  BookOpenCheck,
  CheckCircle2,
  AlertCircle,
  X,
  FileSpreadsheet,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import {
  DEFAULT_ACADEMIC_DATA,
  loadSavedFacultyRosters,
  syncFacultyMarksIntoAcademicData,
  calculateAcademicSummary,
  UNIVERSITY_GRADE_SCALE,
} from "@/services/gradebookService";
import type { SemesterGradeRecord, FacultyCourseRoster } from "@/types/gradebook.types";

export function StudentGrades() {
  const { profile } = useAuth();
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  // State: Selected semester tab (defaults to Semester 4 - Live Synced)
  const [selectedSemNumber, setSelectedSemNumber] = useState<number>(4);
  const [displayMode, setDisplayMode] = useState<"cards" | "table">("cards");
  const [showSimulator, setShowSimulator] = useState<boolean>(false);

  // Sliders for What-If CGPA Simulator
  const [simCredits, setSimCredits] = useState<number>(20);
  const [simSgpa, setSimSgpa] = useState<number>(9.4);

  // Live faculty rosters to synchronize Semester 4
  const [facultyRosters, setFacultyRosters] = useState<Record<string, FacultyCourseRoster>>(() => loadSavedFacultyRosters());

  // Listen to live roster updates
  useEffect(() => {
    const handleStorageChange = (e: Event) => {
      const customEvent = e as CustomEvent<Record<string, FacultyCourseRoster>>;
      if (customEvent.detail) {
        setFacultyRosters(customEvent.detail);
      }
    };
    window.addEventListener("gradebook_roster_updated", handleStorageChange);
    return () => window.removeEventListener("gradebook_roster_updated", handleStorageChange);
  }, []);

  // Compute synchronized 4-semester academic dataset
  const academicSummary = useMemo(() => {
    const studentRoll = profile?.institution_id || "2024CS1042";
    const syncedData = syncFacultyMarksIntoAcademicData(facultyRosters, studentRoll, DEFAULT_ACADEMIC_DATA);
    return calculateAcademicSummary(syncedData);
  }, [facultyRosters, profile?.institution_id]);

  // Selected semester stats
  const activeSem = useMemo(() => {
    return (
      academicSummary.semesters.find((s) => s.semester === selectedSemNumber) ||
      academicSummary.semesters[academicSummary.semesters.length - 1]
    );
  }, [academicSummary, selectedSemNumber]);

  // Standing calculation
  const cgpaStanding = useMemo(() => {
    if (academicSummary.cgpa >= 8.5) return "First Class with Distinction";
    if (academicSummary.cgpa >= 6.5) return "First Class Standing";
    return "Good Academic Standing";
  }, [academicSummary.cgpa]);

  // Simulation calculation
  const projectedCgpa = useMemo(() => {
    const nextCredits = simCredits || 0;
    const nextSgpa = simSgpa || 0;
    const totalCredits = academicSummary.cumulativeCredits + nextCredits;
    const totalPoints = academicSummary.cumulativeCreditPoints + nextCredits * nextSgpa;
    return totalCredits > 0 ? Number((totalPoints / totalCredits).toFixed(2)) : 0;
  }, [academicSummary, simCredits, simSgpa]);

  const diffCgpa = useMemo(() => {
    const diff = projectedCgpa - academicSummary.cgpa;
    return diff >= 0 ? `+${diff.toFixed(2)}` : diff.toFixed(2);
  }, [projectedCgpa, academicSummary.cgpa]);

  const handlePrintTranscript = () => {
    notify("Preparing print-ready official transcript...");
    setTimeout(() => {
      window.print();
    }, 350);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* ── Page Title & Quick Action Buttons ── */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-500 uppercase tracking-wider mb-1">
            <BookOpenCheck className="w-4 h-4" />
            <span>Academic Performance &amp; Continuous Assessment • Student View</span>
          </div>
          <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            Grades, SGPA/CGPA &amp; Internal Breakdowns
          </h2>
          <p className={`text-xs sm:text-sm mt-1 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
            Inspect credit-weighted semester grade points, cumulative standing, and component-wise internal marks out of 40.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 no-print">
          <button
            type="button"
            onClick={() => setShowSimulator(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs sm:text-sm font-bold hover:bg-indigo-700 active:scale-95 shadow-md shadow-indigo-600/30 transition cursor-pointer"
          >
            <Calculator className="w-4 h-4" />
            <span>What-If CGPA Simulator</span>
          </button>
          <button
            type="button"
            onClick={handlePrintTranscript}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold active:scale-95 shadow-sm transition cursor-pointer ${
              isDarkMode
                ? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Printer className="w-4 h-4 text-slate-400" />
            <span>Print / Save Transcript</span>
          </button>
        </div>
      </div>

      {/* ── 4 Executive KPI Summary Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1: Cumulative CGPA */}
        <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-indigo-100 text-xs font-bold uppercase tracking-wider">Cumulative CGPA</p>
              <h3 className="text-4xl font-black mt-2 tracking-tight">{academicSummary.cgpa.toFixed(2)}</h3>
            </div>
            <span className="bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-bold border border-white/15">
              Scale 10.0
            </span>
          </div>
          <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-between text-xs text-indigo-100">
            <span className="font-semibold">{cgpaStanding}</span>
            <span className="font-black text-white bg-white/15 px-2 py-0.5 rounded-md">
              {(academicSummary.cgpa * 9.5).toFixed(1)}% Equiv.
            </span>
          </div>
        </div>

        {/* KPI 2: Selected Semester SGPA */}
        <div
          className={`rounded-2xl p-6 border shadow-sm flex flex-col justify-between transition ${
            isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">
                Semester {activeSem.semester} SGPA
              </p>
              <h3 className={`text-4xl font-black mt-2 tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                {activeSem.sgpa.toFixed(2)}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-800">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className={`mt-5 pt-4 border-t flex items-center justify-between text-xs ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
            <span className="text-slate-400 font-medium">Result Status</span>
            <span
              className={`px-2.5 py-0.5 rounded-full font-bold border ${
                activeSem.hasFailedCourse
                  ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
                  : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
              }`}
            >
              {activeSem.hasFailedCourse ? "ARREAR / RE-APPEAR (F)" : "ALL CLEARED (PASS)"}
            </span>
          </div>
        </div>

        {/* KPI 3: Total Credits Earned */}
        <div
          className={`rounded-2xl p-6 border shadow-sm flex flex-col justify-between transition ${
            isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Total Credits Earned</p>
              <h3 className={`text-4xl font-black mt-2 tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                {academicSummary.cumulativeCredits}{" "}
                <span className={`text-lg font-semibold ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>/ 160</span>
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-400 flex items-center justify-center border border-blue-100 dark:border-blue-800">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className={`mt-5 pt-4 border-t flex items-center justify-between text-xs ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
            <span className="text-slate-400 font-medium">Selected Sem Credits</span>
            <span className={`font-bold px-2.5 py-0.5 rounded-md ${isDarkMode ? "bg-slate-800 text-slate-200" : "bg-slate-100 text-slate-800"}`}>
              {activeSem.totalCredits} Credits
            </span>
          </div>
        </div>

        {/* KPI 4: Internal Assessment Average */}
        <div
          className={`rounded-2xl p-6 border shadow-sm flex flex-col justify-between transition ${
            isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Internal Score Avg</p>
              <h3 className={`text-4xl font-black mt-2 tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                {activeSem.internalPercentage.toFixed(1)}%
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-400 flex items-center justify-center border border-amber-100 dark:border-amber-800">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className={`mt-5 pt-4 border-t flex items-center justify-between text-xs ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
            <span className="text-slate-400 font-medium">Continuous Evaluation</span>
            <span className="font-bold text-indigo-400">
              {activeSem.totalInternalObtained.toFixed(1)} / {activeSem.totalInternalMax} Marks
            </span>
          </div>
        </div>
      </div>

      {/* ── Interactive Semester Selection & Visual SGPA Progression ── */}
      <div
        className={`rounded-2xl border p-6 shadow-sm transition ${
          isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
          <div>
            <h3 className={`text-base font-extrabold flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              <span>Semester Selection &amp; SGPA Progression</span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${isDarkMode ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"}`}>
                Click any semester to inspect
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Compare semester-over-semester GPA performance and drill down into subject-level internal marks.
            </p>
          </div>

          {/* Semester Tab Pills */}
          <div className="flex flex-wrap gap-2 no-print">
            {academicSummary.semesters.map((sem) => {
              const isActive = sem.semester === selectedSemNumber;
              return (
                <button
                  key={sem.semester}
                  type="button"
                  onClick={() => setSelectedSemNumber(sem.semester)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : isDarkMode
                      ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <span>Sem {sem.semester}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                      isActive
                        ? "bg-indigo-500 text-white"
                        : isDarkMode
                        ? "bg-slate-700 text-slate-200"
                        : "bg-white text-slate-700"
                    }`}
                  >
                    {sem.sgpa.toFixed(2)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual SGPA Trend Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
          {academicSummary.semesters.map((sem) => {
            const isSelected = sem.semester === selectedSemNumber;
            const barWidth = Math.min(100, (sem.sgpa / 10) * 100);

            return (
              <div
                key={sem.semester}
                onClick={() => setSelectedSemNumber(sem.semester)}
                className={`cursor-pointer p-4 rounded-xl border transition ${
                  isSelected
                    ? isDarkMode
                      ? "border-indigo-500 bg-indigo-950/30 ring-2 ring-indigo-500/20"
                      : "border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20"
                    : isDarkMode
                    ? "border-slate-800 hover:border-slate-700 bg-slate-800/40"
                    : "border-slate-200 hover:border-indigo-300 bg-slate-50/60"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-1">
                  <span>
                    Semester {sem.semester} {sem.semester === 4 ? "• Live" : ""}
                  </span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded border ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300" : "bg-white border-slate-200 text-slate-600"
                    }`}
                  >
                    {sem.totalCredits} Credits
                  </span>
                </div>
                <div className="flex items-baseline justify-between my-2">
                  <span className={`text-2xl font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                    {sem.sgpa.toFixed(2)}
                  </span>
                  <span className="text-[11px] font-bold text-indigo-400">{sem.weightedGradePoints} Credit Pts</span>
                </div>
                <div className={`w-full h-2 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-700" : "bg-slate-200"}`}>
                  <div
                    className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 rounded-full transition-all duration-500"
                    style={{ width: `${barWidth}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Courses Section: View Switcher ── */}
      <div className="space-y-5">
        <div
          className={`flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border shadow-sm transition ${
            isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className={`text-lg font-extrabold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                {activeSem.title} — Courses &amp; Internal Breakdown
              </h3>
              <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/20">
                40 Internal + 60 End-Sem = 100 Marks
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Each subject's internal 40 marks are split across Mid-Term 1 (15), Mid-Term 2 (15), Assignments/Project (5), and Lab/Quiz (5).
            </p>
          </div>

          {/* View Mode Switcher */}
          <div
            className={`inline-flex rounded-xl p-1 border no-print self-start md:self-auto shrink-0 ${
              isDarkMode ? "bg-slate-800 border-slate-700" : "bg-slate-100 border-slate-200"
            }`}
          >
            <button
              type="button"
              onClick={() => setDisplayMode("cards")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                displayMode === "cards"
                  ? isDarkMode
                    ? "bg-slate-700 text-white shadow-sm"
                    : "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Detailed Internal Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setDisplayMode("table")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                displayMode === "table"
                  ? isDarkMode
                    ? "bg-slate-700 text-white shadow-sm"
                    : "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              <span>Official Grade Sheet Table</span>
            </button>
          </div>
        </div>

        {/* ── VIEW 1: Detailed Subject Cards with Granular Internal Breakdowns ── */}
        {displayMode === "cards" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {activeSem.courses.map((course) => {
              const internalPct = Math.round((course.internalObtained / course.internalMax) * 100);
              const externalPct = Math.round((course.externals.obtained / course.externals.max) * 100);

              return (
                <div
                  key={course.code}
                  className={`rounded-2xl border shadow-sm p-6 flex flex-col justify-between space-y-5 hover:shadow-md transition print-break-inside-avoid ${
                    isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
                  }`}
                >
                  {/* Card Top Header */}
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-black text-xs">
                            {course.code}
                          </span>
                          <span className="text-xs text-slate-400 font-semibold">
                            {course.credits} Credits • {course.type}
                          </span>
                        </div>
                        <h4 className={`text-base font-extrabold mt-2 leading-snug ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                          {course.name}
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5 font-medium">Instructor: {course.faculty}</p>
                      </div>

                      {/* Grade Badge */}
                      <div className="text-right shrink-0">
                        <span className={`inline-flex items-center justify-center px-3 py-1 rounded-xl text-sm font-black border ${course.gradeInfo.badge}`}>
                          Grade {course.gradeInfo.letter} ({course.gradeInfo.point} Pt)
                        </span>
                        <p className={`text-xs font-bold mt-1.5 ${isDarkMode ? "text-slate-200" : "text-slate-700"}`}>
                          {course.totalMarks.toFixed(1)}{" "}
                          <span className="text-slate-400 font-normal">/ 100 Marks</span>
                        </p>
                      </div>
                    </div>

                    {/* Summary Bar: Internal (40) vs External (60) */}
                    <div
                      className={`grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 p-3.5 rounded-xl border ${
                        isDarkMode ? "bg-slate-800/50 border-slate-700" : "bg-slate-50 border-slate-200/70"
                      }`}
                    >
                      <div>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-slate-400 font-semibold">Internal Total (40M)</span>
                          <span className="font-extrabold text-indigo-400">
                            {course.internalObtained.toFixed(1)} / {course.internalMax} ({internalPct}%)
                          </span>
                        </div>
                        <div className={`w-full h-2 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-700" : "bg-slate-200"}`}>
                          <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${internalPct}%` }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-slate-400 font-semibold">End-Sem Exam (60M)</span>
                          <span className="font-extrabold text-emerald-400">
                            {course.externals.obtained.toFixed(1)} / {course.externals.max} ({externalPct}%)
                          </span>
                        </div>
                        <div className={`w-full h-2 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-700" : "bg-slate-200"}`}>
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${externalPct}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Granular Internal Component Breakdown */}
                  <div className={`border-t pt-4 ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                        Continuous Internal Breakdown (40 Marks)
                      </span>
                      <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
                        Credit Points: {course.creditPoints}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {course.internals.map((comp) => {
                        const pct = Math.round((comp.obtained / comp.max) * 100);
                        return (
                          <div
                            key={comp.label}
                            className={`space-y-1.5 p-2.5 rounded-xl border ${
                              isDarkMode ? "bg-slate-800/40 border-slate-700/80" : "bg-slate-50/80 border-slate-100"
                            }`}
                          >
                            <div className="flex justify-between text-xs">
                              <span className={`font-semibold ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                                {comp.label}
                              </span>
                              <span className={`font-extrabold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                                {comp.obtained} <span className="text-slate-400 font-medium">/ {comp.max}</span>
                              </span>
                            </div>
                            <div className={`w-full h-1.5 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-700" : "bg-slate-200"}`}>
                              <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${pct}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── VIEW 2: Compact Official Transcript Grade Sheet Table ── */}
        {displayMode === "table" && (
          <div
            className={`rounded-2xl border shadow-sm overflow-hidden transition ${
              isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div
              className={`p-4 sm:px-6 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50/70 border-slate-200"
              }`}
            >
              <div>
                <h4 className={`text-sm font-bold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                  Official Semester Statement of Marks &amp; Grade Points
                </h4>
                <p className="text-xs text-slate-400">Credit Points = Course Credits × Letter Grade Point</p>
              </div>
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-lg self-start sm:self-auto">
                Verified by Examination Cell
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    className={`border-b text-[11px] font-bold uppercase tracking-wider ${
                      isDarkMode ? "bg-slate-800/80 border-slate-700 text-slate-400" : "bg-slate-50 border-slate-200 text-slate-500"
                    }`}
                  >
                    <th className="py-3.5 px-4">Course Code</th>
                    <th className="py-3.5 px-4">Subject Title &amp; Faculty</th>
                    <th className="py-3.5 px-4 text-center">Credits</th>
                    <th className="py-3.5 px-4 text-center">Internal (40)</th>
                    <th className="py-3.5 px-4 text-center">End-Sem (60)</th>
                    <th className="py-3.5 px-4 text-center">Total (100)</th>
                    <th className="py-3.5 px-4 text-center">Letter Grade</th>
                    <th className="py-3.5 px-4 text-center">Grade Pt</th>
                    <th className="py-3.5 px-4 text-right">Credit Pts (C×G)</th>
                  </tr>
                </thead>
                <tbody className={`divide-y text-sm ${isDarkMode ? "divide-slate-800" : "divide-slate-200"}`}>
                  {activeSem.courses.map((course) => (
                    <tr
                      key={course.code}
                      className={`transition ${isDarkMode ? "hover:bg-slate-800/40" : "hover:bg-slate-50/90"}`}
                    >
                      <td className="py-3.5 px-4 font-black text-indigo-400">{course.code}</td>
                      <td className="py-3.5 px-4">
                        <p className={`font-bold ${isDarkMode ? "text-white" : "text-slate-900"}`}>{course.name}</p>
                        <p className="text-xs text-slate-400">
                          {course.faculty} • {course.type}
                        </p>
                      </td>
                      <td className={`py-3.5 px-4 text-center font-semibold ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                        {course.credits}
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold text-indigo-400">
                        {course.internalObtained.toFixed(1)} <span className="text-slate-400 font-normal">/ 40</span>
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold text-emerald-400">
                        {course.externals.obtained.toFixed(1)} <span className="text-slate-400 font-normal">/ 60</span>
                      </td>
                      <td className={`py-3.5 px-4 text-center font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                        {course.totalMarks.toFixed(1)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-black border ${course.gradeInfo.badge}`}>
                          {course.gradeInfo.letter}
                        </span>
                      </td>
                      <td className={`py-3.5 px-4 text-center font-black ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                        {course.gradeInfo.point}
                      </td>
                      <td className={`py-3.5 px-4 text-right font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                        {course.creditPoints}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot
                  className={`font-bold text-sm border-t-2 ${
                    isDarkMode ? "bg-indigo-950/40 border-indigo-900/60 text-white" : "bg-indigo-50/50 border-indigo-100 text-slate-900"
                  }`}
                >
                  <tr>
                    <td colSpan={2} className="py-4 px-4">
                      Semester {activeSem.semester} Total &amp; Credit-Weighted SGPA
                    </td>
                    <td className="py-4 px-4 text-center">{activeSem.totalCredits} Cr</td>
                    <td className="py-4 px-4 text-center text-indigo-400">
                      {activeSem.totalInternalObtained.toFixed(1)} / {activeSem.totalInternalMax}
                    </td>
                    <td colSpan={3} className="py-4 px-4 text-right text-indigo-400">
                      SGPA = {activeSem.weightedGradePoints} ÷ {activeSem.totalCredits} =
                    </td>
                    <td className="py-4 px-4 text-center text-base font-black text-indigo-400">
                      {activeSem.sgpa.toFixed(2)}
                    </td>
                    <td className="py-4 px-4 text-right text-indigo-300">{activeSem.weightedGradePoints} Pts</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ── University 10-Point Grading Scale & Formula Reference Box ── */}
      <div
        className={`rounded-2xl border p-6 shadow-sm print-break-inside-avoid transition ${
          isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <Info className="w-4 h-4" />
            </div>
            <h3 className={`text-sm font-black uppercase tracking-wider ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              University 10-Point Grading Scale &amp; Evaluation Formulas
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-medium hidden sm:inline">CBCS Regulation 2024</span>
        </div>

        {/* 8 Grade Scale Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 text-center mb-5">
          {UNIVERSITY_GRADE_SCALE.map((scale) => (
            <div key={scale.letter} className={`p-3 rounded-xl border ${scale.bg}`}>
              <span className={`text-lg font-black ${scale.text}`}>{scale.letter}</span>
              <p className={`text-xs font-bold mt-0.5 ${isDarkMode ? "text-slate-200" : "text-slate-900"}`}>
                {scale.point} Points
              </p>
              <p className="text-[10px] font-medium text-slate-400">{scale.marks} Marks</p>
            </div>
          ))}
        </div>

        {/* Formulas Explanation */}
        <div
          className={`grid grid-cols-1 md:grid-cols-3 gap-4 text-xs p-4 rounded-xl border ${
            isDarkMode ? "bg-slate-800/40 border-slate-800 text-slate-300" : "bg-slate-50 border-slate-200/70 text-slate-600"
          }`}
        >
          <div>
            <strong className={`block mb-1 font-bold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              1. SGPA (Semester Grade Point Average)
            </strong>
            <code
              className={`text-[11px] px-2 py-1 rounded border block font-mono font-semibold ${
                isDarkMode ? "bg-slate-900 border-slate-700 text-indigo-300" : "bg-white border-slate-200 text-indigo-700"
              }`}
            >
              SGPA = Σ(Course Credits × Grade Point) ÷ Total Sem Credits
            </code>
          </div>
          <div>
            <strong className={`block mb-1 font-bold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              2. CGPA (Cumulative Grade Point Average)
            </strong>
            <code
              className={`text-[11px] px-2 py-1 rounded border block font-mono font-semibold ${
                isDarkMode ? "bg-slate-900 border-slate-700 text-indigo-300" : "bg-white border-slate-200 text-indigo-700"
              }`}
            >
              CGPA = Σ(All Semesters Credit Points) ÷ Total Earned Credits
            </code>
          </div>
          <div>
            <strong className={`block mb-1 font-bold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              3. Percentage Equivalence Rule
            </strong>
            <code
              className={`text-[11px] px-2 py-1 rounded border block font-mono font-semibold ${
                isDarkMode ? "bg-slate-900 border-slate-700 text-indigo-300" : "bg-white border-slate-200 text-indigo-700"
              }`}
            >
              Equivalent Percentage (%) = CGPA × 9.5
            </code>
          </div>
        </div>
      </div>

      {/* ── MODAL: WHAT-IF CGPA SIMULATOR ── */}
      {showSimulator && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print animate-fade-in">
          <div
            className={`rounded-2xl max-w-lg w-full p-6 shadow-2xl border space-y-5 ${
              isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className={`flex items-center justify-between border-b pb-4 ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center border border-indigo-500/20">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold">What-If CGPA Target Simulator</h3>
                  <p className="text-xs text-slate-400">Project your updated cumulative CGPA after next semester</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSimulator(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Current Standing Summary inside Modal */}
            <div
              className={`grid grid-cols-3 gap-3 p-3.5 rounded-xl border text-center ${
                isDarkMode ? "bg-slate-800/60 border-slate-700" : "bg-slate-50 border-slate-200/70"
              }`}
            >
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase">Current CGPA</p>
                <p className={`text-lg font-black mt-0.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                  {academicSummary.cgpa.toFixed(2)}
                </p>
              </div>
              <div className={`border-x ${isDarkMode ? "border-slate-700" : "border-slate-200"}`}>
                <p className="text-[11px] font-semibold text-slate-400 uppercase">Earned Credits</p>
                <p className={`text-lg font-black mt-0.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                  {academicSummary.cumulativeCredits}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase">Credit Points</p>
                <p className={`text-lg font-black mt-0.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                  {academicSummary.cumulativeCreditPoints}
                </p>
              </div>
            </div>

            {/* Interactive Sliders & Inputs */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <label htmlFor="sim-credits">Upcoming Semester Credits (Sem 5)</label>
                  <span className="text-indigo-400">{simCredits} Credits</span>
                </div>
                <input
                  id="sim-credits"
                  type="range"
                  value={simCredits}
                  min="12"
                  max="28"
                  step="1"
                  onChange={(e) => setSimCredits(parseInt(e.target.value) || 20)}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                  <span>12 Cr (Min)</span>
                  <span>20 Cr (Standard)</span>
                  <span>28 Cr (Max)</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <label htmlFor="sim-sgpa">Expected Next Semester SGPA (0 – 10)</label>
                  <span className="text-indigo-400">{simSgpa.toFixed(2)} SGPA</span>
                </div>
                <input
                  id="sim-sgpa"
                  type="range"
                  value={simSgpa}
                  min="4.0"
                  max="10.0"
                  step="0.05"
                  onChange={(e) => setSimSgpa(parseFloat(e.target.value) || 9.0)}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                  <span>4.0 (Pass)</span>
                  <span>7.5 (First Class)</span>
                  <span>10.0 (Perfect O)</span>
                </div>
              </div>

              {/* Result Box */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-700 text-white flex items-center justify-between shadow-md">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-100">Projected New CGPA</p>
                  <p className="text-xs text-indigo-200 mt-0.5">
                    After completing {academicSummary.cumulativeCredits + simCredits} total credits
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-black">{projectedCgpa.toFixed(2)}</span>
                  <span className="block text-[11px] font-semibold text-indigo-100">
                    {(projectedCgpa * 9.5).toFixed(1)}% Equiv. ({diffCgpa} CGPA)
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSimulator(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition cursor-pointer"
              >
                Close Simulator
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
