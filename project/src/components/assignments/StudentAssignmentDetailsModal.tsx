import React, { useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Download,
  ExternalLink,
  Trash2,
  Sparkles,
  Link2,
  FileCheck,
  ShieldAlert,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import type { AssignmentItem } from '@/types/assignment.types';
import { assignmentService } from '@/services/assignmentService';
import { useToast } from '@/context/ToastContext';

interface StudentAssignmentDetailsModalProps {
  assignment: AssignmentItem;
  studentId: string;
  studentName: string;
  studentRoll: string;
  studentEmail: string;
  onClose: () => void;
  onSubmissionSuccess: () => void;
}

export const StudentAssignmentDetailsModal: React.FC<StudentAssignmentDetailsModalProps> = ({
  assignment,
  studentId,
  studentName,
  studentRoll,
  studentEmail,
  onClose,
  onSubmissionSuccess,
}) => {
  const { notify } = useToast();

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [studentComments, setStudentComments] = useState('');
  const [repositoryUrl, setRepositoryUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const existingSub = assignment.submission;
  const isPastDue = assignment.isOverdue || new Date(assignment.dueDate).getTime() < Date.now();
  const canSubmit = !isPastDue || assignment.allowLateSubmission;

  // File validation
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    if (!e.target.files) return;

    const incoming = Array.from(e.target.files);
    validateAndAddFiles(incoming);
  };

  const validateAndAddFiles = (incoming: File[]) => {
    const maxBytes = (assignment.maxFileSizeMb || 25) * 1024 * 1024;
    const acceptedList = assignment.acceptedFileTypes
      .split(',')
      .map((t) => t.trim().toLowerCase());

    const validFiles: File[] = [];

    for (const f of incoming) {
      if (f.size > maxBytes) {
        setUploadError(`File "${f.name}" exceeds the maximum allowed size of ${assignment.maxFileSizeMb} MB.`);
        return;
      }

      const ext = '.' + (f.name.split('.').pop()?.toLowerCase() || '');
      const isAccepted = acceptedList.some(
        (acc) => acc === ext || acc === '*' || acc === '.*'
      );

      if (!isAccepted && acceptedList.length > 0 && acceptedList[0] !== '') {
        setUploadError(`File format "${ext}" is not permitted. Allowed: ${assignment.acceptedFileTypes}`);
        return;
      }

      validFiles.push(f);
    }

    if (assignment.allowMultipleFiles) {
      setSelectedFiles((prev) => [...prev, ...validFiles]);
    } else {
      setSelectedFiles(validFiles.slice(0, 1));
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setUploadError(null);
    if (e.dataTransfer.files) {
      const incoming = Array.from(e.dataTransfer.files);
      validateAndAddFiles(incoming);
    }
  };

  const executeSubmission = async () => {
    if (selectedFiles.length === 0) {
      setUploadError('Please select or drag-and-drop at least one file to submit.');
      return;
    }

    setIsSubmitting(true);
    setUploadError(null);

    try {
      await assignmentService.submitStudentAssignment({
        assignmentId: assignment.id,
        studentId,
        studentName,
        studentRoll,
        studentEmail,
        department: assignment.department,
        course: 'B.Tech Computer Science',
        semester: assignment.semester,
        section: 'A',
        files: selectedFiles.map((f) => ({ fileBlob: f, name: f.name })),
        studentComments: studentComments.trim() || undefined,
        repositoryUrl: repositoryUrl.trim() || undefined,
      });

      notify(`Assignment "${assignment.title}" submitted successfully!`);
      onSubmissionSuccess();
      onClose();
    } catch (err: any) {
      setUploadError(err?.message || 'Failed to submit assignment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#061B18] border border-emerald-500/30 rounded-2xl shadow-2xl overflow-hidden my-8 text-slate-100 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-emerald-500/20 bg-gradient-to-r from-emerald-950/60 via-[#072420] to-[#061B18]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                {assignment.assignmentCode}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                {assignment.type}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {assignment.subjectCode} • {assignment.subjectName}
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
              {assignment.title}
            </h2>
            <p className="text-xs text-slate-400 flex items-center gap-3">
              <span>Faculty: <strong className="text-emerald-300">{assignment.facultyName}</strong></span>
              <span>•</span>
              <span>Unit: {assignment.unitNumber || 'Unit I'}</span>
              <span>•</span>
              <span>Topic: {assignment.topic || 'General'}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-emerald-500/20 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm custom-scrollbar">
          {/* Top Quick Status Pill Box */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/20">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Total Marks</p>
              <p className="text-base font-black text-emerald-400">{assignment.maxMarks} Points</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Deadline</p>
              <p className="text-xs font-semibold text-slate-200">
                {new Date(assignment.dueDate).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Time Status</p>
              <p className={`text-xs font-bold ${assignment.isOverdue ? 'text-rose-400' : 'text-amber-300'}`}>
                {assignment.remainingTimeFormatted}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Allowed Formats</p>
              <p className="text-[11px] font-mono text-slate-300 truncate" title={assignment.acceptedFileTypes}>
                {assignment.acceptedFileTypes}
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <FileText className="w-4 h-4" /> Assignment Overview
            </h3>
            <p className="text-slate-200 leading-relaxed bg-[#04140F]/80 p-4 rounded-xl border border-emerald-500/15">
              {assignment.description}
            </p>
          </div>

          {/* Detailed Instructions */}
          <div className="space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" /> Comprehensive Tasks & Instructions
            </h3>
            <div className="bg-[#04140F]/80 p-4 rounded-xl border border-emerald-500/15 text-slate-300 whitespace-pre-line leading-relaxed font-sans text-xs">
              {assignment.instructions}
            </div>
          </div>

          {/* Learning Objectives */}
          {assignment.learningObjectives && assignment.learningObjectives.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Learning Outcomes
              </h3>
              <ul className="space-y-1.5 bg-teal-950/20 p-3 rounded-xl border border-teal-500/20 text-xs text-slate-300">
                {assignment.learningObjectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Faculty Attachments & Reference Materials */}
          {assignment.attachments && assignment.attachments.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Download className="w-4 h-4" /> Reference Files & Question Papers ({assignment.attachments.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {assignment.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-emerald-950/25 border border-emerald-500/20 hover:border-emerald-500/40 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 font-bold uppercase text-[10px]">
                        {att.extension}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{att.name}</p>
                        <p className="text-[10px] text-slate-400">{att.sizeDisplay}</p>
                      </div>
                    </div>
                    {att.fileUrl ? (
                      <a
                        href={att.fileUrl}
                        download={att.name}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 text-xs font-bold bg-emerald-600/30 hover:bg-emerald-600 text-emerald-200 hover:text-white rounded-lg transition-colors flex items-center gap-1"
                      >
                        <Download className="w-3 h-3" /> Get
                      </a>
                    ) : (
                      <span className="text-[10px] text-slate-500 px-2">Uploaded</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Faculty Announcements */}
          {assignment.announcements && assignment.announcements.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> Faculty Announcements
              </h3>
              <div className="space-y-2">
                {assignment.announcements.map((ann) => (
                  <div key={ann.id} className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                    <div>
                      <p>{ann.text}</p>
                      <p className="text-[10px] text-amber-300/70 mt-1">
                        Posted by {ann.facultyName} • {new Date(ann.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Previous Submission Box (If already submitted) */}
          {existingSub && (
            <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-950/40 via-[#072520] to-[#04140F] border border-emerald-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-300">
                    Existing Submission (Version {existingSub.version})
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {existingSub.status}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Submitted on {new Date(existingSub.submittedAt).toLocaleString()}
                {existingSub.isLate && <span className="ml-2 text-rose-400 font-bold">(Late Submission)</span>}
              </p>
              <div className="space-y-1.5">
                {existingSub.files.map((f) => (
                  <div key={f.id} className="flex items-center justify-between p-2 rounded-lg bg-emerald-950/30 border border-emerald-500/20 text-xs">
                    <span className="font-mono text-emerald-200 truncate">{f.name} ({f.sizeDisplay})</span>
                    {f.fileUrl && (
                      <a href={f.fileUrl} download={f.name} target="_blank" rel="noreferrer" className="text-emerald-400 hover:text-white flex items-center gap-1 text-[11px] font-bold">
                        <Download className="w-3 h-3" /> Download
                      </a>
                    )}
                  </div>
                ))}
              </div>
              {existingSub.studentComments && (
                <p className="text-xs text-slate-400 italic">
                  &ldquo;{existingSub.studentComments}&rdquo;
                </p>
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* UPLOAD & SUBMISSION INTERFACE */}
          {/* ================================================================= */}
          <div className="border-t border-emerald-500/20 pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-wider text-emerald-300 flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-emerald-400" />
                {existingSub ? 'Upload Resubmission' : 'Submit Assignment'}
              </h3>
              <span className="text-[11px] text-slate-400 font-mono">
                Limit: {assignment.maxFileSizeMb} MB • {assignment.allowMultipleFiles ? 'Multiple Files OK' : 'Single File'}
              </span>
            </div>

            {uploadError && (
              <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-300 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {!canSubmit ? (
              <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/30 text-rose-300 text-xs space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" /> Submissions are Closed
                </p>
                <p>The submission deadline has expired and late submissions are disabled for this assignment.</p>
              </div>
            ) : (
              <>
                {/* Drag and Drop Zone */}
                <div
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  className="border-2 border-dashed border-emerald-500/30 hover:border-emerald-400/60 rounded-2xl p-6 text-center bg-emerald-950/20 hover:bg-emerald-950/30 transition-all cursor-pointer relative group"
                >
                  <input
                    type="file"
                    multiple={assignment.allowMultipleFiles}
                    onChange={handleFileSelect}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-bold text-slate-200">
                      Drag & Drop your solution files here, or <span className="text-emerald-400 underline">Browse Files</span>
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono">
                      Permitted extensions: {assignment.acceptedFileTypes}
                    </p>
                  </div>
                </div>

                {/* Selected Files List */}
                {selectedFiles.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-emerald-300">
                      Selected Files Ready for Upload ({selectedFiles.length}):
                    </p>
                    <div className="space-y-1.5">
                      {selectedFiles.map((file, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-[#04140F] border border-emerald-500/25 text-xs"
                        >
                          <div className="flex items-center gap-2 truncate min-w-0">
                            <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span className="font-mono text-slate-200 truncate">{file.name}</span>
                            <span className="text-[10px] text-slate-400">({(file.size / (1024 * 1024)).toFixed(2)} MB)</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(idx)}
                            className="p-1 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Additional Comments & Repo */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5 text-teal-400" /> Optional Repository / Live Demo URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://github.com/username/project"
                      value={repositoryUrl}
                      onChange={(e) => setRepositoryUrl(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">
                      Submission Notes / Comments
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Implemented Bonus Section 2"
                      value={studentComments}
                      onChange={(e) => setStudentComments(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                {/* Final Submit Bar */}
                <div className="pt-2 flex items-center justify-between border-t border-emerald-500/10">
                  <span className="text-[11px] text-slate-400">
                    {isPastDue && assignment.allowLateSubmission && (
                      <span className="text-amber-400 font-bold">
                        ⚠️ Late submission penalty: {assignment.lateSubmissionPenaltyPercent}% per day
                      </span>
                    )}
                  </span>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white rounded-xl hover:bg-emerald-500/10 transition-colors"
                    >
                      Cancel
                    </button>

                    {showConfirm ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-amber-300 font-bold">Confirm submit?</span>
                        <button
                          type="button"
                          onClick={() => executeSubmission()}
                          disabled={isSubmitting}
                          className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black transition-all flex items-center gap-1.5"
                        >
                          {isSubmitting ? 'Submitting...' : 'Yes, Submit Now'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowConfirm(false)}
                          className="px-2 py-1 text-xs text-slate-400 hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedFiles.length === 0) {
                            setUploadError('Please select at least one file before submitting.');
                            return;
                          }
                          setShowConfirm(true);
                        }}
                        className="px-5 py-2.5 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2"
                      >
                        <span>{existingSub ? 'Resubmit Assignment' : 'Final Submit'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
