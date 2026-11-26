import React, { useState, useEffect, useMemo } from "react";
import {
  BookOpen,
  FileText,
  Download,
  Eye,
  Bookmark,
  BookmarkCheck,
  Search,
  Filter,
  Layers,
  GraduationCap,
  Sparkles,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  HelpCircle,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
  Check,
  X,
  Presentation,
  Award,
  BarChart3,
  Flame,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { academicContentService } from "@/services/academicContentService";
import type {
  LectureResource,
  SubjectSyllabus,
  SyllabusUnit,
  SyllabusTopic,
  QuestionBankItem,
  PreviousQuestionPaper,
  StudentStudyPlanTask,
  StudentTopicProgressRecord,
  ResourceType,
  TopicStudentStatus,
} from "@/types/academicContent.types";
import { AcademicDocumentViewerModal } from "../academics/AcademicDocumentViewerModal";

export function StudentAcademics() {
  const { profile } = useAuth();
  const { notify } = useToast();
  const studentId = profile?.email || "student@univ.edu";

  // Navigation State
  const [activeTab, setActiveTab] = useState<
    "notes" | "syllabus" | "subjects" | "presentations" | "previous_papers" | "question_bank" | "study_planner" | "bookmarks" | "ai_assistant"
  >("notes");

  // Filters State
  const [selectedSubject, setSelectedSubject] = useState<string>("ALL");
  const [selectedUnit, setSelectedUnit] = useState<string>("ALL");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>(" ");

  // Data States
  const [resources, setResources] = useState<LectureResource[]>([]);
  const [syllabi, setSyllabi] = useState<SubjectSyllabus[]>([]);
  const [studentProgress, setStudentProgress] = useState<StudentTopicProgressRecord[]>([]);
  const [questionBank, setQuestionBank] = useState<QuestionBankItem[]>([]);
  const [previousPapers, setPreviousPapers] = useState<PreviousQuestionPaper[]>([]);
  const [studyTasks, setStudyTasks] = useState<StudentStudyPlanTask[]>([]);
  const [selectedPaperYear, setSelectedPaperYear] = useState<number | "ALL">("ALL");

  // Active Document Viewer Modal
  const [activeViewerResource, setActiveViewerResource] = useState<LectureResource | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState<boolean>(false);

  // New Study Task Modal State
  const [isTaskModalOpen, setIsTaskModalOpen] = useState<boolean>(false);
  const [newTaskForm, setNewTaskForm] = useState({
    subjectCode: "CS601",
    title: "",
    unitOrTopic: "Unit I",
    targetDate: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0],
    targetDurationMinutes: 60,
    priority: "Medium" as "Low" | "Medium" | "High",
    notes: "",
  });

  // Question Bank Practice State
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [selectedQbDifficulty, setSelectedQbDifficulty] = useState<string>("ALL");

  // Load and subscribe to updates
  useEffect(() => {
    const refreshData = () => {
      setResources(academicContentService.getResources({ onlyPublished: true }));
      setSyllabi(academicContentService.getAllSyllabi());
      setStudentProgress(academicContentService.getStudentProgress(studentId));
      setQuestionBank(academicContentService.getQuestionBank());
      setPreviousPapers(academicContentService.getPreviousPapers());
      setStudyTasks(academicContentService.getStudyTasks(studentId));
    };

    refreshData();
    const unsubscribe = academicContentService.subscribe(refreshData);
    return () => unsubscribe();
  }, [studentId]);

  // Derived Metrics for Top Stats
  const stats = useMemo(() => {
    const totalSubjects = syllabi.length;
    const availableNotes = resources.length;
    const newMaterials = resources.filter((r) => {
      const diffDays = (Date.now() - new Date(r.createdAt).getTime()) / (1000 * 3600 * 24);
      return diffDays <= 7;
    }).length;
    const bookmarkedCount = academicContentService.getBookmarks(studentId).length;

    let totalTopics = 0;
    let completedTopics = 0;
    syllabi.forEach((s) => {
      s.units.forEach((u) => {
        u.topics.forEach((t) => {
          totalTopics++;
          const rec = studentProgress.find((p) => p.topicId === t.id);
          if (rec?.status === "Completed") completedTopics++;
        });
      });
    });

    const completionPercent = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

    return {
      totalSubjects,
      availableNotes,
      newMaterials,
      bookmarkedCount,
      completedTopics,
      totalTopics,
      completionPercent,
    };
  }, [syllabi, resources, studentProgress, studentId]);

  // Filtered resources
  const filteredResources = useMemo(() => {
    return resources.filter((r) => {
      if (selectedSubject !== "ALL" && r.subjectCode !== selectedSubject) return false;
      if (selectedUnit !== "ALL" && r.unitNumber !== selectedUnit) return false;
      if (selectedType !== "ALL" && r.resourceType !== selectedType) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.subjectCode.toLowerCase().includes(q) ||
          r.uploaderName.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [resources, selectedSubject, selectedUnit, selectedType, searchQuery]);

  // Handle open document
  const handleOpenDocument = (res: LectureResource) => {
    setActiveViewerResource(res);
    setIsViewerOpen(true);
  };

  // Handle bookmark
  const handleToggleBookmark = (res: LectureResource, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = academicContentService.toggleBookmark(studentId, res.id);
    notify(updated ? `Saved "${res.title}" to bookmarks` : `Removed bookmark`);
    setResources([...academicContentService.getResources({ onlyPublished: true })]);
  };

  // Handle student topic progress update
  const handleUpdateStudentTopic = (subjectCode: string, topicId: string, status: TopicStudentStatus) => {
    academicContentService.updateStudentTopicStatus(studentId, subjectCode, topicId, status);
    setStudentProgress(academicContentService.getStudentProgress(studentId));
    notify(`Topic marked as: ${status}`);
  };

  // Add study task
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskForm.title.trim()) {
      notify("Please enter a task title");
      return;
    }
    const syl = syllabi.find((s) => s.subjectCode === newTaskForm.subjectCode);
    academicContentService.addStudyTask({
      studentId,
      subjectId: syl?.subjectId || `SUB-${newTaskForm.subjectCode}`,
      subjectCode: newTaskForm.subjectCode,
      subjectName: syl?.subjectName || newTaskForm.subjectCode,
      title: newTaskForm.title.trim(),
      unitOrTopic: newTaskForm.unitOrTopic,
      targetDate: newTaskForm.targetDate,
      targetDurationMinutes: Number(newTaskForm.targetDurationMinutes),
      priority: newTaskForm.priority,
      status: "Pending",
      reminderEnabled: true,
      notes: newTaskForm.notes.trim(),
    });
    setIsTaskModalOpen(false);
    setNewTaskForm({
      subjectCode: "CS601",
      title: "",
      unitOrTopic: "Unit I",
      targetDate: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0],
      targetDurationMinutes: 60,
      priority: "Medium",
      notes: "",
    });
    notify("Study target added to schedule!");
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Metrics */}
      <div className="p-6 rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-3 mb-1.5">
            <div className="p-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-mono tracking-widest text-emerald-400 uppercase font-semibold">
                Central Learning Resource Desk
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white">Lecture Notes & Digital Syllabus</h2>
            </div>
          </div>
          <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
            Access authorized faculty slide decks, handwritten exam formulas, unit-wise question banks, previous semester exam papers, and personal study planner.
          </p>
        </div>

        {/* 6 Master Metrics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <div className="p-3 rounded-2xl bg-black/40 border border-emerald-900/40 text-center">
            <span className="text-lg font-black text-white">{stats.totalSubjects}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Enrolled Subjects</p>
          </div>
          <div className="p-3 rounded-2xl bg-black/40 border border-emerald-900/40 text-center">
            <span className="text-lg font-black text-emerald-400">{stats.availableNotes}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Available Notes</p>
          </div>
          <div className="p-3 rounded-2xl bg-black/40 border border-emerald-900/40 text-center">
            <span className="text-lg font-black text-cyan-400">+{stats.newMaterials}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">New This Week</p>
          </div>
          <div className="p-3 rounded-2xl bg-black/40 border border-emerald-900/40 text-center">
            <span className="text-lg font-black text-amber-400">{stats.bookmarkedCount}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Saved Bookmarks</p>
          </div>
          <div className="p-3 rounded-2xl bg-black/40 border border-emerald-900/40 text-center">
            <span className="text-lg font-black text-purple-400">{previousPapers.length}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Past Exam Papers</p>
          </div>
          <div className="p-3 rounded-2xl bg-black/40 border border-emerald-900/40 text-center">
            <span className="text-lg font-black text-emerald-300">{stats.completionPercent}%</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Study Progress</p>
          </div>
        </div>
      </div>

      {/* Main Navigation Sub-Tabs */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 border-b border-emerald-900/30 text-xs scrollbar-thin">
        {[
          { id: "notes", label: "Lecture Notes & Materials", icon: FileText, count: resources.length },
          { id: "syllabus", label: "Digital Syllabus & Progress", icon: Layers, count: syllabi.length },
          { id: "subjects", label: "My Subjects", icon: GraduationCap },
          { id: "presentations", label: "PPTs & Presentations", icon: Presentation },
          { id: "previous_papers", label: "Previous Question Papers", icon: BookOpen, count: previousPapers.length },
          { id: "question_bank", label: "Question Bank", icon: HelpCircle, count: questionBank.length },
          { id: "study_planner", label: "Personal Study Planner", icon: Calendar, count: studyTasks.length },
          { id: "bookmarks", label: "My Bookmarks", icon: Bookmark, count: stats.bookmarkedCount },
          { id: "ai_assistant", label: "AI Study Assistant", icon: Bot, isSpecial: true },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-3.5 py-2.5 rounded-2xl font-bold whitespace-nowrap transition-all ${
                isActive
                  ? tab.isSpecial
                    ? "bg-gradient-to-r from-cyan-500/25 to-blue-500/25 text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-500/10"
                    : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-lg shadow-emerald-500/10"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? (tab.isSpecial ? "text-cyan-400" : "text-emerald-400") : "text-slate-400"}`} />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                  isActive ? "bg-emerald-500/30 text-emerald-200" : "bg-slate-800 text-slate-400"
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* =========================================================================
          TAB 1: LECTURE NOTES & UNIT MATERIALS
          ========================================================================= */}
      {activeTab === "notes" && (
        <div className="space-y-4">
          {/* Filter & Search Controls */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes by title, topic, subject code, or faculty author..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center space-x-2 overflow-x-auto">
              {/* Subject selector */}
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 focus:border-emerald-500"
              >
                <option value="ALL">All Subjects</option>
                {syllabi.map((s) => (
                  <option key={s.subjectCode} value={s.subjectCode}>
                    {s.subjectCode} — {s.subjectName}
                  </option>
                ))}
              </select>

              {/* Unit selector */}
              <select
                value={selectedUnit}
                onChange={(e) => setSelectedUnit(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 focus:border-emerald-500"
              >
                <option value="ALL">All Units</option>
                <option value="Unit I">Unit I</option>
                <option value="Unit II">Unit II</option>
                <option value="Unit III">Unit III</option>
                <option value="Unit IV">Unit IV</option>
                <option value="Unit V">Unit V</option>
              </select>

              {/* Resource Type */}
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 focus:border-emerald-500"
              >
                <option value="ALL">All Types</option>
                <option value="Lecture Notes">Lecture Notes</option>
                <option value="PPT Presentation">PPT Slides</option>
                <option value="Handwritten Notes">Handwritten</option>
                <option value="Lab Manual">Lab Manuals</option>
                <option value="Question Bank">Question Bank</option>
              </select>
            </div>
          </div>

          {/* Resources List / Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredResources.map((res) => {
              const bookmarked = academicContentService.isBookmarked(studentId, res.id);
              return (
                <div
                  key={res.id}
                  onClick={() => handleOpenDocument(res)}
                  className="group relative p-5 rounded-3xl bg-slate-900/60 border border-slate-800/80 hover:border-emerald-500/40 hover:bg-slate-900/90 hover:shadow-xl hover:shadow-emerald-950/20 transition-all duration-200 cursor-pointer flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                          {res.subjectCode}
                        </span>
                        {res.unitNumber && (
                          <span className="text-[11px] font-medium text-slate-400">
                            {res.unitNumber}
                          </span>
                        )}
                      </div>

                      {/* Bookmark button */}
                      <button
                        onClick={(e) => handleToggleBookmark(res, e)}
                        className={`p-1.5 rounded-lg border transition-all ${
                          bookmarked
                            ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                            : "bg-slate-800/60 text-slate-500 hover:text-slate-300 border-slate-700/60"
                        }`}
                        title={bookmarked ? "Bookmarked" : "Save Bookmark"}
                      >
                        {bookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-100 group-hover:text-emerald-300 transition-colors line-clamp-2">
                        {res.title}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {res.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-cyan-400 font-semibold">{res.format}</span>
                      <span>•</span>
                      <span>{res.fileSize}</span>
                      <span>•</span>
                      <span>v{res.version}.0</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDocument(res);
                        }}
                        className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] flex items-center space-x-1"
                      >
                        <Eye className="w-3 h-3 text-cyan-400" />
                        <span>Preview</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredResources.length === 0 && (
            <div className="p-12 text-center rounded-3xl border border-dashed border-slate-800 bg-slate-900/30">
              <FileText className="w-10 h-10 text-slate-600 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-300">No Learning Materials Found</h4>
              <p className="text-xs text-slate-500 mt-1">Try adjusting your subject or unit filter criteria.</p>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          TAB 2: DIGITAL SYLLABUS & PERSONAL PROGRESS TRACKER
          ========================================================================= */}
      {activeTab === "syllabus" && (
        <div className="space-y-6">
          {syllabi.map((syl) => {
            const facultyProgress = academicContentService.getFacultySyllabusProgress(syl.subjectCode);

            return (
              <div
                key={syl.id}
                className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 space-y-6 shadow-xl"
              >
                {/* Course Syllabus Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                        {syl.subjectCode}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        {syl.credits} Credits • Sem {syl.semester} • {syl.department}
                      </span>
                    </div>
                    <h3 className="text-xl font-black text-white mt-1">{syl.subjectName}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Faculty Lead: {syl.assignedFacultyName || "Department Faculty"}</p>
                  </div>

                  {/* Syllabus Completion Summary Pill */}
                  <div className="flex items-center space-x-4 p-3 rounded-2xl bg-black/40 border border-slate-800">
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Faculty Teaching Coverage</div>
                      <div className="text-base font-black text-emerald-400">
                        {facultyProgress.overallPercent}% Completed
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {facultyProgress.completedTopics} of {facultyProgress.totalTopics} topics taught
                      </div>
                    </div>
                    <div className="w-12 h-12 rounded-full border-4 border-slate-800 border-t-emerald-500 flex items-center justify-center font-bold text-xs text-white">
                      {facultyProgress.overallPercent}%
                    </div>
                  </div>
                </div>

                {/* Course Objectives & Outcomes CO1-CO5 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-2">
                    <h4 className="font-bold text-slate-200 text-xs flex items-center space-x-1.5 text-cyan-400">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Course Educational Objectives (CEOs)</span>
                    </h4>
                    <ul className="list-disc list-inside space-y-1 text-slate-300">
                      {syl.courseObjectives.map((obj, i) => (
                        <li key={i}>{obj}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-2">
                    <h4 className="font-bold text-slate-200 text-xs flex items-center space-x-1.5 text-emerald-400">
                      <Award className="w-3.5 h-3.5" />
                      <span>Course Outcomes (CO1 - CO5)</span>
                    </h4>
                    <div className="space-y-1.5">
                      {syl.courseOutcomes.map((co) => (
                        <div key={co.code} className="flex items-start space-x-2">
                          <span className="font-mono font-bold text-emerald-400 shrink-0">{co.code}:</span>
                          <span className="text-slate-300">{co.description}</span>
                          <span className="text-[10px] font-mono text-slate-500 shrink-0">[{co.bloomsLevel.split(" ")[0]}]</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Unit-wise Topics & Personal Study Tracker */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-100">Unit-Wise Detailed Syllabus & Learning Tracker</h4>
                      <p className="text-xs text-slate-400">
                        Check off topics as you study. Your personal study status is kept strictly separate from the faculty's official teaching records.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {syl.units.map((unit) => (
                      <div
                        key={unit.id}
                        className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800/90 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-xs font-mono font-bold text-cyan-400">{unit.unitNumber}</span>
                            <h5 className="font-bold text-sm text-slate-200 mt-0.5">{unit.title}</h5>
                            <p className="text-xs text-slate-400">{unit.description}</p>
                          </div>
                          <span className="text-xs font-mono text-slate-500">{unit.hoursAllocated} Hours</span>
                        </div>

                        {/* Topics List with Interactive Student Tracker */}
                        <div className="space-y-2 pt-2 border-t border-slate-800/60">
                          {unit.topics.map((topic) => {
                            const studentRecord = studentProgress.find((p) => p.topicId === topic.id);
                            const currentStatus: TopicStudentStatus = studentRecord?.status || "Need to Study";

                            return (
                              <div
                                key={topic.id}
                                className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                              >
                                <div className="space-y-1">
                                  <div className="flex items-center space-x-2">
                                    <span className="font-mono text-slate-500">#{topic.topicNumber}</span>
                                    <strong className="text-slate-200">{topic.title}</strong>
                                    {topic.facultyStatus === "Completed" && (
                                      <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                        Faculty Taught
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-400 pl-4">
                                    {topic.subtopics.join(" • ")}
                                  </div>
                                </div>

                                {/* Student Interactive Learning Status Selector */}
                                <div className="flex items-center space-x-2 shrink-0">
                                  <span className="text-[10px] text-slate-500">My Study:</span>
                                  <select
                                    value={currentStatus}
                                    onChange={(e) => handleUpdateStudentTopic(syl.subjectCode, topic.id, e.target.value as any)}
                                    className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all ${
                                      currentStatus === "Completed"
                                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                                        : currentStatus === "Currently Studying"
                                        ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                                        : currentStatus === "Need Revision"
                                        ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                                        : "bg-slate-800 text-slate-300 border-slate-700"
                                    }`}
                                  >
                                    <option value="Need to Study">Need to Study</option>
                                    <option value="Currently Studying">Currently Studying</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Need Revision">Need Revision</option>
                                  </select>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Textbooks & Reference Books */}
                <div className="p-4 rounded-2xl bg-slate-800/30 border border-slate-800 space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-300">Authorized Textbooks & References</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {syl.referenceBooks.map((book, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                        <div className="flex items-center justify-between">
                          <strong className="text-slate-200">{book.title}</strong>
                          {book.isTextbook && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                              Prescribed Textbook
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">Authors: {book.authors}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5 font-mono">{book.publisher} • {book.edition}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* =========================================================================
          TAB 3: MY SUBJECTS
          ========================================================================= */}
      {activeTab === "subjects" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {syllabi.map((syl) => {
            const subjectNotes = resources.filter((r) => r.subjectCode === syl.subjectCode);
            const facultyProgress = academicContentService.getFacultySyllabusProgress(syl.subjectCode);

            return (
              <div
                key={syl.id}
                className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-5 hover:border-emerald-500/30 transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-xl text-xs font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                      {syl.subjectCode}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{syl.credits} Credits</span>
                  </div>

                  <div>
                    <h3 className="text-base font-black text-white">{syl.subjectName}</h3>
                    <p className="text-xs text-slate-400 mt-1">{syl.department} · Sem {syl.semester}</p>
                    <p className="text-xs text-emerald-400/90 font-medium mt-1">Faculty: {syl.assignedFacultyName}</p>
                  </div>

                  {/* Coverage Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Syllabus Coverage:</span>
                      <span className="font-bold text-emerald-400">{facultyProgress.overallPercent}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full"
                        style={{ width: `${facultyProgress.overallPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">{subjectNotes.length} Notes Available</span>
                  <button
                    onClick={() => {
                      setSelectedSubject(syl.subjectCode);
                      setActiveTab("notes");
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center space-x-1"
                  >
                    <span>View Notes</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* =========================================================================
          TAB 4: PPTs & PRESENTATIONS
          ========================================================================= */}
      {activeTab === "presentations" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {resources
              .filter((r) => r.resourceType === "PPT Presentation" || r.format === "PPTX" || r.format === "PPT")
              .map((ppt) => (
                <div
                  key={ppt.id}
                  onClick={() => handleOpenDocument(ppt)}
                  className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 cursor-pointer transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                        {ppt.subjectCode}
                      </span>
                      <span className="text-xs font-mono text-slate-400">{ppt.fileSize}</span>
                    </div>
                    <h4 className="text-sm font-bold text-white line-clamp-2">{ppt.title}</h4>
                    <p className="text-xs text-slate-400 line-clamp-2">{ppt.description}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                    <span>{ppt.unitNumber || "Class Slide Deck"}</span>
                    <button className="px-2.5 py-1 rounded-xl bg-cyan-600/20 text-cyan-300 font-bold hover:bg-cyan-600/30">
                      Open Slides
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 5: PREVIOUS QUESTION PAPERS
          ========================================================================= */}
      {activeTab === "previous_papers" && (
        <div className="space-y-4">
          {/* Year and Subject Filters */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-2">
              <span className="text-slate-400 font-semibold">Filter by Exam Year:</span>
              {[2025, 2024, 2023].map((yr) => (
                <button
                  key={yr}
                  onClick={() => setSelectedPaperYear(selectedPaperYear === yr ? "ALL" : yr)}
                  className={`px-3 py-1.5 rounded-xl font-bold font-mono transition-all ${
                    selectedPaperYear === yr
                      ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
                      : "bg-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>

            <div className="text-slate-400">
              Showing {previousPapers.length} archived university examination papers
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {previousPapers
              .filter((p) => selectedPaperYear === "ALL" || p.examYear === selectedPaperYear)
              .map((paper) => (
                <div
                  key={paper.id}
                  className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-950 text-purple-400 border border-purple-500/30">
                          {paper.subjectCode}
                        </span>
                        <span className="text-xs font-mono text-slate-400">Exam Year {paper.examYear}</span>
                      </div>
                      <span className="text-xs font-bold text-slate-300">{paper.paperType}</span>
                    </div>

                    <h4 className="text-sm font-bold text-white mt-2">{paper.examinationName}</h4>
                    <p className="text-xs text-slate-400 mt-1 font-mono">{paper.fileName}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400">{paper.fileSize} • {paper.downloadsCount} Downloads</span>
                    <button
                      onClick={() => notify(`Downloading Exam Paper: ${paper.fileName}`)}
                      className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold flex items-center space-x-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 6: QUESTION BANK
          ========================================================================= */}
      {activeTab === "question_bank" && (
        <div className="space-y-4">
          {/* Difficulty Filter */}
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-400 font-semibold">Difficulty:</span>
            {["ALL", "Easy", "Medium", "Hard"].map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedQbDifficulty(diff)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                  selectedQbDifficulty === diff
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                    : "bg-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {questionBank
              .filter((q) => selectedQbDifficulty === "ALL" || q.difficulty === selectedQbDifficulty)
              .map((q) => {
                const isAnswerRevealed = revealedAnswers[q.id];

                return (
                  <div
                    key={q.id}
                    className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                          {q.subjectCode}
                        </span>
                        <span className="text-xs text-slate-400 font-medium">{q.unitNumber} • {q.topic}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          q.difficulty === "Easy" ? "bg-emerald-500/10 text-emerald-400" : q.difficulty === "Medium" ? "bg-amber-500/10 text-amber-400" : "bg-rose-500/10 text-rose-400"
                        }`}>
                          {q.difficulty}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold text-emerald-400">[{q.marks} Marks]</span>
                    </div>

                    <p className="text-sm font-semibold text-slate-100">{q.questionText}</p>

                    {/* MCQ Options */}
                    {q.options && q.options.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                        {q.options.map((opt, i) => (
                          <div key={i} className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-800 text-slate-300">
                            {opt}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Sample Code Snippet if applicable */}
                    {q.sampleCodeSnippet && (
                      <pre className="p-3 rounded-xl bg-black/50 border border-slate-800 text-emerald-300 text-xs font-mono overflow-x-auto">
                        {q.sampleCodeSnippet}
                      </pre>
                    )}

                    {/* Reveal Answer Toggle */}
                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                      <button
                        onClick={() => setRevealedAnswers((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                        className="text-xs font-bold text-cyan-400 hover:underline"
                      >
                        {isAnswerRevealed ? "Hide Solution Key" : "View Answer & Detailed Explanation"}
                      </button>
                      <span className="text-slate-500 text-[11px]">Asked in {q.frequencyInExams || 1} Semester Exams</span>
                    </div>

                    {isAnswerRevealed && (
                      <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 space-y-2 text-xs animate-fade-in">
                        {q.correctAnswer && (
                          <div className="font-bold text-emerald-300">Answer: {q.correctAnswer}</div>
                        )}
                        {q.explanation && (
                          <p className="text-slate-300 whitespace-pre-line leading-relaxed">{q.explanation}</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 7: PERSONAL STUDY PLANNER
          ========================================================================= */}
      {activeTab === "study_planner" && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Targeted Daily Study Schedule</h3>
              <p className="text-xs text-slate-400">Set unit deadlines and track completion to prevent last-minute exam deficits.</p>
            </div>
            <button
              onClick={() => setIsTaskModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center space-x-1.5 shadow-lg"
            >
              <Plus className="w-4 h-4" />
              <span>Add Study Goal</span>
            </button>
          </div>

          <div className="space-y-3">
            {studyTasks.map((task) => (
              <div
                key={task.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  task.status === "Completed"
                    ? "bg-slate-900/40 border-slate-800 opacity-70"
                    : "bg-slate-900/80 border-emerald-900/40 shadow-md"
                }`}
              >
                <div className="flex items-start space-x-3">
                  <button
                    onClick={() => {
                      const nextStatus = task.status === "Completed" ? "Pending" : "Completed";
                      academicContentService.updateStudyTask(task.id, { status: nextStatus });
                      setStudyTasks(academicContentService.getStudyTasks(studentId));
                    }}
                    className={`mt-0.5 p-1 rounded-lg border transition-colors ${
                      task.status === "Completed"
                        ? "bg-emerald-500 text-slate-950 border-emerald-400"
                        : "border-slate-700 hover:border-emerald-400 text-transparent"
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>

                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs font-bold text-cyan-400">[{task.subjectCode}]</span>
                      <strong className={`text-xs ${task.status === "Completed" ? "line-through text-slate-500" : "text-slate-100"}`}>
                        {task.title}
                      </strong>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                        task.priority === "High" ? "bg-rose-500/20 text-rose-300" : "bg-slate-800 text-slate-400"
                      }`}>
                        {task.priority} Priority
                      </span>
                    </div>
                    {task.notes && <p className="text-xs text-slate-400 mt-1">{task.notes}</p>}
                    <div className="text-[11px] text-slate-500 mt-1 flex items-center space-x-3">
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>Due: {task.targetDate}</span>
                      </span>
                      {task.targetDurationMinutes && (
                        <span>{task.targetDurationMinutes} min target</span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    academicContentService.deleteStudyTask(task.id);
                    setStudyTasks(academicContentService.getStudyTasks(studentId));
                    notify("Task removed from study plan");
                  }}
                  className="p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors self-end sm:self-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            {studyTasks.length === 0 && (
              <div className="p-8 text-center text-slate-500 text-xs rounded-2xl border border-dashed border-slate-800">
                No study targets scheduled. Click "Add Study Goal" to get started.
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 8: BOOKMARKS & RECENTLY VIEWED
          ========================================================================= */}
      {activeTab === "bookmarks" && (
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-bold text-white mb-3">Saved Academic Bookmarks</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {resources
                .filter((r) => academicContentService.isBookmarked(studentId, r.id))
                .map((res) => (
                  <div
                    key={res.id}
                    onClick={() => handleOpenDocument(res)}
                    className="p-5 rounded-3xl bg-slate-900/60 border border-amber-500/30 hover:bg-slate-900/90 cursor-pointer transition-all space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        {res.subjectCode}
                      </span>
                      <BookmarkCheck className="w-4 h-4 text-amber-400" />
                    </div>
                    <h4 className="text-sm font-bold text-white line-clamp-2">{res.title}</h4>
                    <p className="text-xs text-slate-400 line-clamp-2">{res.description}</p>
                  </div>
                ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-3">Recently Viewed Documents</h3>
            <div className="space-y-2">
              {academicContentService.getRecentlyViewed(studentId).map((rec) => (
                <div
                  key={rec.id}
                  onClick={() => {
                    const r = academicContentService.getResourceById(rec.resourceId);
                    if (r) handleOpenDocument(r);
                  }}
                  className="p-3 rounded-2xl bg-slate-900/40 border border-slate-800 hover:border-slate-700 cursor-pointer flex items-center justify-between text-xs"
                >
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold text-cyan-400">[{rec.subjectCode}]</span>
                    <span className="text-slate-200">{rec.resourceTitle}</span>
                  </div>
                  <span className="text-slate-500 font-mono text-[11px]">{new Date(rec.viewedAt).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 9: AI STUDY ASSISTANT
          ========================================================================= */}
      {activeTab === "ai_assistant" && (
        <div className="p-8 rounded-3xl bg-gradient-to-br from-slate-950 via-[#071c16] to-slate-950 border border-cyan-500/30 space-y-6">
          <div className="flex items-center space-x-4">
            <div className="p-3.5 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-400">
              <Bot className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-black text-white">AI Academic Copilot & Revision Engine</h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  Grounded
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Open any document from the Lecture Notes tab to start an in-depth conversation grounded directly in the course syllabus!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <strong className="text-cyan-300">1. Instant Synthesis & Summary</strong>
              <p className="text-slate-400">Condenses 40-page unit slide decks into 5 high-yield revision points with mathematical derivations.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <strong className="text-emerald-300">2. MCQ & Exam Simulation</strong>
              <p className="text-slate-400">Generates university-style questions based strictly on the syllabus unit and blooms taxonomy outcomes.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <strong className="text-purple-300">3. Flashcards & Recall Sheets</strong>
              <p className="text-slate-400">Creates interactive active recall flashcards to help you prepare before continuous internal evaluations.</p>
            </div>
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      <AcademicDocumentViewerModal
        resource={activeViewerResource}
        isOpen={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
        studentId={studentId}
      />

      {/* Add Study Goal Modal */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-[#081814] border border-emerald-500/30 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-emerald-900/40">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-emerald-400" />
                <span>Add Study Target</span>
              </h3>
              <button
                onClick={() => setIsTaskModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Target Subject</label>
                <select
                  value={newTaskForm.subjectCode}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, subjectCode: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                >
                  {syllabi.map((s) => (
                    <option key={s.subjectCode} value={s.subjectCode}>
                      {s.subjectCode}: {s.subjectName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Study Goal / Topic Title</label>
                <input
                  type="text"
                  required
                  value={newTaskForm.title}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, title: e.target.value })}
                  placeholder="e.g. Derive Vector Clock Invariants & Complete Ex 14.3"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Target Date</label>
                  <input
                    type="date"
                    value={newTaskForm.targetDate}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, targetDate: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Target Duration (min)</label>
                  <input
                    type="number"
                    min={15}
                    step={15}
                    value={newTaskForm.targetDurationMinutes}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, targetDurationMinutes: Number(e.target.value) })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Priority</label>
                <select
                  value={newTaskForm.priority}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, priority: e.target.value as any })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  Save Study Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
