import React, { useState, useEffect, useCallback } from 'react';
import {
  FileText,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Award,
  Plus,
  Search,
  Filter,
  Download,
  Trash2,
  Eye,
  RefreshCw,
  Users,
  Send,
  BarChart3,
  TrendingUp,
  FileCheck,
  ChevronRight,
  ShieldCheck,
  Printer,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { assignmentService, MASTER_SUBJECTS, DEMO_STUDENT_ROSTER } from '@/services/assignmentService';
import type {
  AssignmentItem,
  SubmissionItem,
  FacultyAssignmentKPIs,
  StudentAssignmentStatus,
} from '@/types/assignment.types';
import { CreateAssignmentModal } from '../assignments/CreateAssignmentModal';
import { FacultySubmissionGradingModal } from '../assignments/FacultySubmissionGradingModal';
import { AssignmentCalendarModal } from '../assignments/AssignmentCalendarModal';

export const FacultyAssignments: React.FC = () => {
  const { profile } = useAuth();
  const { notify } = useToast();

  const facultyId = profile?.id || 'FAC-01';
  const facultyName = profile?.full_name || (profile as any)?.name || 'Dr. K. Srinivas Rao';
  const facultyDepartment = profile?.department || 'Computer Science & Engineering';

  // State
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [kpis, setKpis] = useState<FacultyAssignmentKPIs>({
    totalCreated: 0,
    publishedCount: 0,
    draftCount: 0,
    activeCount: 0,
    totalSubmissions: 0,
    pendingEvaluationCount: 0,
    evaluatedSubmissionsCount: 0,
    overdueSubmissionsCount: 0,
    averageClassScorePercent: 0,
    overallSubmissionRatePercent: 0,
  });

  const [activeTab, setActiveTab] = useState<'manage' | 'submissions' | 'analytics'>('manage');
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sectionFilter, setSectionFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modals State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [gradingModalOpen, setGradingModalOpen] = useState(false);
  const [activeGradingPair, setActiveGradingPair] = useState<{
    assignment: AssignmentItem;
    submission: SubmissionItem;
  } | null>(null);

  // Submissions Roster State
  const [rosterData, setRosterData] = useState<
    Array<{
      student: typeof DEMO_STUDENT_ROSTER[0];
      submission: SubmissionItem | null;
      status: StudentAssignmentStatus;
      assignment: AssignmentItem;
    }>
  >([]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [asgList, stats] = await Promise.all([
        assignmentService.getFacultyAssignments(facultyId),
        assignmentService.getFacultyKPIs(facultyId),
      ]);
      setAssignments(asgList);
      setKpis(stats);

      // Load roster for all assignments
      const allRosterEntries: typeof rosterData = [];
      for (const a of asgList) {
        const subs = await assignmentService.getSubmissionsForAssignment(a.id);
        subs.forEach((item) => {
          allRosterEntries.push({
            ...item,
            assignment: a,
          });
        });
      }
      setRosterData(allRosterEntries);
    } catch (err) {
      console.error('Failed to load faculty assignments:', err);
    } finally {
      setIsLoading(false);
    }
  }, [facultyId]);

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('smart_campus_assignments_updated', handleUpdate);
    return () => {
      window.removeEventListener('smart_campus_assignments_updated', handleUpdate);
    };
  }, [loadData]);

  // Export CSV Handler
  const handleExportCSV = (assignmentId?: string) => {
    const targetId = assignmentId || (assignments.length > 0 ? assignments[0].id : '');
    if (!targetId) {
      notify('No assignment available to export.');
      return;
    }
    const csvContent = assignmentService.exportSubmissionsCSV(targetId);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Assignment_Submissions_${targetId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify('Submissions ledger exported to CSV successfully!');
  };

  // Publish Draft Assignment
  const handlePublishNow = async (id: string) => {
    try {
      await assignmentService.publishAssignment(id);
      notify('Assignment published and pushed to student portals!');
      loadData();
    } catch {
      notify('Failed to publish assignment.');
    }
  };

  // Delete Assignment
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this assignment and its submissions?')) {
      await assignmentService.deleteAssignment(id);
      notify('Assignment removed successfully.');
      loadData();
    }
  };

  // Filtered Roster for Submissions tab
  const filteredRoster = rosterData.filter((item) => {
    if (selectedAssignmentId !== 'ALL' && item.assignment.id !== selectedAssignmentId) {
      return false;
    }
    if (sectionFilter !== 'ALL' && item.student.section !== sectionFilter) {
      return false;
    }
    if (statusFilter !== 'ALL') {
      if (statusFilter === 'evaluated' && item.status !== 'Evaluated') return false;
      if (statusFilter === 'submitted' && item.status !== 'Submitted' && item.status !== 'Late Submitted' && item.status !== 'Under Evaluation') return false;
      if (statusFilter === 'pending' && item.status !== 'Pending') return false;
      if (statusFilter === 'overdue' && item.status !== 'Overdue') return false;
      if (statusFilter === 'returned' && item.status !== 'Returned for Correction') return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = item.student.name.toLowerCase().includes(q);
      const matchRoll = item.student.roll.toLowerCase().includes(q);
      const matchTitle = item.assignment.title.toLowerCase().includes(q);
      if (!matchName && !matchRoll && !matchTitle) return false;
    }
    return true;
  });

  return (
    <div className="space-y-8 animate-fade-in text-slate-100">
      {/* ===================================================================== */}
      {/* 1. TOP HEADER & ACTIONS */}
      {/* ===================================================================== */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              FACULTY ASSESSMENT & GRADING DESK
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {facultyDepartment} • Academic Term 2026-2027
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
            Assignment Management & Evaluation
          </h1>
          <p className="text-xs text-slate-400">
            Create multi-tier coursework, allocate student cohorts, inspect code/reports, and publish rubric evaluations.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCalendarOpen(true)}
            className="px-3.5 py-2 text-xs font-bold rounded-xl bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 border border-emerald-500/30 transition-all flex items-center gap-1.5"
          >
            <Calendar className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Deadlines Calendar</span>
          </button>

          <button
            type="button"
            onClick={() => handleExportCSV()}
            className="px-3.5 py-2 text-xs font-bold rounded-xl bg-[#04140F] hover:bg-emerald-950/40 text-slate-300 hover:text-white border border-emerald-500/30 transition-all flex items-center gap-1.5"
            title="Export CSV"
          >
            <Download className="w-4 h-4 text-teal-400" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create Assignment</span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 2. 8 KPI STATISTIC CARDS */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-[#06201b] to-[#04140F] border border-emerald-500/20">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Created</p>
          <p className="text-xl font-black text-white mt-0.5">{kpis.totalCreated}</p>
          <p className="text-[9px] text-emerald-400/80 font-mono">All Coursework</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-[#06201b] to-[#04140F] border border-emerald-500/20">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Published</p>
          <p className="text-xl font-black text-emerald-400 mt-0.5">{kpis.publishedCount}</p>
          <p className="text-[9px] text-emerald-400/80 font-mono">Live in Portals</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-900/40 via-[#06201b] to-[#04140F] border border-slate-700/30">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Drafts</p>
          <p className="text-xl font-black text-slate-300 mt-0.5">{kpis.draftCount}</p>
          <p className="text-[9px] text-slate-500 font-mono">Unpublished</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-teal-950/30 via-[#06201b] to-[#04140F] border border-teal-500/20">
          <p className="text-[10px] font-bold uppercase tracking-wider text-teal-300">Active Deadlines</p>
          <p className="text-xl font-black text-teal-400 mt-0.5">{kpis.activeCount}</p>
          <p className="text-[9px] text-teal-300/80 font-mono">Open for Submit</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-[#06201b] to-[#04140F] border border-emerald-500/20">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Submissions</p>
          <p className="text-xl font-black text-white mt-0.5">{kpis.totalSubmissions}</p>
          <p className="text-[9px] text-emerald-400/80 font-mono">All Student Files</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-950/30 via-[#06201b] to-[#04140F] border border-amber-500/20">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">Pending Review</p>
          <p className="text-xl font-black text-amber-400 mt-0.5">{kpis.pendingEvaluationCount}</p>
          <p className="text-[9px] text-amber-300/80 font-mono">Needs Grading</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-teal-950/30 via-[#06201b] to-[#04140F] border border-teal-500/20">
          <p className="text-[10px] font-bold uppercase tracking-wider text-teal-300">Evaluated</p>
          <p className="text-xl font-black text-teal-400 mt-0.5">{kpis.evaluatedSubmissionsCount}</p>
          <p className="text-[9px] text-teal-300/80 font-mono">Graded & Published</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-rose-950/30 via-[#06201b] to-[#04140F] border border-rose-500/20">
          <p className="text-[10px] font-bold uppercase tracking-wider text-rose-300">Late Deliveries</p>
          <p className="text-xl font-black text-rose-400 mt-0.5">{kpis.overdueSubmissionsCount}</p>
          <p className="text-[9px] text-rose-300/80 font-mono">Penalized</p>
        </div>
      </div>

      {/* Progress Bars Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 text-xs">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-bold">
            <span className="text-slate-300">Cohort Submission Rate</span>
            <span className="text-emerald-400 font-mono">{kpis.overallSubmissionRatePercent}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-900 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
              style={{ width: `${kpis.overallSubmissionRatePercent}%` }}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-bold">
            <span className="text-slate-300">Evaluation Turnaround Completion</span>
            <span className="text-teal-400 font-mono">
              {kpis.totalSubmissions > 0
                ? Math.round((kpis.evaluatedSubmissionsCount / kpis.totalSubmissions) * 100)
                : 0}
              %
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-900 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-teal-500 to-cyan-400 transition-all duration-500"
              style={{
                width: `${
                  kpis.totalSubmissions > 0
                    ? Math.round((kpis.evaluatedSubmissionsCount / kpis.totalSubmissions) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 3. SUB-TAB NAVIGATION */}
      {/* ===================================================================== */}
      <div className="border-b border-emerald-500/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('manage')}
            className={`px-4 py-2 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'manage'
                ? 'border-emerald-400 text-emerald-300 bg-emerald-500/10'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Manage Assignments ({assignments.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('submissions')}
            className={`px-4 py-2 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'submissions'
                ? 'border-emerald-400 text-emerald-300 bg-emerald-500/10'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Submissions & Grading Roster</span>
            {kpis.pendingEvaluationCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold">
                {kpis.pendingEvaluationCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'analytics'
                ? 'border-emerald-400 text-emerald-300 bg-emerald-500/10'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Performance & Analytics</span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 4. TAB 1: MANAGE ASSIGNMENTS */}
      {/* ===================================================================== */}
      {activeTab === 'manage' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {assignments.map((asg) => {
              const subCount = rosterData.filter((r) => r.assignment.id === asg.id && r.submission).length;
              const evalCount = rosterData.filter(
                (r) => r.assignment.id === asg.id && r.submission?.evaluation?.status === 'published'
              ).length;
              const isPastDue = new Date(asg.dueDate).getTime() < Date.now();

              return (
                <div
                  key={asg.id}
                  className="flex flex-col justify-between p-5 rounded-2xl bg-gradient-to-br from-[#061E1A] via-[#051815] to-[#04140F] border border-emerald-500/25 hover:border-emerald-500/50 shadow-xl transition-all space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {asg.assignmentCode}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          asg.status === 'published'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {asg.status.toUpperCase()}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-white line-clamp-1">{asg.title}</h3>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">
                        {asg.subjectCode} • {asg.unitNumber} • {asg.type}
                      </p>
                    </div>

                    <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                      {asg.description}
                    </p>

                    <div className="p-3 rounded-xl bg-[#04140F] border border-emerald-500/15 grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="text-slate-400">Submissions:</span>
                        <p className="font-bold text-white">
                          {subCount} / {asg.recipients.totalAllocatedCount || DEMO_STUDENT_ROSTER.length}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-400">Graded:</span>
                        <p className="font-bold text-emerald-400">{evalCount} Reviewed</p>
                      </div>
                      <div>
                        <span className="text-slate-400">Max Marks:</span>
                        <p className="font-bold text-emerald-300">{asg.maxMarks} Pts</p>
                      </div>
                      <div>
                        <span className="text-slate-400">Due:</span>
                        <p className={`font-bold ${isPastDue ? 'text-rose-400' : 'text-amber-300'}`}>
                          {new Date(asg.dueDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-emerald-500/15 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAssignmentId(asg.id);
                        setActiveTab('submissions');
                      }}
                      className="px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 transition-colors flex items-center gap-1"
                    >
                      <Users className="w-3.5 h-3.5" /> View Roster
                    </button>

                    <div className="flex items-center gap-1.5">
                      {asg.status === 'draft' && (
                        <button
                          type="button"
                          onClick={() => handlePublishNow(asg.id)}
                          className="px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                        >
                          Publish
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(asg.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
                        title="Delete Assignment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 5. TAB 2: SUBMISSIONS & GRADING ROSTER */}
      {/* ===================================================================== */}
      {activeTab === 'submissions' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-[#061B18] border border-emerald-500/20">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-400">Assignment Scope:</label>
              <select
                value={selectedAssignmentId}
                onChange={(e) => setSelectedAssignmentId(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white focus:outline-none focus:border-emerald-400"
              >
                <option value="ALL">All Assignments</option>
                {assignments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.assignmentCode} – {a.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-400">Section:</label>
              <select
                value={sectionFilter}
                onChange={(e) => setSectionFilter(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white focus:outline-none focus:border-emerald-400"
              >
                <option value="ALL">All Sections</option>
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-400">Submission Status:</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white focus:outline-none focus:border-emerald-400"
              >
                <option value="ALL">All Statuses</option>
                <option value="submitted">Submitted (Needs Review)</option>
                <option value="evaluated">Evaluated / Graded</option>
                <option value="pending">Not Yet Submitted</option>
                <option value="overdue">Overdue</option>
                <option value="returned">Returned for Correction</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-400">Search Student / Roll:</label>
              <input
                type="text"
                placeholder="Search by name or roll..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl bg-[#04140F] border border-emerald-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          {/* Roster Table */}
          <div className="overflow-x-auto rounded-2xl border border-emerald-500/20 bg-[#061B18]/70 shadow-xl">
            <table className="w-full text-left text-xs text-slate-200">
              <thead className="bg-emerald-950/40 text-[11px] font-bold uppercase tracking-wider text-emerald-300 border-b border-emerald-500/20">
                <tr>
                  <th className="py-3 px-4">Student Roll</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Section</th>
                  <th className="py-3 px-4">Task Code</th>
                  <th className="py-3 px-4">Submission Status</th>
                  <th className="py-3 px-4">Files / Attempt</th>
                  <th className="py-3 px-4">Marks Awarded</th>
                  <th className="py-3 px-4 text-right">Evaluation Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {filteredRoster.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No matching student submissions found for selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredRoster.map((item) => {
                    const sub = item.submission;
                    const isEvaluated = sub?.evaluation?.status === 'published';

                    return (
                      <tr key={`${item.student.id}-${item.assignment.id}`} className="hover:bg-emerald-950/20 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-emerald-300">
                          {item.student.roll}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-white">{item.student.name}</p>
                          <p className="text-[10px] text-slate-400">{item.student.email}</p>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-300">Sec {item.student.section}</td>
                        <td className="py-3.5 px-4 font-mono text-teal-300">
                          {item.assignment.assignmentCode}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              item.status === 'Evaluated'
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                : item.status === 'Submitted'
                                ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                                : item.status === 'Late Submitted'
                                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                                : item.status === 'Returned for Correction'
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                : item.status === 'Overdue'
                                ? 'bg-rose-600/20 text-rose-400 border-rose-500/30'
                                : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300 font-mono">
                          {sub ? (
                            <span>
                              {sub.files.length} file(s) • v{sub.version}
                            </span>
                          ) : (
                            <span className="text-slate-500">-</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-bold">
                          {isEvaluated ? (
                            <span className="text-emerald-300 font-mono">
                              {sub!.evaluation!.marksObtained} / {item.assignment.maxMarks} ({sub!.evaluation!.percentage}%)
                            </span>
                          ) : sub ? (
                            <span className="text-amber-300 text-[11px]">Pending Review</span>
                          ) : (
                            <span className="text-slate-500 font-mono">-</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {sub ? (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveGradingPair({
                                  assignment: item.assignment,
                                  submission: sub,
                                });
                                setGradingModalOpen(true);
                              }}
                              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                                isEvaluated
                                  ? 'bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black shadow-md shadow-emerald-500/20'
                              }`}
                            >
                              {isEvaluated ? 'Review / Edit' : 'Evaluate & Grade'}
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-500 italic">No File</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 6. TAB 3: PERFORMANCE ANALYTICS & GRADEBOOK */}
      {/* ===================================================================== */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-[#061B18] border border-emerald-500/25 space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-400" /> Grade Distribution
              </h3>
              <div className="space-y-2 text-xs">
                {[
                  { grade: 'A+ (90-100%)', count: 3, percent: 38 },
                  { grade: 'A (80-89%)', count: 2, percent: 25 },
                  { grade: 'B+ (70-79%)', count: 2, percent: 25 },
                  { grade: 'B (60-69%)', count: 1, percent: 12 },
                ].map((g) => (
                  <div key={g.grade} className="space-y-1">
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-300">{g.grade}</span>
                      <span className="text-emerald-300">{g.count} students ({g.percent}%)</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${g.percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#061B18] border border-emerald-500/25 space-y-3 md:col-span-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-teal-400" /> Subject-wise Performance Overview
                </h3>
                <button
                  type="button"
                  onClick={() => handleExportCSV()}
                  className="px-3 py-1 text-xs font-bold rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition-colors flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Export All Grades
                </button>
              </div>

              <div className="space-y-3">
                {MASTER_SUBJECTS.map((sub) => (
                  <div key={sub.code} className="p-3 rounded-xl bg-[#04140F] border border-emerald-500/15 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono text-emerald-400 font-bold">{sub.code}</span>
                      <p className="font-bold text-white">{sub.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-emerald-300 font-bold text-sm">86% Avg</p>
                      <p className="text-[10px] text-slate-400">92% Submission Rate</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 7. ACTIVE MODALS */}
      {/* ===================================================================== */}
      {createModalOpen && (
        <CreateAssignmentModal
          facultyId={facultyId}
          facultyName={facultyName}
          facultyDepartment={facultyDepartment}
          onClose={() => setCreateModalOpen(false)}
          onCreated={() => loadData()}
        />
      )}

      {gradingModalOpen && activeGradingPair && (
        <FacultySubmissionGradingModal
          assignment={activeGradingPair.assignment}
          submission={activeGradingPair.submission}
          facultyId={facultyId}
          facultyName={facultyName}
          onClose={() => {
            setGradingModalOpen(false);
            setActiveGradingPair(null);
          }}
          onGradingComplete={() => loadData()}
        />
      )}

      {calendarOpen && (
        <AssignmentCalendarModal
          role="faculty"
          userId={facultyId}
          onClose={() => setCalendarOpen(false)}
        />
      )}
    </div>
  );
};
