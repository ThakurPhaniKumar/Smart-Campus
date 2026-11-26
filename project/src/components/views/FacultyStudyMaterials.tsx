import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Upload,
  FileText,
  Trash2,
  Edit3,
  Eye,
  Download,
  Plus,
  CheckCircle2,
  Clock,
  Layers,
  Sparkles,
  BookOpen,
  HelpCircle,
  FolderOpen,
  Calendar,
  AlertCircle,
  FileUp,
  RefreshCw,
  Send,
  X,
  Check,
  ToggleLeft,
  ToggleRight,
  BarChart3,
  Share2,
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
  ResourceType,
  ResourceFormat,
  PublicationStatus,
  TopicFacultyStatus,
  QuestionType,
  QuestionDifficulty,
} from "@/types/academicContent.types";
import { AcademicDocumentViewerModal } from "../academics/AcademicDocumentViewerModal";

export function FacultyStudyMaterials() {
  const { profile } = useAuth();
  const { notify } = useToast();
  const facultyId = profile?.id || "FAC001";
  const facultyName = profile?.full_name || "Dr. Arvind Swaminathan";

  // Navigation tab in Faculty Workspace
  const [activeTab, setActiveTab] = useState<
    "upload" | "materials" | "syllabus_tracker" | "question_bank" | "previous_papers"
  >("upload");

  // Data states
  const [resources, setResources] = useState<LectureResource[]>([]);
  const [syllabi, setSyllabi] = useState<SubjectSyllabus[]>([]);
  const [questionBank, setQuestionBank] = useState<QuestionBankItem[]>([]);
  const [previousPapers, setPreviousPapers] = useState<PreviousQuestionPaper[]>([]);

  // Filter state for materials list
  const [filterSubject, setFilterSubject] = useState<string>("ALL");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Upload Form State
  const [uploadSubject, setUploadSubject] = useState<string>("CS601");
  const [uploadUnit, setUploadUnit] = useState<string>("Unit I");
  const [uploadTopic, setUploadTopic] = useState<string>("");
  const [uploadTitle, setUploadTitle] = useState<string>("");
  const [uploadDescription, setUploadDescription] = useState<string>("");
  const [uploadResourceType, setUploadResourceType] = useState<ResourceType>("Lecture Notes");
  const [uploadExternalLink, setUploadExternalLink] = useState<string>("");
  const [uploadSections, setUploadSections] = useState<string[]>(["CSE-6A"]);
  const [isPublishImmediately, setIsPublishImmediately] = useState<boolean>(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Version Replacement Modal
  const [versionModalResource, setVersionModalResource] = useState<LectureResource | null>(null);
  const [versionFile, setVersionFile] = useState<File | null>(null);
  const [versionChangelog, setVersionChangelog] = useState<string>("");
  const [isSubmittingVersion, setIsSubmittingVersion] = useState<boolean>(false);

  // Question Bank Form Modal
  const [isQbModalOpen, setIsQbModalOpen] = useState<boolean>(false);
  const [qbForm, setQbForm] = useState({
    subjectCode: "CS601",
    unitNumber: "Unit I",
    topic: "",
    questionType: "MCQ" as QuestionType,
    difficulty: "Medium" as QuestionDifficulty,
    marks: 5,
    questionText: "",
    optionsStr: "A) Option 1\nB) Option 2\nC) Option 3\nD) Option 4",
    correctAnswer: "A",
    explanation: "",
    sampleCodeSnippet: "",
  });

  // Previous Paper Upload Modal
  const [isPaperModalOpen, setIsPaperModalOpen] = useState<boolean>(false);
  const [paperForm, setPaperForm] = useState({
    subjectCode: "CS601",
    examinationName: "B.Tech VI Semester End Regular Examinations (SEE)",
    examYear: 2026,
    paperType: "Regular Semester End" as const,
    fileBlob: null as File | null,
  });

  // Active Document Viewer
  const [viewerResource, setViewerResource] = useState<LectureResource | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState<boolean>(false);

  // Load and subscribe to service
  useEffect(() => {
    const refreshData = () => {
      setResources(academicContentService.getResources());
      setSyllabi(academicContentService.getAllSyllabi());
      setQuestionBank(academicContentService.getQuestionBank());
      setPreviousPapers(academicContentService.getPreviousPapers());
    };

    refreshData();
    const unsub = academicContentService.subscribe(refreshData);
    return () => unsub();
  }, []);

  // Compute Faculty Workspace Metrics
  const metrics = useMemo(() => {
    const assignedSyllabi = syllabi.filter(
      (s) => s.assignedFacultyId === facultyId || s.assignedFacultyName?.includes("Arvind")
    );
    const assignedCodes = new Set(assignedSyllabi.map((s) => s.subjectCode));

    // Faculty resources
    const myResources = resources.filter(
      (r) => assignedCodes.has(r.subjectCode) || r.uploaderId === facultyId
    );

    const published = myResources.filter((r) => r.isPublished && r.approvalStatus === "Approved").length;
    const drafts = myResources.filter((r) => !r.isPublished || r.approvalStatus === "Draft").length;
    const pending = myResources.filter((r) => r.approvalStatus === "Pending Review").length;
    const totalViews = myResources.reduce((acc, r) => acc + (r.viewsCount || 0), 0);
    const totalDownloads = myResources.reduce((acc, r) => acc + (r.downloadsCount || 0), 0);

    // Syllabus teaching progress for primary course
    const primaryProgress = academicContentService.getFacultySyllabusProgress("CS601");

    return {
      assignedCount: assignedSyllabi.length,
      totalNotes: myResources.length,
      published,
      drafts,
      pending,
      totalViews,
      totalDownloads,
      syllabusPercent: primaryProgress.overallPercent,
    };
  }, [syllabi, resources, facultyId]);

  // Handle Material Upload
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle.trim()) {
      notify("Please enter a title for the lecture material.");
      return;
    }
    if (!selectedFile && !uploadExternalLink.trim()) {
      notify("Please attach a document file or provide a cloud reference URL.");
      return;
    }

    setIsSubmitting(true);
    try {
      const targetSyllabus = syllabi.find((s) => s.subjectCode === uploadSubject);

      const created = await academicContentService.addResource({
        subjectCode: uploadSubject,
        subjectName: targetSyllabus?.subjectName,
        department: targetSyllabus?.department,
        course: targetSyllabus?.course,
        semester: targetSyllabus?.semester,
        unitNumber: uploadUnit,
        topicTitle: uploadTopic.trim() || undefined,
        title: uploadTitle.trim(),
        description: uploadDescription.trim() || `${uploadResourceType} for ${uploadSubject} (${uploadUnit})`,
        resourceType: uploadResourceType,
        externalLink: uploadExternalLink.trim() || undefined,
        fileBlob: selectedFile || undefined,
        uploaderId: facultyId,
        uploaderName: facultyName,
        uploaderRole: "faculty",
        isPublished: isPublishImmediately,
        sectionAllocation: uploadSections,
      });

      notify(`"${created.title}" successfully uploaded and saved to IndexedDB!`);

      // Reset form fields
      setUploadTitle("");
      setUploadDescription("");
      setUploadTopic("");
      setUploadExternalLink("");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      // Refresh list
      setResources(academicContentService.getResources());
    } catch (err: any) {
      notify("Upload failed: " + (err.message || "Unknown error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Version Replacement
  const handleVersionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!versionModalResource || !versionFile) {
      notify("Please select a replacement file");
      return;
    }

    setIsSubmittingVersion(true);
    try {
      await academicContentService.createNewVersion(
        versionModalResource.id,
        versionFile,
        versionChangelog.trim() || "Routine lecture notes and errata update.",
        facultyName,
        facultyId
      );

      notify(`Created Version ${versionModalResource.version + 1}.0 for "${versionModalResource.title}"!`);
      setVersionModalResource(null);
      setVersionFile(null);
      setVersionChangelog("");
      setResources(academicContentService.getResources());
    } catch (err: any) {
      notify("Failed to update version: " + err.message);
    } finally {
      setIsSubmittingVersion(false);
    }
  };

  // Handle Topic Status Change in Syllabus
  const handleFacultyTopicStatusChange = (
    subjectCode: string,
    topicId: string,
    status: TopicFacultyStatus
  ) => {
    academicContentService.updateFacultyTopicStatus(subjectCode, topicId, status);
    setSyllabi(academicContentService.getAllSyllabi());
    notify(`Teaching progress updated: marked as "${status}"`);
  };

  // Add Question Bank Item
  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qbForm.questionText.trim()) {
      notify("Please provide the question statement");
      return;
    }

    const targetSyl = syllabi.find((s) => s.subjectCode === qbForm.subjectCode);
    const options =
      qbForm.questionType === "MCQ"
        ? qbForm.optionsStr
            .split("\n")
            .map((o) => o.trim())
            .filter(Boolean)
        : undefined;

    academicContentService.addQuestionBankItem({
      subjectId: targetSyl?.subjectId || `SUB-${qbForm.subjectCode}`,
      subjectCode: qbForm.subjectCode,
      subjectName: targetSyl?.subjectName || qbForm.subjectCode,
      department: targetSyl?.department || "Computer Science & Engineering",
      semester: targetSyl?.semester || 6,
      unitNumber: qbForm.unitNumber,
      topic: qbForm.topic || "Core Syllabus Topic",
      questionType: qbForm.questionType,
      difficulty: qbForm.difficulty,
      marks: Number(qbForm.marks),
      questionText: qbForm.questionText.trim(),
      options,
      correctAnswer: qbForm.correctAnswer,
      explanation: qbForm.explanation.trim() || undefined,
      sampleCodeSnippet: qbForm.sampleCodeSnippet.trim() || undefined,
      authorFacultyId: facultyId,
      authorFacultyName: facultyName,
    });

    setIsQbModalOpen(false);
    setQbForm({
      subjectCode: "CS601",
      unitNumber: "Unit I",
      topic: "",
      questionType: "MCQ",
      difficulty: "Medium",
      marks: 5,
      questionText: "",
      optionsStr: "A) Option 1\nB) Option 2\nC) Option 3\nD) Option 4",
      correctAnswer: "A",
      explanation: "",
      sampleCodeSnippet: "",
    });
    notify("Question added to Question Bank!");
  };

  // Add Previous Paper
  const handleCreatePaper = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetSyl = syllabi.find((s) => s.subjectCode === paperForm.subjectCode);

    await academicContentService.addPreviousPaper(
      {
        subjectId: targetSyl?.subjectId || `SUB-${paperForm.subjectCode}`,
        subjectCode: paperForm.subjectCode,
        subjectName: targetSyl?.subjectName || paperForm.subjectCode,
        department: targetSyl?.department || "Computer Science & Engineering",
        semester: targetSyl?.semester || 6,
        academicYear: "2026 - 2027",
        examinationName: paperForm.examinationName,
        examYear: Number(paperForm.examYear),
        paperType: paperForm.paperType,
        fileName: paperForm.fileBlob?.name || `${paperForm.subjectCode}_Exam_Paper_${paperForm.examYear}.pdf`,
        fileSize: paperForm.fileBlob ? `${(paperForm.fileBlob.size / 1024 / 1024).toFixed(1)} MB` : "1.8 MB",
        format: "PDF",
        uploadedBy: facultyName,
      },
      paperForm.fileBlob || undefined
    );

    setIsPaperModalOpen(false);
    setPaperForm({
      subjectCode: "CS601",
      examinationName: "B.Tech VI Semester End Regular Examinations (SEE)",
      examYear: 2026,
      paperType: "Regular Semester End",
      fileBlob: null,
    });
    notify("Examination question paper archived in university repository!");
  };

  // Filtered materials
  const filteredMaterials = useMemo(() => {
    return resources.filter((r) => {
      if (filterSubject !== "ALL" && r.subjectCode !== filterSubject) return false;
      if (filterStatus === "Published" && (!r.isPublished || r.approvalStatus !== "Approved")) return false;
      if (filterStatus === "Draft" && r.isPublished) return false;
      if (filterStatus === "Pending" && r.approvalStatus !== "Pending Review") return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.subjectCode.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [resources, filterSubject, filterStatus, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Top Banner & KPI Telemetry */}
      <div className="p-6 rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-3 mb-1.5">
            <div className="p-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <FolderOpen className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-mono tracking-widest text-emerald-400 uppercase font-semibold">
                Faculty Academic Workbench
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white">Lecture Notes & Syllabus Publishing Suite</h2>
            </div>
          </div>
          <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
            Manage unit materials, upload lecture slide decks, track live teaching syllabus completion, author question banks, and maintain document revision histories.
          </p>
        </div>

        {/* 6 Metric Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <div className="p-3 rounded-2xl bg-black/40 border border-emerald-900/40 text-center">
            <span className="text-lg font-black text-white">{metrics.assignedCount}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Assigned Courses</p>
          </div>
          <div className="p-3 rounded-2xl bg-black/40 border border-emerald-900/40 text-center">
            <span className="text-lg font-black text-emerald-400">{metrics.totalNotes}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Total Uploads</p>
          </div>
          <div className="p-3 rounded-2xl bg-black/40 border border-emerald-900/40 text-center">
            <span className="text-lg font-black text-cyan-400">{metrics.published}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Published Live</p>
          </div>
          <div className="p-3 rounded-2xl bg-black/40 border border-emerald-900/40 text-center">
            <span className="text-lg font-black text-amber-400">{metrics.drafts}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Drafts</p>
          </div>
          <div className="p-3 rounded-2xl bg-black/40 border border-emerald-900/40 text-center">
            <span className="text-lg font-black text-purple-400">{metrics.totalViews}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Student Views</p>
          </div>
          <div className="p-3 rounded-2xl bg-black/40 border border-emerald-900/40 text-center">
            <span className="text-lg font-black text-emerald-300">{metrics.syllabusPercent}%</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Syllabus Covered</p>
          </div>
        </div>
      </div>

      {/* Faculty Sub-Navigation Tabs */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 border-b border-emerald-900/30 text-xs">
        {[
          { id: "upload", label: "Upload New Material", icon: Upload },
          { id: "materials", label: "Published Materials & Versions", icon: Layers, count: resources.length },
          { id: "syllabus_tracker", label: "Syllabus Teaching Progress", icon: CheckCircle2 },
          { id: "question_bank", label: "Question Bank Authoring", icon: HelpCircle, count: questionBank.length },
          { id: "previous_papers", label: "Previous Question Papers", icon: BookOpen, count: previousPapers.length },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-3.5 py-2.5 rounded-2xl font-bold whitespace-nowrap transition-all ${
                isActive
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-lg shadow-emerald-500/10"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-emerald-400" : "text-slate-400"}`} />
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
          TAB 1: UPLOAD NEW MATERIAL (With Immediate List Below!)
          ========================================================================= */}
      {activeTab === "upload" && (
        <div className="space-y-8">
          {/* Main Upload Box */}
          <div className="p-6 rounded-3xl bg-slate-900/70 border border-emerald-500/30 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <FileUp className="w-5 h-5 text-emerald-400" />
                  <span>Publish Academic Material</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Uploaded files persist securely in IndexedDB and appear below immediately for preview and student access.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-xl text-xs font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                IndexedDB Persistent Store
              </span>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Course Selection */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Target Course</label>
                  <select
                    value={uploadSubject}
                    onChange={(e) => setUploadSubject(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 focus:border-emerald-500"
                  >
                    {syllabi.map((s) => (
                      <option key={s.subjectCode} value={s.subjectCode}>
                        {s.subjectCode}: {s.subjectName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Unit Selection */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Syllabus Unit</label>
                  <select
                    value={uploadUnit}
                    onChange={(e) => setUploadUnit(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 focus:border-emerald-500"
                  >
                    <option value="Unit I">Unit I</option>
                    <option value="Unit II">Unit II</option>
                    <option value="Unit III">Unit III</option>
                    <option value="Unit IV">Unit IV</option>
                    <option value="Unit V">Unit V</option>
                    <option value="General">Entire Course / Reference</option>
                  </select>
                </div>

                {/* Resource Category */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Material Category</label>
                  <select
                    value={uploadResourceType}
                    onChange={(e) => setUploadResourceType(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 focus:border-emerald-500"
                  >
                    <option value="Lecture Notes">Unit Lecture Notes</option>
                    <option value="PPT Presentation">Class Slide Deck (PPTX)</option>
                    <option value="Handwritten Notes">Handwritten Formulas</option>
                    <option value="Lab Manual">Lab Experiment Guide</option>
                    <option value="Question Bank">Unit Question Bank</option>
                    <option value="Previous Paper">Previous Examination Paper</option>
                    <option value="Reference Book">Reference Textbook Excerpt</option>
                    <option value="Video Lecture">Video Lecture Recording</option>
                  </select>
                </div>
              </div>

              {/* Title & Topic Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Material Title *</label>
                  <input
                    type="text"
                    required
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="e.g. Unit II: Vector Clocks & Lamport Invariants Slides"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 placeholder-slate-500 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Specific Topic / Section Tag</label>
                  <input
                    type="text"
                    value={uploadTopic}
                    onChange={(e) => setUploadTopic(e.target.value)}
                    placeholder="e.g. Logical Timestamps & Vector Arrays"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 placeholder-slate-500 focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Academic Description & Instructions</label>
                <textarea
                  rows={2}
                  value={uploadDescription}
                  onChange={(e) => setUploadDescription(e.target.value)}
                  placeholder="Summarize key learning objectives, review exercises, or reading prerequisites..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-slate-100 placeholder-slate-500 focus:border-emerald-500"
                />
              </div>

              {/* File Attachment Dropzone */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">
                  Attach File Document (PDF, PPTX, DOCX, XLSX, Images, Code)
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-emerald-900/60 hover:border-emerald-500/60 rounded-2xl p-6 text-center bg-slate-950/40 hover:bg-slate-950/60 transition-all cursor-pointer space-y-2"
                >
                  <Upload className="w-8 h-8 text-emerald-400 mx-auto" />
                  {selectedFile ? (
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-white font-mono">{selectedFile.name}</p>
                      <p className="text-[11px] text-emerald-400">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for persistent upload
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-xs text-slate-300 font-medium">
                        Drag and drop your academic document here, or <span className="text-emerald-400 underline">browse files</span>
                      </p>
                      <p className="text-[11px] text-slate-500">Supports PDF, PPTX, DOCX, XLSX, TXT, PNG, MP4 up to 50MB</p>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setSelectedFile(e.target.files[0]);
                      }
                    }}
                  />
                </div>
              </div>

              {/* Cloud Reference Link (Optional) */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Cloud Reference / Video Link (Optional)</label>
                <input
                  type="url"
                  value={uploadExternalLink}
                  onChange={(e) => setUploadExternalLink(e.target.value)}
                  placeholder="https://drive.google.com/... or NPTEL lecture link"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 placeholder-slate-500 focus:border-emerald-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <label className="flex items-center space-x-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPublishImmediately}
                      onChange={(e) => setIsPublishImmediately(e.target.checked)}
                      className="rounded bg-slate-800 border-slate-700 text-emerald-500 focus:ring-emerald-500"
                    />
                    <span>Publish live immediately to student portal</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center space-x-2 shadow-lg shadow-emerald-950/40 transition-all disabled:opacity-50"
                >
                  <Upload className="w-4 h-4" />
                  <span>{isSubmitting ? "Uploading to Store..." : "Upload & Save Material"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* CRITICAL REQUIREMENT: UPLOADED FILES IMMEDIATELY DISPLAYED BELOW */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <Layers className="w-5 h-5 text-emerald-400" />
                  <span>Active Course Learning Repository ({resources.length} Files)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Uploaded materials appear below immediately with instant preview, download, and version replacement.
                </p>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                Auto-synced across browser tabs
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {resources.map((res) => (
                <div
                  key={res.id}
                  className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4 hover:border-emerald-500/30 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                          {res.subjectCode}
                        </span>
                        <span className="text-xs text-slate-400">{res.unitNumber || "General"}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        res.isPublished ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      }`}>
                        {res.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-100 line-clamp-2">{res.title}</h4>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{res.description}</p>
                    </div>

                    <div className="text-[11px] font-mono text-slate-400 flex items-center space-x-3">
                      <span className="text-cyan-400">{res.format}</span>
                      <span>•</span>
                      <span>{res.fileSize}</span>
                      <span>•</span>
                      <span>v{res.version}.0</span>
                      <span>•</span>
                      <span>{res.viewsCount} views</span>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                    <button
                      onClick={() => {
                        setViewerResource(res);
                        setIsViewerOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1"
                    >
                      <Eye className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Preview</span>
                    </button>

                    <div className="flex items-center space-x-1.5">
                      {/* Replace / New Version */}
                      <button
                        onClick={() => setVersionModalResource(res)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                        title="Upload New Version"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => {
                          if (confirm(`Delete "${res.title}"?`)) {
                            academicContentService.deleteResource(res.id);
                            notify("Resource deleted");
                            setResources(academicContentService.getResources());
                          }
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400"
                        title="Delete Material"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: PUBLISHED MATERIALS & VERSION CONTROL
          ========================================================================= */}
      {activeTab === "materials" && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-2">
              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200"
              >
                <option value="ALL">All Subjects</option>
                {syllabi.map((s) => (
                  <option key={s.subjectCode} value={s.subjectCode}>
                    {s.subjectCode}
                  </option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200"
              >
                <option value="ALL">All Statuses</option>
                <option value="Published">Published Live</option>
                <option value="Draft">Drafts Only</option>
                <option value="Pending">Pending Review</option>
              </select>
            </div>

            <div className="text-slate-400">
              Showing {filteredMaterials.length} materials in repository
            </div>
          </div>

          {/* Table View */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/60 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Subject & Unit</th>
                  <th className="py-3 px-4">Material Title</th>
                  <th className="py-3 px-4">Format & Size</th>
                  <th className="py-3 px-4">Version</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Views / DLs</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300">
                {filteredMaterials.map((mat) => (
                  <tr key={mat.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-emerald-400">[{mat.subjectCode}]</span>
                      <div className="text-[11px] text-slate-400">{mat.unitNumber || "General"}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-100 max-w-xs truncate">
                      {mat.title}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {mat.format} ({mat.fileSize})
                    </td>
                    <td className="py-3 px-4 font-mono text-cyan-400">
                      v{mat.version}.0
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        mat.isPublished ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
                      }`}>
                        {mat.isPublished ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                      {mat.viewsCount} / {mat.downloadsCount}
                    </td>
                    <td className="py-3 px-4 text-right space-x-1">
                      <button
                        onClick={() => {
                          setViewerResource(mat);
                          setIsViewerOpen(true);
                        }}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                        title="Preview"
                      >
                        Preview
                      </button>
                      <button
                        onClick={() => setVersionModalResource(mat)}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-emerald-400 hover:text-emerald-300 font-mono"
                        title="Upload New Version"
                      >
                        +v{(mat.version + 1)}.0
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: SYLLABUS TEACHING PROGRESS TRACKER
          ========================================================================= */}
      {activeTab === "syllabus_tracker" && (
        <div className="space-y-6">
          {syllabi.map((syl) => {
            const progress = academicContentService.getFacultySyllabusProgress(syl.subjectCode);

            return (
              <div key={syl.id} className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                      {syl.subjectCode}
                    </span>
                    <h3 className="text-lg font-black text-white mt-1">{syl.subjectName}</h3>
                    <p className="text-xs text-slate-400">Department: {syl.department} · {syl.credits} Credits</p>
                  </div>

                  <div className="flex items-center space-x-3 p-3 rounded-2xl bg-black/40 border border-slate-800">
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Live Teaching Progress</div>
                      <div className="text-base font-black text-emerald-400">{progress.overallPercent}% Taught</div>
                    </div>
                    <div className="w-10 h-10 rounded-full border-4 border-slate-800 border-t-emerald-500 flex items-center justify-center font-bold text-xs text-white">
                      {progress.overallPercent}%
                    </div>
                  </div>
                </div>

                {/* Units List */}
                <div className="space-y-4">
                  {syl.units.map((unit) => (
                    <div key={unit.id} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <strong className="text-xs font-mono text-cyan-400">{unit.unitNumber}:</strong>
                          <span className="text-xs font-bold text-slate-200 ml-1.5">{unit.title}</span>
                        </div>
                        <span className="text-xs font-mono text-slate-500">{unit.hoursAllocated} Hours Planned</span>
                      </div>

                      {/* Topics */}
                      <div className="space-y-2 pt-2 border-t border-slate-800/80">
                        {unit.topics.map((top) => (
                          <div
                            key={top.id}
                            className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="font-mono text-slate-500">#{top.topicNumber}</span>
                                <strong className="text-slate-200">{top.title}</strong>
                                {top.facultyCompletedAt && (
                                  <span className="text-[10px] font-mono text-slate-500">
                                    [Completed on {top.facultyCompletedAt}]
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-400 mt-0.5">{top.subtopics.join(" • ")}</p>
                            </div>

                            {/* Faculty Status Action */}
                            <div className="flex items-center space-x-2 shrink-0">
                              <span className="text-[10px] text-slate-500">Faculty Status:</span>
                              <select
                                value={top.facultyStatus}
                                onChange={(e) =>
                                  handleFacultyTopicStatusChange(
                                    syl.subjectCode,
                                    top.id,
                                    e.target.value as TopicFacultyStatus
                                  )
                                }
                                className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all ${
                                  top.facultyStatus === "Completed"
                                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                                    : top.facultyStatus === "In Progress"
                                    ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                                    : top.facultyStatus === "Revised"
                                    ? "bg-purple-500/20 text-purple-300 border-purple-500/40"
                                    : "bg-slate-800 text-slate-400 border-slate-700"
                                }`}
                              >
                                <option value="Not Started">Not Started</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                                <option value="Revised">Revised</option>
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* =========================================================================
          TAB 4: QUESTION BANK AUTHORING
          ========================================================================= */}
      {activeTab === "question_bank" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Subject Question Bank Authoring Desk</h3>
              <p className="text-xs text-slate-400">Author exam-calibrated questions mapped to Course Outcomes & Bloom's Taxonomy.</p>
            </div>
            <button
              onClick={() => setIsQbModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center space-x-1.5 shadow-lg"
            >
              <Plus className="w-4 h-4" />
              <span>Author Question</span>
            </button>
          </div>

          <div className="space-y-3">
            {questionBank.map((q) => (
              <div key={q.id} className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                      {q.subjectCode}
                    </span>
                    <span className="text-xs text-slate-400">{q.unitNumber} • {q.questionType}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 font-mono">
                      {q.difficulty}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-bold text-emerald-400">[{q.marks} Marks]</span>
                    <button
                      onClick={() => {
                        academicContentService.deleteQuestionBankItem(q.id);
                        setQuestionBank(academicContentService.getQuestionBank());
                        notify("Question removed from bank");
                      }}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-slate-100">{q.questionText}</p>

                {q.correctAnswer && (
                  <div className="text-xs text-emerald-400 bg-emerald-950/30 p-2.5 rounded-xl border border-emerald-500/20 font-mono">
                    Correct Answer: {q.correctAnswer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 5: PREVIOUS QUESTION PAPERS UPLOAD
          ========================================================================= */}
      {activeTab === "previous_papers" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Archived University Question Papers</h3>
              <p className="text-xs text-slate-400">Publish past midterm and semester-end question papers for student practice.</p>
            </div>
            <button
              onClick={() => setIsPaperModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center space-x-1.5 shadow-lg"
            >
              <Plus className="w-4 h-4" />
              <span>Archive Exam Paper</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {previousPapers.map((paper) => (
              <div key={paper.id} className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-950 text-purple-400 border border-purple-500/30">
                    {paper.subjectCode}
                  </span>
                  <span className="text-xs font-mono text-slate-400">{paper.examYear} · {paper.paperType}</span>
                </div>
                <h4 className="text-sm font-bold text-white">{paper.examinationName}</h4>
                <p className="text-xs text-slate-400 font-mono">{paper.fileName} ({paper.fileSize})</p>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Uploaded by {paper.uploadedBy}</span>
                  <button
                    onClick={() => {
                      academicContentService.deletePreviousPaper(paper.id);
                      setPreviousPapers(academicContentService.getPreviousPapers());
                      notify("Exam paper removed");
                    }}
                    className="p-1.5 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      <AcademicDocumentViewerModal
        resource={viewerResource}
        isOpen={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
      />

      {/* Version Replacement Modal */}
      {versionModalResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg bg-[#081814] border border-emerald-500/30 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-emerald-900/40">
              <div>
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <RefreshCw className="w-5 h-5 text-emerald-400" />
                  <span>Upload Version {versionModalResource.version + 1}.0</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{versionModalResource.title}</p>
              </div>
              <button
                onClick={() => setVersionModalResource(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleVersionSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Select Replacement File *</label>
                <input
                  type="file"
                  required
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setVersionFile(e.target.files[0]);
                    }
                  }}
                  className="w-full text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Version Change Notes *</label>
                <textarea
                  rows={3}
                  required
                  value={versionChangelog}
                  onChange={(e) => setVersionChangelog(e.target.value)}
                  placeholder="Describe what was updated (e.g. Corrected Slide 14 theorem derivation, added 2026 exam solutions)..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-slate-100 placeholder-slate-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setVersionModalResource(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingVersion || !versionFile}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  {isSubmittingVersion ? "Uploading Version..." : "Publish New Version"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Author Question Bank Modal */}
      {isQbModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xl bg-[#081814] border border-emerald-500/30 rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-emerald-900/40">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <HelpCircle className="w-5 h-5 text-emerald-400" />
                <span>Author Question Bank Item</span>
              </h3>
              <button
                onClick={() => setIsQbModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateQuestion} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Subject</label>
                  <select
                    value={qbForm.subjectCode}
                    onChange={(e) => setQbForm({ ...qbForm, subjectCode: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                  >
                    {syllabi.map((s) => (
                      <option key={s.subjectCode} value={s.subjectCode}>
                        {s.subjectCode}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Unit Number</label>
                  <select
                    value={qbForm.unitNumber}
                    onChange={(e) => setQbForm({ ...qbForm, unitNumber: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                  >
                    <option value="Unit I">Unit I</option>
                    <option value="Unit II">Unit II</option>
                    <option value="Unit III">Unit III</option>
                    <option value="Unit IV">Unit IV</option>
                    <option value="Unit V">Unit V</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Type</label>
                  <select
                    value={qbForm.questionType}
                    onChange={(e) => setQbForm({ ...qbForm, questionType: e.target.value as any })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                  >
                    <option value="MCQ">MCQ</option>
                    <option value="Short Answer">Short Answer</option>
                    <option value="Long Answer">Long Answer</option>
                    <option value="Numerical">Numerical</option>
                    <option value="Programming">Programming</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Difficulty</label>
                  <select
                    value={qbForm.difficulty}
                    onChange={(e) => setQbForm({ ...qbForm, difficulty: e.target.value as any })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Marks</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={qbForm.marks}
                    onChange={(e) => setQbForm({ ...qbForm, marks: Number(e.target.value) })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Topic Name</label>
                <input
                  type="text"
                  value={qbForm.topic}
                  onChange={(e) => setQbForm({ ...qbForm, topic: e.target.value })}
                  placeholder="e.g. Byzantine Generals Problem"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Question Statement *</label>
                <textarea
                  rows={3}
                  required
                  value={qbForm.questionText}
                  onChange={(e) => setQbForm({ ...qbForm, questionText: e.target.value })}
                  placeholder="Enter full question text..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-slate-200"
                />
              </div>

              {qbForm.questionType === "MCQ" && (
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Options (One per line)</label>
                  <textarea
                    rows={4}
                    value={qbForm.optionsStr}
                    onChange={(e) => setQbForm({ ...qbForm, optionsStr: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-slate-200 font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Correct Answer / Key</label>
                <input
                  type="text"
                  value={qbForm.correctAnswer}
                  onChange={(e) => setQbForm({ ...qbForm, correctAnswer: e.target.value })}
                  placeholder="e.g. Option B or exact numerical value"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Solution Explanation</label>
                <textarea
                  rows={2}
                  value={qbForm.explanation}
                  onChange={(e) => setQbForm({ ...qbForm, explanation: e.target.value })}
                  placeholder="Derivation and reasoning for students..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-slate-200"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsQbModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Archive Exam Paper Modal */}
      {isPaperModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-[#081814] border border-emerald-500/30 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-emerald-900/40">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-purple-400" />
                <span>Archive Examination Paper</span>
              </h3>
              <button
                onClick={() => setIsPaperModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePaper} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Course Code</label>
                <select
                  value={paperForm.subjectCode}
                  onChange={(e) => setPaperForm({ ...paperForm, subjectCode: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                >
                  {syllabi.map((s) => (
                    <option key={s.subjectCode} value={s.subjectCode}>
                      {s.subjectCode} — {s.subjectName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Examination Title</label>
                <input
                  type="text"
                  required
                  value={paperForm.examinationName}
                  onChange={(e) => setPaperForm({ ...paperForm, examinationName: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Exam Year</label>
                  <input
                    type="number"
                    value={paperForm.examYear}
                    onChange={(e) => setPaperForm({ ...paperForm, examYear: Number(e.target.value) })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Paper Type</label>
                  <select
                    value={paperForm.paperType}
                    onChange={(e) => setPaperForm({ ...paperForm, paperType: e.target.value as any })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                  >
                    <option value="Regular Semester End">Regular Semester End</option>
                    <option value="Regular Midterm">Regular Midterm</option>
                    <option value="Supplementary">Supplementary</option>
                    <option value="Model Paper">Model Paper</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Upload PDF Document</label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setPaperForm({ ...paperForm, fileBlob: e.target.files[0] });
                    }
                  }}
                  className="w-full text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:bg-purple-600 file:text-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsPaperModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold"
                >
                  Archive Paper
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
