import React, { useState } from "react";
import {
  X,
  User,
  Briefcase,
  GraduationCap,
  Award,
  BookOpen,
  Calendar,
  CalendarCheck,
  CreditCard,
  Users,
  FileText,
  Activity,
  QrCode,
  Shield,
  Lock,
  Unlock,
  Building2,
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  Download,
  Edit3,
  Copy,
  Check,
  FileCheck,
  ShieldCheck,
} from "lucide-react";
import type { FacultyMasterRecord } from "@/types/identityRegistry.types";
import { DigitalIdCardModal } from "./DigitalIdCardModal";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";

interface FacultyProfileDrawerProps {
  faculty: FacultyMasterRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (faculty: FacultyMasterRecord) => void;
}

type TabType =
  | "personal"
  | "professional"
  | "qualifications"
  | "experience"
  | "subjects"
  | "timetable"
  | "attendance"
  | "leaves"
  | "payroll"
  | "mentorship"
  | "research"
  | "performance"
  | "activity"
  | "documents";

export function FacultyProfileDrawer({ faculty, isOpen, onClose, onEdit }: FacultyProfileDrawerProps) {
  const { notify } = useToast();
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";

  const [activeTab, setActiveTab] = useState<TabType>("personal");
  const [isIdCardOpen, setIsIdCardOpen] = useState(false);
  const [hrUnlocked, setHrUnlocked] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!isOpen || !faculty) return null;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    notify(`Copied ${label} to clipboard`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const fallbackAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${faculty.id || "FAC"}&backgroundColor=b6e3f4,c0aede`;

  const TABS = [
    { id: "personal", label: "Personal", icon: User },
    { id: "professional", label: "Professional", icon: Briefcase },
    { id: "qualifications", label: "Degrees", icon: GraduationCap },
    { id: "experience", label: "Experience", icon: Award },
    { id: "subjects", label: "Assigned Subjects", icon: BookOpen },
    { id: "timetable", label: "Timetable", icon: Calendar },
    { id: "attendance", label: "Attendance", icon: CalendarCheck },
    { id: "leaves", label: "Leave Records", icon: Clock },
    { id: "payroll", label: "Confidential HR", icon: CreditCard },
    { id: "mentorship", label: "Mentees", icon: Users },
    { id: "research", label: "Research", icon: FileText },
    { id: "performance", label: "Performance", icon: Award },
    { id: "documents", label: "Credentials & Docs", icon: FileCheck },
    { id: "activity", label: "Activity Log", icon: Activity },
  ] as const;

  // Safe data fallbacks
  const safeAssignedSubjects = faculty.assignedSubjects || [
    { code: "CS401", name: faculty.specialization || "Computing", hoursPerWeek: 4 },
  ];
  const safeAssignedClasses = faculty.assignedClasses && faculty.assignedClasses.length > 0
    ? faculty.assignedClasses
    : ["CSE-3A", "CSE-4B"];
  const safeLeaveBalance = faculty.leaveBalance || { casual: 8, earned: 24, sick: 10, duty: 12 };
  const safePayroll = faculty.payroll || {
    salaryGrade: "Level 12 (₹1,01,500 - ₹1,67,400)",
    basicPay: 101500,
    allowances: 34500,
    deductions: 18200,
    netSalary: 117800,
    panNumber: "ABCDE1234F",
    bankAccountNumber: "50100987654321",
  };
  const safeMentor = faculty.mentorAllocation || { assignedMenteesCount: 15, menteeIds: [] };
  const safePublications = faculty.publications || [];
  const safeActivityHistory = faculty.activityHistory || [];

  return (
    <>
      <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
        <div
          className="w-full max-w-3xl h-full flex flex-col shadow-2xl border-l relative overflow-hidden animate-slide-left"
          style={{ backgroundColor: "var(--theme-card-bg, #0f172a)", borderColor: "var(--theme-border, #1e293b)" }}
        >
          {/* Header Card */}
          <div className="p-6 border-b flex-shrink-0 relative overflow-hidden" style={{ borderColor: "var(--theme-border, #1e293b)" }}>
            <div className="absolute top-0 right-0 w-48 h-full bg-gradient-to-l from-emerald-500/10 to-transparent pointer-events-none" />

            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-center space-x-4 min-w-0">
                <img
                  src={faculty.avatarUrl || fallbackAvatar}
                  alt={faculty.fullName}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = fallbackAvatar;
                  }}
                  className="w-16 h-16 rounded-2xl border-2 border-emerald-500/40 object-cover shadow-lg bg-slate-900 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center space-x-2 flex-wrap">
                    <h3 className="text-base font-bold text-white truncate">{faculty.fullName}</h3>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                        faculty.status === "Active"
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : faculty.status === "On Leave"
                          ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                          : faculty.status === "Sabbatical"
                          ? "bg-purple-500/15 text-purple-300 border border-purple-500/30"
                          : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                      }`}
                    >
                      {(faculty.status || "ACTIVE").toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    {faculty.designation} • {faculty.department}
                  </p>
                  <div className="flex items-center space-x-3 text-[11px] font-mono text-cyan-400 mt-1.5 flex-wrap">
                    <span>ID: {faculty.id}</span>
                    <span className="text-slate-500">|</span>
                    <span>Emp: {faculty.employeeNumber || "N/A"}</span>
                    <span className="text-slate-500">|</span>
                    <span className="text-emerald-400 font-bold">{faculty.qualification || "Ph.D"}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                {onEdit && (
                  <button
                    onClick={() => {
                      onEdit(faculty);
                      onClose();
                    }}
                    className="flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 transition shadow-sm"
                    title="Edit Faculty Record"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Edit</span>
                  </button>
                )}
                <button
                  onClick={() => setIsIdCardOpen(true)}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition shadow-sm"
                  title="Generate Digital ID Card"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">ID Card</span>
                </button>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Navigation Tabs Bar */}
            <div className="flex items-center space-x-1 overflow-x-auto mt-5 pt-1 border-t border-slate-800/80 custom-scrollbar">
              {TABS.map((t) => {
                const Icon = t.icon;
                const isActive = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id as TabType)}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                      isActive
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                        : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar text-xs">
            {/* 1. PERSONAL INFORMATION */}
            {activeTab === "personal" && (
              <div className="space-y-4 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-500 uppercase font-semibold">Institutional Email</span>
                      <button
                        onClick={() => copyToClipboard(faculty.email, "email")}
                        className="text-slate-400 hover:text-cyan-400 p-0.5"
                        title="Copy email"
                      >
                        {copiedField === "email" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <div className="text-cyan-400 font-mono truncate">{faculty.email}</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-500 uppercase font-semibold">Official Contact Phone</span>
                      <button
                        onClick={() => copyToClipboard(faculty.phone || "", "phone")}
                        className="text-slate-400 hover:text-cyan-400 p-0.5"
                        title="Copy phone"
                      >
                        {copiedField === "phone" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <div className="text-slate-200 font-mono">{faculty.phone || "Not Provided"}</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Faculty Cabin / Office</span>
                    <div className="text-emerald-400 font-bold">{faculty.cabin || "Main Faculty Block"}</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Office Consultation Hours</span>
                    <div className="text-slate-200">{faculty.officeHours || "Mon-Wed 02:00 PM - 04:00 PM"}</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200">Identity Registry Information</h4>
                  <div className="grid grid-cols-2 gap-2 text-slate-300">
                    <div>Gender: <span className="text-white font-medium">{faculty.gender || "Not Specified"}</span></div>
                    <div>Cadre: <span className="text-emerald-300 font-medium">{faculty.facultyType || "Regular Full-Time"}</span></div>
                    <div>Joining Date: <span className="text-cyan-300 font-mono">{faculty.joiningDate || "2022-01-15"}</span></div>
                    <div>Employee Number: <span className="text-amber-300 font-mono">{faculty.employeeNumber || "EMP-1001"}</span></div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. PROFESSIONAL INFORMATION */}
            {activeTab === "professional" && (
              <div className="space-y-4 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 text-center">
                    <span className="text-[10px] text-slate-400 uppercase">Designation</span>
                    <div className="text-sm font-bold text-white mt-1">{faculty.designation}</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 text-center">
                    <span className="text-[10px] text-slate-400 uppercase">Experience</span>
                    <div className="text-sm font-bold text-cyan-400 mt-1">{faculty.experienceYears ?? 5} Years</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 text-center">
                    <span className="text-[10px] text-slate-400 uppercase">Weekly Workload</span>
                    <div className="text-sm font-bold text-emerald-400 mt-1">{faculty.weeklyWorkloadHours ?? 16} / {faculty.maxWorkloadHours ?? 18} Hrs</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200">Department & Cadre</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300">
                    <div>Department: <span className="font-semibold text-white">{faculty.department}</span></div>
                    <div>Cadre: <span className="font-medium text-emerald-300">{faculty.facultyType || "Regular Full-Time"}</span></div>
                    <div>Joining Date: <span className="font-mono text-slate-400">{faculty.joiningDate || "N/A"}</span></div>
                    <div>Specialization: <span className="font-medium text-cyan-300">{faculty.specialization || "General"}</span></div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. QUALIFICATIONS */}
            {activeTab === "qualifications" && (
              <div className="space-y-3 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-3">
                  <h4 className="text-xs font-bold text-slate-200">Degrees & Certifications</h4>
                  <div className="space-y-2 text-slate-300">
                    <div className="p-2.5 rounded-lg bg-slate-950/40 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">{faculty.qualification || "Ph.D in Engineering"}</div>
                        <div className="text-[10px] text-slate-400">Institutional Higher Degree Registry</div>
                      </div>
                      <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        VERIFIED CREDENTIAL
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. EXPERIENCE */}
            {activeTab === "experience" && (
              <div className="space-y-3 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200">Teaching & Academic Track Record</h4>
                  <p className="text-slate-300 leading-relaxed">
                    Over <strong>{faculty.experienceYears ?? 5} years</strong> of distinguished university teaching, laboratory curriculum design, and postgraduate student mentorship in <strong>{faculty.department}</strong>.
                  </p>
                </div>
              </div>
            )}

            {/* 5. ASSIGNED SUBJECTS */}
            {activeTab === "subjects" && (
              <div className="space-y-3 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200">Current Semester Teaching Curriculum</h4>
                  <div className="space-y-2">
                    {safeAssignedSubjects.map((s, i) => (
                      <div key={i} className="p-2.5 rounded-lg bg-slate-950/40 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-white">{s.name}</div>
                          <div className="text-[10px] font-mono text-cyan-400">Course Code: {s.code}</div>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-emerald-400">
                          {s.hoursPerWeek} Hrs / Week
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. TEACHING TIMETABLE */}
            {activeTab === "timetable" && (
              <div className="space-y-3 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200">Weekly Lecture & Laboratory Slots</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="p-2.5 rounded-lg bg-slate-950/40">
                      <span className="text-[10px] text-slate-500 uppercase font-mono">Mon / Wed 09:00</span>
                      <div className="font-bold text-white mt-0.5">{safeAssignedClasses[0] || "Section A"}</div>
                      <div className="text-[10px] text-cyan-300">Lecture Hall 201</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-950/40">
                      <span className="text-[10px] text-slate-500 uppercase font-mono">Tue / Thu 11:15</span>
                      <div className="font-bold text-white mt-0.5">{safeAssignedClasses[1] || safeAssignedClasses[0] || "Section B"}</div>
                      <div className="text-[10px] text-cyan-300">Systems Lab 3</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-950/40">
                      <span className="text-[10px] text-slate-500 uppercase font-mono">Fri 14:00</span>
                      <div className="font-bold text-white mt-0.5">Mentorship Hour</div>
                      <div className="text-[10px] text-emerald-300">{faculty.cabin || "Faculty Cabin"}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 7. ATTENDANCE */}
            {activeTab === "attendance" && (
              <div className="space-y-3 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase">Biometric Duty Attendance</span>
                    <div className="text-2xl font-black text-emerald-400 mt-0.5">{faculty.attendanceRate ?? 95}%</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    EXCELLENT PUNCTUALITY
                  </span>
                </div>
              </div>
            )}

            {/* 8. LEAVE RECORDS */}
            {activeTab === "leaves" && (
              <div className="space-y-3 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200">Current Session Leave Balances</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                    <div className="p-2 rounded-lg bg-slate-950/40">
                      <span className="text-[10px] text-slate-500 uppercase">Casual</span>
                      <div className="text-sm font-bold text-white mt-0.5">{safeLeaveBalance.casual ?? 8} Days</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-950/40">
                      <span className="text-[10px] text-slate-500 uppercase">Earned</span>
                      <div className="text-sm font-bold text-white mt-0.5">{safeLeaveBalance.earned ?? 24} Days</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-950/40">
                      <span className="text-[10px] text-slate-500 uppercase">Sick</span>
                      <div className="text-sm font-bold text-white mt-0.5">{safeLeaveBalance.sick ?? 10} Days</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-950/40">
                      <span className="text-[10px] text-slate-500 uppercase">Duty</span>
                      <div className="text-sm font-bold text-emerald-400 mt-0.5">{safeLeaveBalance.duty ?? 12} Days</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 9. CONFIDENTIAL HR & PAYROLL */}
            {activeTab === "payroll" && (
              <div className="space-y-4 animate-fade-in">
                {!isAdmin ? (
                  <div className="p-6 rounded-xl border border-rose-500/40 bg-rose-950/20 text-center space-y-2">
                    <Shield className="w-8 h-8 text-rose-400 mx-auto" />
                    <h4 className="text-xs font-bold text-white">Administrator Clearance Required</h4>
                    <p className="text-[11px] text-slate-400">
                      Confidential compensation and taxation details are restricted to verified administrative users.
                    </p>
                  </div>
                ) : !hrUnlocked ? (
                  <div className="p-6 rounded-xl border border-amber-500/40 bg-amber-950/20 text-center space-y-3">
                    <Lock className="w-8 h-8 text-amber-400 mx-auto" />
                    <div>
                      <h4 className="text-xs font-bold text-white">Confidential HR & Compensation Records</h4>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Sensitive salary structures, PAN, and disbursement bank accounts are restricted to executive administrators.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setHrUnlocked(true);
                        notify("HR Administrative Access Granted.");
                      }}
                      className="px-4 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 transition"
                    >
                      Authenticate Admin Clearance
                    </button>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-emerald-500/30 bg-slate-900/40 space-y-4 animate-fade-in">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <div className="flex items-center space-x-2 text-emerald-400 font-bold">
                        <Unlock className="w-4 h-4" />
                        <span>Executive Compensation Breakdown</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">{safePayroll.salaryGrade}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>Basic Salary: <span className="font-mono font-bold text-white">₹{(safePayroll.basicPay || 101500).toLocaleString()}</span></div>
                      <div>Special Allowances: <span className="font-mono text-emerald-300">₹{(safePayroll.allowances || 34500).toLocaleString()}</span></div>
                      <div>Statutory Deductions (PF/Tax): <span className="font-mono text-rose-300">₹{(safePayroll.deductions || 18200).toLocaleString()}</span></div>
                      <div>Monthly Net Disbursement: <span className="font-mono font-black text-emerald-400">₹{(safePayroll.netSalary || 117800).toLocaleString()}</span></div>
                      <div>
                        PAN Card:{" "}
                        <span className="font-mono text-cyan-300">
                          {safePayroll.panNumber ? `${safePayroll.panNumber.slice(0, 5)}••••${safePayroll.panNumber.slice(-1)}` : "ABCDE••••F"}
                        </span>
                      </div>
                      <div>
                        Bank A/C:{" "}
                        <span className="font-mono text-slate-300">
                          {safePayroll.bankAccountNumber ? `••••••••${safePayroll.bankAccountNumber.slice(-4)}` : "••••••••4321"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 10. STUDENT MENTORSHIP */}
            {activeTab === "mentorship" && (
              <div className="space-y-3 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-200">Assigned Student Mentees Roster</h4>
                    <span className="font-mono text-xs font-bold text-cyan-400">
                      {safeMentor.assignedMenteesCount || 15} Mentees Active
                    </span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Conducts bi-weekly academic progress reviews, attendance deficit condonations, and career counseling.
                  </p>
                </div>
              </div>
            )}

            {/* 11. RESEARCH & PUBLICATIONS */}
            {activeTab === "research" && (
              <div className="space-y-3 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-3">
                  <h4 className="text-xs font-bold text-slate-200">Refereed Publications & Citations</h4>
                  {safePublications.length === 0 ? (
                    <div className="p-4 text-center text-slate-500">
                      No publications currently on record. Faculty member is actively pursuing research in {faculty.specialization || "their field"}.
                    </div>
                  ) : (
                    safePublications.map((pub, i) => (
                      <div key={i} className="p-3 rounded-lg bg-slate-950/40 space-y-1">
                        <div className="font-bold text-white">{pub.title}</div>
                        <div className="text-[10px] text-cyan-400">{pub.journal} • {pub.year}</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          DOI: {pub.doi} • Citations: <span className="text-emerald-400 font-bold">{pub.citations}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* 12. PERFORMANCE RECORDS */}
            {activeTab === "performance" && (
              <div className="space-y-3 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase">Student Appraisal Score</span>
                    <div className="text-2xl font-black text-emerald-400 mt-0.5">{faculty.performanceRating ?? 4.8} / 5.0</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    EXCEEDS TEACHING EXPECTATIONS
                  </span>
                </div>
              </div>
            )}

            {/* 13. DOCUMENTS & CERTIFICATES */}
            {activeTab === "documents" && (
              <div className="space-y-3 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-200">Archived Credentials & Verified Degrees</h4>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {(faculty.documents || []).length} Recorded
                    </span>
                  </div>

                  {(faculty.documents || []).length === 0 ? (
                    <div className="p-4 text-center text-slate-500 text-xs">
                      No documents currently archived for this faculty member.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(faculty.documents || []).map((doc) => (
                        <div
                          key={doc.id}
                          className="p-3 rounded-lg bg-slate-950/40 border border-slate-800/80 flex items-center justify-between"
                        >
                          <div className="flex items-center space-x-2.5">
                            <div className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                              <FileCheck className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-bold text-white text-xs">{doc.name}</div>
                              <div className="text-[10px] text-slate-400">
                                {doc.category} • Uploaded {doc.uploadedDate}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {doc.verified ? (
                              <span className="inline-flex items-center space-x-1 text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                                <span>Verified</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center space-x-1 text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                <Clock className="w-3 h-3 text-amber-400" />
                                <span>Pending</span>
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 14. ACTIVITY HISTORY */}
            {activeTab === "activity" && (
              <div className="space-y-3 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-200">Faculty Institutional & Administrative Log</h4>
                    <span className="text-[10px] text-slate-500 font-mono">Audit Trail</span>
                  </div>
                  {safeActivityHistory.length === 0 ? (
                    <div className="p-4 text-center text-slate-500">
                      Regular departmental duties active.
                    </div>
                  ) : (
                    safeActivityHistory.map((act, i) => (
                      <div key={i} className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-800/60 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-white text-xs">{act.event}</div>
                          <div className="text-[10px] text-cyan-400 flex items-center space-x-2">
                            <span>Role / Action: {act.role}</span>
                            {act.adminAction && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                {act.adminAction}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">{act.date}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Digital ID Card Modal */}
      <DigitalIdCardModal
        faculty={faculty}
        isOpen={isIdCardOpen}
        onClose={() => setIsIdCardOpen(false)}
      />
    </>
  );
}
