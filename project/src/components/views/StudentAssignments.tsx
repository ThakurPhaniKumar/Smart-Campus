import React, { useState, useEffect, useCallback } from 'react';
import {
  FileText,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Award,
  Search,
  Filter,
  ArrowRight,
  Download,
  UploadCloud,
  RefreshCw,
  Sparkles,
  BookOpen,
  ChevronRight,
  TrendingUp,
  History,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { assignmentService, MASTER_SUBJECTS } from '@/services/assignmentService';
import type {
  AssignmentItem,
  StudentAssignmentKPIs,
  StudentAssignmentStatus,
} from '@/types/assignment.types';
import { StudentAssignmentDetailsModal } from '../assignments/StudentAssignmentDetailsModal';
import { StudentEvaluationModal } from '../assignments/StudentEvaluationModal';
import { AssignmentCalendarModal } from '../assignments/AssignmentCalendarModal';

export const StudentAssignments: React.FC = () => {
  const { profile } = useAuth();
  const { notify } = useToast();

  const studentId = profile?.id || 'SC20260042';
  const studentName = profile?.full_name || (profile as any)?.name || 'Alex Rivera';
  const studentRoll = profile?.student_data?.rollNo || profile?.institution_id || (profile as any)?.roll || '2023CS042';
  const studentEmail = profile?.email || 'alex.rivera@smartcampus.edu';

  // State
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [kpis, setKpis] = useState<StudentAssignmentKPIs>({
    totalAssignments: 0,
    pendingCount: 0,
    submittedCount: 0,
    overdueCount: 0,
    evaluatedCount: 0,
    returnedCount: 0,
    averageScorePercent: 0,
  });
  const [activeTab, setActiveTab] = useState<
    'all' | 'new' | 'pending' | 'submitted' | 'overdue' | 'evaluated' | 'returned'
  >('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Active Modals
  const [selectedAssignmentForDetails, setSelectedAssignmentForDetails] = useState<AssignmentItem | null>(null);
  const [selectedAssignmentForEvaluation, setSelectedAssignmentForEvaluation] = useState<AssignmentItem | null>(null);
  const [calendarOpen, setCalendarOpen] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'cards' | 'history'>('cards');

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [list, stats] = await Promise.all([
        assignmentService.getStudentAssignments(studentId, activeTab, searchQuery),
        assignmentService.getStudentKPIs(studentId),
      ]);
      setAssignments(list);
      setKpis(stats);
    } catch (err) {
      console.error('Failed to load student assignments:', err);
    } finally {
      setIsLoading(false);
    }
  }, [studentId, activeTab, searchQuery]);

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('smart_campus_assignments_updated', handleUpdate);
    return () => {
      window.removeEventListener('smart_campus_assignments_updated', handleUpdate);
    };
  }, [loadData]);

  // Client-side subject filtering
  const displayedAssignments = assignments.filter((item) => {
    if (subjectFilter !== 'ALL' && item.subjectCode !== subjectFilter) {
      return false;
    }
    return true;
  });

  // Color mapping for status badges
  const getStatusBadge = (status?: StudentAssignmentStatus) => {
    switch (status) {
      case 'New':
        return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30';
      case 'Pending':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      case 'Submitted':
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      case 'Late Submitted':
        return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
      case 'Overdue':
        return 'bg-rose-600/20 text-rose-400 border-rose-500/40 animate-pulse';
      case 'Under Evaluation':
        return 'bg-blue-500/15 text-blue-300 border-blue-500/30';
      case 'Evaluated':
        return 'bg-emerald-400/20 text-emerald-300 border-emerald-400/40 font-bold';
      case 'Returned for Correction':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/40 font-bold';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-slate-100">
      {/* ===================================================================== */}
      {/* 1. TOP HEADER & SUMMARY METRIC CARDS */}
      {/* ===================================================================== */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              STUDENT COURSEWORK PORTAL
            </span>
            <span className="text-xs text-slate-400 font-mono">B.Tech CSE • Semester VI</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
            Assignments & Continuous Assessment
          </h1>
          <p className="text-xs text-slate-400">
            Submit coursework, track evaluation feedback, verify rubrics, and monitor academic deadlines.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setCalendarOpen(true)}
            className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 border border-emerald-500/30 transition-all flex items-center gap-2 shadow-sm"
          >
            <Calendar className="w-4 h-4 text-emerald-400" />
            <span>Assignment Calendar</span>
          </button>
          <button
            type="button"
            onClick={() => loadData()}
            className="p-2 text-slate-400 hover:text-white rounded-xl bg-[#061B18] border border-emerald-500/20 hover:border-emerald-500/40 transition-colors"
            title="Refresh assignments"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 6 Key Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-[#06201b] to-[#04140F] border border-emerald-500/20 shadow-lg">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Tasks</p>
          <p className="text-2xl font-black text-white mt-1">{kpis.totalAssignments}</p>
          <p className="text-[10px] text-emerald-400/80 mt-1 font-mono">Prescribed Coursework</p>
        </div>

        {/* Pending */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/30 via-[#06201b] to-[#04140F] border border-amber-500/20 shadow-lg">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300/80">Pending Action</p>
          <p className="text-2xl font-black text-amber-400 mt-1">{kpis.pendingCount}</p>
          <p className="text-[10px] text-amber-300/70 mt-1 font-mono">Requires Submission</p>
        </div>

        {/* Submitted */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-[#06201b] to-[#04140F] border border-emerald-500/20 shadow-lg">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300/80">Submitted</p>
          <p className="text-2xl font-black text-emerald-400 mt-1">{kpis.submittedCount}</p>
          <p className="text-[10px] text-emerald-300/70 mt-1 font-mono">Delivered on Time</p>
        </div>

        {/* Overdue */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-950/30 via-[#06201b] to-[#04140F] border border-rose-500/20 shadow-lg">
          <p className="text-[11px] font-bold uppercase tracking-wider text-rose-300/80">Overdue</p>
          <p className="text-2xl font-black text-rose-400 mt-1">{kpis.overdueCount}</p>
          <p className="text-[10px] text-rose-300/70 mt-1 font-mono">Past Deadline</p>
        </div>

        {/* Evaluated */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-950/30 via-[#06201b] to-[#04140F] border border-teal-500/20 shadow-lg">
          <p className="text-[11px] font-bold uppercase tracking-wider text-teal-300/80">Evaluated</p>
          <p className="text-2xl font-black text-teal-400 mt-1">{kpis.evaluatedCount}</p>
          <p className="text-[10px] text-teal-300/70 mt-1 font-mono">Marks Published</p>
        </div>

        {/* Average Score */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-[#06201b] to-[#04140F] border border-emerald-500/20 shadow-lg">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Average Score</p>
          <p className="text-2xl font-black text-emerald-300 mt-1">{kpis.averageScorePercent}%</p>
          <p className="text-[10px] text-emerald-400/80 mt-1 font-mono">Cumulative Average</p>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 2. FILTER & CATEGORY NAVIGATION TABS */}
      {/* ===================================================================== */}
      <div className="space-y-4">
        {/* Tab Strip */}
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-emerald-500/20 pb-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full custom-scrollbar-slim">
            {[
              { id: 'all', label: 'All Assignments', count: kpis.totalAssignments },
              { id: 'new', label: 'New', count: assignments.filter((a) => a.studentStatus === 'New').length },
              { id: 'pending', label: 'Pending', count: kpis.pendingCount },
              { id: 'submitted', label: 'Submitted', count: kpis.submittedCount },
              { id: 'overdue', label: 'Overdue', count: kpis.overdueCount },
              { id: 'evaluated', label: 'Evaluated', count: kpis.evaluatedCount },
              { id: 'returned', label: 'Returned for Correction', count: kpis.returnedCount },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black shadow-md shadow-emerald-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-emerald-500/10'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                      activeTab === tab.id
                        ? 'bg-slate-950/40 text-slate-950 font-bold'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'cards' ? 'history' : 'cards')}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all flex items-center gap-1.5 ${
                viewMode === 'history'
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-black'
                  : 'bg-[#04140F] text-slate-300 border-emerald-500/30 hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>{viewMode === 'history' ? 'View Tasks' : 'Submission History'}</span>
            </button>
          </div>
        </div>

        {/* Search & Subject Dropdown Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by assignment title, code, topic, or faculty name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white focus:outline-none focus:border-emerald-400 transition-colors"
            >
              <option value="ALL">All Subjects</option>
              {MASTER_SUBJECTS.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.code} – {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 3. ASSIGNMENT CARDS FEED */}
      {/* ===================================================================== */}
      {viewMode === 'cards' && (
        <div className="space-y-4">
          {displayedAssignments.length === 0 ? (
            <div className="text-center py-16 p-8 rounded-2xl bg-[#061B18]/60 border border-emerald-500/20 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">No Assignments Found</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                There are no assignments matching the selected category or filter criteria.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayedAssignments.map((asg) => {
                const sub = asg.submission;
                const isEvaluated = asg.studentStatus === 'Evaluated';
                const isReturned = asg.studentStatus === 'Returned for Correction';

                return (
                  <div
                    key={asg.id}
                    className="flex flex-col justify-between p-5 rounded-2xl bg-gradient-to-br from-[#061E1A] via-[#051815] to-[#04140F] border border-emerald-500/25 hover:border-emerald-500/50 shadow-xl transition-all duration-300 group"
                  >
                    <div className="space-y-3">
                      {/* Top Code & Status */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            {asg.assignmentCode}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#04140F] text-slate-300 border border-emerald-500/20">
                            {asg.subjectCode}
                          </span>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(asg.studentStatus)}`}>
                          {asg.studentStatus}
                        </span>
                      </div>

                      {/* Title & Subject */}
                      <div>
                        <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors line-clamp-2">
                          {asg.title}
                        </h3>
                        <p className="text-xs text-slate-400 truncate mt-0.5">
                          {asg.subjectName}
                        </p>
                      </div>

                      {/* Excerpt */}
                      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                        {asg.description}
                      </p>

                      {/* Metadata Chips */}
                      <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-emerald-500/15">
                        <div className="space-y-0.5">
                          <span className="text-slate-400">Faculty:</span>
                          <p className="font-semibold text-slate-200 truncate">{asg.facultyName}</p>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-slate-400">Unit / Topic:</span>
                          <p className="font-semibold text-emerald-300 truncate">{asg.unitNumber || 'Unit I'}</p>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-slate-400">Total Marks:</span>
                          <p className="font-bold text-emerald-400">{asg.maxMarks} Points</p>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-slate-400">Deadline:</span>
                          <p className={`font-bold ${asg.isOverdue ? 'text-rose-400' : 'text-amber-300'}`}>
                            {asg.remainingTimeFormatted}
                          </p>
                        </div>
                      </div>

                      {/* Evaluated Marks Score Snippet if published */}
                      {isEvaluated && sub?.evaluation && (
                        <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Award className="w-4 h-4 text-emerald-400" />
                            <span className="text-xs font-bold text-emerald-300">Grade: {sub.evaluation.letterGrade} ({sub.evaluation.percentage}%)</span>
                          </div>
                          <span className="text-xs font-mono font-black text-emerald-200">
                            {sub.evaluation.marksObtained} / {asg.maxMarks} Pts
                          </span>
                        </div>
                      )}

                      {/* Returned For Correction Banner */}
                      {isReturned && (
                        <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/30 flex items-center gap-2 text-xs text-amber-200">
                          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                          <span>Returned by faculty for revision. Please resubmit.</span>
                        </div>
                      )}
                    </div>

                    {/* Actions Bar */}
                    <div className="pt-4 border-t border-emerald-500/15 mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                        {asg.attachments && asg.attachments.length > 0 && (
                          <span className="flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5 text-emerald-400" />
                            {asg.attachments.length} Ref files
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {isEvaluated ? (
                          <button
                            type="button"
                            onClick={() => setSelectedAssignmentForEvaluation(asg)}
                            className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/40 transition-all flex items-center gap-1.5"
                          >
                            <Award className="w-3.5 h-3.5" /> View Evaluation
                          </button>
                        ) : isReturned ? (
                          <button
                            type="button"
                            onClick={() => setSelectedAssignmentForDetails(asg)}
                            className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black transition-all flex items-center gap-1.5"
                          >
                            <RefreshCw className="w-3.5 h-3.5" /> Resubmit Work
                          </button>
                        ) : sub ? (
                          <button
                            type="button"
                            onClick={() => setSelectedAssignmentForDetails(asg)}
                            className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-500/30 transition-all flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> View Submitted
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedAssignmentForDetails(asg)}
                            className="px-4 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black shadow-md shadow-emerald-500/20 transition-all flex items-center gap-1.5"
                          >
                            <span>Start & Submit</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* 4. SUBMISSION HISTORY VIEW */}
      {/* ===================================================================== */}
      {viewMode === 'history' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
              <History className="w-4 h-4" /> Personal Submission Archive & Versions
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              Total Recorded Submissions: {assignments.filter((a) => a.submission).length}
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-emerald-500/20 bg-[#061B18]/70 shadow-xl">
            <table className="w-full text-left text-xs text-slate-200">
              <thead className="bg-emerald-950/40 text-[11px] font-bold uppercase tracking-wider text-emerald-300 border-b border-emerald-500/20">
                <tr>
                  <th className="py-3 px-4">Task Code</th>
                  <th className="py-3 px-4">Assignment Title</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Version</th>
                  <th className="py-3 px-4">Submitted Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Marks Awarded</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {assignments
                  .filter((a) => a.submission)
                  .map((a) => {
                    const sub = a.submission!;
                    const isEval = sub.evaluation && sub.evaluation.status === 'published';
                    return (
                      <tr key={sub.id} className="hover:bg-emerald-950/20 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-emerald-300">{a.assignmentCode}</td>
                        <td className="py-3.5 px-4 font-bold text-white max-w-xs truncate">{a.title}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-400">{a.subjectCode}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-teal-300">v{sub.version}</td>
                        <td className="py-3.5 px-4 text-slate-300">
                          {new Date(sub.submittedAt).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(sub.status)}`}>
                            {sub.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold">
                          {isEval ? (
                            <span className="text-emerald-300">
                              {sub.evaluation!.marksObtained}/{a.maxMarks} ({sub.evaluation!.percentage}%)
                            </span>
                          ) : (
                            <span className="text-slate-500 font-mono">Under Review</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {isEval && (
                              <button
                                type="button"
                                onClick={() => setSelectedAssignmentForEvaluation(a)}
                                className="px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 transition-colors"
                              >
                                View Report
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setSelectedAssignmentForDetails(a)}
                              className="px-2.5 py-1 text-xs font-bold rounded-lg bg-[#04140F] border border-emerald-500/30 text-slate-300 hover:text-white transition-colors"
                            >
                              Details
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 5. ACTIVE MODALS */}
      {/* ===================================================================== */}
      {selectedAssignmentForDetails && (
        <StudentAssignmentDetailsModal
          assignment={selectedAssignmentForDetails}
          studentId={studentId}
          studentName={studentName}
          studentRoll={studentRoll}
          studentEmail={studentEmail}
          onClose={() => setSelectedAssignmentForDetails(null)}
          onSubmissionSuccess={() => {
            loadData();
          }}
        />
      )}

      {selectedAssignmentForEvaluation && (
        <StudentEvaluationModal
          assignment={selectedAssignmentForEvaluation}
          onClose={() => setSelectedAssignmentForEvaluation(null)}
          onRequestResubmit={() => {
            setSelectedAssignmentForDetails(selectedAssignmentForEvaluation);
          }}
        />
      )}

      {calendarOpen && (
        <AssignmentCalendarModal
          role="student"
          userId={studentId}
          onClose={() => setCalendarOpen(false)}
          onSelectAssignment={(id) => {
            setCalendarOpen(false);
            const found = assignments.find((a) => a.id === id);
            if (found) setSelectedAssignmentForDetails(found);
          }}
        />
      )}
    </div>
  );
};
