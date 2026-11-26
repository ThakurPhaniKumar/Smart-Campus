import React, { useState } from "react";
import {
  ClipboardList,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Award,
  FileText,
  AlertTriangle,
  Printer,
  Download,
  X,
  ChevronRight,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { adminErpService } from "@/services/adminErpService";
import type { ExaminationScheduleRecord, StudentExamMarkRecord } from "@/types/adminErp.types";

export function AdminExaminationsDesk() {
  const { isDarkMode } = useTheme();
  const { notify } = useToast();

  const [exams, setExams] = useState<ExaminationScheduleRecord[]>(adminErpService.getExaminations());
  const [selectedExam, setSelectedExam] = useState<ExaminationScheduleRecord | null>(exams[0] || null);

  // Sample student marks for current exam
  const [marksList, setMarksList] = useState<StudentExamMarkRecord[]>([
    {
      studentId: "std-1",
      rollNumber: "2303A51638",
      studentName: "Challuri Nanda Kishore",
      subjectCode: "CS601",
      subjectName: "Advanced Distributed Database Systems",
      cieMarks: 38, // out of 40
      seeMarks: 54, // out of 60
      totalMarks: 92,
      grade: "O",
      gradePoints: 10,
      status: "Pass",
    },
    {
      studentId: "std-2",
      rollNumber: "2303A51639",
      studentName: "Priya Sharma",
      subjectCode: "CS601",
      subjectName: "Advanced Distributed Database Systems",
      cieMarks: 39,
      seeMarks: 57,
      totalMarks: 96,
      grade: "O",
      gradePoints: 10,
      status: "Pass",
    },
    {
      studentId: "std-3",
      rollNumber: "2303A51640",
      studentName: "Rohit Reddy",
      subjectCode: "CS601",
      subjectName: "Advanced Distributed Database Systems",
      cieMarks: 28,
      seeMarks: 42,
      totalMarks: 70,
      grade: "A",
      gradePoints: 8,
      status: "Pass",
    },
    {
      studentId: "std-4",
      rollNumber: "2303A51641",
      studentName: "Sneha Verma",
      subjectCode: "CS601",
      subjectName: "Advanced Distributed Database Systems",
      cieMarks: 24,
      seeMarks: 38,
      totalMarks: 62,
      grade: "B+",
      gradePoints: 7,
      status: "Pass",
    },
  ]);

  // Modals
  const [isAddExamOpen, setIsAddExamOpen] = useState(false);
  const [isGradeCardOpen, setIsGradeCardOpen] = useState(false);
  const [gradeCardStudent, setGradeCardStudent] = useState<StudentExamMarkRecord | null>(null);

  const [examForm, setExamForm] = useState({
    examCode: "",
    title: "",
    examType: "Mid-Term 2" as ExaminationScheduleRecord["examType"],
    departmentCode: "CSE",
    semester: 4,
    academicYear: "2025-2026",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    subjectsCount: 5,
    registeredStudents: 180,
  });

  const handleSaveExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examForm.title) {
      notify("Please provide examination title");
      return;
    }
    const created = adminErpService.addExamination({
      examCode: examForm.examCode || `EXAM-2026-${Date.now().toString().slice(-4)}`,
      title: examForm.title,
      examType: examForm.examType,
      departmentCode: examForm.departmentCode,
      semester: Number(examForm.semester),
      academicYear: examForm.academicYear,
      startDate: examForm.startDate,
      endDate: examForm.endDate,
      status: "Scheduled",
      subjectsCount: Number(examForm.subjectsCount),
      registeredStudents: Number(examForm.registeredStudents),
    });
    setExams(adminErpService.getExaminations());
    setIsAddExamOpen(false);
    notify(`Examination cycle "${created.title}" scheduled`);
  };

  const handlePublishResults = (examId: string) => {
    if (confirm("Are you sure you want to publish official results? Once published, students and faculty can view their final grade records.")) {
      adminErpService.publishExamResults(examId);
      setExams(adminErpService.getExaminations());
      notify("Official examination results published to Student Portals & Transcripts");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-purple-400" />
            <span>Examinations, Gradebook & Result Publishing Desk</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            CIE (Internal 40M) and SEE (External 60M) grade records, SGPA calculation, and result publishing controls
          </p>
        </div>

        <button
          onClick={() => setIsAddExamOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-md shadow-purple-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Examination</span>
        </button>
      </div>

      {/* Exam Cycle Selector Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {exams.map((ex) => {
          const isSelected = selectedExam?.id === ex.id;
          const isPublished = ex.status === "Published";

          return (
            <div
              key={ex.id}
              onClick={() => setSelectedExam(ex)}
              className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                isSelected
                  ? "bg-purple-500/10 border-purple-500 shadow-lg shadow-purple-500/10"
                  : isDarkMode
                  ? "bg-slate-900/60 hover:bg-slate-800/80 border-slate-800"
                  : "bg-white hover:bg-slate-50 border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30">
                  {ex.examCode}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isPublished
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  }`}
                >
                  {ex.status}
                </span>
              </div>

              <h4 className="font-bold text-white text-sm mt-2">{ex.title}</h4>

              <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 mt-3 border-t border-slate-800/80 pt-2">
                <div>
                  <span className="text-[10px] block">Dates</span>
                  <span className="font-mono text-white text-[11px]">{ex.startDate}</span>
                </div>
                <div>
                  <span className="text-[10px] block">Enrollment</span>
                  <span className="font-bold text-white text-[11px]">{ex.registeredStudents} Candidates</span>
                </div>
              </div>

              {/* Publish Action Button */}
              {!isPublished && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePublishResults(ex.id);
                  }}
                  className="w-full mt-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-colors shadow"
                >
                  Publish Official Results
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Exam Roster & Marks Table */}
      {selectedExam && (
        <div
          className={`p-6 rounded-2xl border shadow-xl space-y-4 ${
            isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">{selectedExam.title}</h3>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold">
                  Sem {selectedExam.semester} ({selectedExam.departmentCode})
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Evaluated out of 100 Marks (Continuous Internal: 40M + Semester End: 60M)
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-400">Grading Scale: 10-Point UGC Scale</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/50 text-slate-400 uppercase font-mono text-[11px]">
                  <th className="py-3 px-4 font-bold">Roll Number</th>
                  <th className="py-3 px-4 font-bold">Student Name</th>
                  <th className="py-3 px-4 font-bold">Course Title</th>
                  <th className="py-3 px-4 font-bold">CIE (40M)</th>
                  <th className="py-3 px-4 font-bold">SEE (60M)</th>
                  <th className="py-3 px-4 font-bold">Total (100M)</th>
                  <th className="py-3 px-4 font-bold">Letter Grade</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold text-right">Grade Card</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {marksList.map((m) => (
                  <tr key={m.studentId} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-cyan-300">{m.rollNumber}</td>
                    <td className="py-3 px-4 font-bold text-white">{m.studentName}</td>
                    <td className="py-3 px-4 text-slate-300">{m.subjectName}</td>
                    <td className="py-3 px-4 font-mono text-slate-200">{m.cieMarks}</td>
                    <td className="py-3 px-4 font-mono text-slate-200">{m.seeMarks}</td>
                    <td className="py-3 px-4 font-mono font-bold text-white">{m.totalMarks}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                        {m.grade} ({m.gradePoints} GP)
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {m.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setGradeCardStudent(m);
                          setIsGradeCardOpen(true);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                        title="View Official Marks Memo / Grade Card"
                      >
                        <FileText className="w-3.5 h-3.5 text-cyan-400" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 1: SCHEDULE EXAM */}
      {/* ==================================================================== */}
      {isAddExamOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 space-y-4 text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Create Examination Cycle</h3>
              <button onClick={() => setIsAddExamOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveExam} className="space-y-3">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Examination Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Continuous Internal Evaluation 2 (CIE-2)"
                  value={examForm.title}
                  onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Exam Type</label>
                  <select
                    value={examForm.examType}
                    onChange={(e) => setExamForm({ ...examForm, examType: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="Mid-Term 1">Mid-Term 1</option>
                    <option value="Mid-Term 2">Mid-Term 2</option>
                    <option value="End Semester Final">End Semester Final</option>
                    <option value="Lab Practical">Lab Practical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Department</label>
                  <select
                    value={examForm.departmentCode}
                    onChange={(e) => setExamForm({ ...examForm, departmentCode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="CSE">CSE</option>
                    <option value="ECE">ECE</option>
                    <option value="MECH">MECH</option>
                    <option value="CIVIL">CIVIL</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Start Date</label>
                  <input
                    type="date"
                    value={examForm.startDate}
                    onChange={(e) => setExamForm({ ...examForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">End Date</label>
                  <input
                    type="date"
                    value={examForm.endDate}
                    onChange={(e) => setExamForm({ ...examForm, endDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white font-mono"
                  />
                </div>
              </div>

              <div className="border-t border-slate-800 pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddExamOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold"
                >
                  Schedule Exam
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: OFFICIAL GRADE CARD / MARKS MEMO */}
      {/* ==================================================================== */}
      {isGradeCardOpen && gradeCardStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-3xl border border-slate-300 bg-white text-slate-900 p-6 sm:p-8 space-y-5 shadow-2xl">
            {/* Header Letterhead */}
            <div className="text-center border-b-2 border-slate-900 pb-3">
              <h2 className="text-lg font-black uppercase tracking-tight">Smart Campus Institute of Advanced Technology</h2>
              <p className="text-[11px] font-mono font-bold text-slate-600">OFFICIAL STATEMENT OF GRADES &bull; AUTUMN 2026</p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <p><strong>Candidate:</strong> {gradeCardStudent.studentName}</p>
              <p><strong>Roll No:</strong> <span className="font-mono">{gradeCardStudent.rollNumber}</span></p>
              <p><strong>Course:</strong> B.Tech (Computer Science & Engg)</p>
              <p><strong>Semester:</strong> IV (Even Semester)</p>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-100 border-b border-slate-200 font-mono text-[11px]">
                  <tr>
                    <th className="p-2">Subject</th>
                    <th className="p-2">CIE (40)</th>
                    <th className="p-2">SEE (60)</th>
                    <th className="p-2">Total</th>
                    <th className="p-2">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-100">
                    <td className="p-2 font-bold">{gradeCardStudent.subjectName}</td>
                    <td className="p-2 font-mono">{gradeCardStudent.cieMarks}</td>
                    <td className="p-2 font-mono">{gradeCardStudent.seeMarks}</td>
                    <td className="p-2 font-mono font-bold">{gradeCardStudent.totalMarks}</td>
                    <td className="p-2 font-bold text-indigo-700">{gradeCardStudent.grade} ({gradeCardStudent.gradePoints} GP)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between text-xs font-bold pt-4 border-t border-slate-200">
              <span>SGPA: 9.20 &bull; Result: PASS (FIRST CLASS WITH DISTINCTION)</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsGradeCardOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 bg-slate-100 font-bold"
                >
                  Close
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white font-bold"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Memo</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
