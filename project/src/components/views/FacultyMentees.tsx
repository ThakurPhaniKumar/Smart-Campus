import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Users,
  MessageSquare,
  Calendar,
  AlertTriangle,
  Lock,
  CheckSquare,
  FileText,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Plus,
  Send,
  Download,
  Printer,
  Shield,
  Eye,
  X,
  Phone,
  Mail,
  Building,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useTheme } from '@/context/ThemeContext';
import { mentorshipService } from '@/services/mentorshipService';
import {
  MentorshipAssignment,
  MentorshipMeeting,
  MentorshipGoal,
  ConfidentialMentorNote,
  MentorshipConversation,
} from '@/types/mentorship.types';
import { MentorshipChatView } from '../mentorship/MentorshipChatView';

export function FacultyMentees() {
  const { profile } = useAuth();
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  const mentorId = profile?.id || 'FAC-1001';
  const mentorName = profile?.full_name || 'Dr. K. Srinivas Rao';

  // Active Tab State
  const [activeTab, setActiveTab] = useState<
    'mentees' | 'chat' | 'meetings' | 'watchlist' | 'notes' | 'tasks' | 'reports'
  >('mentees');

  // Core Mentorship Data
  const [assignments, setAssignments] = useState<MentorshipAssignment[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('SC20260001');
  const [meetings, setMeetings] = useState<MentorshipMeeting[]>([]);
  const [conversations, setConversations] = useState<MentorshipConversation[]>([]);
  const [confidentialNotes, setConfidentialNotes] = useState<ConfidentialMentorNote[]>([]);
  const [goals, setGoals] = useState<MentorshipGoal[]>([]);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<'ALL' | 'NORMAL' | 'MODERATE' | 'CRITICAL'>('ALL');

  // Modals & Form States
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [newNoteForm, setNewNoteForm] = useState({
    studentId: 'SC20260001',
    category: 'Academic' as ConfidentialMentorNote['category'],
    concerns: [] as string[],
    interventionRequired: false,
    content: '',
  });

  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [newGoalForm, setNewGoalForm] = useState({
    studentId: 'SC20260001',
    title: '',
    description: '',
    category: 'Academic' as MentorshipGoal['category'],
    priority: 'High' as MentorshipGoal['priority'],
    targetDate: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
  });

  const [isMeetingRespondModalOpen, setIsMeetingRespondModalOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<MentorshipMeeting | null>(null);
  const [respondForm, setRespondForm] = useState({
    status: 'Confirmed' as 'Confirmed' | 'Declined' | 'Rescheduled',
    meetingLink: 'https://meet.google.com/smc-ment-2026',
    mentorNotes: 'Confirmed. Please bring your draft project synopsis.',
  });

  // Reload All Mentorship State
  const reloadState = useCallback(() => {
    let list = mentorshipService.getAssignmentsForMentor(mentorId);
    if (list.length === 0) {
      // Fallback to all assignments if ID differs
      list = mentorshipService.getAllAssignments();
    }
    setAssignments(list);

    const m = mentorshipService.getMeetingsForMentor(mentorId);
    setMeetings(m);

    const c = mentorshipService.getConversationsForUser(mentorId);
    setConversations(c);

    // Load confidential notes for faculty
    const notesArr: ConfidentialMentorNote[] = [];
    list.forEach((item: MentorshipAssignment) => {
      const studentNotes = mentorshipService.getConfidentialNotes(item.studentId, 'faculty');
      notesArr.push(...studentNotes);
    });
    setConfidentialNotes(notesArr);

    // Load goals
    const allGoals: MentorshipGoal[] = [];
    list.forEach((item: MentorshipAssignment) => {
      const studentGoals = mentorshipService.getGoalsForStudent(item.studentId);
      allGoals.push(...studentGoals);
    });
    setGoals(allGoals);
  }, [mentorId]);

  useEffect(() => {
    reloadState();
    const unsubscribe = mentorshipService.subscribe(() => {
      reloadState();
    });
    return () => unsubscribe();
  }, [reloadState]);

  // Derived Mentees with Synthetic Academic Risk Data
  const menteesEnriched = useMemo(() => {
    return assignments.map((a, idx) => {
      // Deterministic synthetic metrics based on ID for consistency
      const baseAttendance = idx === 1 ? 68 : idx === 2 ? 71 : 89;
      const cgpa = idx === 1 ? 6.4 : idx === 2 ? 7.1 : 8.85;
      const backlogs = idx === 1 ? 2 : 0;
      let risk: 'NORMAL' | 'MODERATE' | 'CRITICAL' = 'NORMAL';
      if (baseAttendance < 70 || backlogs > 1) risk = 'CRITICAL';
      else if (baseAttendance < 75 || cgpa < 7.0) risk = 'MODERATE';

      return {
        ...a,
        attendance: baseAttendance,
        cgpa,
        backlogs,
        risk,
      };
    });
  }, [assignments]);

  // Filtered Mentees
  const filteredMentees = useMemo(() => {
    return menteesEnriched.filter((m) => {
      const matchesSearch =
        m.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.studentRoll.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.department.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRisk = riskFilter === 'ALL' || m.risk === riskFilter;
      return matchesSearch && matchesRisk;
    });
  }, [menteesEnriched, searchQuery, riskFilter]);

  // KPIs
  const criticalCount = menteesEnriched.filter((m) => m.risk === 'CRITICAL').length;
  const pendingMeetingsCount = meetings.filter((m) => m.status === 'Requested').length;
  const unreadMessagesCount = conversations.reduce((acc, c) => acc + c.unreadCountMentor, 0);

  // Selected Student Object
  const selectedStudent = menteesEnriched.find((m) => m.studentId === selectedStudentId) || menteesEnriched[0];

  // Handlers
  const handleOpenChat = (studentId: string) => {
    setSelectedStudentId(studentId);
    setActiveTab('chat');
  };

  const handleOpenNoteModal = (studentId?: string) => {
    setNewNoteForm({
      studentId: studentId || selectedStudentId || 'SC20260001',
      category: 'Academic',
      concerns: ['Attendance Deficit'],
      interventionRequired: true,
      content: '',
    });
    setIsNoteModalOpen(true);
  };

  const handleSaveConfidentialNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteForm.content.trim()) return;

    const studentObj = menteesEnriched.find((m) => m.studentId === newNoteForm.studentId);
    mentorshipService.addConfidentialNote({
      studentId: newNoteForm.studentId,
      studentName: studentObj?.studentName || 'Student',
      mentorId,
      category: newNoteForm.category,
      concerns: newNoteForm.concerns,
      interventionRequired: newNoteForm.interventionRequired,
      followUpAction: 'Schedule weekly progress check-in with student and mentor.',
      content: newNoteForm.content,
    });

    setIsNoteModalOpen(false);
    notify('Confidential mentor note recorded securely. Visible to faculty & authorized mentors only.');
    reloadState();
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalForm.title.trim()) return;

    mentorshipService.createGoal({
      studentId: newGoalForm.studentId,
      title: newGoalForm.title,
      description: newGoalForm.description,
      category: newGoalForm.category,
      priority: newGoalForm.priority,
      targetDate: newGoalForm.targetDate,
      actionItems: ['Review coursework requirements', 'Meet mentor with draft results'],
      createdBy: 'mentor',
    });

    setIsGoalModalOpen(false);
    setNewGoalForm({
      studentId: 'SC20260001',
      title: '',
      description: '',
      category: 'Academic',
      priority: 'High',
      targetDate: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
    });
    notify('Follow-up goal assigned to student. Synced to their Mentorship portal.');
    reloadState();
  };

  const handleRespondMeeting = (meeting: MentorshipMeeting) => {
    setSelectedMeeting(meeting);
    setRespondForm({
      status: 'Confirmed',
      meetingLink: meeting.meetingLink || 'https://meet.google.com/smc-ment-2026',
      mentorNotes: 'Confirmed. Looking forward to our discussion.',
    });
    setIsMeetingRespondModalOpen(true);
  };

  const handleSaveMeetingResponse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMeeting) return;

    mentorshipService.respondMeetingRequest(
      selectedMeeting.id,
      respondForm.status,
      respondForm.mentorNotes,
      respondForm.meetingLink
    );

    setIsMeetingRespondModalOpen(false);
    notify(`Meeting request marked as ${respondForm.status}. Notification sent to student.`);
    reloadState();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* ── Top Executive Banner ── */}
      <section
        className={`relative overflow-hidden rounded-3xl border p-6 md:p-8 transition-all shadow-xl ${
          isDarkMode
            ? 'border-emerald-900/40 bg-gradient-to-br from-[#07130e] via-[#0b1f17] to-[#040a07] text-white'
            : 'border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50/40 text-slate-900'
        }`}
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-3 py-0.5 text-xs font-bold text-emerald-400">
                FACULTY MENTOR WORKSPACE
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {mentorName} • Associate Dean & Faculty Mentor
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
              Student Mentorship & Guidance Hub
            </h1>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              Track student academic progress, conduct confidential 1-on-1 counseling, respond to
              meeting appointments, assign goals, and maintain real-time chats with your assigned
              mentees.
            </p>
          </div>

          {/* Quick CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => handleOpenNoteModal()}
              type="button"
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-950/40 transition-all active:scale-95"
            >
              <Lock className="w-4 h-4" />
              <span>Record Private Note</span>
            </button>
            <button
              onClick={() => setIsGoalModalOpen(true)}
              type="button"
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/10 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Assign Goal</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── Top Executive KPI Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Mentees</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black mt-2 text-white">{menteesEnriched.length}</div>
          <p className="text-[11px] text-emerald-400 font-medium mt-1">100% Allocated</p>
        </div>

        <div
          className={`p-4 rounded-2xl border transition-all ${
            criticalCount > 0
              ? 'bg-rose-950/20 border-rose-800/40'
              : isDarkMode
              ? 'bg-[#0b1712] border-emerald-900/30'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-rose-400 text-xs font-semibold">
            <span>Critical Watchlist</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black mt-2 text-rose-300">{criticalCount}</div>
          <p className="text-[11px] text-rose-400/80 mt-1">Attendance &lt; 75% or Backlogs</p>
        </div>

        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Meeting Requests</span>
            <Calendar className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black mt-2 text-white">{pendingMeetingsCount}</div>
          <p className="text-[11px] text-amber-400 font-medium mt-1">Pending Confirmation</p>
        </div>

        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Unread Messages</span>
            <MessageSquare className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black mt-2 text-white">{unreadMessagesCount}</div>
          <p className="text-[11px] text-emerald-400 font-medium mt-1">Real-time sync active</p>
        </div>

        <div
          className={`p-4 rounded-2xl border col-span-2 md:col-span-1 transition-all ${
            isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Confidential Notes</span>
            <Lock className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black mt-2 text-white">{confidentialNotes.length}</div>
          <p className="text-[11px] text-slate-400 font-medium mt-1">Private Records</p>
        </div>
      </div>

      {/* ── Sub-Navigation Tabs ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-emerald-900/30 scrollbar-none">
        {[
          { id: 'mentees', label: 'My Mentees', icon: Users, badge: menteesEnriched.length },
          { id: 'chat', label: 'Student Chat Hub', icon: MessageSquare, badge: unreadMessagesCount },
          { id: 'meetings', label: 'Meeting Requests', icon: Calendar, badge: pendingMeetingsCount },
          { id: 'watchlist', label: 'Academic Risk Watchlist', icon: AlertTriangle, badge: criticalCount },
          { id: 'notes', label: 'Confidential Notes', icon: Lock, badge: confidentialNotes.length },
          { id: 'tasks', label: 'Follow-up Goals', icon: CheckSquare, badge: goals.length },
          { id: 'reports', label: 'Reports & Accreditation', icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              type="button"
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold shrink-0 transition-all ${
                isActive
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-400'
                  : isDarkMode
                  ? 'bg-[#0c1a14] border border-emerald-900/30 text-slate-300 hover:text-white hover:bg-emerald-950/30'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                    isActive ? 'bg-white text-emerald-900' : 'bg-emerald-500/20 text-emerald-400'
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
          TAB 1: MY MENTEES ROSTER
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'mentees' && (
        <div className="space-y-4">
          {/* Search & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search mentee name, roll number, or department..."
                className={`w-full pl-9 pr-4 py-2 rounded-xl text-xs border ${
                  isDarkMode
                    ? 'bg-[#0f241a] border-emerald-900/40 text-white placeholder-slate-500 focus:border-emerald-500'
                    : 'bg-white border-slate-300 text-slate-900 focus:border-emerald-600'
                }`}
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium">Risk Filter:</span>
              {(['ALL', 'NORMAL', 'MODERATE', 'CRITICAL'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setRiskFilter(lvl)}
                  type="button"
                  className={`px-3 py-1 rounded-xl text-[11px] font-bold border transition-all ${
                    riskFilter === lvl
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : isDarkMode
                      ? 'bg-[#0f2119] border-emerald-900/30 text-slate-400 hover:text-white'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Mentee Grid Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMentees.map((mentee) => {
              const hasCritRisk = mentee.risk === 'CRITICAL';
              const hasModRisk = mentee.risk === 'MODERATE';

              return (
                <div
                  key={mentee.id}
                  className={`relative p-5 rounded-2xl border transition-all flex flex-col justify-between gap-4 shadow-sm ${
                    hasCritRisk
                      ? 'bg-gradient-to-br from-rose-950/20 to-[#0b1712] border-rose-900/40'
                      : isDarkMode
                      ? 'bg-[#0b1712] border-emerald-900/30 hover:border-emerald-500/40'
                      : 'bg-white border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Header with Avatar & Risk Badge */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-800 flex items-center justify-center text-white font-bold text-sm shadow-md">
                          {mentee.studentName.charAt(0)}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                            {mentee.studentName}
                          </h4>
                          <span className="font-mono text-[11px] text-emerald-400 block">
                            {mentee.studentRoll}
                          </span>
                        </div>
                      </div>

                      {hasCritRisk ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-rose-400" />
                          Critical
                        </span>
                      ) : hasModRisk ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          Moderate
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Normal
                        </span>
                      )}
                    </div>

                    {/* Department & Academic Year */}
                    <div className="text-[11px] text-slate-400 space-y-0.5">
                      <p className="truncate">{mentee.department}</p>
                      <p>
                        Semester {mentee.semester} • Section {mentee.section}
                      </p>
                    </div>

                    {/* Academic Telemetry Grid */}
                    <div
                      className={`p-3 rounded-xl border grid grid-cols-3 gap-2 text-center text-xs ${
                        isDarkMode ? 'bg-[#08130e] border-emerald-900/30' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div>
                        <span className="text-[10px] text-slate-400 block font-medium">Attendance</span>
                        <span
                          className={`font-bold font-mono ${
                            mentee.attendance < 75 ? 'text-rose-400' : 'text-emerald-400'
                          }`}
                        >
                          {mentee.attendance}%
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-medium">CGPA</span>
                        <span className="font-bold font-mono text-white">{mentee.cgpa}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-medium">Backlogs</span>
                        <span
                          className={`font-bold font-mono ${
                            mentee.backlogs > 0 ? 'text-rose-400' : 'text-emerald-400'
                          }`}
                        >
                          {mentee.backlogs}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Action Footer */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-emerald-900/30">
                    <button
                      onClick={() => handleOpenChat(mentee.studentId)}
                      type="button"
                      className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 flex items-center justify-center gap-1 transition-all"
                      title="Open 1-on-1 Chat with Student"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Chat</span>
                    </button>
                    <button
                      onClick={() => handleOpenNoteModal(mentee.studentId)}
                      type="button"
                      className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 flex items-center justify-center gap-1 transition-all"
                      title="Add Private Faculty Note"
                    >
                      <Lock className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Note</span>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedStudentId(mentee.studentId);
                        setActiveTab('meetings');
                      }}
                      type="button"
                      className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 flex items-center justify-center gap-1 transition-all"
                      title="View or Schedule Meetings"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Meet</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 2: STUDENT CONVERSATIONS / CHAT HUB
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'chat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Mentee Conversations List Sidebar (4 Cols) */}
          <div
            className={`lg:col-span-4 rounded-3xl border p-4 space-y-3 ${
              isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Mentee Conversations
              </h3>
              <span className="text-[10px] text-slate-400">
                {menteesEnriched.length} Active Mentees
              </span>
            </div>

            <div className="space-y-1.5">
              {menteesEnriched.map((mentee) => {
                const isSel = selectedStudentId === mentee.studentId;
                const conv = conversations.find((c) => c.studentId === mentee.studentId);
                const unread = conv?.unreadCountMentor || 0;

                return (
                  <button
                    key={mentee.studentId}
                    onClick={() => setSelectedStudentId(mentee.studentId)}
                    type="button"
                    className={`w-full p-3 rounded-2xl text-left border flex items-center justify-between gap-3 transition-all ${
                      isSel
                        ? 'bg-emerald-500/20 border-emerald-500 text-white shadow-md'
                        : isDarkMode
                        ? 'bg-[#08130e] border-emerald-900/20 text-slate-300 hover:bg-emerald-950/20 hover:text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-800 flex items-center justify-center text-white font-bold text-xs shrink-0">
                        {mentee.studentName.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs truncate text-white">
                          {mentee.studentName}
                        </div>
                        <div className="text-[10px] font-mono text-emerald-400/90 truncate">
                          {mentee.studentRoll}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {unread > 0 ? (
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white">
                          {unread} new
                        </span>
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-emerald-400/60" />
                      )}
                      <span className="text-[9px] text-slate-500">
                        {conv ? new Date(conv.lastMessageAt || conv.lastMessageTimestamp || Date.now()).toLocaleDateString() : 'Active'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Embedded Real-time Chat View (8 Cols) */}
          <div className="lg:col-span-8">
            <MentorshipChatView
              studentId={selectedStudentId}
              studentName={selectedStudent?.studentName || 'Student'}
              mentorId={mentorId}
              mentorName={mentorName}
              currentUserRole="faculty"
            />
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 3: MEETING REQUESTS & CALENDAR
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'meetings' && (
        <div className="space-y-6">
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">Student Meeting Appointments</h3>
              <p className="text-xs text-slate-400">
                Review student appointment requests, confirm time slots, attach Google Meet links, or
                reschedule.
              </p>
            </div>
          </div>

          {/* Pending Requests Section */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Pending Requests Needing Confirmation ({meetings.filter((m) => m.status === 'Requested').length})
            </h4>

            {meetings.filter((m) => m.status === 'Requested').length === 0 ? (
              <div
                className={`p-6 rounded-2xl border text-center text-xs text-slate-400 ${
                  isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
                }`}
              >
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                All student meeting requests have been answered!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {meetings
                  .filter((m) => m.status === 'Requested')
                  .map((meeting) => (
                    <div
                      key={meeting.id}
                      className={`p-5 rounded-2xl border space-y-3 transition-all ${
                        isDarkMode
                          ? 'bg-[#0b1712] border-amber-500/30'
                          : 'bg-amber-50/50 border-amber-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Requested
                          </span>
                          <h4 className="text-sm font-bold text-white mt-1.5">{meeting.topic}</h4>
                          <p className="text-xs text-emerald-400 font-medium">
                            Student: {meeting.studentName} ({meeting.studentRoll})
                          </p>
                        </div>
                        <span className="px-2 py-1 rounded-lg text-xs font-mono font-bold bg-white/5 text-slate-300">
                          {meeting.mode.toUpperCase()}
                        </span>
                      </div>

                      <div className="text-xs text-slate-300 space-y-1">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Date: {meeting.scheduledDate}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Slot: {meeting.timeSlot} ({meeting.durationMinutes} mins)</span>
                        </div>
                      </div>

                      {meeting.studentNotes && (
                        <div
                          className={`p-3 rounded-xl border text-xs text-slate-300 ${
                            isDarkMode ? 'bg-[#08130e] border-emerald-900/30' : 'bg-white border-slate-200'
                          }`}
                        >
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">
                            Student Notes:
                          </span>
                          {meeting.studentNotes}
                        </div>
                      )}

                      <div className="flex items-center gap-2 pt-2 border-t border-emerald-900/30">
                        <button
                          onClick={() => handleRespondMeeting(meeting)}
                          type="button"
                          className="flex-1 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white transition-all shadow-md"
                        >
                          Accept / Respond
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Confirmed / Past Meetings Table */}
          <div className="space-y-3 pt-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Confirmed & Past Sessions ({meetings.filter((m) => m.status !== 'Requested').length})
            </h4>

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
                    <th className="py-3 px-4">Topic / Purpose</th>
                    <th className="py-3 px-4">Date & Slot</th>
                    <th className="py-3 px-4">Mode / Meet Link</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-900/20">
                  {meetings
                    .filter((m) => m.status !== 'Requested')
                    .map((meeting) => (
                      <tr
                        key={meeting.id}
                        className={isDarkMode ? 'hover:bg-emerald-950/20 text-slate-200' : 'hover:bg-slate-50 text-slate-800'}
                      >
                        <td className="py-3 px-4 font-semibold">
                          <div>{meeting.studentName}</div>
                          <span className="font-mono text-[10px] text-slate-400">
                            {meeting.studentRoll}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium">{meeting.topic}</td>
                        <td className="py-3 px-4 text-slate-300">
                          <div>{meeting.scheduledDate}</div>
                          <span className="text-[10px] text-slate-400">{meeting.timeSlot}</span>
                        </td>
                        <td className="py-3 px-4">
                          {meeting.meetingLink ? (
                            <a
                              href={meeting.meetingLink}
                              target="_blank"
                              rel="noreferrer"
                              className="text-emerald-400 hover:underline flex items-center gap-1 font-mono text-[11px]"
                            >
                              <ExternalLink className="w-3 h-3" />
                              Join Meet
                            </a>
                          ) : (
                            <span className="text-slate-400">{meeting.location || 'Faculty Cabin'}</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              meeting.status === 'Confirmed'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : meeting.status === 'Completed'
                                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                                : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            }`}
                          >
                            {meeting.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 4: ACADEMIC PROGRESS & DEFICIT WATCHLIST
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'watchlist' && (
        <div className="space-y-4">
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between text-xs ${
              isDarkMode
                ? 'bg-rose-950/20 border-rose-900/40 text-rose-200'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              <div>
                <h4 className="font-bold">Automated Academic Deficit Early Warning System</h4>
                <p className="text-[11px] opacity-80 mt-0.5">
                  Flags students whose semester attendance has dropped below the 75% statutory
                  examination threshold or who carry active backlog subjects.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                notify('Counseling summons issued to all flagged students via SMS and institutional email.');
              }}
              type="button"
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shrink-0 shadow-md"
            >
              Issue Group Counseling Call
            </button>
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
                  <th className="py-3 px-4">Department / Sem</th>
                  <th className="py-3 px-4">Attendance</th>
                  <th className="py-3 px-4">CGPA</th>
                  <th className="py-3 px-4">Backlogs</th>
                  <th className="py-3 px-4">Risk Severity</th>
                  <th className="py-3 px-4 text-right">Intervention</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-900/20">
                {menteesEnriched
                  .filter((m) => m.risk !== 'NORMAL')
                  .map((m) => (
                    <tr
                      key={m.studentId}
                      className={isDarkMode ? 'hover:bg-emerald-950/20 text-slate-200' : 'hover:bg-slate-50 text-slate-800'}
                    >
                      <td className="py-3 px-4 font-semibold">
                        <div>{m.studentName}</div>
                        <span className="font-mono text-[10px] text-slate-400">{m.studentRoll}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        <div>{m.department}</div>
                        <span className="text-[10px] text-slate-400">Sem {m.semester}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-rose-400">{m.attendance}%</span>
                        <span className="text-[10px] text-rose-400/80 block">Deficit: {75 - m.attendance}%</span>
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold">{m.cgpa}</td>
                      <td className="py-3 px-4 font-mono font-bold text-rose-400">{m.backlogs}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            m.risk === 'CRITICAL'
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          }`}
                        >
                          {m.risk}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenChat(m.studentId)}
                          type="button"
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30"
                        >
                          Chat
                        </button>
                        <button
                          onClick={() => handleOpenNoteModal(m.studentId)}
                          type="button"
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/30"
                        >
                          Log Note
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
          TAB 5: CONFIDENTIAL MENTOR NOTES (STRICTLY RESTRICTED)
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'notes' && (
        <div className="space-y-4">
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between text-xs ${
              isDarkMode
                ? 'bg-amber-950/20 border-amber-800/40 text-amber-200'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <h4 className="font-bold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  Privileged & Confidential Mentorship Records
                </h4>
                <p className="text-[11px] opacity-80 mt-0.5">
                  Strictly restricted to faculty mentors and the Dean of Student Affairs. These
                  observations are NEVER accessible or visible within the Student Portal.
                </p>
              </div>
            </div>
            <button
              onClick={() => handleOpenNoteModal()}
              type="button"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shrink-0 shadow-md"
            >
              Add New Private Note
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {confidentialNotes.map((note) => (
              <div
                key={note.id}
                className={`p-5 rounded-2xl border space-y-3 ${
                  isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3 border-b border-emerald-900/20 pb-3">
                  <div>
                    <h4 className="text-sm font-bold text-white">{note.studentName}</h4>
                    <span className="text-[11px] text-slate-400">
                      ID: {note.studentId} • Recorded by Mentor
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {note.category}
                  </span>
                </div>

                <p className="text-xs text-slate-200 leading-relaxed">{note.content}</p>

                {note.concerns && note.concerns.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {note.concerns.map((c: string, i: number) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded text-[10px] font-medium bg-rose-500/10 text-rose-300 border border-rose-500/20"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-emerald-900/20">
                  <span>Logged: {new Date(note.recordedAt || note.createdAt || Date.now()).toLocaleDateString()}</span>
                  <span className="font-mono text-emerald-400 text-[10px]">
                    STATUS: RESTRICTED
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 6: FOLLOW-UP TASKS & ACTION ITEMS
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Assigned Student Action Items</h3>
              <p className="text-xs text-slate-400">
                Action goals sync directly to the student's Mentorship Portal under "My Progress".
              </p>
            </div>
            <button
              onClick={() => setIsGoalModalOpen(true)}
              type="button"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Assign New Action Item</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {goals.map((goal) => (
              <div
                key={goal.id}
                className={`p-5 rounded-2xl border space-y-3 ${
                  isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {goal.category}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-1.5">{goal.title}</h4>
                    <p className="text-xs text-slate-300 mt-1">{goal.description}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      goal.priority === 'High'
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {goal.priority}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Student Completion:</span>
                    <span className="font-mono font-bold text-emerald-400">{goal.progress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-emerald-900/20">
                  <span>Target Date: {goal.targetDate}</span>
                  <span className="font-bold text-white">Status: {goal.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 7: REPORTS & ACCREDITATION (NAAC/NBA)
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div
            className={`p-6 rounded-3xl border ${
              isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-900/30 pb-5">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Faculty Mentorship Annual Audit Report (NAAC / NBA Criterion 2.5)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Comprehensive record of student-mentor interactions, remediation metrics, and
                  academic progression for university compliance.
                </p>
              </div>
              <button
                onClick={() => {
                  window.print();
                }}
                type="button"
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md transition-all"
              >
                <Printer className="w-4 h-4" />
                <span>Print Compliance Report</span>
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-6 text-xs">
              <div
                className={`p-4 rounded-xl border ${
                  isDarkMode ? 'bg-[#08130e] border-emerald-900/20' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <span className="text-slate-400 block">Total Counseling Hours</span>
                <span className="text-xl font-black text-white mt-1 block">48.5 Hours</span>
              </div>
              <div
                className={`p-4 rounded-xl border ${
                  isDarkMode ? 'bg-[#08130e] border-emerald-900/20' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <span className="text-slate-400 block">Meetings Documented</span>
                <span className="text-xl font-black text-white mt-1 block">{meetings.length} Sessions</span>
              </div>
              <div
                className={`p-4 rounded-xl border ${
                  isDarkMode ? 'bg-[#08130e] border-emerald-900/20' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <span className="text-slate-400 block">Remedial Interventions</span>
                <span className="text-xl font-black text-emerald-400 mt-1 block">6 Students</span>
              </div>
              <div
                className={`p-4 rounded-xl border ${
                  isDarkMode ? 'bg-[#08130e] border-emerald-900/20' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <span className="text-slate-400 block">Audit Status</span>
                <span className="text-xl font-black text-emerald-300 mt-1 block">NAAC A++ Verified</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL 1: ADD CONFIDENTIAL MENTOR NOTE
      ══════════════════════════════════════════════════════════════════════ */}
      {isNoteModalOpen && (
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
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold text-white">Record Confidential Faculty Note</h3>
              </div>
              <button
                onClick={() => setIsNoteModalOpen(false)}
                type="button"
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveConfidentialNote} className="p-6 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Select Mentee</label>
                <select
                  value={newNoteForm.studentId}
                  onChange={(e) => setNewNoteForm({ ...newNoteForm, studentId: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  {menteesEnriched.map((m) => (
                    <option key={m.studentId} value={m.studentId}>
                      {m.studentName} ({m.studentRoll})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Observation Category</label>
                <select
                  value={newNoteForm.category}
                  onChange={(e) =>
                    setNewNoteForm({ ...newNoteForm, category: e.target.value as any })
                  }
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  <option value="Academic">Academic Progression</option>
                  <option value="Personal">Personal & Emotional Health</option>
                  <option value="Attendance">Attendance Deficit</option>
                  <option value="Behavioral">Behavioral Observation</option>
                  <option value="Career">Career & Placement Advising</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Detailed Observation & Remarks</label>
                <textarea
                  rows={4}
                  required
                  value={newNoteForm.content}
                  onChange={(e) => setNewNoteForm({ ...newNoteForm, content: e.target.value })}
                  placeholder="Record confidential notes, root cause of academic struggle, family situation, or counseling observations..."
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white placeholder-slate-500'
                      : 'bg-white border-slate-300 placeholder-slate-400'
                  }`}
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="reqIntervention"
                  checked={newNoteForm.interventionRequired}
                  onChange={(e) =>
                    setNewNoteForm({ ...newNoteForm, interventionRequired: e.target.checked })
                  }
                  className="rounded text-emerald-500 focus:ring-emerald-500"
                />
                <label htmlFor="reqIntervention" className="text-slate-300 font-medium cursor-pointer">
                  Flag for Dean / HOD Remedial Intervention
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-emerald-900/30">
                <button
                  type="button"
                  onClick={() => setIsNoteModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
                >
                  Save Secure Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL 2: ASSIGN FOLLOW-UP GOAL
      ══════════════════════════════════════════════════════════════════════ */}
      {isGoalModalOpen && (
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
              <h3 className="text-sm font-bold text-white">Assign Mentee Follow-up Goal</h3>
              <button
                onClick={() => setIsGoalModalOpen(false)}
                type="button"
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGoal} className="p-6 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Assign To Mentee</label>
                <select
                  value={newGoalForm.studentId}
                  onChange={(e) => setNewGoalForm({ ...newGoalForm, studentId: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  {menteesEnriched.map((m) => (
                    <option key={m.studentId} value={m.studentId}>
                      {m.studentName} ({m.studentRoll})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Goal / Action Item Title</label>
                <input
                  type="text"
                  required
                  value={newGoalForm.title}
                  onChange={(e) => setNewGoalForm({ ...newGoalForm, title: e.target.value })}
                  placeholder="e.g. Complete remedial lab tutorials by next Friday"
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Description & Instructions</label>
                <textarea
                  rows={3}
                  value={newGoalForm.description}
                  onChange={(e) => setNewGoalForm({ ...newGoalForm, description: e.target.value })}
                  placeholder="Detail the expected deliverables..."
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Priority</label>
                  <select
                    value={newGoalForm.priority}
                    onChange={(e) =>
                      setNewGoalForm({ ...newGoalForm, priority: e.target.value as any })
                    }
                    className={`w-full px-3 py-2 rounded-xl border ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Target Date</label>
                  <input
                    type="date"
                    required
                    value={newGoalForm.targetDate}
                    onChange={(e) => setNewGoalForm({ ...newGoalForm, targetDate: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-emerald-900/30">
                <button
                  type="button"
                  onClick={() => setIsGoalModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
                >
                  Assign Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL 3: RESPOND TO MEETING REQUEST
      ══════════════════════════════════════════════════════════════════════ */}
      {isMeetingRespondModalOpen && selectedMeeting && (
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
                Respond to Meeting: {selectedMeeting.studentName}
              </h3>
              <button
                onClick={() => setIsMeetingRespondModalOpen(false)}
                type="button"
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMeetingResponse} className="p-6 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Decision</label>
                <select
                  value={respondForm.status}
                  onChange={(e) =>
                    setRespondForm({ ...respondForm, status: e.target.value as any })
                  }
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  <option value="Confirmed">Confirm Appointment</option>
                  <option value="Rescheduled">Reschedule Slot</option>
                  <option value="Declined">Decline Request</option>
                </select>
              </div>

              {respondForm.status === 'Confirmed' && (
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Virtual Meeting URL / Room</label>
                  <input
                    type="text"
                    value={respondForm.meetingLink}
                    onChange={(e) => setRespondForm({ ...respondForm, meetingLink: e.target.value })}
                    placeholder="https://meet.google.com/..."
                    className={`w-full px-3 py-2 rounded-xl border ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Mentor Remarks to Student</label>
                <textarea
                  rows={3}
                  value={respondForm.mentorNotes}
                  onChange={(e) => setRespondForm({ ...respondForm, mentorNotes: e.target.value })}
                  placeholder="Provide preparation instructions or reason if rescheduling..."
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
                  onClick={() => setIsMeetingRespondModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
                >
                  Submit Response
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
