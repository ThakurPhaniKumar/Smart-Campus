import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  UploadCloud,
  FileText,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Users,
  ShieldCheck,
  Eye,
  ArrowRight,
  BookOpen,
  Award,
  Layers,
} from 'lucide-react';
import type {
  AssignmentItem,
  AssignmentType,
  AssignmentPublishStatus,
} from '@/types/assignment.types';
import {
  assignmentService,
  MASTER_SUBJECTS,
  DEMO_STUDENT_ROSTER,
} from '@/services/assignmentService';
import { useToast } from '@/context/ToastContext';

interface CreateAssignmentModalProps {
  facultyId: string;
  facultyName: string;
  facultyDepartment: string;
  onClose: () => void;
  onCreated: () => void;
}

export const CreateAssignmentModal: React.FC<CreateAssignmentModalProps> = ({
  facultyId,
  facultyName,
  facultyDepartment,
  onClose,
  onCreated,
}) => {
  const { notify } = useToast();

  // Step Wizard / Sections: 'basic' | 'allocation' | 'attachments' | 'rules' | 'preview'
  const [currentStep, setCurrentStep] = useState<
    'basic' | 'allocation' | 'attachments' | 'rules' | 'preview'
  >('basic');

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [type, setType] = useState<AssignmentType>('Programming Assignment');
  const [subjectCode, setSubjectCode] = useState(MASTER_SUBJECTS[0].code);
  const [unitNumber, setUnitNumber] = useState('Unit I');
  const [topic, setTopic] = useState('');
  const [academicYear, setAcademicYear] = useState('2026-2027');
  const [semester, setSemester] = useState(6);
  const [maxMarks, setMaxMarks] = useState<number>(50);

  // Allocation State
  const [targetType, setTargetType] = useState<
    'all' | 'department' | 'course' | 'semester' | 'section' | 'custom_students'
  >('all');
  const [selectedSections, setSelectedSections] = useState<string[]>(['A', 'B', 'C']);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>(
    DEMO_STUDENT_ROSTER.map((s) => s.id)
  );

  // Attachments State
  const [attachmentFiles, setAttachmentFiles] = useState<File[]>([]);

  // Submission Rules State
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 16); // format: YYYY-MM-DDTHH:mm
  });
  const [allowLateSubmission, setAllowLateSubmission] = useState(true);
  const [lateSubmissionPenaltyPercent, setLateSubmissionPenaltyPercent] = useState(5);
  const [maxSubmissions, setMaxSubmissions] = useState(2);
  const [allowMultipleFiles, setAllowMultipleFiles] = useState(true);
  const [acceptedFileTypes, setAcceptedFileTypes] = useState('.pdf,.zip,.py,.docx');
  const [maxFileSizeMb, setMaxFileSizeMb] = useState(30);
  const [isGroupAssignment, setIsGroupAssignment] = useState(false);
  const [groupSizeLimit, setGroupSizeLimit] = useState(2);
  const [enablePlagiarismCheck, setEnablePlagiarismCheck] = useState(true);
  const [publishEvaluationImmediately, setPublishEvaluationImmediately] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // File addition
  const handleAttachmentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const incoming = Array.from(e.target.files);
    setAttachmentFiles((prev) => [...prev, ...incoming]);
  };

  const removeAttachment = (index: number) => {
    setAttachmentFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Student roster filtering
  const allocatedRoster = DEMO_STUDENT_ROSTER.filter((s) => {
    if (targetType === 'all') return true;
    if (targetType === 'section') return selectedSections.includes(s.section);
    if (targetType === 'custom_students') return selectedStudentIds.includes(s.id);
    return true;
  });

  const toggleSection = (sec: string) => {
    setSelectedSections((prev) =>
      prev.includes(sec) ? prev.filter((s) => s !== sec) : [...prev, sec]
    );
  };

  const toggleStudent = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleSave = async (publishStatus: AssignmentPublishStatus) => {
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg('Please enter an assignment title.');
      setCurrentStep('basic');
      return;
    }

    if (!description.trim()) {
      setErrorMsg('Please enter an assignment overview description.');
      setCurrentStep('basic');
      return;
    }

    if (allocatedRoster.length === 0) {
      setErrorMsg('Please allocate the assignment to at least one student or section.');
      setCurrentStep('allocation');
      return;
    }

    setIsSaving(true);

    try {
      await assignmentService.createAssignment({
        title: title.trim(),
        description: description.trim(),
        instructions: instructions.trim() || 'Follow the course syllabus guidelines and submit deliverables.',
        type,
        subjectCode,
        unitNumber,
        topic: topic.trim() || undefined,
        academicYear,
        semester,
        maxMarks: Number(maxMarks) || 50,
        dueDate: new Date(dueDate).toISOString(),
        allowLateSubmission,
        lateSubmissionPenaltyPercent,
        maxSubmissions,
        allowMultipleFiles,
        acceptedFileTypes,
        maxFileSizeMb,
        isGroupAssignment,
        groupSizeLimit: isGroupAssignment ? groupSizeLimit : undefined,
        enablePlagiarismCheck,
        publishEvaluationImmediately,
        status: publishStatus,
        facultyId,
        facultyName,
        facultyDepartment,
        recipients: {
          targetType,
          departments: [facultyDepartment],
          courses: ['B.Tech Computer Science'],
          semesters: [semester],
          sections: selectedSections,
          studentIds: allocatedRoster.map((s) => s.id),
        },
        attachments: attachmentFiles.map((f) => ({ fileBlob: f, name: f.name })),
      });

      notify(
        publishStatus === 'published'
          ? `Assignment "${title}" published and dispatched to ${allocatedRoster.length} students!`
          : `Assignment "${title}" saved as draft.`
      );

      onCreated();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to create assignment.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#061B18] border border-emerald-500/30 rounded-2xl shadow-2xl overflow-hidden my-8 text-slate-100 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-emerald-500/20 bg-gradient-to-r from-emerald-950/60 via-[#072520] to-[#061B18]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                COURSEWORK BUILDER
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Faculty Workspace • {facultyDepartment}
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
              Create New University Assignment
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-emerald-500/20 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Step Selector */}
        <div className="flex items-center justify-between px-6 py-2.5 border-b border-emerald-500/15 bg-emerald-950/20 text-xs overflow-x-auto custom-scrollbar-slim">
          {[
            { id: 'basic', label: '1. Basic Info' },
            { id: 'allocation', label: '2. Student Allocation' },
            { id: 'attachments', label: '3. Attachments' },
            { id: 'rules', label: '4. Submission Rules' },
            { id: 'preview', label: '5. Preview & Publish' },
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setCurrentStep(st.id as any)}
              className={`px-3 py-1 rounded-lg font-bold transition-all whitespace-nowrap ${
                currentStep === st.id
                  ? 'bg-emerald-500 text-slate-950 font-black'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="m-6 mb-0 p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm custom-scrollbar">
          {/* ================================================================= */}
          {/* STEP 1: BASIC INFORMATION */}
          {/* ================================================================= */}
          {currentStep === 'basic' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-300">Assignment Title *</label>
                  <input
                    type="text"
                    placeholder="e.g., Raft Distributed Consensus Implementation"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Subject / Course *</label>
                  <select
                    value={subjectCode}
                    onChange={(e) => setSubjectCode(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white focus:outline-none focus:border-emerald-400"
                  >
                    {MASTER_SUBJECTS.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code} – {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Assignment Type *</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white focus:outline-none focus:border-emerald-400"
                  >
                    <option value="Individual Assignment">Individual Assignment</option>
                    <option value="Group Assignment">Group Assignment</option>
                    <option value="Practical Assignment">Practical Assignment</option>
                    <option value="Programming Assignment">Programming Assignment</option>
                    <option value="Research Assignment">Research Assignment</option>
                    <option value="Case Study">Case Study</option>
                    <option value="Lab Report">Lab Report</option>
                    <option value="Project Work">Project Work</option>
                    <option value="Quiz or Worksheet">Quiz or Worksheet</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Unit Number</label>
                  <select
                    value={unitNumber}
                    onChange={(e) => setUnitNumber(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white focus:outline-none focus:border-emerald-400"
                  >
                    <option value="Unit I">Unit I</option>
                    <option value="Unit II">Unit II</option>
                    <option value="Unit III">Unit III</option>
                    <option value="Unit IV">Unit IV</option>
                    <option value="Unit V">Unit V</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Topic / Domain</label>
                  <input
                    type="text"
                    placeholder="e.g., Consensus Protocols & State Machines"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Maximum Marks</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={maxMarks}
                    onChange={(e) => setMaxMarks(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white focus:outline-none focus:border-emerald-400 font-mono font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Academic Year & Semester</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      className="w-1/2 px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white"
                    />
                    <input
                      type="number"
                      value={semester}
                      onChange={(e) => setSemester(Number(e.target.value))}
                      className="w-1/2 px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-300">Overview Description *</label>
                  <textarea
                    rows={2}
                    placeholder="Brief description summarizing the objectives and expected deliverables..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-300">Step-by-Step Instructions & Rubric</label>
                  <textarea
                    rows={4}
                    placeholder="1. Detailed setup instructions...&#10;2. Implementation tasks...&#10;3. Grading breakdown and rubric..."
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* STEP 2: STUDENT ALLOCATION */}
          {/* ================================================================= */}
          {currentStep === 'allocation' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">Target Allocation Scope</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'all', title: 'Entire Class / Batch', desc: 'All enrolled students' },
                    { id: 'section', title: 'Specific Sections', desc: 'Select Sections A, B, or C' },
                    { id: 'custom_students', title: 'Selected Students', desc: 'Choose individual recipients' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTargetType(opt.id as any)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        targetType === opt.id
                          ? 'border-emerald-400 bg-emerald-950/40 text-white shadow-md shadow-emerald-500/20'
                          : 'border-emerald-500/20 bg-[#04140F] text-slate-400 hover:text-white'
                      }`}
                    >
                      <p className="text-xs font-bold text-emerald-300">{opt.title}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Section Filters if target is section */}
              {targetType === 'section' && (
                <div className="space-y-2 p-4 rounded-xl bg-[#04140F] border border-emerald-500/20">
                  <label className="text-xs font-bold text-slate-300">Select Target Sections:</label>
                  <div className="flex gap-3">
                    {['A', 'B', 'C'].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => toggleSection(sec)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                          selectedSections.includes(sec)
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-black'
                            : 'bg-emerald-950/20 text-slate-400 border-emerald-500/30'
                        }`}
                      >
                        Section {sec}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Roster Preview */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Allocated Students Roster ({allocatedRoster.length} recipients)
                  </h4>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Zero duplicate recipients enforced
                  </span>
                </div>

                <div className="max-h-56 overflow-y-auto space-y-1.5 p-2 rounded-xl bg-[#04140F] border border-emerald-500/20 custom-scrollbar-slim">
                  {DEMO_STUDENT_ROSTER.map((st) => {
                    const isAllocated = allocatedRoster.some((r) => r.id === st.id);
                    return (
                      <div
                        key={st.id}
                        onClick={() => targetType === 'custom_students' && toggleStudent(st.id)}
                        className={`flex items-center justify-between p-2 rounded-lg text-xs transition-colors ${
                          isAllocated
                            ? 'bg-emerald-950/40 border border-emerald-500/30 text-white'
                            : 'opacity-40 hover:opacity-70 text-slate-400'
                        } ${targetType === 'custom_students' ? 'cursor-pointer' : ''}`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="font-mono text-emerald-300 text-[11px]">{st.roll}</span>
                          <span className="font-bold">{st.name}</span>
                          <span className="text-[10px] text-slate-400">Sec {st.section}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">{st.id}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* STEP 3: ATTACHMENTS & REFERENCE MATERIALS */}
          {/* ================================================================= */}
          {currentStep === 'attachments' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Upload Question Papers & Starter Resources
                </h4>
                <span className="text-[11px] text-slate-400 font-mono">
                  Stored persistently in University IndexedDB
                </span>
              </div>

              {/* Upload Dropzone */}
              <div className="border-2 border-dashed border-emerald-500/30 hover:border-emerald-400/60 rounded-2xl p-6 text-center bg-emerald-950/20 transition-all relative">
                <input
                  type="file"
                  multiple
                  onChange={handleAttachmentUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-slate-200">
                    Click to browse or drop reference PDFs, DOCX, ZIP, or code files
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Files will be available immediately to enrolled students upon publishing
                  </p>
                </div>
              </div>

              {/* Attached Files List Below Upload Area */}
              {attachmentFiles.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-emerald-300">
                    Uploaded Files ({attachmentFiles.length}):
                  </p>
                  <div className="space-y-1.5">
                    {attachmentFiles.map((f, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-[#04140F] border border-emerald-500/25 text-xs"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span className="font-mono text-slate-200 truncate">{f.name}</span>
                          <span className="text-[10px] text-slate-400">
                            ({(f.size / (1024 * 1024)).toFixed(2)} MB)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAttachment(idx)}
                          className="p-1 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* STEP 4: SUBMISSION CONFIGURATION RULES */}
          {/* ================================================================= */}
          {currentStep === 'rules' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Submission Deadline *</label>
                  <input
                    type="datetime-local"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white focus:outline-none focus:border-emerald-400 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Accepted File Formats</label>
                  <input
                    type="text"
                    placeholder=".pdf,.docx,.zip,.py"
                    value={acceptedFileTypes}
                    onChange={(e) => setAcceptedFileTypes(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Max Upload Size (MB)</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={maxFileSizeMb}
                    onChange={(e) => setMaxFileSizeMb(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Allowed Resubmissions / Attempts</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={maxSubmissions}
                    onChange={(e) => setMaxSubmissions(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white font-mono"
                  />
                </div>
              </div>

              {/* Rule Toggles */}
              <div className="space-y-3 pt-2">
                <label className="flex items-center justify-between p-3 rounded-xl bg-[#04140F] border border-emerald-500/20 cursor-pointer">
                  <div>
                    <p className="text-xs font-bold text-white">Allow Late Submissions</p>
                    <p className="text-[10px] text-slate-400">Students can submit past the deadline with penalty</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={allowLateSubmission}
                    onChange={(e) => setAllowLateSubmission(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500"
                  />
                </label>

                {allowLateSubmission && (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20">
                    <span className="text-xs font-bold text-amber-300">Late Penalty (% deduction per day):</span>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={lateSubmissionPenaltyPercent}
                      onChange={(e) => setLateSubmissionPenaltyPercent(Number(e.target.value))}
                      className="w-20 px-2 py-1 text-xs rounded-lg bg-[#04140F] border border-emerald-500/30 text-white font-mono"
                    />
                  </div>
                )}

                <label className="flex items-center justify-between p-3 rounded-xl bg-[#04140F] border border-emerald-500/20 cursor-pointer">
                  <div>
                    <p className="text-xs font-bold text-white">Multiple File Submissions Allowed</p>
                    <p className="text-[10px] text-slate-400">Permits uploading more than one file per submission attempt</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={allowMultipleFiles}
                    onChange={(e) => setAllowMultipleFiles(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl bg-[#04140F] border border-emerald-500/20 cursor-pointer">
                  <div>
                    <p className="text-xs font-bold text-white">Automated Plagiarism & Similarity Checking</p>
                    <p className="text-[10px] text-slate-400">Scan submissions against past cohorts and online codebases</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={enablePlagiarismCheck}
                    onChange={(e) => setEnablePlagiarismCheck(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500"
                  />
                </label>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* STEP 5: PREVIEW & PUBLISH */}
          {/* ================================================================= */}
          {currentStep === 'preview' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#04140F] border border-emerald-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-emerald-400">{subjectCode}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                    {type}
                  </span>
                </div>

                <h3 className="text-lg font-black text-white">{title || 'Untitled Assignment'}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{description}</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-emerald-500/15 text-[11px]">
                  <div>
                    <span className="text-slate-400">Max Marks:</span>
                    <p className="font-bold text-emerald-300">{maxMarks} Pts</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Deadline:</span>
                    <p className="font-bold text-amber-300">{new Date(dueDate).toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Recipients:</span>
                    <p className="font-bold text-white">{allocatedRoster.length} Students</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Attachments:</span>
                    <p className="font-bold text-white">{attachmentFiles.length} Files</p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/20 text-xs text-slate-300 space-y-2">
                <p className="font-bold text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Ready to Publish to Student Portals
                </p>
                <p>
                  Publishing now will automatically push this coursework task into the active assignment dashboards of all {allocatedRoster.length} allocated students and trigger a deadline notification.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation Bar */}
        <div className="p-4 px-6 border-t border-emerald-500/20 bg-emerald-950/20 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white rounded-xl hover:bg-emerald-500/10 transition-colors"
          >
            Cancel
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleSave('draft')}
              disabled={isSaving}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-[#04140F] hover:bg-emerald-950/40 border border-emerald-500/30 text-slate-200 hover:text-white transition-colors"
            >
              Save as Draft
            </button>

            {currentStep !== 'preview' ? (
              <button
                type="button"
                onClick={() => {
                  if (currentStep === 'basic') setCurrentStep('allocation');
                  else if (currentStep === 'allocation') setCurrentStep('attachments');
                  else if (currentStep === 'attachments') setCurrentStep('rules');
                  else if (currentStep === 'rules') setCurrentStep('preview');
                }}
                className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black transition-all flex items-center gap-1.5"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSave('published')}
                disabled={isSaving}
                className="px-6 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSaving ? 'Publishing...' : 'Publish Now'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
