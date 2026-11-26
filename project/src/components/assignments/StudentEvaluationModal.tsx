import React from 'react';
import {
  X,
  Award,
  CheckCircle2,
  AlertCircle,
  FileText,
  Download,
  Calendar,
  Sparkles,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';
import type { AssignmentItem } from '@/types/assignment.types';

interface StudentEvaluationModalProps {
  assignment: AssignmentItem;
  onClose: () => void;
  onRequestResubmit?: () => void;
}

export const StudentEvaluationModal: React.FC<StudentEvaluationModalProps> = ({
  assignment,
  onClose,
  onRequestResubmit,
}) => {
  const sub = assignment.submission;
  const evaluation = sub?.evaluation;

  if (!evaluation) {
    return null;
  }

  const isReturned = evaluation.status === 'returned';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#061B18] border border-emerald-500/30 rounded-2xl shadow-2xl overflow-hidden my-8 text-slate-100 flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-emerald-500/20 bg-gradient-to-r from-emerald-950/60 via-[#072520] to-[#061B18]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {assignment.assignmentCode}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                isReturned
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              }`}>
                {isReturned ? 'Returned for Correction' : 'Official Evaluation Report'}
              </span>
            </div>
            <h2 className="text-xl font-black text-white tracking-tight">
              {assignment.title}
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Evaluator: <strong className="text-emerald-300">{evaluation.evaluatorName}</strong> • {new Date(evaluation.evaluatedAt).toLocaleDateString()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-emerald-500/20 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Evaluation Scores Banner */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-gradient-to-br from-emerald-950/40 via-[#072a24] to-[#04140F] border border-emerald-500/30 text-center">
            <div className="space-y-0.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Marks Scored</p>
              <p className="text-2xl font-black text-emerald-300">
                {evaluation.marksObtained} <span className="text-xs text-slate-400 font-normal">/ {evaluation.maxMarks}</span>
              </p>
            </div>
            <div className="space-y-0.5 border-x border-emerald-500/20">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Percentage</p>
              <p className="text-2xl font-black text-teal-300">
                {evaluation.percentage}%
              </p>
            </div>
            <div className="space-y-0.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Grade Awarded</p>
              <div className="inline-flex items-center justify-center px-3 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono font-black text-xl">
                {evaluation.letterGrade}
              </div>
            </div>
          </div>

          {/* Qualitative Feedback */}
          <div className="space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-400" /> Faculty Evaluator Feedback
            </h3>
            <div className="p-4 rounded-xl bg-[#04140F] border border-emerald-500/20 text-slate-200 text-xs leading-relaxed whitespace-pre-line">
              {evaluation.feedback}
            </div>
          </div>

          {/* Improvement Suggestions */}
          {evaluation.improvementSuggestions && (
            <div className="space-y-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-teal-400" /> Recommendations for Academic Improvement
              </h3>
              <div className="p-4 rounded-xl bg-teal-950/20 border border-teal-500/20 text-slate-300 text-xs leading-relaxed">
                {evaluation.improvementSuggestions}
              </div>
            </div>
          )}

          {/* Plagiarism & Originality Index if present */}
          {evaluation.plagiarismScorePercent !== undefined && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#04140F] border border-emerald-500/20 text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-slate-300 font-medium">Similarity & Originality Index</span>
              </div>
              <span className="font-mono font-bold text-emerald-300">
                {evaluation.plagiarismScorePercent}% (Verified Safe)
              </span>
            </div>
          )}

          {/* Attached Corrected Files */}
          {evaluation.correctedAttachments && evaluation.correctedAttachments.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Download className="w-4 h-4" /> Faculty Corrected Annotations
              </h3>
              <div className="space-y-1.5">
                {evaluation.correctedAttachments.map((f) => (
                  <div key={f.id} className="flex items-center justify-between p-2.5 rounded-xl bg-[#04140F] border border-emerald-500/20 text-xs">
                    <span className="font-mono text-slate-200 truncate">{f.name}</span>
                    {f.fileUrl && (
                      <a href={f.fileUrl} download={f.name} target="_blank" rel="noreferrer" className="text-emerald-400 hover:text-white flex items-center gap-1 text-[11px] font-bold">
                        <Download className="w-3 h-3" /> Download
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="pt-4 border-t border-emerald-500/20 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              Published: {evaluation.publishedAt ? new Date(evaluation.publishedAt).toLocaleString() : 'Recent'}
            </span>

            <div className="flex items-center gap-3">
              {isReturned && onRequestResubmit && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onRequestResubmit();
                  }}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black shadow-lg shadow-amber-500/25 transition-all flex items-center gap-1.5"
                >
                  <RefreshCw className="w-4 h-4" /> Submit Revised Version
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 text-xs font-bold text-slate-300 hover:text-white rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 transition-colors"
              >
                Close Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
