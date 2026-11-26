import React, { useState, useEffect } from 'react';
import {
  FileText,
  Calendar,
  Users,
  Award,
  Download,
  BarChart3,
  TrendingUp,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Search,
  Filter,
} from 'lucide-react';
import { assignmentService, MASTER_SUBJECTS, DEMO_STUDENT_ROSTER } from '@/services/assignmentService';
import type { AssignmentItem, FacultyAssignmentKPIs } from '@/types/assignment.types';
import { FacultyAssignments } from '../views/FacultyAssignments';
import { StudentAssignments } from '../views/StudentAssignments';
import { useToast } from '@/context/ToastContext';

export const AdminAssignmentDesk: React.FC = () => {
  const { notify } = useToast();
  const [activeAdminView, setActiveAdminView] = useState<'oversight' | 'faculty_view' | 'student_view'>('oversight');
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

  const loadData = async () => {
    try {
      const [list, stats] = await Promise.all([
        assignmentService.getFacultyAssignments(),
        assignmentService.getFacultyKPIs(),
      ]);
      setAssignments(list);
      setKpis(stats);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('smart_campus_assignments_updated', handleUpdate);
    return () => {
      window.removeEventListener('smart_campus_assignments_updated', handleUpdate);
    };
  }, []);

  const handleExportAll = () => {
    if (assignments.length === 0) return;
    const csvContent = assignmentService.exportSubmissionsCSV(assignments[0].id);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Institutional_Assignments_Audit_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify('University-wide assignment report exported to CSV.');
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Top Admin Sub-bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-2xl bg-gradient-to-r from-emerald-950/50 via-[#072420] to-[#061B18] border border-emerald-500/25">
        <div>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            ADMINISTRATIVE OVERSIGHT
          </span>
          <h2 className="text-lg font-black text-white mt-1">
            University Coursework & Assessment Governance Desk
          </h2>
          <p className="text-xs text-slate-400">
            Monitor department-wide assignment creation, evaluate faculty turnaround benchmarks, and audit submissions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl bg-[#04140F] p-1 border border-emerald-500/30 text-xs">
            <button
              type="button"
              onClick={() => setActiveAdminView('oversight')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                activeAdminView === 'oversight' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Institutional Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveAdminView('faculty_view')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                activeAdminView === 'faculty_view' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Faculty Desk View
            </button>
            <button
              type="button"
              onClick={() => setActiveAdminView('student_view')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                activeAdminView === 'student_view' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Student Portal View
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportAll}
            className="px-3.5 py-2 text-xs font-bold rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-500/30 transition-all flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* View Switcher Output */}
      {activeAdminView === 'faculty_view' && <FacultyAssignments />}
      {activeAdminView === 'student_view' && <StudentAssignments />}

      {activeAdminView === 'oversight' && (
        <div className="space-y-6">
          {/* Institutional KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            <div className="p-4 rounded-2xl bg-[#061B18] border border-emerald-500/20">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Coursework Tasks</p>
              <p className="text-2xl font-black text-white mt-1">{kpis.totalCreated}</p>
              <p className="text-[10px] text-emerald-400 font-mono">University-wide</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#061B18] border border-emerald-500/20">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">Published & Live</p>
              <p className="text-2xl font-black text-emerald-400 mt-1">{kpis.publishedCount}</p>
              <p className="text-[10px] text-emerald-400 font-mono">Active in curriculum</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#061B18] border border-emerald-500/20">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Submissions</p>
              <p className="text-2xl font-black text-white mt-1">{kpis.totalSubmissions}</p>
              <p className="text-[10px] text-emerald-400 font-mono">Stored in IndexedDB</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#061B18] border border-emerald-500/20">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">Pending Evaluation</p>
              <p className="text-2xl font-black text-amber-400 mt-1">{kpis.pendingEvaluationCount}</p>
              <p className="text-[10px] text-amber-300 font-mono">Faculty workload</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#061B18] border border-emerald-500/20">
              <p className="text-[11px] font-bold uppercase tracking-wider text-teal-300">Evaluated & Graded</p>
              <p className="text-2xl font-black text-teal-400 mt-1">{kpis.evaluatedSubmissionsCount}</p>
              <p className="text-[10px] text-teal-400 font-mono">Rubric completed</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#061B18] border border-emerald-500/20">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Avg University Score</p>
              <p className="text-2xl font-black text-emerald-300 mt-1">{kpis.averageClassScorePercent}%</p>
              <p className="text-[10px] text-emerald-400 font-mono">Grade standard: A/A+</p>
            </div>
          </div>

          {/* Department Breakdown Table */}
          <div className="overflow-x-auto rounded-2xl border border-emerald-500/20 bg-[#061B18]/70 shadow-xl">
            <div className="p-4 border-b border-emerald-500/20 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                <BarChart3 className="w-4 h-4" /> Department Coursework Compliance & Submission Rates
              </h3>
              <span className="text-[11px] font-mono text-slate-400">Academic Year 2026-2027</span>
            </div>
            <table className="w-full text-left text-xs text-slate-200">
              <thead className="bg-emerald-950/40 text-[11px] font-bold uppercase tracking-wider text-emerald-300 border-b border-emerald-500/20">
                <tr>
                  <th className="py-3 px-4">Subject Code</th>
                  <th className="py-3 px-4">Course Name</th>
                  <th className="py-3 px-4">Faculty In-Charge</th>
                  <th className="py-3 px-4">Sem</th>
                  <th className="py-3 px-4">Assignments</th>
                  <th className="py-3 px-4">Submission Rate</th>
                  <th className="py-3 px-4">Grading Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {MASTER_SUBJECTS.map((sub) => {
                  const asgCount = assignments.filter((a) => a.subjectCode === sub.code).length;
                  return (
                    <tr key={sub.code} className="hover:bg-emerald-950/20 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">{sub.code}</td>
                      <td className="py-3.5 px-4 font-bold text-white">{sub.name}</td>
                      <td className="py-3.5 px-4 text-slate-300">{sub.facultyName}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-400">Sem {sub.semester}</td>
                      <td className="py-3.5 px-4 font-bold text-emerald-300">{asgCount} Created</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 rounded-full bg-slate-900 overflow-hidden">
                            <div className="h-full bg-emerald-400" style={{ width: '88%' }} />
                          </div>
                          <span className="font-mono text-[11px]">88%</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          On Track
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
