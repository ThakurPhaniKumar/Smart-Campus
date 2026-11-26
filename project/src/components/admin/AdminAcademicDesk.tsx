import React, { useState, useEffect, useMemo } from "react";
import {
  Building2,
  GraduationCap,
  BookOpen,
  Calendar,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  MapPin,
  Layers,
  Award,
  X,
  FileText,
  Check,
  AlertTriangle,
  Eye,
  Download,
  BarChart3,
  TrendingUp,
  FolderOpen,
  Users,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { adminErpService } from "@/services/adminErpService";
import { academicContentService } from "@/services/academicContentService";
import type { ProgramRecord, SubjectRecord } from "@/types/adminErp.types";
import type { LectureResource, SubjectSyllabus, AcademicResourceAnalytics } from "@/types/academicContent.types";
import { DepartmentManagementDesk } from "./identity/DepartmentManagementDesk";
import { InteractiveAcademicCalendar } from "@/components/calendar/InteractiveAcademicCalendar";
import { AcademicDocumentViewerModal } from "../academics/AcademicDocumentViewerModal";

export function AdminAcademicDesk() {
  const { isDarkMode } = useTheme();
  const { notify } = useToast();

  const [activeTab, setActiveTab] = useState<
    "departments" | "programs" | "subjects" | "syllabus_governance" | "content_approval" | "academic_analytics" | "calendar"
  >("departments");

  const [programs, setPrograms] = useState<ProgramRecord[]>(adminErpService.getPrograms());
  const [subjects, setSubjects] = useState<SubjectRecord[]>(adminErpService.getSubjects());
  const [resources, setResources] = useState<LectureResource[]>([]);
  const [syllabi, setSyllabi] = useState<SubjectSyllabus[]>([]);
  const [analytics, setAnalytics] = useState<AcademicResourceAnalytics | null>(null);

  const [searchTerm, setSearchTerm] = useState("");

  // Modals state
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);
  const [activeViewerResource, setActiveViewerResource] = useState<LectureResource | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  const [subjectForm, setSubjectForm] = useState({
    code: "",
    name: "",
    departmentCode: "CSE",
    semester: 4,
    credits: 4,
    lectureHours: 3,
    tutorialHours: 1,
    labHours: 0,
    prerequisites: "None",
  });

  useEffect(() => {
    const refresh = () => {
      setResources(academicContentService.getResources());
      setSyllabi(academicContentService.getAllSyllabi());
      setAnalytics(academicContentService.getAcademicAnalytics());
    };
    refresh();
    const unsub = academicContentService.subscribe(refresh);
    return () => unsub();
  }, []);

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectForm.code || !subjectForm.name) {
      notify("Please fill in Subject Code and Name");
      return;
    }
    const created = adminErpService.addSubject({
      code: subjectForm.code.toUpperCase(),
      name: subjectForm.name,
      departmentCode: subjectForm.departmentCode,
      semester: Number(subjectForm.semester),
      credits: Number(subjectForm.credits),
      lectureHours: Number(subjectForm.lectureHours),
      tutorialHours: Number(subjectForm.tutorialHours),
      labHours: Number(subjectForm.labHours),
      prerequisites: subjectForm.prerequisites,
      syllabusUnitsCount: 5,
    });
    setSubjects(adminErpService.getSubjects());
    setIsAddSubjectOpen(false);
    notify(`Course Subject "${created.code}: ${created.name}" registered in curriculum`);
  };

  const handleApproveMaterial = (resourceId: string, title: string) => {
    academicContentService.setPublicationStatus(resourceId, "Approved");
    notify(`Approved & Published: "${title}" is now available to all students`);
  };

  const handleRejectMaterial = (resourceId: string, title: string) => {
    const reason = prompt("Enter remarks or revision requirements for faculty:", "Please format slides per university template.");
    if (reason !== null) {
      academicContentService.setPublicationStatus(resourceId, "Rejected", reason);
      notify(`Rejected "${title}": returned to faculty with review remarks`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-cyan-400" />
            <span>Academic Architecture & Content Governance</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Departments, Degree Programs, Digital Syllabi, Material Moderation, and Academic Analytics
          </p>
        </div>

        {/* Tab Pills */}
        <div className="flex items-center p-1 rounded-xl bg-slate-800/80 border border-slate-700 overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab("departments")}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
              activeTab === "departments" ? "bg-cyan-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Departments (12)
          </button>
          <button
            onClick={() => setActiveTab("programs")}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
              activeTab === "programs" ? "bg-cyan-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Programs ({programs.length})
          </button>
          <button
            onClick={() => setActiveTab("subjects")}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
              activeTab === "subjects" ? "bg-cyan-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Curriculum ({subjects.length})
          </button>
          <button
            onClick={() => setActiveTab("syllabus_governance")}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
              activeTab === "syllabus_governance" ? "bg-cyan-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Syllabus Governance
          </button>
          <button
            onClick={() => setActiveTab("content_approval")}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap flex items-center space-x-1 ${
              activeTab === "content_approval" ? "bg-cyan-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            <span>Material Approval</span>
            {analytics && analytics.pendingApproval > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500 text-white font-mono">
                {analytics.pendingApproval}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("academic_analytics")}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
              activeTab === "academic_analytics" ? "bg-cyan-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Resource Analytics
          </button>
          <button
            onClick={() => setActiveTab("calendar")}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
              activeTab === "calendar" ? "bg-cyan-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Academic Calendar
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: DEPARTMENTS */}
      {/* ==================================================================== */}
      {activeTab === "departments" && <DepartmentManagementDesk />}

      {/* ==================================================================== */}
      {/* TAB 2: DEGREE PROGRAMS */}
      {/* ==================================================================== */}
      {activeTab === "programs" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {programs.map((prog) => (
              <div
                key={prog.id}
                className={`p-5 rounded-2xl border shadow-xl space-y-3 ${
                  isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
                      {prog.code} &bull; {prog.degree}
                    </span>
                    <h4 className="text-base font-bold text-white mt-1.5">{prog.name}</h4>
                  </div>
                  <GraduationCap className="w-5 h-5 text-indigo-400" />
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs pt-2">
                  <div className="p-2 rounded-xl bg-slate-800/40 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Duration</span>
                    <span className="font-bold text-white">{prog.durationYears} Years ({prog.totalSemesters} Sem)</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-800/40 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Total Credits</span>
                    <span className="font-bold text-white">{prog.totalCredits} Credits</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-800/40 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Seat Capacity</span>
                    <span className="font-bold text-white">{prog.intakeCapacity} Students</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: CURRICULUM SUBJECTS */}
      {/* ==================================================================== */}
      {activeTab === "subjects" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 max-w-sm relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search subject code, title or department..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border bg-slate-900 border-slate-700 text-white text-xs placeholder-slate-500"
              />
            </div>
            <button
              onClick={() => setIsAddSubjectOpen(true)}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg"
            >
              <Plus className="w-4 h-4" />
              <span>Add Subject</span>
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/60 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Subject Code & Name</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Sem</th>
                  <th className="py-3 px-4">Credits</th>
                  <th className="py-3 px-4">L-T-P</th>
                  <th className="py-3 px-4">Syllabus Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300">
                {subjects
                  .filter((s) => !searchTerm || s.code.includes(searchTerm.toUpperCase()) || s.name.toLowerCase().includes(searchTerm.toLowerCase()))
                  .map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-800/30">
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-cyan-400">[{sub.code}]</span>
                        <span className="font-semibold text-slate-100 ml-2">{sub.name}</span>
                      </td>
                      <td className="py-3 px-4">{sub.departmentCode}</td>
                      <td className="py-3 px-4 font-mono">Sem {sub.semester}</td>
                      <td className="py-3 px-4 font-bold text-emerald-400">{sub.credits}</td>
                      <td className="py-3 px-4 font-mono text-slate-400">{sub.lectureHours}-{sub.tutorialHours}-{sub.labHours}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                          Units I-V Active
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: SYLLABUS GOVERNANCE */}
      {/* ==================================================================== */}
      {activeTab === "syllabus_governance" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-400 block">Total Syllabi Governed</span>
              <span className="text-xl font-black text-white mt-1 block">{syllabi.length} Active Courses</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-400 block">Average Syllabus Coverage</span>
              <span className="text-xl font-black text-emerald-400 mt-1 block">
                {analytics?.overallSyllabusProgressPercent || 85}% University Aggregate
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-400 block">Subjects Missing Materials</span>
              <span className="text-xl font-black text-rose-400 mt-1 block">
                {analytics?.missingSubjectMaterials || 0} Deficit Courses
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {syllabi.map((syl) => {
              const progress = academicContentService.getFacultySyllabusProgress(syl.subjectCode);
              return (
                <div key={syl.id} className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                          {syl.subjectCode}
                        </span>
                        <strong className="text-base text-white">{syl.subjectName}</strong>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        {syl.department} · {syl.credits} Credits · Faculty: {syl.assignedFacultyName}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold text-emerald-400">{progress.overallPercent}% Covered</span>
                      <p className="text-[10px] text-slate-500">{progress.completedTopics} of {progress.totalTopics} Topics Taught</p>
                    </div>
                  </div>

                  {/* Units mini table */}
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
                    {syl.units.map((u) => {
                      const completedCount = u.topics.filter((t) => t.facultyStatus === "Completed" || t.facultyStatus === "Revised").length;
                      const pct = u.topics.length > 0 ? Math.round((completedCount / u.topics.length) * 100) : 0;
                      return (
                        <div key={u.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                          <span className="font-mono text-cyan-400 font-bold">{u.unitNumber}</span>
                          <div className="text-[11px] font-semibold text-slate-200 truncate mt-0.5">{u.title}</div>
                          <div className="mt-2 text-[10px] text-slate-400 flex justify-between">
                            <span>{completedCount}/{u.topics.length} Done</span>
                            <span className="font-bold text-emerald-400">{pct}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 5: MATERIAL APPROVAL & MODERATION */}
      {/* ==================================================================== */}
      {activeTab === "content_approval" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Academic Material Moderation Desk</h3>
              <p className="text-xs text-slate-400">Review faculty uploaded materials, verify curriculum compliance, and authorize university-wide publication.</p>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              {resources.length} Total Registered Files
            </span>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/60 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Subject & Unit</th>
                  <th className="py-3 px-4">Material Title</th>
                  <th className="py-3 px-4">Uploader Faculty</th>
                  <th className="py-3 px-4">Format</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300">
                {resources.map((res) => (
                  <tr key={res.id} className="hover:bg-slate-800/30">
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-cyan-400">[{res.subjectCode}]</span>
                      <div className="text-[11px] text-slate-400">{res.unitNumber || "General"}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-100 max-w-xs truncate">
                      {res.title}
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {res.uploaderName}
                    </td>
                    <td className="py-3 px-4 font-mono text-emerald-400">
                      {res.format} ({res.fileSize})
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        res.approvalStatus === "Approved"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : res.approvalStatus === "Pending Review"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-rose-500/20 text-rose-300"
                      }`}>
                        {res.approvalStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => {
                          setActiveViewerResource(res);
                          setIsViewerOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                        title="Preview Document"
                      >
                        Inspect
                      </button>
                      {res.approvalStatus !== "Approved" && (
                        <button
                          onClick={() => handleApproveMaterial(res.id, res.title)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                          title="Authorize Publication"
                        >
                          Approve
                        </button>
                      )}
                      {res.approvalStatus !== "Rejected" && (
                        <button
                          onClick={() => handleRejectMaterial(res.id, res.title)}
                          className="px-2.5 py-1 rounded-lg bg-rose-600/30 hover:bg-rose-600/50 text-rose-300"
                          title="Reject / Return for Revision"
                        >
                          Reject
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 6: RESOURCE ANALYTICS */}
      {/* ==================================================================== */}
      {activeTab === "academic_analytics" && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-center">
              <span className="text-slate-400 block">Total Uploaded Files</span>
              <span className="text-2xl font-black text-white mt-1 block">{analytics.totalUploadedResources}</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-center">
              <span className="text-slate-400 block">Approved & Published</span>
              <span className="text-2xl font-black text-emerald-400 mt-1 block">{analytics.publishedMaterials}</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-center">
              <span className="text-slate-400 block">Pending Moderation</span>
              <span className="text-2xl font-black text-amber-400 mt-1 block">{analytics.pendingApproval}</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-center">
              <span className="text-slate-400 block">Syllabus Completion</span>
              <span className="text-2xl font-black text-cyan-400 mt-1 block">{analytics.overallSyllabusProgressPercent}%</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
              <h4 className="font-bold text-sm text-white">Department-Wise Resource Allocation</h4>
              <div className="space-y-2">
                {analytics.departmentUploads.map((dept, i) => (
                  <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-800">
                    <span className="text-slate-300">{dept.department}</span>
                    <span className="font-mono font-bold text-emerald-400">{dept.count} Materials</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
              <h4 className="font-bold text-sm text-white">Most Downloaded Academic Documents</h4>
              <div className="space-y-2">
                {analytics.mostDownloadedResources.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-800">
                    <span className="text-slate-300 truncate max-w-xs">{item.title}</span>
                    <span className="font-mono font-bold text-cyan-400">{item.downloadsCount} DLs</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 7: ACADEMIC CALENDAR */}
      {/* ==================================================================== */}
      {activeTab === "calendar" && <InteractiveAcademicCalendar role="admin" />}

      {/* Document Viewer Modal */}
      <AcademicDocumentViewerModal
        resource={activeViewerResource}
        isOpen={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
      />

      {/* Add Subject Modal */}
      {isAddSubjectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-400" />
                <span>Register Course Subject</span>
              </h3>
              <button onClick={() => setIsAddSubjectOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSubject} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Subject Code *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS601"
                  value={subjectForm.code}
                  onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white uppercase font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Subject Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Distributed & Cloud Computing"
                  value={subjectForm.name}
                  onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Department</label>
                  <select
                    value={subjectForm.departmentCode}
                    onChange={(e) => setSubjectForm({ ...subjectForm, departmentCode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white"
                  >
                    <option value="CSE">CSE</option>
                    <option value="ECE">ECE</option>
                    <option value="MECH">MECH</option>
                    <option value="CIVIL">CIVIL</option>
                    <option value="EEE">EEE</option>
                    <option value="AIDS">AI & DS</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Semester</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={subjectForm.semester}
                    onChange={(e) => setSubjectForm({ ...subjectForm, semester: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Credits</label>
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={subjectForm.credits}
                    onChange={(e) => setSubjectForm({ ...subjectForm, credits: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Lecture Hrs</label>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    value={subjectForm.lectureHours}
                    onChange={(e) => setSubjectForm({ ...subjectForm, lectureHours: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Lab Hrs</label>
                  <input
                    type="number"
                    min={0}
                    max={6}
                    value={subjectForm.labHours}
                    onChange={(e) => setSubjectForm({ ...subjectForm, labHours: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-800 border-slate-700 text-white font-mono"
                  />
                </div>
              </div>

              <div className="border-t border-slate-800 pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddSubjectOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold"
                >
                  Save Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
