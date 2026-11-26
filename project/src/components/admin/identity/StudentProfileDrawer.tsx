import React, { useState } from "react";
import {
  X,
  User,
  GraduationCap,
  CalendarCheck,
  Award,
  BookOpen,
  CreditCard,
  Library,
  Building2,
  Bus,
  FileText,
  Users,
  Activity,
  QrCode,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Mail,
  Phone,
  MapPin,
  Shield,
  Download,
  ExternalLink,
} from "lucide-react";
import type { StudentMasterRecord } from "@/types/identityRegistry.types";
import { DigitalIdCardModal } from "./DigitalIdCardModal";
import { InstitutionalDocumentModal, DocumentType } from "./InstitutionalDocumentModal";
import { useToast } from "@/context/ToastContext";

interface StudentProfileDrawerProps {
  student: StudentMasterRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus?: (id: string, newStatus: any) => void;
}

type TabType =
  | "personal"
  | "academic"
  | "attendance"
  | "exams"
  | "assignments"
  | "fees"
  | "library"
  | "hostel"
  | "transport"
  | "documents"
  | "mentorship"
  | "activity";

export function StudentProfileDrawer({ student, isOpen, onClose, onUpdateStatus }: StudentProfileDrawerProps) {
  const { notify } = useToast();
  const [activeTab, setActiveTab] = useState<TabType>("personal");
  const [isIdCardOpen, setIsIdCardOpen] = useState(false);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [selectedDocType, setSelectedDocType] = useState<DocumentType>("bonafide");

  if (!isOpen || !student) return null;

  const TABS = [
    { id: "personal", label: "Personal Info", icon: User },
    { id: "academic", label: "Academics", icon: GraduationCap },
    { id: "attendance", label: "Attendance", icon: CalendarCheck },
    { id: "exams", label: "Exams & Results", icon: Award },
    { id: "assignments", label: "Assignments", icon: BookOpen },
    { id: "fees", label: "Fee Ledger", icon: CreditCard },
    { id: "library", label: "Library Desk", icon: Library },
    { id: "hostel", label: "Hostel Living", icon: Building2 },
    { id: "transport", label: "Transport Fleet", icon: Bus },
    { id: "documents", label: "Documents", icon: FileText },
    { id: "mentorship", label: "Mentorship", icon: Users },
    { id: "activity", label: "Activity Log", icon: Activity },
  ] as const;

  return (
    <>
      <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
        <div
          className="w-full max-w-3xl h-full flex flex-col shadow-2xl border-l relative overflow-hidden animate-slide-left"
          style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
        >
          {/* Header Card */}
          <div className="p-6 border-b flex-shrink-0 relative overflow-hidden" style={{ borderColor: "var(--theme-border)" }}>
            <div className="absolute top-0 right-0 w-48 h-full bg-gradient-to-l from-emerald-500/10 to-transparent pointer-events-none" />

            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-center space-x-4">
                <img
                  src={student.avatarUrl}
                  alt={student.fullName}
                  className="w-16 h-16 rounded-2xl border-2 border-emerald-500/40 object-cover shadow-lg bg-slate-900"
                />
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-base font-bold text-white">{student.fullName}</h3>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                        student.status === "Active"
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                      }`}
                    >
                      {student.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {student.department} · {student.course} · Sem {student.semester} ({student.section})
                  </p>
                  <div className="flex items-center space-x-3 text-[11px] font-mono text-cyan-400 mt-1.5">
                    <span>ID: {student.id}</span>
                    <span className="text-slate-500">|</span>
                    <span>Roll: {student.rollNumber}</span>
                    <span className="text-slate-500">|</span>
                    <span className="text-emerald-400 font-bold">CGPA: {student.cgpa}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsIdCardOpen(true)}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition shadow-sm"
                  title="Generate Digital ID Card"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>ID Card</span>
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

          {/* Drawer Content Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar text-xs">
            {/* 1. PERSONAL INFORMATION */}
            {activeTab === "personal" && (
              <div className="space-y-4 animate-fade-in">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Date of Birth</span>
                    <div className="text-slate-200 font-medium">{student.dateOfBirth}</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Blood Group</span>
                    <div className="text-emerald-400 font-bold">{student.bloodGroup}</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Institutional Email</span>
                    <div className="text-cyan-400 font-mono truncate">{student.email}</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Contact Mobile</span>
                    <div className="text-slate-200 font-mono">{student.phone}</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Aadhar ID (Synthetic)</span>
                    <div className="text-slate-300 font-mono">{student.aadharNumber}</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">APAAR Edu ID</span>
                    <div className="text-slate-300 font-mono">{student.apaarNumber}</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-3">
                  <h4 className="text-xs font-bold text-slate-200 flex items-center space-x-1.5">
                    <Users className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Parent / Guardian Records</span>
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-slate-300">
                    <div>Father: <span className="font-semibold text-white">{student.parentDetails.fatherName}</span> ({student.parentDetails.fatherOccupation})</div>
                    <div>Father Phone: <span className="font-mono text-cyan-300">{student.parentDetails.fatherPhone}</span></div>
                    <div>Mother: <span className="font-semibold text-white">{student.parentDetails.motherName}</span> ({student.parentDetails.motherOccupation})</div>
                    <div>Guardian Contact: <span className="font-mono text-cyan-300">{student.parentDetails.motherPhone}</span></div>
                  </div>
                  <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                    Address: {student.address.street}, {student.address.city}, {student.address.state} - {student.address.pincode}
                  </div>
                </div>
              </div>
            )}

            {/* 2. ACADEMIC INFORMATION */}
            {activeTab === "academic" && (
              <div className="space-y-4 animate-fade-in">
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 text-center">
                    <span className="text-[10px] text-slate-400 uppercase">Degree Program</span>
                    <div className="text-sm font-bold text-white mt-1">{student.course}</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 text-center">
                    <span className="text-[10px] text-slate-400 uppercase">Current Term</span>
                    <div className="text-sm font-bold text-cyan-400 mt-1">Semester {student.semester}</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 text-center">
                    <span className="text-[10px] text-slate-400 uppercase">Cumulative CGPA</span>
                    <div className="text-sm font-black text-emerald-400 mt-1">{student.cgpa} / 10.0</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200">Curriculum Details</h4>
                  <div className="grid grid-cols-2 gap-2 text-slate-300">
                    <div>Department: <span className="text-white font-medium">{student.department}</span></div>
                    <div>Specialization: <span className="text-cyan-300 font-medium">{student.specialization}</span></div>
                    <div>Section: <span className="text-white font-medium">Section {student.section}</span></div>
                    <div>Batch: <span className="text-white font-medium">2023 - 2027</span></div>
                    <div>Admission Date: <span className="text-slate-400 font-mono">{student.admissionDate}</span></div>
                    <div>Student Type: <span className="text-emerald-400 font-medium">{student.studentType}</span></div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. ATTENDANCE RECORDS */}
            {activeTab === "attendance" && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase">Overall Attendance</span>
                    <div className="text-2xl font-black text-white mt-0.5">{student.attendancePercentage}%</div>
                    <span className="text-[10px] text-slate-500">Statutory threshold: 75% required</span>
                  </div>
                  <div className="text-right">
                    {student.attendancePercentage >= 75 ? (
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        ELIGIBLE FOR EXAMS
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                        ATTENDANCE DEFICIT (&lt;75%)
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200">Course-wise Attendance Breakdown</h4>
                  <div className="space-y-2">
                    {[
                      { subject: "Distributed Systems & Cloud Computing", attended: 36, total: 40, pct: 90 },
                      { subject: "Advanced Algorithms & Optimization", attended: 32, total: 38, pct: 84 },
                      { subject: "Generative AI & LLM Systems", attended: 34, total: 40, pct: 85 },
                      { subject: "DevOps & Continuous Deployment Lab", attended: 18, total: 20, pct: 90 },
                    ].map((row, i) => (
                      <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-slate-950/40 text-slate-300">
                        <span className="font-medium text-slate-200">{row.subject}</span>
                        <div className="flex items-center space-x-3">
                          <span className="font-mono text-slate-400">{row.attended} / {row.total}</span>
                          <span className="font-bold text-emerald-400 font-mono w-12 text-right">{row.pct}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 4. EXAMINATION RESULTS */}
            {activeTab === "exams" && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-200">Recent Semester Results (Sem {student.semester - 1})</h4>
                    <span className="text-xs font-bold text-emerald-400 font-mono">SGPA: {student.cgpa}</span>
                  </div>
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-[10px] text-slate-500 uppercase border-b border-slate-800 pb-1">
                        <th className="py-1">Course Code</th>
                        <th className="py-1">Subject Title</th>
                        <th className="py-1">CIE (40M)</th>
                        <th className="py-1">SEE (60M)</th>
                        <th className="py-1">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      <tr>
                        <td className="py-2 font-mono text-cyan-400">CS601</td>
                        <td>Distributed Cloud Architecture</td>
                        <td className="font-mono">37</td>
                        <td className="font-mono">54</td>
                        <td className="font-bold text-emerald-400">O (10)</td>
                      </tr>
                      <tr>
                        <td className="py-2 font-mono text-cyan-400">CS602</td>
                        <td>Artificial Intelligence Models</td>
                        <td className="font-mono">35</td>
                        <td className="font-mono">51</td>
                        <td className="font-bold text-emerald-400">A+ (9)</td>
                      </tr>
                      <tr>
                        <td className="py-2 font-mono text-cyan-400">CS603</td>
                        <td>Information Security & Cryptography</td>
                        <td className="font-mono">34</td>
                        <td className="font-mono">48</td>
                        <td className="font-bold text-emerald-400">A (8)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 5. ASSIGNMENT HISTORY */}
            {activeTab === "assignments" && (
              <div className="space-y-3 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200 flex items-center space-x-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                    <span>EduAssign Pro Coursework Submissions</span>
                  </h4>
                  <div className="space-y-2">
                    {[
                      { title: "Lab Assignment 3: Distributed Microservices", course: "CS601", status: "Graded", score: "96/100" },
                      { title: "Problem Set 2: Heuristic State Space Search", course: "CS602", status: "Graded", score: "92/100" },
                      { title: "Term Paper: Zero-Knowledge Cryptographic Proofs", course: "CS603", status: "Submitted", score: "Pending" },
                    ].map((a, i) => (
                      <div key={i} className="p-2.5 rounded-lg bg-slate-950/40 flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-slate-200">{a.title}</div>
                          <div className="text-[10px] text-slate-400">{a.course} · EduAssign Pro Portal</div>
                        </div>
                        <div className="text-right">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            {a.status}
                          </span>
                          <div className="text-[10px] font-mono text-cyan-300 mt-0.5">{a.score}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. FEE PAYMENT HISTORY */}
            {activeTab === "fees" && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase">Fee Status</span>
                    <div className="text-lg font-bold text-white mt-0.5">{student.feeStatus}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase">Pending Due Balance</span>
                    <div className="text-lg font-bold font-mono text-rose-400 mt-0.5">{student.feeBalanceFormatted}</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200">Official Bursar Payment Receipts</h4>
                  <div className="space-y-2">
                    <div className="p-2.5 rounded-lg bg-slate-950/40 flex items-center justify-between text-slate-300">
                      <div>
                        <div className="font-semibold text-white">Tuition & Academic Term Fee (2026–27)</div>
                        <div className="text-[10px] text-slate-500 font-mono">RCPT-2026-0924 · Paid on 15-Jul-2026</div>
                      </div>
                      <div className="text-right font-mono">
                        <span className="font-bold text-emerald-400">₹85,000</span>
                        <div className="text-[10px] text-slate-400">ONLINE_NETBANKING</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 7. LIBRARY RECORDS */}
            {activeTab === "library" && (
              <div className="space-y-4 animate-fade-in">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40">
                    <span className="text-[10px] text-slate-400 uppercase">RFID Smart Card ID</span>
                    <div className="text-xs font-mono font-bold text-cyan-400 mt-1">{student.library.rfidCardNumber}</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40">
                    <span className="text-[10px] text-slate-400 uppercase">Overdue Fine Balance</span>
                    <div className="text-xs font-bold font-mono text-emerald-400 mt-1">₹{student.library.overdueFine}</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200">Current Borrowed Books</h4>
                  {student.library.booksBorrowed.map((b, i) => (
                    <div key={i} className="p-2.5 rounded-lg bg-slate-950/40 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-white">{b.title}</div>
                        <div className="text-[10px] font-mono text-slate-400">Accession: {b.accessionNo}</div>
                      </div>
                      <div className="text-right text-[10px] font-mono text-slate-400">
                        <div>Due: <span className="text-amber-400 font-semibold">{b.dueDate}</span></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 8. HOSTEL LIVING */}
            {activeTab === "hostel" && (
              <div className="space-y-4 animate-fade-in">
                {student.hostel ? (
                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white flex items-center space-x-1.5">
                        <Building2 className="w-4 h-4 text-emerald-400" />
                        <span>{student.hostel.blockName}</span>
                      </h4>
                      <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-emerald-500/15 text-emerald-300">
                        ACTIVE RESIDENT
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-slate-300">
                      <div>Room Number: <span className="font-bold text-white font-mono">{student.hostel.roomNumber}</span></div>
                      <div>Allocated Bed: <span className="font-bold text-white font-mono">{student.hostel.bedNumber}</span></div>
                      <div>Chief Warden: <span className="font-medium text-cyan-300">{student.hostel.wardenName}</span></div>
                      <div>Mess Plan: <span className="font-medium text-slate-200">{student.hostel.messPackage}</span></div>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center text-slate-400 rounded-xl border border-slate-800 bg-slate-900/20">
                    <Building2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p>Student is registered as a Day Scholar. No active hostel allocation on file.</p>
                  </div>
                )}
              </div>
            )}

            {/* 9. TRANSPORT FLEET */}
            {activeTab === "transport" && (
              <div className="space-y-4 animate-fade-in">
                {student.transport ? (
                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white flex items-center space-x-1.5">
                        <Bus className="w-4 h-4 text-cyan-400" />
                        <span>Campus Transit Boarding Pass</span>
                      </h4>
                      <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-cyan-500/15 text-cyan-300">
                        ACTIVE ROUTE
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-slate-300">
                      <div>Assigned Route: <span className="font-bold text-white">{student.transport.routeNumber}</span></div>
                      <div>Pickup Point: <span className="font-medium text-emerald-300">{student.transport.pickupPoint}</span></div>
                      <div>Bus Reg. No: <span className="font-mono text-cyan-300">{student.transport.busNumber}</span></div>
                      <div>Pass Expiry: <span className="font-mono text-slate-400">{student.transport.passValidUntil}</span></div>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center text-slate-400 rounded-xl border border-slate-800 bg-slate-900/20">
                    <Bus className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p>Student uses personal conveyance or resides in campus hostel.</p>
                  </div>
                )}
              </div>
            )}

            {/* 10. CERTIFICATES & DOCUMENTS */}
            {activeTab === "documents" && (
              <div className="space-y-4 animate-fade-in">
                {/* Official University Document Generator */}
                <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-950/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-cyan-300 flex items-center space-x-1.5">
                      <Award className="w-4 h-4 text-cyan-400" />
                      <span>Instant Official Document Generation Studio</span>
                    </h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">
                      QR SEALED
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Generate authentic, watermark-sealed institutional certificates with unique verification QR stamps for <strong>{student.fullName}</strong>.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    <button
                      onClick={() => {
                        setSelectedDocType("bonafide");
                        setIsDocModalOpen(true);
                      }}
                      className="p-2.5 rounded-xl border border-slate-700 bg-slate-900/80 hover:bg-slate-800 text-left transition space-y-1 hover:border-cyan-500/50"
                    >
                      <div className="text-xs font-bold text-white flex items-center justify-between">
                        <span>Bonafide Certificate</span>
                        <ExternalLink className="w-3 h-3 text-cyan-400" />
                      </div>
                      <div className="text-[10px] text-slate-400">Institutional proof of enrollment & good standing</div>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedDocType("transcript");
                        setIsDocModalOpen(true);
                      }}
                      className="p-2.5 rounded-xl border border-slate-700 bg-slate-900/80 hover:bg-slate-800 text-left transition space-y-1 hover:border-cyan-500/50"
                    >
                      <div className="text-xs font-bold text-white flex items-center justify-between">
                        <span>Academic Transcript</span>
                        <ExternalLink className="w-3 h-3 text-cyan-400" />
                      </div>
                      <div className="text-[10px] text-slate-400">Semester SGPA, credits earned & CGPA memo</div>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedDocType("gatepass");
                        setIsDocModalOpen(true);
                      }}
                      className="p-2.5 rounded-xl border border-slate-700 bg-slate-900/80 hover:bg-slate-800 text-left transition space-y-1 hover:border-cyan-500/50"
                    >
                      <div className="text-xs font-bold text-white flex items-center justify-between">
                        <span>Campus Gate Pass</span>
                        <ExternalLink className="w-3 h-3 text-cyan-400" />
                      </div>
                      <div className="text-[10px] text-slate-400">Authorized exit permit with warden approval</div>
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200">Verified Academic Credentials & Uploads</h4>
                  <div className="space-y-2">
                    {student.documents.map((d) => (
                      <div key={d.id} className="p-2.5 rounded-lg bg-slate-950/40 flex items-center justify-between">
                        <div className="flex items-center space-x-2.5">
                          <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                          <div>
                            <div className="font-semibold text-white">{d.name}</div>
                            <div className="text-[10px] text-slate-500">Verified on {d.uploadedDate}</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            VERIFIED
                          </span>
                          <button
                            onClick={() => notify(`Downloading ${d.name}...`)}
                            className="p-1 text-slate-400 hover:text-white"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 11. MENTORSHIP DETAILS */}
            {activeTab === "mentorship" && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <span className="text-[10px] text-slate-400 uppercase">Faculty Mentor Allocation</span>
                  <div className="text-sm font-bold text-white">{student.assignedMentor.facultyName}</div>
                  <div className="text-xs text-cyan-400">{student.assignedMentor.designation} · Faculty ID: {student.assignedMentor.facultyId}</div>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200">1-on-1 Counseling Logs</h4>
                  {student.mentorshipHistory.map((m, i) => (
                    <div key={i} className="p-3 rounded-lg bg-slate-950/40 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-emerald-300">{m.discussionTopic}</span>
                        <span className="text-slate-500 font-mono">{m.date}</span>
                      </div>
                      <p className="text-[11px] text-slate-400">{m.actionItems}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 12. ACTIVITY HISTORY */}
            {activeTab === "activity" && (
              <div className="space-y-3 animate-fade-in">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200">Campus Activities & Co-Curricular Log</h4>
                  {student.activities.map((act, i) => (
                    <div key={i} className="p-3 rounded-lg bg-slate-950/40 flex items-start space-x-3">
                      <div className="w-7 h-7 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center shrink-0">
                        <Activity className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white">{act.title}</span>
                          <span className="text-[10px] font-mono text-slate-500">{act.date}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">{act.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Digital ID Card Modal */}
      <DigitalIdCardModal
        student={student}
        isOpen={isIdCardOpen}
        onClose={() => setIsIdCardOpen(false)}
      />

      {/* Official Institutional Document Modal */}
      <InstitutionalDocumentModal
        student={student}
        initialDocType={selectedDocType}
        isOpen={isDocModalOpen}
        onClose={() => setIsDocModalOpen(false)}
      />
    </>
  );
}
