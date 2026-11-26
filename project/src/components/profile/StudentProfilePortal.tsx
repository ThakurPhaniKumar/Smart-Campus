import React, { useState, useEffect } from "react";
import {
  UserCheck,
  GraduationCap,
  Award,
  Phone,
  Mail,
  MapPin,
  RotateCcw,
  Download,
  Printer,
  Edit3,
  ShieldCheck,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Sparkles,
  X,
  ChevronDown,
  IdCard,
  Heart,
  Calendar,
  Layers,
  BookOpen,
  PieChart,
  Home,
  Briefcase,
  FileCode,
  Flame,
  Check,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import {
  loadSavedStudentProfile,
  saveStudentProfile,
  resetStudentProfileToDefault,
  exportProfileToJSON,
} from "@/services/studentProfileService";
import type { StudentProfileRecord } from "@/types/studentProfile.types";
import type { Profile } from "@/types";

interface StudentProfilePortalProps {
  profile?: Profile | null;
  standalone?: boolean;
}

export function StudentProfilePortal({ profile, standalone = false }: StudentProfilePortalProps) {
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  const [student, setStudent] = useState<StudentProfileRecord>(() =>
    loadSavedStudentProfile(profile)
  );

  // Active main navigation tab
  const [activeTab, setActiveTab] = useState<"overview" | "personal" | "address" | "academics" | "entrance">("overview");

  // Modals
  const [showEditModal, setShowEditModal] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Edit form state & tab
  const [formTab, setFormTab] = useState<"basic" | "address" | "ssc" | "entrance">("basic");
  const [formData, setFormData] = useState<StudentProfileRecord>(student);

  // Listen for storage events across tabs
  useEffect(() => {
    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<StudentProfileRecord>;
      if (customEvent.detail) {
        setStudent(customEvent.detail);
      }
    };
    window.addEventListener("student_profile_updated", handleUpdate);
    return () => window.removeEventListener("student_profile_updated", handleUpdate);
  }, []);

  const handleOpenEdit = () => {
    setFormData({ ...student });
    setFormTab("basic");
    setShowEditModal(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    saveStudentProfile(formData);
    setStudent({ ...formData });
    setShowEditModal(false);
    notify("Student profile and entrance records updated successfully!");
  };

  const handleReset = () => {
    const fresh = resetStudentProfileToDefault();
    setStudent(fresh);
    setFormData(fresh);
    setShowResetModal(false);
    notify("Reset record to official Challuri Nanda Kishore extracted values.");
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportJSON = () => {
    exportProfileToJSON(student);
    setShowExportMenu(false);
    notify("Downloaded student profile JSON file.");
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      {/* ── TOP CONTROL & ACTION TOOLBAR ── */}
      <div
        className={`rounded-2xl border p-4 shadow-sm transition-all duration-300 flex flex-col sm:flex-row items-center justify-between gap-4 ${
          isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-lg font-black tracking-tight bg-gradient-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent">
                EduPortal
              </span>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-500/10 text-indigo-400 rounded-full border border-indigo-500/20">
                Official Student File
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              {student.name} • {student.enrolment} • {student.branch}
            </p>
          </div>
        </div>

        {/* Global Toolbar Buttons */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Emergency ID Pass Button */}
          <button
            type="button"
            onClick={() => setShowEmergencyModal(true)}
            className="px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl text-xs font-bold border border-rose-500/30 transition flex items-center space-x-2"
          >
            <IdCard className="w-4 h-4 text-rose-400" />
            <span>Emergency Pass</span>
          </button>

          {/* Edit Record Modal Button */}
          <button
            type="button"
            onClick={handleOpenEdit}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 transition flex items-center space-x-2"
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit Record</span>
          </button>

          {/* Export Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowExportMenu((prev) => !prev)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center space-x-1.5 border ${
                isDarkMode
                  ? "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
              }`}
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            {showExportMenu && (
              <div
                className={`absolute right-0 mt-2 w-48 rounded-2xl shadow-xl py-2 z-50 text-xs border ${
                  isDarkMode
                    ? "bg-slate-900 border-slate-800 text-slate-200"
                    : "bg-white border-slate-100 text-slate-700 shadow-slate-200/50"
                }`}
              >
                <button
                  type="button"
                  onClick={handleExportJSON}
                  className="w-full text-left px-4 py-2.5 hover:bg-indigo-500/10 flex items-center space-x-2 font-medium"
                >
                  <FileCode className="w-4 h-4 text-indigo-400" />
                  <span>Export JSON Data</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowExportMenu(false);
                    handlePrint();
                  }}
                  className="w-full text-left px-4 py-2.5 hover:bg-emerald-500/10 flex items-center space-x-2 font-medium"
                >
                  <Printer className="w-4 h-4 text-emerald-400" />
                  <span>Print Profile Summary</span>
                </button>
              </div>
            )}
          </div>

          {/* Reset to Original Image Record Button */}
          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            title="Reset to Original Document Data"
            className={`p-2 rounded-xl transition text-xs border ${
              isDarkMode
                ? "bg-slate-800 hover:bg-rose-900/30 text-slate-400 hover:text-rose-400 border-slate-700"
                : "bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 border-slate-200"
            }`}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── HERO STUDENT HEADER BANNER ── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 border border-indigo-900/40 p-6 md:p-8 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
          {/* Left Avatar & Identity */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6 text-center sm:text-left">
            {/* Portrait Box */}
            <div className="relative group">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-slate-900 border-4 border-indigo-500/40 shadow-xl overflow-hidden flex items-center justify-center text-indigo-400">
                <div className="flex flex-col items-center">
                  <span className="text-3xl font-black tracking-wider text-indigo-300">
                    {student.name
                      .split(" ")
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 mt-1">CSE UG</span>
                </div>
              </div>
              <span className="absolute -bottom-2 -right-2 px-2.5 py-0.5 bg-emerald-500 text-slate-950 font-black text-[10px] rounded-full border-2 border-slate-900 shadow uppercase tracking-wider">
                ACTIVE
              </span>
            </div>

            {/* Details */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {student.enrolment}
                </span>
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  B.Tech UG (CSE)
                </span>
                <span className="px-2.5 py-0.5 rounded-md text-xs font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  Blood: {student.bloodGroup}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                {student.name}
              </h1>

              <p className="text-sm text-indigo-200 font-medium">
                {student.branch} • Admission Date: {student.admDate}
              </p>

              {/* Quick Contact Chips */}
              <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-slate-300">
                <span className="flex items-center space-x-1.5 bg-slate-900/80 px-3 py-1 rounded-lg border border-slate-700/80">
                  <Phone className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{student.mobile}</span>
                </span>
                <span className="flex items-center space-x-1.5 bg-slate-900/80 px-3 py-1 rounded-lg border border-slate-700/80">
                  <Mail className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{student.email}</span>
                </span>
                <span className="flex items-center space-x-1.5 bg-slate-900/80 px-3 py-1 rounded-lg border border-slate-700/80">
                  <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{student.district}, {student.state}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Quick Performance Metrics Box */}
          <div className="grid grid-cols-2 gap-3 w-full md:w-auto">
            <div className="bg-white/5 backdrop-blur border border-white/10 p-3.5 rounded-2xl text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 block">
                SSC 10th Score
              </span>
              <span className="text-xl font-black text-white">{student.sscPct}%</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {student.sscObtainedMarks} / {student.sscMaxMarks} Grade
              </span>
            </div>
            <div className="bg-white/5 backdrop-blur border border-white/10 p-3.5 rounded-2xl text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 block">
                10+2 Intermediate
              </span>
              <span className="text-xl font-black text-amber-300">{student.interPct}%</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {student.interObtainedMarks} / {student.interMaxMarks} Marks
              </span>
            </div>
            <div className="bg-white/5 backdrop-blur border border-white/10 p-3.5 rounded-2xl text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 block">
                TS EAMCET 2023
              </span>
              <span className="text-xl font-black text-emerald-400">
                #{student.emcetRank.toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                HT: {student.emcetHt}
              </span>
            </div>
            <div className="bg-white/5 backdrop-blur border border-white/10 p-3.5 rounded-2xl text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 block">
                JEE Main NTA %
              </span>
              <span className="text-xl font-black text-purple-300">{student.jeePct}%</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                AIR #{student.jeeAir.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── 5 MAIN BODY NAVIGATION TABS ── */}
      <div
        className={`rounded-2xl border shadow-sm transition overflow-x-auto ${
          isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <nav className="flex items-center space-x-2 sm:space-x-4 p-2 min-w-max">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition ${
              activeTab === "overview"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/25"
                : isDarkMode
                ? "text-slate-400 hover:text-white hover:bg-slate-800/60"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <PieChart className="w-4 h-4" />
            <span>Overview Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("personal")}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition ${
              activeTab === "personal"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/25"
                : isDarkMode
                ? "text-slate-400 hover:text-white hover:bg-slate-800/60"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Personal & Admission</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("address")}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition ${
              activeTab === "address"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/25"
                : isDarkMode
                ? "text-slate-400 hover:text-white hover:bg-slate-800/60"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Contact & Address</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("academics")}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition ${
              activeTab === "academics"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/25"
                : isDarkMode
                ? "text-slate-400 hover:text-white hover:bg-slate-800/60"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>10th SSC & 10+2 Inter</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("entrance")}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition ${
              activeTab === "entrance"
                ? "bg-gradient-to-r from-amber-500 to-indigo-600 text-white shadow-md shadow-indigo-500/25"
                : isDarkMode
                ? "text-amber-400 hover:text-white hover:bg-slate-800/60"
                : "text-amber-600 hover:text-amber-900 hover:bg-amber-50"
            }`}
          >
            <Award className="w-4 h-4 text-amber-400" />
            <span>Entrance Examinations Hub</span>
          </button>
        </nav>
      </div>

      {/* ── TAB 1: OVERVIEW DASHBOARD ── */}
      {activeTab === "overview" && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Parents & Family Details Card */}
            <div
              className={`p-6 rounded-3xl border shadow-sm space-y-4 ${
                isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
                <h3 className="font-extrabold text-sm flex items-center">
                  <Heart className="w-4 h-4 mr-2 text-indigo-400" />
                  Parents & Family Details
                </h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase">
                  Family Background
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div
                  className={`p-3 rounded-2xl ${
                    isDarkMode ? "bg-slate-800/60" : "bg-slate-50"
                  }`}
                >
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">
                    Father Name
                  </span>
                  <span className="font-bold text-sm block mt-0.5">
                    {student.fatherName}
                  </span>
                  <div className="mt-1 text-slate-400 flex justify-between">
                    <span>
                      Occupation:{" "}
                      <strong className={isDarkMode ? "text-slate-200" : "text-slate-700"}>
                        {student.fatherOcc}
                      </strong>
                    </span>
                    <span>
                      Mobile:{" "}
                      <strong className="text-indigo-400 font-bold">
                        {student.fatherMobile}
                      </strong>
                    </span>
                  </div>
                </div>

                <div
                  className={`p-3 rounded-2xl ${
                    isDarkMode ? "bg-slate-800/60" : "bg-slate-50"
                  }`}
                >
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">
                    Mother Name
                  </span>
                  <span className="font-bold text-sm block mt-0.5">
                    {student.motherName}
                  </span>
                  <div className="mt-1 text-slate-400 flex justify-between">
                    <span>
                      Occupation:{" "}
                      <strong className={isDarkMode ? "text-slate-200" : "text-slate-700"}>
                        {student.motherOcc}
                      </strong>
                    </span>
                    <span>
                      Mobile:{" "}
                      <strong className="text-slate-400 font-bold">
                        {student.motherMobile === "0" ? "Not Registered" : student.motherMobile}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Government & Identity IDs Card */}
            <div
              className={`p-6 rounded-3xl border shadow-sm space-y-4 ${
                isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
                <h3 className="font-extrabold text-sm flex items-center">
                  <ShieldCheck className="w-4 h-4 mr-2 text-emerald-400" />
                  Government & Identity IDs
                </h3>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  VERIFIED
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div
                  className={`flex justify-between items-center p-3 rounded-xl ${
                    isDarkMode ? "bg-slate-800/60" : "bg-slate-50"
                  }`}
                >
                  <span className="text-slate-400 font-medium">APAAR ID:</span>
                  <span className="font-mono font-bold text-slate-100">{student.apaar}</span>
                </div>
                <div
                  className={`flex justify-between items-center p-3 rounded-xl ${
                    isDarkMode ? "bg-slate-800/60" : "bg-slate-50"
                  }`}
                >
                  <span className="text-slate-400 font-medium">Aadhar Number:</span>
                  <span className="font-mono font-bold text-slate-100">{student.aadhar}</span>
                </div>
                <div
                  className={`flex justify-between items-center p-3 rounded-xl ${
                    isDarkMode ? "bg-slate-800/60" : "bg-slate-50"
                  }`}
                >
                  <span className="text-slate-400 font-medium">Admission Quota:</span>
                  <span className="font-bold text-indigo-400">
                    {student.admQuota} ({student.admType})
                  </span>
                </div>
                <div
                  className={`flex justify-between items-center p-3 rounded-xl ${
                    isDarkMode ? "bg-slate-800/60" : "bg-slate-50"
                  }`}
                >
                  <span className="text-slate-400 font-medium">Stay At:</span>
                  <span className="font-bold text-slate-100">{student.stayAt}</span>
                </div>
              </div>
            </div>

            {/* CET & Entrance Quick Overview Card */}
            <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-violet-950 p-6 rounded-3xl text-white shadow-lg space-y-4 border border-indigo-800/50">
              <div className="flex items-center justify-between border-b border-indigo-800/60 pb-3">
                <h3 className="font-extrabold text-white text-sm flex items-center">
                  <Award className="w-4 h-4 mr-2 text-amber-400" />
                  Entrance Exam Summary
                </h3>
                <span className="text-[10px] font-bold text-indigo-300">2023 Season</span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-white/10 rounded-2xl flex justify-between items-center">
                  <div>
                    <span className="text-indigo-200 text-[10px] uppercase font-bold block">
                      TS EAMCET 2023
                    </span>
                    <span className="text-xs font-mono">HT: {student.emcetHt}</span>
                  </div>
                  <span className="text-base font-black text-emerald-300">
                    Rank #{student.emcetRank.toLocaleString()}
                  </span>
                </div>

                <div className="p-3 bg-white/10 rounded-2xl flex justify-between items-center">
                  <div>
                    <span className="text-indigo-200 text-[10px] uppercase font-bold block">
                      JEE Main 2023
                    </span>
                    <span className="text-xs font-mono">App: {student.jeeApp}</span>
                  </div>
                  <span className="text-base font-black text-purple-300">
                    {student.jeePct}%ile
                  </span>
                </div>

                <div className="p-3 bg-white/10 rounded-2xl flex justify-between items-center">
                  <div>
                    <span className="text-indigo-200 text-[10px] uppercase font-bold block">
                      JEE Advanced
                    </span>
                    <span className="text-xs font-mono">Roll: {student.jeeAdvRoll}</span>
                  </div>
                  <span className="text-xs font-bold text-amber-300 bg-amber-500/20 px-2 py-1 rounded-lg border border-amber-500/30">
                    Qualified (#{student.jeeAdvAir.toLocaleString()})
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Complete Registered Residence Banner */}
          <div
            className={`p-6 rounded-3xl border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
              isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-wider block">
                Official Registered Residence
              </span>
              <h3 className="text-base font-bold text-slate-100 leading-snug">
                House No: {student.house}, {student.street}, {student.village},{" "}
                {student.mandal}, {student.district}, {student.state} - {student.pin}
              </h3>
              <p className="text-xs text-slate-400">
                Identical for both Local Contact Address & Permanent Home Address
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("address")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 border ${
                isDarkMode
                  ? "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
              }`}
            >
              View Address Cards
            </button>
          </div>
        </div>
      )}

      {/* ── TAB 2: PERSONAL & ADMISSION DETAILS ── */}
      {activeTab === "personal" && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Student Basic Information */}
            <div
              className={`p-6 rounded-3xl border shadow-sm space-y-4 ${
                isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <h3 className="font-extrabold text-base border-b border-slate-700/50 pb-3 flex items-center">
                <UserCheck className="w-5 h-5 text-indigo-400 mr-2" />
                Student Basic Information
              </h3>

              <div className="grid grid-cols-2 gap-3.5 text-xs">
                <div className={`p-3 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Enrolment Number</span>
                  <span className="font-mono font-bold text-sm text-slate-100">{student.enrolment}</span>
                </div>
                <div className={`p-3 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Student Name (as per SSC)</span>
                  <span className="font-bold text-sm text-slate-100">{student.name}</span>
                </div>
                <div className={`p-3 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Father Name</span>
                  <span className="font-bold text-slate-100">{student.fatherName}</span>
                </div>
                <div className={`p-3 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Mother Name</span>
                  <span className="font-bold text-slate-100">{student.motherName}</span>
                </div>
                <div className={`p-3 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Degree</span>
                  <span className="font-bold text-indigo-400">{student.degree} (B.Tech)</span>
                </div>
                <div className={`p-3 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Branch & Specialization</span>
                  <span className="font-bold text-slate-100">{student.branch}</span>
                </div>
                <div className={`p-3 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Date of Birth</span>
                  <span className="font-bold text-slate-100">{student.dob}</span>
                </div>
                <div className={`p-3 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Gender & Blood Group</span>
                  <span className="font-bold text-slate-100">{student.gender} • <strong className="text-rose-400">{student.bloodGroup}</strong></span>
                </div>
              </div>
            </div>

            {/* Student Admission Information */}
            <div
              className={`p-6 rounded-3xl border shadow-sm space-y-4 ${
                isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <h3 className="font-extrabold text-base border-b border-slate-700/50 pb-3 flex items-center">
                <FileText className="w-5 h-5 text-emerald-400 mr-2" />
                Student Admission Information
              </h3>

              <div className="grid grid-cols-2 gap-3.5 text-xs">
                <div className={`p-3 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Admission Form No</span>
                  <span className="font-mono font-bold text-slate-100">{student.admFormNo}</span>
                </div>
                <div className={`p-3 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Date of Admission</span>
                  <span className="font-bold text-slate-100">{student.admDate}</span>
                </div>
                <div className={`p-3 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Admission Category</span>
                  <span className="font-bold text-slate-100">{student.admCategory}</span>
                </div>
                <div className={`p-3 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Admission Type & Quota</span>
                  <span className="font-bold text-indigo-400">{student.admType} ({student.admQuota} Quota)</span>
                </div>
                <div className={`p-3 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Stay At</span>
                  <span className="font-bold text-slate-100">{student.stayAt}</span>
                </div>
                <div className={`p-3 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Identification Marks</span>
                  <span className="font-semibold text-slate-200">1. {student.idMark1}<br />2. {student.idMark2}</span>
                </div>
              </div>
            </div>

            {/* Category, Caste & Income Certificate Verification */}
            <div
              className={`p-6 rounded-3xl border shadow-sm space-y-4 md:col-span-2 ${
                isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <h3 className="font-extrabold text-base border-b border-slate-700/50 pb-3 flex items-center">
                <Award className="w-5 h-5 text-amber-400 mr-2" />
                Category, Caste & Income Certificate Verification
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Religion & Minority</span>
                  <span className="font-bold text-slate-100">{student.religion} (Minority: {student.minority})</span>
                </div>
                <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Caste & Category</span>
                  <span className="font-bold text-slate-100">{student.caste} ({student.casteName})</span>
                </div>
                <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Caste Certificate No</span>
                  <span className="font-mono font-bold text-indigo-400">{student.casteCertNo}</span>
                </div>
                <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Annual Family Income</span>
                  <span className="font-bold text-emerald-400">₹{parseInt(student.income || "0", 10).toLocaleString("en-IN")}</span>
                </div>
                <div className={`p-3.5 rounded-2xl border sm:col-span-2 ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Income Certificate Number</span>
                  <span className="font-mono font-bold text-slate-100">{student.incomeCertNo}</span>
                </div>
                <div className={`p-3.5 rounded-2xl border sm:col-span-2 ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Physically Handicapped (PWD)</span>
                  <span className="font-bold text-slate-100">{student.pwd}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 3: CONTACT & ADDRESS ── */}
      {activeTab === "address" && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Contact Address Card */}
            <div
              className={`p-6 rounded-3xl border shadow-sm space-y-4 ${
                isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
                <h3 className="font-extrabold text-base flex items-center">
                  <Home className="w-5 h-5 text-indigo-400 mr-2" />
                  Contact Address
                </h3>
                <span className="text-[10px] font-bold bg-indigo-500/10 text-indigo-400 px-2.5 py-1 rounded-full border border-indigo-500/20">
                  CURRENT
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className={`p-3 rounded-xl ${isDarkMode ? "bg-slate-800/50" : "bg-slate-50"}`}>
                    <span className="text-slate-400 font-bold text-[10px] block">State</span>
                    <span className="font-bold text-slate-100">{student.state}</span>
                  </div>
                  <div className={`p-3 rounded-xl ${isDarkMode ? "bg-slate-800/50" : "bg-slate-50"}`}>
                    <span className="text-slate-400 font-bold text-[10px] block">District</span>
                    <span className="font-bold text-slate-100">{student.district}</span>
                  </div>
                  <div className={`p-3 rounded-xl ${isDarkMode ? "bg-slate-800/50" : "bg-slate-50"}`}>
                    <span className="text-slate-400 font-bold text-[10px] block">Mandal</span>
                    <span className="font-bold text-slate-100">{student.mandal}</span>
                  </div>
                  <div className={`p-3 rounded-xl ${isDarkMode ? "bg-slate-800/50" : "bg-slate-50"}`}>
                    <span className="text-slate-400 font-bold text-[10px] block">Village</span>
                    <span className="font-bold text-slate-100">{student.village}</span>
                  </div>
                </div>

                <div className={`p-3 rounded-xl ${isDarkMode ? "bg-slate-800/50" : "bg-slate-50"}`}>
                  <span className="text-slate-400 font-bold text-[10px] block">Street</span>
                  <span className="font-bold text-slate-100">{student.street}</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className={`p-3 rounded-xl ${isDarkMode ? "bg-slate-800/50" : "bg-slate-50"}`}>
                    <span className="text-slate-400 font-bold text-[10px] block">House Number</span>
                    <span className="font-bold text-slate-100">{student.house}</span>
                  </div>
                  <div className={`p-3 rounded-xl ${isDarkMode ? "bg-slate-800/50" : "bg-slate-50"}`}>
                    <span className="text-slate-400 font-bold text-[10px] block">Pincode</span>
                    <span className="font-mono font-bold text-indigo-400">{student.pin}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Permanent Address Card */}
            <div
              className={`p-6 rounded-3xl border shadow-sm space-y-4 ${
                isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
                <h3 className="font-extrabold text-base flex items-center">
                  <MapPin className="w-5 h-5 text-emerald-400 mr-2" />
                  Permanent Address
                </h3>
                <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-500/20">
                  PERMANENT
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className={`p-3 rounded-xl ${isDarkMode ? "bg-slate-800/50" : "bg-slate-50"}`}>
                    <span className="text-slate-400 font-bold text-[10px] block">State</span>
                    <span className="font-bold text-slate-100">{student.state}</span>
                  </div>
                  <div className={`p-3 rounded-xl ${isDarkMode ? "bg-slate-800/50" : "bg-slate-50"}`}>
                    <span className="text-slate-400 font-bold text-[10px] block">District</span>
                    <span className="font-bold text-slate-100">{student.district}</span>
                  </div>
                  <div className={`p-3 rounded-xl ${isDarkMode ? "bg-slate-800/50" : "bg-slate-50"}`}>
                    <span className="text-slate-400 font-bold text-[10px] block">Mandal</span>
                    <span className="font-bold text-slate-100">{student.mandal}</span>
                  </div>
                  <div className={`p-3 rounded-xl ${isDarkMode ? "bg-slate-800/50" : "bg-slate-50"}`}>
                    <span className="text-slate-400 font-bold text-[10px] block">Village</span>
                    <span className="font-bold text-slate-100">{student.village}</span>
                  </div>
                </div>

                <div className={`p-3 rounded-xl ${isDarkMode ? "bg-slate-800/50" : "bg-slate-50"}`}>
                  <span className="text-slate-400 font-bold text-[10px] block">Street</span>
                  <span className="font-bold text-slate-100">{student.street}</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className={`p-3 rounded-xl ${isDarkMode ? "bg-slate-800/50" : "bg-slate-50"}`}>
                    <span className="text-slate-400 font-bold text-[10px] block">House Number</span>
                    <span className="font-bold text-slate-100">{student.house}</span>
                  </div>
                  <div className={`p-3 rounded-xl ${isDarkMode ? "bg-slate-800/50" : "bg-slate-50"}`}>
                    <span className="text-slate-400 font-bold text-[10px] block">Pincode</span>
                    <span className="font-mono font-bold text-emerald-400">{student.pin}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 4: 10TH & 12TH ACADEMIC QUALIFICATIONS ── */}
      {activeTab === "academics" && (
        <div className="space-y-6 animate-fade-in">
          {/* SSC 10th Card */}
          <div
            className={`p-6 rounded-3xl border shadow-sm space-y-4 ${
              isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center font-bold text-base">
                  10
                </div>
                <div>
                  <h3 className="font-extrabold text-base leading-tight">SSC (10th Standard) Details</h3>
                  <p className="text-xs text-slate-400">{student.sscBoard}</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 font-extrabold text-xs rounded-full border border-emerald-500/20">
                100% PERFECT SCORE
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">Hall Ticket Number</span>
                <span className="font-mono font-bold text-sm text-slate-100">{student.sscHt}</span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">Board of Study</span>
                <span className="font-bold text-slate-100">{student.sscBoard}</span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">School Name</span>
                <span className="font-bold text-slate-100">{student.sscSchool}</span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">School Address</span>
                <span className="font-semibold text-slate-200">{student.sscAddress}</span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">Year of Pass</span>
                <span className="font-bold text-slate-100">{student.sscYear}</span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">Obtained / Max Grade</span>
                <span className="font-bold text-emerald-400 text-sm">{student.sscObtainedMarks} / {student.sscMaxMarks} Grade</span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">Percentage / GPA</span>
                <span className="font-bold text-emerald-400 text-sm">{student.sscPct}%</span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">Medium & Pass Type</span>
                <span className="font-bold text-slate-100">{student.sscMedium} • {student.sscPassType}</span>
              </div>
            </div>
          </div>

          {/* 10+2 Intermediate Card */}
          <div
            className={`p-6 rounded-3xl border shadow-sm space-y-4 ${
              isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center font-bold text-base">
                  12
                </div>
                <div>
                  <h3 className="font-extrabold text-base leading-tight">10+2 Details (Intermediate MPC)</h3>
                  <p className="text-xs text-slate-400">{student.interBoard}</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 font-extrabold text-xs rounded-full border border-indigo-500/20">
                82.2% AGGREGATE
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">10+2 Hall Ticket Number</span>
                <span className="font-mono font-bold text-sm text-slate-100">{student.interHt}</span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">Board 10+2</span>
                <span className="font-bold text-slate-100">{student.interBoard}</span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">College Name</span>
                <span className="font-bold text-slate-100">{student.interCollege}</span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">College Address</span>
                <span className="font-semibold text-slate-200">{student.interAddress}</span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">Group / Branch</span>
                <span className="font-bold text-indigo-400">{student.interGroup} (Maths, Physics, Chem)</span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">Year of Pass</span>
                <span className="font-bold text-slate-100">{student.interYear}</span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">Obtained Marks</span>
                <span className="font-bold text-slate-100 text-sm">{student.interObtainedMarks} / {student.interMaxMarks} Marks</span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
                <span className="text-slate-400 font-bold uppercase text-[10px] block">Percentage & Pass Type</span>
                <span className="font-bold text-indigo-400 text-sm">{student.interPct}% • {student.interPassType}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 5: ENTRANCE EXAMINATIONS HUB ── */}
      {activeTab === "entrance" && (
        <div className="space-y-6 animate-fade-in">
          <div>
            <h2 className="text-xl font-black text-slate-100">Entrance Examinations Performance Hub</h2>
            <p className="text-xs text-slate-400">
              Verified scorecards for TS EAMCET, JEE Main, JEE Advanced and Engineering Entrance Exams
            </p>
          </div>

          {/* TS EAMCET CARD */}
          <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 p-6 rounded-3xl text-white shadow-xl border border-emerald-800/50 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-emerald-800/60 pb-4 gap-2">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-2xl border border-emerald-500/30">
                  <Award className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 block">
                    ENGINEERING ENTRANCE TEST
                  </span>
                  <h3 className="text-lg font-black text-white">TS EAMCET 2023 (Telangana State CET)</h3>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-xs font-mono font-bold text-emerald-300 block">
                  Hall Ticket: {student.emcetHt}
                </span>
                <span className="text-xs text-slate-300">Exam Year: {student.emcetYear}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="bg-white/10 backdrop-blur p-4 rounded-2xl border border-white/10 text-center">
                <span className="text-emerald-200 font-bold uppercase text-[10px] block">TS EAMCET Rank</span>
                <span className="text-2xl font-black text-emerald-300">
                  #{student.emcetRank.toLocaleString()}
                </span>
              </div>
              <div className="bg-white/10 backdrop-blur p-4 rounded-2xl border border-white/10 text-center">
                <span className="text-emerald-200 font-bold uppercase text-[10px] block">Total Score (/160)</span>
                <span className="text-2xl font-black text-white">{student.emcetMarks}</span>
              </div>
              <div className="bg-white/10 backdrop-blur p-4 rounded-2xl border border-white/10 text-center">
                <span className="text-emerald-200 font-bold uppercase text-[10px] block">Category Rank</span>
                <span className="text-sm font-bold text-slate-200 mt-1 block">{student.emcetCatRank}</span>
              </div>
              <div className="bg-white/10 backdrop-blur p-4 rounded-2xl border border-white/10 text-center">
                <span className="text-emerald-200 font-bold uppercase text-[10px] block">IPE Weightage</span>
                <span className="text-sm font-bold text-slate-200 mt-1 block">{student.emcetIpe}%</span>
              </div>
            </div>

            {/* Subject Breakdown */}
            <div className="space-y-2 text-xs">
              <span className="font-bold text-emerald-300 uppercase tracking-wider text-[11px]">
                Subject Breakdown (/160)
              </span>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                  <span className="text-slate-300 text-[10px] block">Mathematics (/80)</span>
                  <span className="text-base font-extrabold text-emerald-300">{student.emcetMath} Marks</span>
                </div>
                <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                  <span className="text-slate-300 text-[10px] block">Physics (/40)</span>
                  <span className="text-base font-extrabold text-emerald-300">{student.emcetPhys} Marks</span>
                </div>
                <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                  <span className="text-slate-300 text-[10px] block">Chemistry (/40)</span>
                  <span className="text-base font-extrabold text-emerald-300">{student.emcetChem} Marks</span>
                </div>
              </div>
            </div>
          </div>

          {/* JEE MAIN CARD */}
          <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 p-6 rounded-3xl text-white shadow-xl border border-indigo-800/50 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-indigo-800/60 pb-4 gap-2">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-2xl border border-indigo-500/30">
                  <Sparkles className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-400 block">
                    NATIONAL TESTING AGENCY (NTA)
                  </span>
                  <h3 className="text-lg font-black text-white">JEE Main 2023 Examination</h3>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-xs font-mono font-bold text-indigo-300 block">
                  App No: {student.jeeApp}
                </span>
                <span className="text-xs text-slate-300">{student.jeeSession}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="bg-white/10 backdrop-blur p-4 rounded-2xl border border-white/10 text-center">
                <span className="text-indigo-200 font-bold uppercase text-[10px] block">NTA Percentile</span>
                <span className="text-2xl font-black text-indigo-300">{student.jeePct}%</span>
              </div>
              <div className="bg-white/10 backdrop-blur p-4 rounded-2xl border border-white/10 text-center">
                <span className="text-indigo-200 font-bold uppercase text-[10px] block">All India Rank (AIR)</span>
                <span className="text-2xl font-black text-white">#{student.jeeAir.toLocaleString()}</span>
              </div>
              <div className="bg-white/10 backdrop-blur p-4 rounded-2xl border border-white/10 text-center">
                <span className="text-indigo-200 font-bold uppercase text-[10px] block">Category Rank</span>
                <span className="text-sm font-bold text-slate-200 mt-1 block">{student.jeeCatRank}</span>
              </div>
              <div className="bg-white/10 backdrop-blur p-4 rounded-2xl border border-white/10 text-center">
                <span className="text-indigo-200 font-bold uppercase text-[10px] block">Qualifying Cutoff</span>
                <span className="text-sm font-bold text-emerald-400 mt-1 block">Cleared (JEE Adv Eligible)</span>
              </div>
            </div>

            {/* JEE Main Subject Breakdown */}
            <div className="space-y-2 text-xs">
              <span className="font-bold text-indigo-300 uppercase tracking-wider text-[11px]">
                Subject Percentiles
              </span>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                  <span className="text-slate-300 text-[10px] block">Mathematics %ile</span>
                  <span className="text-base font-extrabold text-indigo-300">{student.jeeMath}%</span>
                </div>
                <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                  <span className="text-slate-300 text-[10px] block">Physics %ile</span>
                  <span className="text-base font-extrabold text-indigo-300">{student.jeePhys}%</span>
                </div>
                <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                  <span className="text-slate-300 text-[10px] block">Chemistry %ile</span>
                  <span className="text-base font-extrabold text-indigo-300">{student.jeeChem}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* JEE ADVANCED CARD */}
          <div className="bg-gradient-to-br from-purple-950 via-slate-900 to-indigo-950 p-6 rounded-3xl text-white shadow-xl border border-purple-800/50 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-purple-800/60 pb-4 gap-2">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-2xl border border-purple-500/30">
                  <Flame className="w-7 h-7 text-purple-400" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-400 block">
                    INDIAN INSTITUTES OF TECHNOLOGY (IITs)
                  </span>
                  <h3 className="text-lg font-black text-white">JEE Advanced 2023</h3>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-xs font-mono font-bold text-purple-300 block">
                  Roll No: {student.jeeAdvRoll}
                </span>
                <span className="text-xs text-slate-300">Status: Appeared & Qualified</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="bg-white/10 backdrop-blur p-4 rounded-2xl border border-white/10 text-center">
                <span className="text-purple-200 font-bold uppercase text-[10px] block">All India Rank (AIR)</span>
                <span className="text-2xl font-black text-purple-300">#{student.jeeAdvAir.toLocaleString()}</span>
              </div>
              <div className="bg-white/10 backdrop-blur p-4 rounded-2xl border border-white/10 text-center">
                <span className="text-purple-200 font-bold uppercase text-[10px] block">Total Score (/360)</span>
                <span className="text-2xl font-black text-white">{student.jeeAdvScore} Marks</span>
              </div>
              <div className="bg-white/10 backdrop-blur p-4 rounded-2xl border border-white/10 text-center">
                <span className="text-purple-200 font-bold uppercase text-[10px] block">Paper 1 Score</span>
                <span className="text-sm font-bold text-slate-200 mt-1 block">{student.jeeAdvP1} Marks</span>
              </div>
              <div className="bg-white/10 backdrop-blur p-4 rounded-2xl border border-white/10 text-center">
                <span className="text-purple-200 font-bold uppercase text-[10px] block">Paper 2 Score</span>
                <span className="text-sm font-bold text-slate-200 mt-1 block">{student.jeeAdvP2} Marks</span>
              </div>
            </div>

            {/* JEE Advanced Subject Breakdown */}
            <div className="space-y-2 text-xs">
              <span className="font-bold text-purple-300 uppercase tracking-wider text-[11px]">
                Subject Wise Breakdown
              </span>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                  <span className="text-slate-300 text-[10px] block">Mathematics</span>
                  <span className="text-base font-extrabold text-purple-300">{student.jeeAdvMath} Marks</span>
                </div>
                <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                  <span className="text-slate-300 text-[10px] block">Physics</span>
                  <span className="text-base font-extrabold text-purple-300">{student.jeeAdvPhys} Marks</span>
                </div>
                <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                  <span className="text-slate-300 text-[10px] block">Chemistry</span>
                  <span className="text-base font-extrabold text-purple-300">{student.jeeAdvChem} Marks</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL 1: EDIT PROFILE RECORD (4 TABS) ── */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div
            className={`rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden border flex flex-col max-h-[90vh] ${
              isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-950 to-indigo-950 px-6 py-4 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base font-extrabold">Edit Student Record: {student.name}</h3>
                <p className="text-xs text-indigo-300">Update registration details & exam performance</p>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs Header */}
            <div
              className={`border-b px-6 pt-3 flex items-center space-x-3 shrink-0 overflow-x-auto text-xs font-bold ${
                isDarkMode ? "bg-slate-800/60 border-slate-800" : "bg-slate-100 border-slate-200"
              }`}
            >
              <button
                type="button"
                onClick={() => setFormTab("basic")}
                className={`pb-2.5 border-b-2 flex items-center space-x-1.5 transition ${
                  formTab === "basic"
                    ? "border-indigo-500 text-indigo-400"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Basic & Admission</span>
              </button>
              <button
                type="button"
                onClick={() => setFormTab("address")}
                className={`pb-2.5 border-b-2 flex items-center space-x-1.5 transition ${
                  formTab === "address"
                    ? "border-indigo-500 text-indigo-400"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                <span>Contact Address</span>
              </button>
              <button
                type="button"
                onClick={() => setFormTab("ssc")}
                className={`pb-2.5 border-b-2 flex items-center space-x-1.5 transition ${
                  formTab === "ssc"
                    ? "border-indigo-500 text-indigo-400"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>10th & 12th Academics</span>
              </button>
              <button
                type="button"
                onClick={() => setFormTab("entrance")}
                className={`pb-2.5 border-b-2 flex items-center space-x-1.5 transition ${
                  formTab === "entrance"
                    ? "border-indigo-500 text-indigo-400"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>Entrance Exams Scores</span>
              </button>
            </div>

            {/* Form Fields */}
            <form onSubmit={handleSaveForm} className="flex-1 flex flex-col min-h-0">
              <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
                {/* 1. BASIC & ADMISSION */}
                {formTab === "basic" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Student Name</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Enrolment Number</label>
                      <input
                        type="text"
                        value={formData.enrolment}
                        onChange={(e) => setFormData({ ...formData, enrolment: e.target.value })}
                        required
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono font-bold text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Father Name</label>
                      <input
                        type="text"
                        value={formData.fatherName}
                        onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                        required
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Father Occupation</label>
                      <input
                        type="text"
                        value={formData.fatherOcc}
                        onChange={(e) => setFormData({ ...formData, fatherOcc: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Father Mobile</label>
                      <input
                        type="text"
                        value={formData.fatherMobile}
                        onChange={(e) => setFormData({ ...formData, fatherMobile: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Mother Name</label>
                      <input
                        type="text"
                        value={formData.motherName}
                        onChange={(e) => setFormData({ ...formData, motherName: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Branch & Specialization</label>
                      <input
                        type="text"
                        value={formData.branch}
                        onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                        required
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Student Mobile</label>
                      <input
                        type="tel"
                        value={formData.mobile}
                        onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                        required
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Student Email</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Date of Birth</label>
                      <input
                        type="date"
                        value={formData.dob}
                        onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                        required
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Blood Group</label>
                      <select
                        value={formData.bloodGroup}
                        onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-rose-400"
                      >
                        <option value="A+VE">A+VE</option>
                        <option value="O+VE">O+VE</option>
                        <option value="B+VE">B+VE</option>
                        <option value="AB+VE">AB+VE</option>
                        <option value="A-VE">A-VE</option>
                        <option value="O-VE">O-VE</option>
                        <option value="B-VE">B-VE</option>
                        <option value="AB-VE">AB-VE</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Aadhar Number</label>
                      <input
                        type="text"
                        value={formData.aadhar}
                        onChange={(e) => setFormData({ ...formData, aadhar: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono font-bold text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">APAAR ID</label>
                      <input
                        type="text"
                        value={formData.apaar}
                        onChange={(e) => setFormData({ ...formData, apaar: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono font-bold text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Caste & Category</label>
                      <input
                        type="text"
                        value={`${formData.caste} (${formData.casteName})`}
                        onChange={(e) => setFormData({ ...formData, caste: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Annual Family Income</label>
                      <input
                        type="text"
                        value={formData.income}
                        onChange={(e) => setFormData({ ...formData, income: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-white"
                      />
                    </div>
                  </div>
                )}

                {/* 2. ADDRESS */}
                {formTab === "address" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">House Number</label>
                      <input
                        type="text"
                        value={formData.house}
                        onChange={(e) => setFormData({ ...formData, house: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Street</label>
                      <input
                        type="text"
                        value={formData.street}
                        onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Village</label>
                      <input
                        type="text"
                        value={formData.village}
                        onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Mandal</label>
                      <input
                        type="text"
                        value={formData.mandal}
                        onChange={(e) => setFormData({ ...formData, mandal: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">District</label>
                      <input
                        type="text"
                        value={formData.district}
                        onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 mb-1">Pincode</label>
                      <input
                        type="text"
                        value={formData.pin}
                        onChange={(e) => setFormData({ ...formData, pin: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-white"
                      />
                    </div>
                  </div>
                )}

                {/* 3. SSC & 10+2 */}
                {formTab === "ssc" && (
                  <div className="space-y-4">
                    <h4 className="font-bold text-indigo-400 text-xs uppercase">SSC 10th Standard</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="10th Hall Ticket"
                        value={formData.sscHt}
                        onChange={(e) => setFormData({ ...formData, sscHt: e.target.value })}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                      <input
                        type="text"
                        placeholder="10th Marks (e.g. 100/100)"
                        value={`${formData.sscObtainedMarks}/${formData.sscMaxMarks}`}
                        onChange={(e) => setFormData({ ...formData, sscObtainedMarks: e.target.value.split("/")[0] })}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                      <input
                        type="text"
                        placeholder="School Name"
                        value={formData.sscSchool}
                        onChange={(e) => setFormData({ ...formData, sscSchool: e.target.value })}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>

                    <h4 className="font-bold text-amber-400 text-xs uppercase pt-2">10+2 Intermediate</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="10+2 Hall Ticket"
                        value={formData.interHt}
                        onChange={(e) => setFormData({ ...formData, interHt: e.target.value })}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                      <input
                        type="text"
                        placeholder="Marks (e.g. 822/1000)"
                        value={`${formData.interObtainedMarks}/${formData.interMaxMarks}`}
                        onChange={(e) => setFormData({ ...formData, interObtainedMarks: e.target.value.split("/")[0] })}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                      <input
                        type="text"
                        placeholder="College Name"
                        value={formData.interCollege}
                        onChange={(e) => setFormData({ ...formData, interCollege: e.target.value })}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                  </div>
                )}

                {/* 4. ENTRANCE EXAMS */}
                {formTab === "entrance" && (
                  <div className="space-y-4">
                    <h4 className="font-bold text-emerald-400 text-xs uppercase">TS EAMCET 2023</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Hall Ticket"
                        value={formData.emcetHt}
                        onChange={(e) => setFormData({ ...formData, emcetHt: e.target.value })}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                      <input
                        type="number"
                        placeholder="CET Rank"
                        value={formData.emcetRank}
                        onChange={(e) => setFormData({ ...formData, emcetRank: parseInt(e.target.value, 10) || 0 })}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-emerald-400"
                      />
                      <input
                        type="number"
                        step="0.1"
                        placeholder="Score /160"
                        value={formData.emcetMarks}
                        onChange={(e) => setFormData({ ...formData, emcetMarks: parseFloat(e.target.value) || 0 })}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>

                    <h4 className="font-bold text-indigo-400 text-xs uppercase pt-2">JEE Main 2023</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Application No"
                        value={formData.jeeApp}
                        onChange={(e) => setFormData({ ...formData, jeeApp: e.target.value })}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                      <input
                        type="number"
                        step="0.00001"
                        placeholder="NTA %ile"
                        value={formData.jeePct}
                        onChange={(e) => setFormData({ ...formData, jeePct: parseFloat(e.target.value) || 0 })}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-indigo-400"
                      />
                      <input
                        type="number"
                        placeholder="JEE Main AIR"
                        value={formData.jeeAir}
                        onChange={(e) => setFormData({ ...formData, jeeAir: parseInt(e.target.value, 10) || 0 })}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>

                    <h4 className="font-bold text-purple-400 text-xs uppercase pt-2">JEE Advanced 2023</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Roll No"
                        value={formData.jeeAdvRoll}
                        onChange={(e) => setFormData({ ...formData, jeeAdvRoll: e.target.value })}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                      <input
                        type="number"
                        placeholder="JEE Adv AIR"
                        value={formData.jeeAdvAir}
                        onChange={(e) => setFormData({ ...formData, jeeAdvAir: parseInt(e.target.value, 10) || 0 })}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-purple-400"
                      />
                      <input
                        type="number"
                        placeholder="Score /360"
                        value={formData.jeeAdvScore}
                        onChange={(e) => setFormData({ ...formData, jeeAdvScore: parseFloat(e.target.value) || 0 })}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Form Actions */}
              <div
                className={`px-6 py-4 border-t flex items-center justify-end space-x-3 shrink-0 ${
                  isDarkMode ? "bg-slate-800/80 border-slate-800" : "bg-slate-50 border-slate-200"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 font-bold text-xs hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-500/20 transition flex items-center space-x-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Save & Apply Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL 2: PRINTABLE EMERGENCY MEDICAL & ACADEMIC PASS ── */}
      {showEmergencyModal && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200 text-slate-800">
            {/* Header */}
            <div className="bg-slate-900 px-5 py-3 text-white flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                STUDENT OFFICIAL EMERGENCY PASS
              </span>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition flex items-center space-x-1"
                >
                  <Printer className="w-3.5 h-3.5 mr-1" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEmergencyModal(false)}
                  className="text-slate-400 hover:text-white p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable Pass Body */}
            <div className="p-6 space-y-4 bg-gradient-to-b from-white to-slate-50">
              <div className="flex items-start justify-between border-b-2 border-slate-900 pb-3">
                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-indigo-700">
                    STUDENT IDENTIFICATION PASS
                  </span>
                  <h3 className="text-lg font-black text-slate-900 mt-0.5">{student.name}</h3>
                  <p className="text-xs font-mono font-bold text-slate-600">
                    {student.enrolment} • {student.branch}
                  </p>
                </div>
                {/* Blood Group Badge */}
                <div className="text-center px-3 py-1.5 bg-rose-600 text-white rounded-2xl shadow border-2 border-rose-700">
                  <span className="text-[8px] uppercase font-bold tracking-wider block leading-none">
                    BLOOD
                  </span>
                  <span className="text-xl font-black leading-tight">{student.bloodGroup}</span>
                </div>
              </div>

              {/* Entrance Scores Snippet */}
              <div className="bg-indigo-50/80 p-3 rounded-xl border border-indigo-100 grid grid-cols-3 gap-2 text-center text-xs">
                <div>
                  <span className="text-[9px] text-slate-500 font-bold uppercase block">TS EAMCET</span>
                  <span className="font-black text-emerald-700">#{student.emcetRank.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-bold uppercase block">JEE Main %</span>
                  <span className="font-black text-indigo-700">{student.jeePct}%</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-bold uppercase block">JEE Adv AIR</span>
                  <span className="font-black text-purple-700">#{student.jeeAdvAir.toLocaleString()}</span>
                </div>
              </div>

              {/* Identification Marks & Stay */}
              <div className="p-3 bg-slate-100 rounded-xl text-xs space-y-1">
                <span className="font-bold text-slate-800 text-[10px] uppercase block">
                  Identification Marks & Residence
                </span>
                <p className="text-slate-600 text-[11px]">
                  1. {student.idMark1} | 2. {student.idMark2} • Stay At: <strong>{student.stayAt}</strong>
                </p>
              </div>

              {/* Emergency Responders Contact */}
              <div className="space-y-2 text-xs">
                <span className="font-bold text-slate-900 uppercase text-[10px] tracking-wider block">
                  Parent & Emergency Contact
                </span>
                <div className="p-3 bg-slate-900 text-white rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-bold text-indigo-300 uppercase block">
                      FATHER ({student.fatherName})
                    </span>
                    <span className="font-bold text-xs">{student.fatherOcc}</span>
                  </div>
                  <a
                    href={`tel:${student.fatherMobile}`}
                    className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold text-xs shadow flex items-center space-x-1"
                  >
                    <Phone className="w-3.5 h-3.5 mr-1" />
                    <span>{student.fatherMobile}</span>
                  </a>
                </div>
              </div>

              {/* Registered Address */}
              <div className="text-[11px] text-slate-600 space-y-0.5 border-t border-slate-200 pt-3">
                <span className="font-bold text-slate-700 uppercase block text-[9px]">Permanent Home Address:</span>
                <p className="leading-tight">
                  H.No {student.house}, {student.street}, {student.village}, {student.mandal}, {student.district}, {student.state} - {student.pin}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL 3: RESET TO OFFICIAL RECORD CONFIRMATION ── */}
      {showResetModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div
            className={`rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl border ${
              isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 text-slate-800"
            }`}
          >
            <div className="w-14 h-14 bg-rose-500/10 text-rose-400 rounded-2xl flex items-center justify-center text-2xl mx-auto">
              <RotateCcw className="w-7 h-7" />
            </div>
            <div>
              <h4 className="text-base font-extrabold">Reset to Official Image Record?</h4>
              <p className="text-xs text-slate-400 mt-1">
                This will restore the extracted registration and entrance exam details of Challuri Nanda Kishore.
              </p>
            </div>
            <div className="flex items-center space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="w-1/2 py-2.5 rounded-xl border border-slate-700 text-slate-300 font-bold text-xs hover:bg-slate-800 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="w-1/2 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow transition"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
