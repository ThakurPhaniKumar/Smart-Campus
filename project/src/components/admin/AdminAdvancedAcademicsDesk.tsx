import React, { useState } from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle,
  Clock,
  FileCheck,
  GraduationCap,
  Plus,
  Search,
  Sparkles,
  Users,
  AlertTriangle,
  Layers,
  HelpCircle,
  Building,
} from "lucide-react";
import { adminAdvancedErpService } from "@/services/adminAdvancedErpService";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";

export function AdminAdvancedAcademicsDesk() {
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  const [activeTab, setActiveTab] = useState<
    "course_reg" | "add_drop" | "credit_audit" | "exam_halls" | "invigilation" | "revaluation" | "question_bank"
  >("course_reg");

  const [courseRegWindows, setCourseRegWindows] = useState(() => adminAdvancedErpService.getCourseRegWindows());
  const [addDropRequests, setAddDropRequests] = useState(() => adminAdvancedErpService.getAddDropRequests());
  const [creditAudits, setCreditAudits] = useState(() => adminAdvancedErpService.getCreditAudits());
  const [examHalls, setExamHalls] = useState(() => adminAdvancedErpService.getExamHalls());
  const [invigilationDuties, setInvigilationDuties] = useState(() => adminAdvancedErpService.getInvigilationDuties());
  const [revaluations, setRevaluations] = useState(() => adminAdvancedErpService.getRevaluationRequests());
  const [questionBank, setQuestionBank] = useState(() => adminAdvancedErpService.getQuestionBank());

  // Search & filter
  const [searchQuery, setSearchQuery] = useState("");

  // Revaluation modal
  const [selectedRev, setSelectedRev] = useState<any | null>(null);
  const [revisedMarksInput, setRevisedMarksInput] = useState<number>(0);

  // Question bank modal
  const [isQbModalOpen, setIsQbModalOpen] = useState(false);
  const [qbSubjectCode, setQbSubjectCode] = useState("CS601");
  const [qbSubjectTitle, setQbSubjectTitle] = useState("Compiler Design");
  const [qbUnit, setQbUnit] = useState(1);
  const [qbBloom, setQbBloom] = useState<any>("Apply");
  const [qbDifficulty, setQbDifficulty] = useState<any>("Medium");
  const [qbMarks, setQbMarks] = useState(10);
  const [qbQuestionText, setQbQuestionText] = useState("");

  const handleToggleWindow = (id: string, currentStatus: any) => {
    const nextStatus = currentStatus === "Active" ? "Closed" : "Active";
    adminAdvancedErpService.toggleCourseRegWindow(id, nextStatus);
    setCourseRegWindows(adminAdvancedErpService.getCourseRegWindows());
    notify(`Course registration window updated to ${nextStatus}`);
  };

  const handleProcessAddDrop = (id: string, status: any) => {
    adminAdvancedErpService.processAddDropRequest(id, status);
    setAddDropRequests(adminAdvancedErpService.getAddDropRequests());
    notify(`Subject add/drop request marked as ${status}`);
  };

  const handleSaveRevaluation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRev) return;
    adminAdvancedErpService.processRevaluation(selectedRev.id, "Marks Revised", revisedMarksInput);
    setRevaluations(adminAdvancedErpService.getRevaluationRequests());
    notify(`Revaluation marks updated: ${selectedRev.originalMarks} -> ${revisedMarksInput}`);
    setSelectedRev(null);
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qbQuestionText) {
      notify("Please provide the question description");
      return;
    }
    adminAdvancedErpService.addQuestionBankItem({
      subjectCode: qbSubjectCode,
      subjectTitle: qbSubjectTitle,
      unit: qbUnit,
      bloomLevel: qbBloom,
      difficulty: qbDifficulty,
      marks: qbMarks,
      questionText: qbQuestionText,
      authorFaculty: "Academic Controller",
      status: "Approved",
    });
    setQuestionBank(adminAdvancedErpService.getQuestionBank());
    setIsQbModalOpen(false);
    setQbQuestionText("");
    notify("Question blueprint added to Question Bank");
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b pb-3" style={{ borderColor: "var(--theme-border)" }}>
        {[
          { id: "course_reg", label: "Course Registration Windows", icon: Calendar },
          { id: "add_drop", label: "Subject Add/Drop Requests", icon: Layers },
          { id: "credit_audit", label: "Degree & Credit Audit", icon: GraduationCap },
          { id: "exam_halls", label: "Exam Hall Allocation", icon: Building },
          { id: "invigilation", label: "Invigilation Duties", icon: Users },
          { id: "revaluation", label: "Revaluation Review Desk", icon: FileCheck },
          { id: "question_bank", label: "Question Bank & Blueprints", icon: HelpCircle },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setSearchQuery("");
              }}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-sm"
                  : isDarkMode
                  ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. COURSE REGISTRATION WINDOWS */}
      {activeTab === "course_reg" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Semester Course Registration Windows</h2>
              <p className="text-xs text-slate-400">Configure academic enrollment windows, allowable credit limits, and submission schedules</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courseRegWindows.map((win) => (
              <div
                key={win.id}
                className="p-5 rounded-xl border backdrop-blur-md"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold text-base text-slate-100">
                    Semester {win.semester} &bull; {win.academicYear}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      win.status === "Active"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {win.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-400 mb-4">
                  <div className="flex justify-between">
                    <span>Registration Duration:</span>
                    <span className="font-mono text-slate-200">
                      {win.startDate} to {win.endDate}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Credit Range Allowable:</span>
                    <span className="font-mono text-cyan-400 font-bold">
                      {win.minCredits} - {win.maxCredits} Credits
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Registered Candidates:</span>
                    <span className="font-mono text-slate-200">{win.registeredStudentsCount} Enrolled</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex justify-end">
                  <button
                    onClick={() => handleToggleWindow(win.id, win.status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      win.status === "Active"
                        ? "bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
                        : "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                    }`}
                  >
                    {win.status === "Active" ? "Close Registration" : "Open Registration Window"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. SUBJECT ADD/DROP REQUESTS */}
      {activeTab === "add_drop" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Subject Add / Drop / Swap Petitions</h2>
              <p className="text-xs text-slate-400">Student course adjustments reviewed against prerequisite rules and credit caps</p>
            </div>
          </div>

          <div
            className="rounded-xl border overflow-hidden"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Roll Number</th>
                    <th className="px-4 py-3">Action Type</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Justification</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Review Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {addDropRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-semibold text-slate-100">{req.studentName}</td>
                      <td className="px-4 py-3 font-mono text-cyan-400">{req.rollNumber}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {req.requestType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-200">
                        <span className="font-mono text-cyan-300 font-bold">{req.subjectCode}</span> - {req.subjectTitle}
                      </td>
                      <td className="px-4 py-3 text-slate-400 max-w-xs truncate">{req.reason}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            req.approvalStatus === "Approved HOD"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : req.approvalStatus === "Rejected"
                              ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          }`}
                        >
                          {req.approvalStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        {req.approvalStatus === "Pending Advisor" ? (
                          <>
                            <button
                              onClick={() => handleProcessAddDrop(req.id, "Approved HOD")}
                              className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px]"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleProcessAddDrop(req.id, "Rejected")}
                              className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px]"
                            >
                              Reject
                            </button>
                          </>
                        ) : (
                          <span className="text-slate-500 text-[11px]">Decided</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. DEGREE & CREDIT AUDIT */}
      {activeTab === "credit_audit" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Student Credit Progression & Degree Audit</h2>
              <p className="text-xs text-slate-400">Institutional graduation eligibility benchmarked against AICTE 160-credit threshold</p>
            </div>
          </div>

          <div
            className="rounded-xl border overflow-hidden"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Roll Number</th>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Core Credits</th>
                    <th className="px-4 py-3">Electives</th>
                    <th className="px-4 py-3">Internship</th>
                    <th className="px-4 py-3">Total Earned / Required</th>
                    <th className="px-4 py-3">CGPA</th>
                    <th className="px-4 py-3 text-right">Graduation Standing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {creditAudits.map((aud) => (
                    <tr key={aud.rollNumber} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-cyan-400">{aud.rollNumber}</td>
                      <td className="px-4 py-3 font-semibold text-slate-100">{aud.studentName}</td>
                      <td className="px-4 py-3 text-slate-400">{aud.department}</td>
                      <td className="px-4 py-3 font-mono text-slate-300">{aud.coreCreditsCompleted}</td>
                      <td className="px-4 py-3 font-mono text-slate-300">{aud.electiveCreditsCompleted}</td>
                      <td className="px-4 py-3 font-mono text-slate-300">{aud.internshipCreditsCompleted}</td>
                      <td className="px-4 py-3 font-mono font-bold text-slate-100">
                        {aud.totalEarnedCredits} / {aud.requiredGraduationCredits}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-cyan-400">{aud.cgpa}</td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            aud.graduationEligibility === "Eligible"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : aud.graduationEligibility === "In Progress"
                              ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                              : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                          }`}
                        >
                          {aud.graduationEligibility}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. EXAM HALL ALLOCATION */}
      {activeTab === "exam_halls" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Examination Hall & Seating Arrangement</h2>
              <p className="text-xs text-slate-400">Classroom allocations, seating capacity limits, and invigilation desk assignments</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {examHalls.map((hall) => (
              <div
                key={hall.id}
                className="p-5 rounded-xl border backdrop-blur-md"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-base text-cyan-400 font-mono">{hall.hallNumber}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {hall.status}
                  </span>
                </div>
                <div className="text-xs text-slate-300 font-medium mb-1">{hall.building}</div>
                <div className="space-y-1.5 text-xs text-slate-400 mb-3">
                  <div className="flex justify-between">
                    <span>Cycle Code:</span>
                    <span className="font-mono text-slate-200">{hall.examCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Seating Capacity:</span>
                    <span className="font-mono text-slate-200">
                      {hall.allocatedCount} / {hall.capacity} Desks Occupied
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Date & Session:</span>
                    <span className="font-mono text-slate-200">{hall.session}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Assigned Invigilator:</span>
                    <span className="text-slate-200 font-semibold">{hall.invigilatorName}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. INVIGILATION DUTIES */}
      {activeTab === "invigilation" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Faculty Invigilation Duty Roster</h2>
              <p className="text-xs text-slate-400">Exam duty assignments, reporting schedules, and hall attendance logs</p>
            </div>
          </div>

          <div
            className="rounded-xl border overflow-hidden"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Faculty Name</th>
                    <th className="px-4 py-3">Employee ID</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Hall Assigned</th>
                    <th className="px-4 py-3">Exam Date</th>
                    <th className="px-4 py-3">Session</th>
                    <th className="px-4 py-3">Reporting Time</th>
                    <th className="px-4 py-3 text-right">Duty Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {invigilationDuties.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-semibold text-slate-100">{inv.facultyName}</td>
                      <td className="px-4 py-3 font-mono text-slate-400">{inv.employeeId}</td>
                      <td className="px-4 py-3 text-slate-300">{inv.department}</td>
                      <td className="px-4 py-3 font-mono font-bold text-cyan-400">{inv.hallNumber}</td>
                      <td className="px-4 py-3 font-mono text-slate-300">{inv.examDate}</td>
                      <td className="px-4 py-3 text-slate-300">{inv.session}</td>
                      <td className="px-4 py-3 font-mono text-amber-400">{inv.reportingTime}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {inv.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 6. REVALUATION DESK */}
      {activeTab === "revaluation" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Grade Appeal & Revaluation Review Desk</h2>
              <p className="text-xs text-slate-400">Student re-totaling and script re-evaluation cases, fee receipts, and mark revision</p>
            </div>
          </div>

          <div
            className="rounded-xl border overflow-hidden"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Case ID</th>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Roll Number</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Original Marks</th>
                    <th className="px-4 py-3">Revalued Marks</th>
                    <th className="px-4 py-3">Fee Status</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {revaluations.map((rev) => (
                    <tr key={rev.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-cyan-400">{rev.requestNumber}</td>
                      <td className="px-4 py-3 font-semibold text-slate-100">{rev.studentName}</td>
                      <td className="px-4 py-3 font-mono text-slate-300">{rev.rollNumber}</td>
                      <td className="px-4 py-3 text-slate-300">
                        {rev.subjectCode} - {rev.subjectTitle}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-400">{rev.originalMarks} / 60</td>
                      <td className="px-4 py-3 font-mono font-bold text-emerald-400">
                        {rev.revaluedMarks !== undefined ? `${rev.revaluedMarks} / 60` : "Pending"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400">Paid ₹500</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {rev.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => {
                            setSelectedRev(rev);
                            setRevisedMarksInput(rev.revaluedMarks || rev.originalMarks);
                          }}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px]"
                        >
                          Revise Score
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 7. QUESTION BANK */}
      {activeTab === "question_bank" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Question Bank & Bloom's Taxonomy Blueprints</h2>
              <p className="text-xs text-slate-400">Categorized course question repositories mapped to Bloom's cognitive difficulty levels</p>
            </div>
            <button
              onClick={() => setIsQbModalOpen(true)}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Blueprint Question</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {questionBank.map((qb) => (
              <div
                key={qb.id}
                className="p-5 rounded-xl border backdrop-blur-md"
                style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    {qb.subjectCode} &bull; Unit {qb.unit}
                  </span>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-500/10 text-purple-400">
                      Bloom: {qb.bloomLevel}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-400 font-mono">
                      {qb.marks} Marks
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-200 mb-3 font-medium leading-relaxed">{qb.questionText}</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                  <span>Author: {qb.authorFaculty}</span>
                  <span className="text-slate-300 font-semibold">Difficulty: {qb.difficulty}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REVALUATION MODAL */}
      {selectedRev && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-md p-6 rounded-2xl border shadow-2xl relative"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <h3 className="text-base font-bold text-slate-100 mb-3">Revaluation Mark Revision</h3>
            <p className="text-xs text-slate-400 mb-4">
              Student: <span className="text-slate-200 font-semibold">{selectedRev.studentName}</span> (Roll: {selectedRev.rollNumber})
              <br />
              Subject: {selectedRev.subjectCode} - {selectedRev.subjectTitle}
              <br />
              Original SEE Score: <span className="font-mono text-cyan-400">{selectedRev.originalMarks} / 60</span>
            </p>

            <form onSubmit={handleSaveRevaluation} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Revised Marks (Max 60)</label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  required
                  value={revisedMarksInput}
                  onChange={(e) => setRevisedMarksInput(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedRev(null)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold">
                  Confirm Revision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUESTION BANK MODAL */}
      {isQbModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-lg p-6 rounded-2xl border shadow-2xl relative"
            style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
          >
            <h3 className="text-base font-bold text-slate-100 mb-4 flex items-center space-x-2">
              <HelpCircle className="w-5 h-5 text-cyan-400" />
              <span>Add Blueprint Question Item</span>
            </h3>

            <form onSubmit={handleAddQuestion} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Subject Code</label>
                  <input
                    type="text"
                    required
                    value={qbSubjectCode}
                    onChange={(e) => setQbSubjectCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Subject Title</label>
                  <input
                    type="text"
                    required
                    value={qbSubjectTitle}
                    onChange={(e) => setQbSubjectTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Unit Number</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={qbUnit}
                    onChange={(e) => setQbUnit(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Bloom Level</label>
                  <select
                    value={qbBloom}
                    onChange={(e) => setQbBloom(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Remember">Remember (L1)</option>
                    <option value="Understand">Understand (L2)</option>
                    <option value="Apply">Apply (L3)</option>
                    <option value="Analyze">Analyze (L4)</option>
                    <option value="Evaluate">Evaluate (L5)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Marks Weightage</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={qbMarks}
                    onChange={(e) => setQbMarks(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Question Description</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Enter full theoretical or analytical question statement..."
                  value={qbQuestionText}
                  onChange={(e) => setQbQuestionText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsQbModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold">
                  Add to Question Bank
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
