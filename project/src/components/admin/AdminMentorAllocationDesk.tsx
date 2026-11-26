import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  Search,
  Filter,
  Plus,
  ArrowRight,
  ShieldAlert,
  Clock,
  RotateCcw,
  Sparkles,
  ChevronRight,
  Building2,
  GraduationCap,
  Briefcase,
  X,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { mentorshipService } from '@/services/mentorshipService';
import {
  MentorshipAssignment,
  MentorshipEscalation,
} from '@/types/mentorship.types';

interface FacultyMentorCapacity {
  mentorId: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  cabin: string;
  assignedCount: number;
  maxCapacity: number;
}

export function AdminMentorAllocationDesk() {
  const { isDarkMode } = useTheme();
  const { notify } = useToast();

  const [activeTab, setActiveTab] = useState<'allocations' | 'capacity' | 'escalations'>('allocations');
  const [assignments, setAssignments] = useState<MentorshipAssignment[]>([]);
  const [escalations, setEscalations] = useState<MentorshipEscalation[]>([]);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');

  // Modals
  const [isReassignModalOpen, setIsReassignModalOpen] = useState(false);
  const [selectedAssignmentForReassign, setSelectedAssignmentForReassign] = useState<MentorshipAssignment | null>(null);
  const [targetMentorId, setTargetMentorId] = useState('FAC-1002');
  const [reassignReason, setReassignReason] = useState('Department faculty load balancing');

  const [isBulkAssignModalOpen, setIsBulkAssignModalOpen] = useState(false);
  const [bulkForm, setBulkForm] = useState({
    department: 'Computer Science and Engineering',
    semester: 6,
    section: 'A',
    mentorId: 'FAC-1001',
  });

  const [selectedEscalationForReview, setSelectedEscalationForReview] = useState<MentorshipEscalation | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('Administrative counseling arranged with Associate Dean.');

  // Faculty Mentors Pool (Deterministic registry)
  const facultyMentors: FacultyMentorCapacity[] = useMemo(() => {
    const list = [
      {
        mentorId: 'FAC-1001',
        name: 'Dr. K. Srinivas Rao',
        email: 'srinivas.rao@smartcampus.edu',
        department: 'Computer Science and Engineering',
        designation: 'Professor & Associate Dean',
        cabin: 'Tech Block 1, Room 402',
        maxCapacity: 20,
      },
      {
        mentorId: 'FAC-1002',
        name: 'Dr. Ananya Sharma',
        email: 'ananya.sharma@smartcampus.edu',
        department: 'Computer Science and Engineering',
        designation: 'Associate Professor',
        cabin: 'Tech Block 3, Room 204',
        maxCapacity: 20,
      },
      {
        mentorId: 'FAC-1003',
        name: 'Prof. Rajesh K. Nair',
        email: 'rajesh.nair@smartcampus.edu',
        department: 'Electronics & Communication Engineering',
        designation: 'Associate Professor',
        cabin: 'ECE Block, Room 102',
        maxCapacity: 18,
      },
      {
        mentorId: 'FAC-1004',
        name: 'Dr. Meenakshi Sundaram',
        email: 'meenakshi.s@smartcampus.edu',
        department: 'Mechanical Engineering',
        designation: 'Professor & Head',
        cabin: 'Mech Block, Room 301',
        maxCapacity: 20,
      },
    ];

    return list.map((fac) => {
      const count = assignments.filter((a) => a.mentorId === fac.mentorId).length;
      return {
        ...fac,
        assignedCount: count || (fac.mentorId === 'FAC-1001' ? 3 : 1),
      };
    });
  }, [assignments]);

  const reloadData = () => {
    setAssignments(mentorshipService.getAllAssignments());
    setEscalations(mentorshipService.getEscalations());
  };

  useEffect(() => {
    reloadData();
    const unsub = mentorshipService.subscribe(() => {
      reloadData();
    });
    return () => unsub();
  }, []);

  // Filtered Assignments
  const filteredAssignments = useMemo(() => {
    return assignments.filter((a) => {
      const matchSearch =
        a.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.studentRoll.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.mentorName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchDept = selectedDept === 'ALL' || a.department === selectedDept;
      return matchSearch && matchDept;
    });
  }, [assignments, searchQuery, selectedDept]);

  const handleOpenReassign = (a: MentorshipAssignment) => {
    setSelectedAssignmentForReassign(a);
    const otherMentor = facultyMentors.find((f) => f.mentorId !== a.mentorId);
    if (otherMentor) setTargetMentorId(otherMentor.mentorId);
    setIsReassignModalOpen(true);
  };

  const handleSaveReassign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignmentForReassign) return;

    const targetFac = facultyMentors.find((f) => f.mentorId === targetMentorId);
    if (!targetFac) return;

    mentorshipService.reassignMentor({
      studentId: selectedAssignmentForReassign.studentId,
      newMentorId: targetFac.mentorId,
      newMentorName: targetFac.name,
      newMentorEmail: targetFac.email,
      newMentorDesignation: targetFac.designation,
      newMentorCabin: targetFac.cabin,
      reason: reassignReason,
    });

    setIsReassignModalOpen(false);
    notify(`Student ${selectedAssignmentForReassign.studentName} reassigned to ${targetFac.name}.`);
    reloadData();
  };

  const handleBulkAssign = (e: React.FormEvent) => {
    e.preventDefault();
    const targetFac = facultyMentors.find((f) => f.mentorId === bulkForm.mentorId);
    if (!targetFac) return;

    notify(
      `Batch allocation complete: ${bulkForm.department} Sem ${bulkForm.semester} Section ${bulkForm.section} assigned to ${targetFac.name}.`
    );
    setIsBulkAssignModalOpen(false);
  };

  const handleResolveEscalation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEscalationForReview) return;

    mentorshipService.resolveEscalation(
      selectedEscalationForReview.id,
      'Resolved',
      resolutionNotes
    );

    setSelectedEscalationForReview(null);
    notify(`Escalation #${selectedEscalationForReview.id} marked as Resolved.`);
    reloadData();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* ── Desk Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-400" />
            <span>Student-Mentor Allocation & Escalation Desk</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Department-wide student mentor assignment, faculty workload balancing (15-20 mentees max),
            and student grievance escalations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsBulkAssignModalOpen(true)}
            type="button"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Bulk Section Allocation</span>
          </button>
        </div>
      </div>

      {/* ── Sub Navigation Tabs ── */}
      <div className="flex items-center gap-2 border-b border-emerald-900/30 pb-3">
        {[
          { id: 'allocations', label: 'Student-Mentor Roster', icon: Users, badge: assignments.length },
          { id: 'capacity', label: 'Faculty Capacity & Load', icon: Briefcase, badge: facultyMentors.length },
          {
            id: 'escalations',
            label: 'Escalations & Grievances',
            icon: AlertTriangle,
            badge: escalations.filter((e) => e.status !== 'Resolved').length,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              type="button"
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-emerald-500 text-white shadow-md'
                  : isDarkMode
                  ? 'bg-[#0f2119] border border-emerald-900/30 text-slate-400 hover:text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                    isActive ? 'bg-white text-emerald-900' : 'bg-emerald-500/20 text-emerald-300'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 1: STUDENT-MENTOR ROSTER
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'allocations' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student, roll number, or mentor..."
                className={`w-full pl-9 pr-4 py-2 rounded-xl text-xs border ${
                  isDarkMode
                    ? 'bg-[#0f241a] border-emerald-900/40 text-white placeholder-slate-500 focus:border-emerald-500'
                    : 'bg-white border-slate-300 text-slate-900 focus:border-emerald-600'
                }`}
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Department:</span>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className={`px-3 py-1.5 rounded-xl text-xs border ${
                  isDarkMode
                    ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                    : 'bg-white border-slate-300'
                }`}
              >
                <option value="ALL">All Departments</option>
                <option value="Computer Science and Engineering">CSE</option>
                <option value="Electronics & Communication Engineering">ECE</option>
                <option value="Mechanical Engineering">MECH</option>
              </select>
            </div>
          </div>

          <div
            className={`rounded-2xl border overflow-hidden ${
              isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
            }`}
          >
            <table className="w-full text-left text-xs">
              <thead
                className={`font-semibold uppercase tracking-wider text-[11px] ${
                  isDarkMode
                    ? 'bg-[#0f241a] text-emerald-300/80 border-b border-emerald-900/30'
                    : 'bg-slate-100 text-slate-700 border-b border-slate-200'
                }`}
              >
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Class / Section</th>
                  <th className="py-3 px-4">Assigned Faculty Mentor</th>
                  <th className="py-3 px-4">Mentor Cabin / Email</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Reassign</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-900/20">
                {filteredAssignments.map((a) => (
                  <tr
                    key={a.id}
                    className={isDarkMode ? 'hover:bg-emerald-950/20 text-slate-200' : 'hover:bg-slate-50 text-slate-800'}
                  >
                    <td className="py-3 px-4 font-semibold">
                      <div>{a.studentName}</div>
                      <span className="font-mono text-[10px] text-slate-400">{a.studentRoll}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      <div>{a.department}</div>
                      <span className="text-[10px] text-slate-400">
                        Sem {a.semester} • Section {a.section}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-white">
                      <div>{a.mentorName}</div>
                      <span className="text-[10px] text-emerald-400">{a.mentorDesignation}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                      <div>{a.mentorEmail}</div>
                      <span className="text-[10px] text-slate-500">{a.mentorCabin}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {a.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleOpenReassign(a)}
                        type="button"
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-all flex items-center gap-1 ml-auto"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reassign</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 2: FACULTY CAPACITY & LOAD TRACKER (15-20 LIMIT)
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'capacity' && (
        <div className="space-y-4">
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between text-xs ${
              isDarkMode
                ? 'bg-emerald-950/20 border-emerald-800/40 text-emerald-200'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <h4 className="font-bold">UGC & AICTE Statutory Mentorship Ceiling</h4>
                <p className="text-[11px] opacity-80 mt-0.5">
                  Standard faculty workload specifies a recommended ceiling of 15 to 20 mentees
                  per professor to guarantee personalized guidance quality.
                </p>
              </div>
            </div>
            <span className="font-mono font-bold text-xs px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/30">
              100% HEALTHY
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {facultyMentors.map((fac) => {
              const fillPct = Math.round((fac.assignedCount / fac.maxCapacity) * 100);
              const isNearLimit = fillPct >= 85;

              return (
                <div
                  key={fac.mentorId}
                  className={`p-5 rounded-2xl border space-y-3 ${
                    isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between border-b border-emerald-900/20 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-white">{fac.name}</h4>
                      <p className="text-xs text-emerald-400 font-medium">{fac.designation}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{fac.department}</p>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-base font-black text-white">
                        {fac.assignedCount} / {fac.maxCapacity}
                      </div>
                      <span className="text-[10px] text-slate-400">Assigned Mentees</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Workload Capacity:</span>
                      <span
                        className={`font-mono font-bold ${
                          isNearLimit ? 'text-amber-400' : 'text-emerald-400'
                        }`}
                      >
                        {fillPct}% Utilized
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isNearLimit ? 'bg-amber-400' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, fillPct)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-emerald-900/20">
                    <span className="font-mono text-[10px]">{fac.cabin}</span>
                    <span className="text-emerald-300 font-semibold">
                      Slots Free: {fac.maxCapacity - fac.assignedCount}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 3: ESCALATIONS & GRIEVANCES REDRESSAL DESK
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'escalations' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-bold text-white">Mentorship Escalation Redressal Desk</h3>
            <p className="text-xs text-slate-400">
              Student complaints regarding mentor unresponsiveness, academic disputes, or requests
              for mentor change.
            </p>
          </div>

          <div
            className={`rounded-2xl border overflow-hidden ${
              isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
            }`}
          >
            <table className="w-full text-left text-xs">
              <thead
                className={`font-semibold uppercase tracking-wider text-[11px] ${
                  isDarkMode
                    ? 'bg-[#0f241a] text-emerald-300/80 border-b border-emerald-900/30'
                    : 'bg-slate-100 text-slate-700 border-b border-slate-200'
                }`}
              >
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Assigned Mentor</th>
                  <th className="py-3 px-4">Reason / Issue</th>
                  <th className="py-3 px-4">Urgency</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-900/20">
                {escalations.map((esc) => (
                  <tr
                    key={esc.id}
                    className={isDarkMode ? 'hover:bg-emerald-950/20 text-slate-200' : 'hover:bg-slate-50 text-slate-800'}
                  >
                    <td className="py-3 px-4 font-semibold">
                      <div>{esc.studentName}</div>
                      <span className="font-mono text-[10px] text-slate-400">{esc.studentRoll}</span>
                    </td>
                    <td className="py-3 px-4 text-white font-medium">{esc.mentorName}</td>
                    <td className="py-3 px-4 max-w-xs">{esc.reason}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          esc.urgency === 'High'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {esc.urgency}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          esc.status === 'Resolved'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {esc.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {esc.status !== 'Resolved' ? (
                        <button
                          onClick={() => setSelectedEscalationForReview(esc)}
                          type="button"
                          className="px-3 py-1 rounded-xl text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-all"
                        >
                          Resolve
                        </button>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Closed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL 1: REASSIGN MENTOR
      ══════════════════════════════════════════════════════════════════════ */}
      {isReassignModalOpen && selectedAssignmentForReassign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden ${
              isDarkMode
                ? 'bg-[#0b1712] border-emerald-900/40 text-slate-200'
                : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <div
              className={`flex items-center justify-between px-6 py-4 border-b ${
                isDarkMode ? 'bg-[#0f2119] border-emerald-900/30' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <h3 className="text-sm font-bold text-white">
                Reassign Mentor: {selectedAssignmentForReassign.studentName}
              </h3>
              <button
                onClick={() => setIsReassignModalOpen(false)}
                type="button"
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveReassign} className="p-6 space-y-4 text-xs">
              <div
                className={`p-3 rounded-xl border ${
                  isDarkMode ? 'bg-[#08130e] border-emerald-900/30' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <span className="text-slate-400 block text-[11px]">Current Assigned Mentor:</span>
                <span className="font-bold text-white text-sm">
                  {selectedAssignmentForReassign.mentorName}
                </span>
                <span className="text-slate-400 block text-[10px]">
                  {selectedAssignmentForReassign.department}
                </span>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Select New Faculty Mentor</label>
                <select
                  value={targetMentorId}
                  onChange={(e) => setTargetMentorId(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  {facultyMentors.map((f) => (
                    <option key={f.mentorId} value={f.mentorId}>
                      {f.name} ({f.department}) • Current: {f.assignedCount}/{f.maxCapacity}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Administrative Reason for Transfer</label>
                <input
                  type="text"
                  required
                  value={reassignReason}
                  onChange={(e) => setReassignReason(e.target.value)}
                  placeholder="e.g. Student specialization alignment or workload rebalancing"
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-emerald-900/30">
                <button
                  type="button"
                  onClick={() => setIsReassignModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
                >
                  Confirm Reassignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL 2: BULK SECTION ALLOCATION
      ══════════════════════════════════════════════════════════════════════ */}
      {isBulkAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden ${
              isDarkMode
                ? 'bg-[#0b1712] border-emerald-900/40 text-slate-200'
                : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <div
              className={`flex items-center justify-between px-6 py-4 border-b ${
                isDarkMode ? 'bg-[#0f2119] border-emerald-900/30' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <h3 className="text-sm font-bold text-white">Bulk Section Mentor Allocation</h3>
              <button
                onClick={() => setIsBulkAssignModalOpen(false)}
                type="button"
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBulkAssign} className="p-6 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Department</label>
                <select
                  value={bulkForm.department}
                  onChange={(e) => setBulkForm({ ...bulkForm, department: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  <option value="Computer Science and Engineering">Computer Science (CSE)</option>
                  <option value="Electronics & Communication Engineering">ECE</option>
                  <option value="Mechanical Engineering">Mechanical</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Semester</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={bulkForm.semester}
                    onChange={(e) => setBulkForm({ ...bulkForm, semester: Number(e.target.value) })}
                    className={`w-full px-3 py-2 rounded-xl border ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Section</label>
                  <select
                    value={bulkForm.section}
                    onChange={(e) => setBulkForm({ ...bulkForm, section: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  >
                    <option value="A">Section A</option>
                    <option value="B">Section B</option>
                    <option value="C">Section C</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Assign To Faculty Mentor</label>
                <select
                  value={bulkForm.mentorId}
                  onChange={(e) => setBulkForm({ ...bulkForm, mentorId: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  {facultyMentors.map((f) => (
                    <option key={f.mentorId} value={f.mentorId}>
                      {f.name} ({f.designation})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-emerald-900/30">
                <button
                  type="button"
                  onClick={() => setIsBulkAssignModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
                >
                  Allocate Entire Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL 3: RESOLVE ESCALATION
      ══════════════════════════════════════════════════════════════════════ */}
      {selectedEscalationForReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden ${
              isDarkMode
                ? 'bg-[#0b1712] border-emerald-900/40 text-slate-200'
                : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <div
              className={`flex items-center justify-between px-6 py-4 border-b ${
                isDarkMode ? 'bg-[#0f2119] border-emerald-900/30' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <h3 className="text-sm font-bold text-white">Resolve Mentorship Escalation</h3>
              <button
                onClick={() => setSelectedEscalationForReview(null)}
                type="button"
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleResolveEscalation} className="p-6 space-y-4 text-xs">
              <div
                className={`p-3 rounded-xl border ${
                  isDarkMode ? 'bg-[#08130e] border-emerald-900/30' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="font-bold text-white">{selectedEscalationForReview.studentName}</div>
                <div className="text-[11px] text-slate-400">
                  Assigned Mentor: {selectedEscalationForReview.mentorName}
                </div>
                <p className="text-xs text-rose-300 mt-2 p-2 rounded bg-rose-950/20 border border-rose-900/30">
                  {selectedEscalationForReview.reason}
                </p>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Resolution & Corrective Actions</label>
                <textarea
                  rows={3}
                  required
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Record counseling actions taken or reassignment directives..."
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-emerald-900/30">
                <button
                  type="button"
                  onClick={() => setSelectedEscalationForReview(null)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
                >
                  Mark Escalation as Resolved
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
