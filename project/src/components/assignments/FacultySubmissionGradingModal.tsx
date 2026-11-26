import React, { useState } from 'react';
import {
  X,
  Award,
  CheckCircle2,
  AlertCircle,
  FileText,
  Download,
  UploadCloud,
  Send,
  Save,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  User,
  Clock,
  Sparkles,
} from 'lucide-react';
import type { AssignmentItem, SubmissionItem } from '@/types/assignment.types';
import { assignmentService } from '@/services/assignmentService';
import { useToast } from '@/context/ToastContext';

interface FacultySubmissionGradingModalProps {
  assignment: AssignmentItem;
  submission: SubmissionItem;
  facultyId: string;
  facultyName: string;
  onClose: () => void;
  onGradingComplete: () => void;
}

export const FacultySubmissionGradingModal: React.FC<FacultySubmissionGradingModalProps> = ({
  assignment,
  submission,
  facultyId,
  facultyName,
  onClose,
  onGradingComplete,
}) => {
  const { notify } = useToast();

  const existingEval = submission.evaluation;

  const [marks, setMarks] = useState<number | ''>(
    existingEval ? existingEval.marksObtained : ''
  );
  const [feedback, setFeedback] = useState<string>(
    existingEval ? existingEval.feedback : ''
  );
  const [suggestions, setSuggestions] = useState<string>(
    existingEval?.improvementSuggestions || ''
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Live calculation of percentage and letter grade
  const numericMarks = typeof marks === 'number' ? marks : 0;
  const currentPercentage = assignment.maxMarks > 0
    ? Math.min(100, Math.max(0, Math.round((numericMarks / assignment.maxMarks) * 100)))
    : 0;

  const currentGrade =
    currentPercentage >= 90
      ? 'A+'
      : currentPercentage >= 80
      ? 'A'
      : currentPercentage >= 70
      ? 'B+'
      : currentPercentage >= 60
      ? 'B'
      : currentPercentage >= 50
      ? 'C'
      : currentPercentage >= 40
      ? 'D'
      : 'F';

  const handleAction = async (action: 'save_draft' | 'publish' | 'return_for_correction') => {
    setErrorMsg(null);

    if (action !== 'return_for_correction') {
      if (marks === '' || isNaN(Number(marks))) {
        setErrorMsg('Please enter marks scored before publishing evaluation.');
        return;
      }

      if (Number(marks) < 0 || Number(marks) > assignment.maxMarks) {
        setErrorMsg(`Marks must be between 0 and ${assignment.maxMarks}.`);
        return;
      }

      if (!feedback.trim()) {
        setErrorMsg('Please enter constructive evaluation feedback for the student.');
        return;
      }
    } else {
      if (!feedback.trim()) {
        setErrorMsg('Please specify reasons and instructions for the student to revise and resubmit.');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      await assignmentService.evaluateSubmission({
        submissionId: submission.id,
        evaluatorId: facultyId,
        evaluatorName: facultyName,
        marksObtained: Number(marks) || 0,
        feedback: feedback.trim(),
        improvementSuggestions: suggestions.trim() || undefined,
        action,
      });

      if (action === 'publish') {
        notify(`Evaluation for ${submission.studentName} published and notified to student!`);
      } else if (action === 'return_for_correction') {
        notify(`Assignment returned to ${submission.studentName} for revision.`);
      } else {
        notify('Evaluation draft saved successfully.');
      }

      onGradingComplete();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save evaluation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-[#061B18] border border-emerald-500/30 rounded-2xl shadow-2xl overflow-hidden my-8 text-slate-100 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-emerald-500/20 bg-gradient-to-r from-emerald-950/60 via-[#072520] to-[#061B18]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {assignment.assignmentCode}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Max: {assignment.maxMarks} Points
              </span>
              {submission.isLate && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  Late Submission
                </span>
              )}
            </div>
            <h2 className="text-xl font-black text-white tracking-tight">
              Evaluate Student Submission
            </h2>
            <p className="text-xs text-slate-400 truncate">
              {assignment.title} • {assignment.subjectCode}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-emerald-500/20 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm custom-scrollbar">
          {/* Student Profile Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-[#04140F] border border-emerald-500/20 gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-black text-sm">
                {submission.studentName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-bold text-white">{submission.studentName}</p>
                <p className="text-xs text-slate-400 font-mono">
                  Roll: <strong className="text-emerald-300">{submission.studentRoll}</strong> • Sec {submission.section} • {submission.department}
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right text-xs text-slate-400">
              <p>Submitted: <strong className="text-slate-200">{new Date(submission.submittedAt).toLocaleString()}</strong></p>
              <p className="text-[11px] text-teal-300 font-mono">Attempt Version {submission.version}</p>
            </div>
          </div>

          {/* Submitted Files List */}
          <div className="space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <FileText className="w-4 h-4" /> Submitted Files & Documents ({submission.files.length})
            </h3>
            <div className="space-y-2">
              {submission.files.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 hover:border-emerald-500/40 transition-colors"
                >
                  <div className="flex items-center gap-3 truncate min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold uppercase text-[10px] shrink-0">
                      {file.extension}
                    </div>
                    <div className="truncate min-w-0">
                      <p className="text-xs font-bold text-white truncate">{file.name}</p>
                      <p className="text-[10px] text-slate-400">{file.sizeDisplay}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {file.fileUrl ? (
                      <a
                        href={file.fileUrl}
                        download={file.name}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 text-xs font-bold rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 transition-colors flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </a>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-mono px-2">Uploaded</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {submission.studentComments && (
              <div className="p-3 rounded-xl bg-[#04140F] border border-emerald-500/15 text-xs text-slate-300 space-y-1">
                <p className="text-[10px] uppercase font-bold text-slate-400">Student Remarks:</p>
                <p className="italic">&ldquo;{submission.studentComments}&rdquo;</p>
              </div>
            )}

            {submission.repositoryUrl && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#04140F] border border-emerald-500/20 text-xs">
                <ExternalLink className="w-4 h-4 text-teal-400 shrink-0" />
                <span className="text-slate-400">Source Repository:</span>
                <a href={submission.repositoryUrl} target="_blank" rel="noreferrer" className="text-emerald-300 hover:underline truncate">
                  {submission.repositoryUrl}
                </a>
              </div>
            )}
          </div>

          {/* ================================================================= */}
          {/* GRADING & MARKS INPUT SECTION */}
          {/* ================================================================= */}
          <div className="border-t border-emerald-500/20 pt-6 space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" />
              Evaluation & Scoring Scheme
            </h3>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Marks and Dynamic Grade Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#04140F] border border-emerald-500/25">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>Marks Scored:</span>
                  <span className="text-slate-500 font-mono text-[11px]">Max: {assignment.maxMarks}</span>
                </label>
                <input
                  type="number"
                  min={0}
                  max={assignment.maxMarks}
                  placeholder={`0 - ${assignment.maxMarks}`}
                  value={marks}
                  onChange={(e) => setMarks(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-2 text-base font-black font-mono rounded-xl bg-emerald-950/30 border border-emerald-500/40 text-emerald-300 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="space-y-1 sm:border-l sm:border-emerald-500/20 sm:pl-4">
                <p className="text-xs font-bold text-slate-300">Percentage Score</p>
                <p className="text-2xl font-black text-teal-300 font-mono mt-1">
                  {currentPercentage}%
                </p>
              </div>

              <div className="space-y-1 sm:border-l sm:border-emerald-500/20 sm:pl-4">
                <p className="text-xs font-bold text-slate-300">Letter Grade</p>
                <div className="inline-flex items-center px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono font-black text-lg mt-0.5">
                  {currentGrade}
                </div>
              </div>
            </div>

            {/* Detailed Feedback */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-emerald-400" /> Qualitative Assessment & Feedback Remarks *
              </label>
              <textarea
                rows={3}
                placeholder="Provide comprehensive constructive evaluation feedback, highlighting code quality, logic accuracy, and adherence to requirements..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 leading-relaxed"
              />
            </div>

            {/* Improvement Suggestions */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-teal-400" /> Recommendations for Improvement (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Suggestions for next iteration, recommended reference papers, or architectural refinements..."
                value={suggestions}
                onChange={(e) => setSuggestions(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 leading-relaxed"
              />
            </div>
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="p-4 px-6 border-t border-emerald-500/20 bg-emerald-950/20 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleAction('return_for_correction')}
            disabled={isSubmitting}
            className="w-full sm:w-auto px-4 py-2 text-xs font-bold text-amber-300 hover:text-white rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 transition-all flex items-center justify-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Return for Correction
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => handleAction('save_draft')}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white rounded-xl bg-[#04140F] hover:bg-emerald-950/40 border border-emerald-500/30 transition-colors flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> Save as Draft
            </button>

            <button
              type="button"
              onClick={() => handleAction('publish')}
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Publish & Notify Student
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
