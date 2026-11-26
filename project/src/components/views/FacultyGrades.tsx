import React, { useState, useEffect, useMemo } from "react";
import {
  Sparkles,
  Send,
  Wand2,
  UserPlus,
  Download,
  RotateCcw,
  Search,
  BarChart3,
  Layers,
  CheckCircle2,
  Users,
  Eye,
  X,
  FileSpreadsheet,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import {
  DEFAULT_FACULTY_ROSTERS,
  loadSavedFacultyRosters,
  saveFacultyRosters,
  evaluateGrade,
  calculateAcademicSummary,
  syncFacultyMarksIntoAcademicData,
  DEFAULT_ACADEMIC_DATA,
} from "@/services/gradebookService";
import type { FacultyCourseRoster, FacultyStudentMarks } from "@/types/gradebook.types";

export function FacultyGrades() {
  const { profile } = useAuth();
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  // State: Faculty rosters loaded from localStorage or default
  const [rosters, setRosters] = useState<Record<string, FacultyCourseRoster>>(() => loadSavedFacultyRosters());
  const [activeCourseCode, setActiveCourseCode] = useState<string>("CS204");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "distinction" | "pass" | "fail">("all");
  const [showAddModal, setShowAddModal] = useState(false);

  // New Student Modal Form State
  const [newStuName, setNewStuName] = useState("");
  const [newStuId, setNewStuId] = useState("");
  const [newStuM1, setNewStuM1] = useState("13");
  const [newStuM2, setNewStuM2] = useState("13.5");
  const [newStuAsg, setNewStuAsg] = useState("4.5");
  const [newStuLab, setNewStuLab] = useState("4.5");
  const [newStuExt, setNewStuExt] = useState("50");

  // Keep state updated if storage changes externally
  useEffect(() => {
    const handleStorageChange = (e: Event) => {
      const customEvent = e as CustomEvent<Record<string, FacultyCourseRoster>>;
      if (customEvent.detail) {
        setRosters(customEvent.detail);
      }
    };
    window.addEventListener("gradebook_roster_updated", handleStorageChange);
    return () => window.removeEventListener("gradebook_roster_updated", handleStorageChange);
  }, []);

  const activeCourse = useMemo(() => {
    return rosters[activeCourseCode] || Object.values(rosters)[0] || DEFAULT_FACULTY_ROSTERS.CS204;
  }, [rosters, activeCourseCode]);

  // Compute live student academic summary for snapshot KPI
  const academicSummary = useMemo(() => {
    const studentData = syncFacultyMarksIntoAcademicData(rosters, profile?.institution_id || "2024CS1042", DEFAULT_ACADEMIC_DATA);
    return calculateAcademicSummary(studentData);
  }, [rosters, profile?.institution_id]);

  const sem4Stats = useMemo(() => {
    return academicSummary.semesters.find((s) => s.semester === 4) || academicSummary.semesters[0];
  }, [academicSummary]);

  // Handler: Update student marks cell
  const handleUpdateMark = (studentId: string, field: "m1" | "m2" | "asg" | "lab" | "ext", rawValue: string, maxLimit: number) => {
    let val = parseFloat(rawValue);
    if (isNaN(val) || val < 0) val = 0;
    if (val > maxLimit) val = maxLimit;
    val = Math.round(val * 10) / 10;

    const updatedRosters = { ...rosters };
    const courseObj = { ...updatedRosters[activeCourseCode] };
    courseObj.students = courseObj.students.map((stu) => {
      if (stu.id === studentId) {
        return { ...stu, [field]: val };
      }
      return stu;
    });
    updatedRosters[activeCourseCode] = courseObj;

    setRosters(updatedRosters);
    saveFacultyRosters(updatedRosters);
  };

  // Action: +2 Grace Curve
  const handleApplyGraceCurve = () => {
    const updatedRosters = { ...rosters };
    const courseObj = { ...updatedRosters[activeCourseCode] };
    courseObj.students = courseObj.students.map((stu) => ({
      ...stu,
      ext: Math.min(60, Number((stu.ext + 2).toFixed(1))),
    }));
    updatedRosters[activeCourseCode] = courseObj;

    setRosters(updatedRosters);
    saveFacultyRosters(updatedRosters);
    notify(`Applied +2.0 Grace Marks to ${courseObj.code} End-Sem Exam & synced with Student Portal!`);
  };

  // Action: Reset Course Marks
  const handleResetCourseMarks = () => {
    const updatedRosters = { ...rosters };
    updatedRosters[activeCourseCode] = JSON.parse(JSON.stringify(DEFAULT_FACULTY_ROSTERS[activeCourseCode]));
    setRosters(updatedRosters);
    saveFacultyRosters(updatedRosters);
    notify(`Reset ${activeCourseCode} gradebook marks to original baseline.`);
  };

  // Action: Publish Grades
  const handlePublishGrades = () => {
    saveFacultyRosters(rosters);
    notify(`✓ Official grades for ${activeCourse.code} published & locked! All student transcripts live updated.`);
  };

  // Action: Export CSV
  const handleExportCSV = () => {
    const headers = [
      "Roll_ID",
      "Student_Name",
      "MidTerm1_15",
      "MidTerm2_15",
      "Assign_5",
      "LabQuiz_5",
      "Internal_40",
      "EndSem_60",
      "Total_100",
      "Grade",
      "Grade_Point",
      "Credit_Points",
    ];
    const rows = activeCourse.students.map((stu) => {
      const intTotal = (stu.m1 + stu.m2 + stu.asg + stu.lab).toFixed(1);
      const total = (parseFloat(intTotal) + stu.ext).toFixed(1);
      const g = evaluateGrade(parseFloat(total));
      const creditPts = activeCourse.credits * g.point;
      return [
        stu.id,
        `"${stu.name}"`,
        stu.m1,
        stu.m2,
        stu.asg,
        stu.lab,
        intTotal,
        stu.ext,
        total,
        g.letter,
        g.point,
        creditPts,
      ].join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${activeCourse.code}_Official_Gradesheet.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify(`Downloaded ${activeCourse.code}_Official_Gradesheet.csv`);
  };

  // Action: Add Student Submit
  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newStuName.trim();
    const id = newStuId.trim().toUpperCase();
    if (!name || !id) return;

    const m1 = Math.min(15, Math.max(0, parseFloat(newStuM1) || 0));
    const m2 = Math.min(15, Math.max(0, parseFloat(newStuM2) || 0));
    const asg = Math.min(5, Math.max(0, parseFloat(newStuAsg) || 0));
    const lab = Math.min(5, Math.max(0, parseFloat(newStuLab) || 0));
    const ext = Math.min(60, Math.max(0, parseFloat(newStuExt) || 0));

    const newStudent: FacultyStudentMarks = {
      id,
      name,
      isPrimaryStudent: false,
      m1,
      m2,
      asg,
      lab,
      ext,
    };

    const updatedRosters = { ...rosters };
    const courseObj = { ...updatedRosters[activeCourseCode] };
    courseObj.students = [...courseObj.students, newStudent];
    updatedRosters[activeCourseCode] = courseObj;

    setRosters(updatedRosters);
    saveFacultyRosters(updatedRosters);
    setShowAddModal(false);
    setNewStuName("");
    setNewStuId("");
    notify(`Enrolled ${name} (${id}) into ${activeCourse.code} gradebook.`);
  };

  // Calculations for current active course roster
  const enrichedRoster = useMemo(() => {
    return activeCourse.students.map((stu) => {
      const intTotal = Number((stu.m1 + stu.m2 + stu.asg + stu.lab).toFixed(1));
      const grandTotal = Number((intTotal + stu.ext).toFixed(1));
      const gradeInfo = evaluateGrade(grandTotal);
      const creditPts = activeCourse.credits * gradeInfo.point;

      return {
        ...stu,
        intTotal,
        grandTotal,
        gradeInfo,
        creditPts,
      };
    });
  }, [activeCourse]);

  // Aggregate KPIs & Grade distribution histogram
  const { kpi, gradeCounts } = useMemo(() => {
    const counts: Record<string, number> = { O: 0, "A+": 0, A: 0, "B+": 0, B: 0, C: 0, P: 0, F: 0 };
    let sumInt = 0;
    let sumExt = 0;
    let sumTotal = 0;
    let sumGP = 0;
    let passCount = 0;
    let distinctionCount = 0;

    enrichedRoster.forEach((stu) => {
      counts[stu.gradeInfo.letter] = (counts[stu.gradeInfo.letter] || 0) + 1;
      sumInt += stu.intTotal;
      sumExt += stu.ext;
      sumTotal += stu.grandTotal;
      sumGP += stu.gradeInfo.point;
      if (stu.gradeInfo.letter !== "F") passCount++;
      if (stu.gradeInfo.letter === "O" || stu.gradeInfo.letter === "A+") distinctionCount++;
    });

    const totalCount = enrichedRoster.length || 1;
    return {
      gradeCounts: counts,
      kpi: {
        avgTotal: Number((sumTotal / totalCount).toFixed(1)),
        avgGP: Number((sumGP / totalCount).toFixed(2)),
        avgInt: Number((sumInt / totalCount).toFixed(1)),
        avgExt: Number((sumExt / totalCount).toFixed(1)),
        passRate: Math.round((passCount / totalCount) * 100),
        distinctions: distinctionCount,
        totalStudents: enrichedRoster.length,
      },
    };
  }, [enrichedRoster]);

  // Filter & Search
  const filteredRoster = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return enrichedRoster.filter((stu) => {
      const match = !query || stu.name.toLowerCase().includes(query) || stu.id.toLowerCase().includes(query);
      if (!match) return false;
      if (filterMode === "distinction") return stu.gradeInfo.letter === "O" || stu.gradeInfo.letter === "A+";
      if (filterMode === "pass") return stu.gradeInfo.letter !== "F";
      if (filterMode === "fail") return stu.gradeInfo.letter === "F";
      return true;
    });
  }, [enrichedRoster, searchQuery, filterMode]);

  // Synced Student snapshot
  const syncedStudentRow = useMemo(() => {
    return enrichedRoster.find((s) => s.id === "2024CS1042" || s.id === "2303A51526" || s.isPrimaryStudent) || enrichedRoster[0];
  }, [enrichedRoster]);

  return (
    <div className="space-y-7 animate-fade-in pb-12">
      {/* ── Top Banner: Live Sync Notice ── */}
      <div
        className={`rounded-2xl p-6 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-5 border ${
          isDarkMode
            ? "bg-gradient-to-r from-indigo-950 via-slate-900 to-violet-950 border-indigo-900/60 text-white"
            : "bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-900 border-indigo-700 text-white"
        }`}
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-200">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Faculty Continuous Evaluation &amp; End-Sem Marking Console</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">Course Gradebook &amp; Internal Marks Entry</h2>
          <p className="text-xs sm:text-sm text-indigo-100 max-w-3xl leading-relaxed">
            Enter or update Mid-Term 1 (15M), Mid-Term 2 (15M), Assignments (5M), Lab/Quiz (5M), and End-Sem (60M) scores. Editing student marks immediately recomputes their live SGPA, CGPA, and internal progress bars across the portal!
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0 no-print">
          <button
            type="button"
            onClick={handlePublishGrades}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black shadow-md shadow-emerald-950/30 transition cursor-pointer active:scale-95"
          >
            <Send className="w-4 h-4" />
            <span>Publish Grades to Portal</span>
          </button>
        </div>
      </div>

      {/* ── Course Switcher & Action Bar ── */}
      <div
        className={`rounded-2xl border p-5 space-y-4 shadow-sm transition ${
          isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <label className={`block text-xs font-extrabold uppercase tracking-wider mb-2 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              Select Semester 4 Course to Grade
            </label>
            <div className="flex flex-wrap gap-2">
              {Object.values(rosters).map((c) => {
                const isSelected = c.code === activeCourseCode;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setActiveCourseCode(c.code)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer border ${
                      isSelected
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/30"
                        : isDarkMode
                        ? "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <span className="font-extrabold">{c.code}</span>
                    <span className={`hidden sm:inline ${isSelected ? "text-indigo-100" : isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                      {c.name.split("&")[0].trim()}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                        isSelected
                          ? "bg-indigo-500 text-white"
                          : isDarkMode
                          ? "bg-slate-700 text-slate-300"
                          : "bg-white text-slate-600 border border-slate-200"
                      }`}
                    >
                      {c.credits} Cr
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Faculty Power Actions */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-end no-print">
            <button
              type="button"
              onClick={handleApplyGraceCurve}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
                isDarkMode
                  ? "bg-amber-950/40 text-amber-300 border-amber-800 hover:bg-amber-900/40"
                  : "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
              }`}
              title="Add +2 grace marks to End-Sem (capped at 60) for all students"
            >
              <Wand2 className="w-3.5 h-3.5 text-amber-500" />
              <span>+2 Grace Curve</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
                isDarkMode
                  ? "bg-indigo-950/40 text-indigo-300 border-indigo-800 hover:bg-indigo-900/40"
                  : "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Student</span>
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
                isDarkMode
                  ? "bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={handleResetCourseMarks}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                isDarkMode
                  ? "bg-slate-800 text-slate-400 border-slate-700 hover:text-rose-400 hover:bg-rose-950/30"
                  : "bg-white text-slate-500 border-slate-200 hover:text-rose-600 hover:bg-rose-50"
              }`}
              title="Reset sample marks to baseline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Active Course Metadata Strip */}
        <div
          className={`pt-3 border-t flex flex-wrap items-center justify-between gap-3 text-xs ${
            isDarkMode ? "border-slate-800 text-slate-400" : "border-slate-100 text-slate-600"
          }`}
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <span>
              <strong className={isDarkMode ? "text-slate-200" : "text-slate-900"}>Course:</strong> {activeCourse.code} — {activeCourse.name}
            </span>
            <span>
              <strong className={isDarkMode ? "text-slate-200" : "text-slate-900"}>Instructor:</strong> {activeCourse.faculty}
            </span>
            <span>
              <strong className={isDarkMode ? "text-slate-200" : "text-slate-900"}>Weightage:</strong> {activeCourse.credits} Credits (40 Internal + 60 External)
            </span>
          </div>
          <span className="text-indigo-400 font-bold">Section: {activeCourse.section}</span>
        </div>
      </div>

      {/* ── 4 Faculty Class Analytics KPI Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1: Class Total Average */}
        <div
          className={`rounded-2xl p-5 border shadow-sm flex flex-col justify-between transition ${
            isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Class Average (100M)</p>
              <h3 className={`text-3xl font-black mt-1.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                {kpi.avgTotal}{" "}
                <span className={`text-sm font-semibold ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>/ 100</span>
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-500 flex items-center justify-center border border-indigo-100 dark:border-indigo-800">
              <BarChart3 className="w-5 h-5" />
            </div>
          </div>
          <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
            <span className="text-slate-400 font-medium">Mean Grade Point</span>
            <span className="font-extrabold text-indigo-400">{kpi.avgGP} GP</span>
          </div>
        </div>

        {/* KPI 2: Internal Continuous Eval Average */}
        <div
          className={`rounded-2xl p-5 border shadow-sm flex flex-col justify-between transition ${
            isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Internal Avg (40M)</p>
              <h3 className={`text-3xl font-black mt-1.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                {kpi.avgInt}{" "}
                <span className={`text-sm font-semibold ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>/ 40</span>
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-400 flex items-center justify-center border border-violet-100 dark:border-violet-800">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
            <span className="text-slate-400 font-medium">End-Sem Avg (60M)</span>
            <span className="font-extrabold text-emerald-400">{kpi.avgExt} / 60</span>
          </div>
        </div>

        {/* KPI 3: Pass Rate & Distinctions */}
        <div
          className={`rounded-2xl p-5 border shadow-sm flex flex-col justify-between transition ${
            isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Class Pass Rate</p>
              <h3 className="text-3xl font-black text-emerald-500 mt-1.5">{kpi.passRate}%</h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-800">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
            <span className="text-slate-400 font-medium">Distinction (O / A+)</span>
            <span className={`font-extrabold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
              {kpi.distinctions} of {kpi.totalStudents} Students
            </span>
          </div>
        </div>

        {/* KPI 4: Synced Student Snapshot */}
        <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 rounded-2xl p-5 text-white shadow-md flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-indigo-100 text-[11px] font-bold uppercase tracking-wider">
                Synced Student ({syncedStudentRow.id})
              </p>
              <h3 className="text-2xl font-black mt-1">
                {syncedStudentRow.grandTotal} / 100 ({syncedStudentRow.gradeInfo.letter})
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-white/20 border border-white/15">
              {syncedStudentRow.name.split(" ")[0]}
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-indigo-100">
            <span>Live Sem 4 SGPA / CGPA:</span>
            <span className="font-black text-white">
              {sem4Stats.sgpa.toFixed(2)} / {academicSummary.cgpa.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* ── Live Grade Distribution Histogram ── */}
      <div
        className={`rounded-2xl border p-5 shadow-sm transition ${
          isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className={`text-sm font-black uppercase tracking-wider ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              Live Course Grade Distribution
            </h3>
            <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              Automatically updates as you type student internal or external marks below
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Published &amp; Live Synced</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {Object.entries(gradeCounts).map(([letter, count]) => {
            const total = enrichedRoster.length || 1;
            const pct = Math.round((count / total) * 100);
            const colorClass =
              letter === "O"
                ? "bg-emerald-500"
                : letter === "A+"
                ? "bg-teal-500"
                : letter === "A"
                ? "bg-blue-500"
                : letter === "B+"
                ? "bg-indigo-500"
                : letter === "B"
                ? "bg-amber-500"
                : letter === "C"
                ? "bg-orange-500"
                : letter === "P"
                ? "bg-slate-500"
                : "bg-rose-500";

            return (
              <div
                key={letter}
                className={`p-3 rounded-xl border flex flex-col justify-between ${
                  isDarkMode ? "bg-slate-800/60 border-slate-700/80" : "bg-slate-50 border-slate-200/80"
                }`}
              >
                <div className={`flex items-center justify-between text-xs font-extrabold mb-1.5 ${isDarkMode ? "text-slate-200" : "text-slate-700"}`}>
                  <span>Grade {letter}</span>
                  <span className={`px-1.5 py-0.5 rounded border ${isDarkMode ? "bg-slate-700 border-slate-600 text-white" : "bg-white border-slate-200 text-slate-900"}`}>
                    {count}
                  </span>
                </div>
                <div className={`w-full h-2 rounded-full overflow-hidden my-1 ${isDarkMode ? "bg-slate-700" : "bg-slate-200"}`}>
                  <div className={`h-full ${colorClass} rounded-full transition-all duration-300`} style={{ width: `${pct}%` }}></div>
                </div>
                <span className="text-[10px] font-semibold text-slate-400 text-right">{pct}% of class</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Interactive Student Marking Spreadsheet Table ── */}
      <div
        className={`rounded-2xl border shadow-sm overflow-hidden transition ${
          isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        {/* Table Filter & Search Header */}
        <div
          className={`p-4 sm:px-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-3 ${
            isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50/70 border-slate-200"
          }`}
        >
          <div>
            <h3 className={`text-base font-extrabold flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              <span>Student Roster &amp; Component-Wise Marks Entry</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/20">
                {filteredRoster.length} Students
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Edit any cell directly. Values automatically clamp to component maximums (15, 15, 5, 5, and 60).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 no-print">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search name or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`pl-9 pr-3 py-1.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 w-48 sm:w-56 ${
                  isDarkMode
                    ? "bg-slate-800 border-slate-700 text-white placeholder-slate-500"
                    : "bg-white border-slate-200 text-slate-800 placeholder-slate-400"
                }`}
              />
            </div>

            {/* Filter Dropdown */}
            <select
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value as any)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${
                isDarkMode ? "bg-slate-800 border-slate-700 text-slate-200" : "bg-white border-slate-200 text-slate-700"
              }`}
            >
              <option value="all">All Students</option>
              <option value="distinction">Distinction (O &amp; A+)</option>
              <option value="pass">Passed (≥ 40M)</option>
              <option value="fail">At-Risk / Fail (&lt; 40M)</option>
            </select>
          </div>
        </div>

        {/* Gradebook Spreadsheet Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${
                  isDarkMode
                    ? "bg-slate-800/80 border-slate-700 text-slate-400"
                    : "bg-slate-100/80 border-slate-200 text-slate-600"
                }`}
              >
                <th className="py-3.5 px-4 min-w-[200px]">Student Name &amp; Roll ID</th>
                <th className="py-3.5 px-2.5 text-center bg-indigo-50/20 border-l border-slate-200 dark:border-slate-700">
                  Mid-Term 1
                  <span className="block text-[10px] font-semibold text-indigo-400">Max 15</span>
                </th>
                <th className="py-3.5 px-2.5 text-center bg-indigo-50/20">
                  Mid-Term 2
                  <span className="block text-[10px] font-semibold text-indigo-400">Max 15</span>
                </th>
                <th className="py-3.5 px-2.5 text-center bg-indigo-50/20">
                  Assign / Proj
                  <span className="block text-[10px] font-semibold text-indigo-400">Max 5</span>
                </th>
                <th className="py-3.5 px-2.5 text-center bg-indigo-50/20 border-r border-slate-200 dark:border-slate-700">
                  Lab / Quiz
                  <span className="block text-[10px] font-semibold text-indigo-400">Max 5</span>
                </th>
                <th className="py-3.5 px-3.5 text-center bg-indigo-500/10 border-r border-slate-200 dark:border-slate-700 min-w-[125px]">
                  Internal Total
                  <span className="block text-[10px] font-bold text-indigo-400">Out of 40</span>
                </th>
                <th className="py-3.5 px-3 text-center bg-emerald-500/10 border-r border-slate-200 dark:border-slate-700">
                  End-Sem Exam
                  <span className="block text-[10px] font-bold text-emerald-400">Max 60</span>
                </th>
                <th className="py-3.5 px-3.5 text-center min-w-[100px]">
                  Grand Total
                  <span className="block text-[10px] font-semibold text-slate-400">Out of 100</span>
                </th>
                <th className="py-3.5 px-3.5 text-center min-w-[110px]">Letter Grade</th>
                <th className="py-3.5 px-3.5 text-center">Credit Pts</th>
              </tr>
            </thead>
            <tbody className={`divide-y text-sm ${isDarkMode ? "divide-slate-800" : "divide-slate-200"}`}>
              {filteredRoster.map((stu) => {
                const intPct = Math.min(100, Math.round((stu.intTotal / 40) * 100));
                const highlightRow = stu.isPrimaryStudent
                  ? isDarkMode
                    ? "bg-indigo-950/30 hover:bg-indigo-950/50"
                    : "bg-indigo-50/50 hover:bg-indigo-50/80"
                  : isDarkMode
                  ? "hover:bg-slate-800/40"
                  : "hover:bg-slate-50/90";

                return (
                  <tr key={stu.id} className={`${highlightRow} transition`}>
                    {/* Student Identity */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-8 h-8 rounded-lg font-extrabold text-xs flex items-center justify-center shrink-0 ${
                            stu.isPrimaryStudent
                              ? "bg-indigo-600 text-white"
                              : isDarkMode
                              ? "bg-slate-800 text-slate-300"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {stu.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className={`font-bold text-xs sm:text-sm ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                              {stu.name}
                            </span>
                            {stu.isPrimaryStudent && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-extrabold bg-indigo-600 text-white">
                                Synced Student
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-semibold text-slate-400">{stu.id}</p>
                        </div>
                      </div>
                    </td>

                    {/* Mid-Term 1 (15) */}
                    <td className="py-3 px-2 text-center border-l border-slate-200 dark:border-slate-800 bg-indigo-50/10">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="15"
                        value={stu.m1}
                        onChange={(e) => handleUpdateMark(stu.id, "m1", e.target.value, 15)}
                        className={`w-16 px-2 py-1.5 text-center font-bold text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                          isDarkMode
                            ? "bg-slate-800 border-slate-700 text-white"
                            : "bg-white border-slate-300 text-slate-900"
                        }`}
                      />
                    </td>

                    {/* Mid-Term 2 (15) */}
                    <td className="py-3 px-2 text-center bg-indigo-50/10">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="15"
                        value={stu.m2}
                        onChange={(e) => handleUpdateMark(stu.id, "m2", e.target.value, 15)}
                        className={`w-16 px-2 py-1.5 text-center font-bold text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                          isDarkMode
                            ? "bg-slate-800 border-slate-700 text-white"
                            : "bg-white border-slate-300 text-slate-900"
                        }`}
                      />
                    </td>

                    {/* Assignment / Project (5) */}
                    <td className="py-3 px-2 text-center bg-indigo-50/10">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="5"
                        value={stu.asg}
                        onChange={(e) => handleUpdateMark(stu.id, "asg", e.target.value, 5)}
                        className={`w-14 px-2 py-1.5 text-center font-bold text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                          isDarkMode
                            ? "bg-slate-800 border-slate-700 text-white"
                            : "bg-white border-slate-300 text-slate-900"
                        }`}
                      />
                    </td>

                    {/* Lab / Quiz (5) */}
                    <td className="py-3 px-2 text-center border-r border-slate-200 dark:border-slate-800 bg-indigo-50/10">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="5"
                        value={stu.lab}
                        onChange={(e) => handleUpdateMark(stu.id, "lab", e.target.value, 5)}
                        className={`w-14 px-2 py-1.5 text-center font-bold text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                          isDarkMode
                            ? "bg-slate-800 border-slate-700 text-white"
                            : "bg-white border-slate-300 text-slate-900"
                        }`}
                      />
                    </td>

                    {/* Auto-Calculated Internal Total (/40) */}
                    <td className="py-3 px-3.5 text-center bg-indigo-500/10 border-r border-slate-200 dark:border-slate-800">
                      <div className="flex flex-col items-center">
                        <span className="font-black text-indigo-400 text-xs sm:text-sm">
                          {stu.intTotal.toFixed(1)} <span className="text-[11px] font-normal text-slate-400">/ 40</span>
                        </span>
                        <div className={`w-20 h-1.5 rounded-full overflow-hidden mt-1 ${isDarkMode ? "bg-slate-800" : "bg-slate-200"}`}>
                          <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${intPct}%` }}></div>
                        </div>
                      </div>
                    </td>

                    {/* Editable End-Sem External (/60) */}
                    <td className="py-3 px-2.5 text-center bg-emerald-500/10 border-r border-slate-200 dark:border-slate-800">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="60"
                        value={stu.ext}
                        onChange={(e) => handleUpdateMark(stu.id, "ext", e.target.value, 60)}
                        className={`w-16 px-2 py-1.5 text-center font-bold text-xs rounded-lg border border-emerald-500/40 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                          isDarkMode
                            ? "bg-slate-800 text-emerald-300"
                            : "bg-white text-emerald-900"
                        }`}
                      />
                    </td>

                    {/* Auto-Calculated Grand Total (/100) */}
                    <td className="py-3 px-3.5 text-center">
                      <span className={`text-sm font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                        {stu.grandTotal.toFixed(1)}
                      </span>
                      <span className="block text-[10px] font-semibold text-slate-400">/ 100</span>
                    </td>

                    {/* Auto-Assigned Grade Badge */}
                    <td className="py-3 px-3.5 text-center">
                      <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-xs font-black border ${stu.gradeInfo.badge}`}>
                        {stu.gradeInfo.letter} ({stu.gradeInfo.point})
                      </span>
                    </td>

                    {/* Credit Points */}
                    <td className={`py-3 px-3.5 text-center font-black ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                      {stu.creditPts}
                    </td>
                  </tr>
                );
              })}
            </tbody>

            {/* Table Footer Summary */}
            <tfoot
              className={`font-bold text-xs border-t-2 ${
                isDarkMode ? "bg-slate-800/80 border-slate-700 text-slate-200" : "bg-slate-50 border-slate-200 text-slate-900"
              }`}
            >
              <tr>
                <td className="py-3.5 px-4">Class Averages ({filteredRoster.length} Enrolled)</td>
                <td colSpan={4} className="py-3.5 px-3 text-center text-indigo-400 border-l border-slate-200 dark:border-slate-800">
                  Continuous Internal Evaluation (15 + 15 + 5 + 5 = 40M)
                </td>
                <td className="py-3.5 px-3.5 text-center text-indigo-400 font-extrabold border-x border-slate-200 dark:border-slate-800">
                  {kpi.avgInt} / 40
                </td>
                <td className="py-3.5 px-3 text-center text-emerald-400 font-extrabold border-r border-slate-200 dark:border-slate-800">
                  {kpi.avgExt} / 60
                </td>
                <td className="py-3.5 px-3.5 text-center font-black">
                  {kpi.avgTotal} / 100
                </td>
                <td className="py-3.5 px-3.5 text-center text-indigo-400 font-extrabold">
                  Avg GP: {kpi.avgGP}
                </td>
                <td className="py-3.5 px-3.5 text-center text-emerald-400 font-bold">
                  {kpi.passRate}% Pass
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* ── MODAL: ADD NEW STUDENT TO ROSTER ── */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print animate-fade-in">
          <div
            className={`rounded-2xl max-w-md w-full p-6 shadow-2xl border space-y-5 ${
              isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className={`flex items-center justify-between border-b pb-4 ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center border border-indigo-500/20">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold">Add Student to Course Roster</h3>
                  <p className="text-xs text-slate-400">Enroll student into {activeCourse.code} with initial marks</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStudentSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Student Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kritika Verma"
                    value={newStuName}
                    onChange={(e) => setNewStuName(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">University Roll ID</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 2024CS1089"
                    value={newStuId}
                    onChange={(e) => setNewStuId(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Mid-1 (15)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="15"
                    value={newStuM1}
                    onChange={(e) => setNewStuM1(e.target.value)}
                    required
                    className={`w-full px-2.5 py-2 rounded-xl border text-xs font-bold text-center ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Mid-2 (15)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="15"
                    value={newStuM2}
                    onChange={(e) => setNewStuM2(e.target.value)}
                    required
                    className={`w-full px-2.5 py-2 rounded-xl border text-xs font-bold text-center ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Assign (5)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="5"
                    value={newStuAsg}
                    onChange={(e) => setNewStuAsg(e.target.value)}
                    required
                    className={`w-full px-2.5 py-2 rounded-xl border text-xs font-bold text-center ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Lab/Quiz (5)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="5"
                    value={newStuLab}
                    onChange={(e) => setNewStuLab(e.target.value)}
                    required
                    className={`w-full px-2.5 py-2 rounded-xl border text-xs font-bold text-center ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                    }`}
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] font-bold text-emerald-400 uppercase mb-1">EndSem (60)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="60"
                    value={newStuExt}
                    onChange={(e) => setNewStuExt(e.target.value)}
                    required
                    className={`w-full px-2.5 py-2 rounded-xl border border-emerald-500/40 text-xs font-bold text-center ${
                      isDarkMode ? "bg-slate-800 text-emerald-300" : "bg-emerald-50 text-emerald-900"
                    }`}
                  />
                </div>
              </div>

              <div className={`flex justify-end gap-2 pt-3 border-t ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    isDarkMode ? "bg-slate-800 text-slate-300 hover:bg-slate-700" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md transition cursor-pointer"
                >
                  Enroll &amp; Save Marks
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
