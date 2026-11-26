import React, { useState, useEffect, useCallback } from 'react';
import {
  User,
  MessageSquare,
  Calendar,
  BookOpen,
  TrendingUp,
  Award,
  History,
  AlertTriangle,
  Clock,
  Sparkles,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Star,
  ExternalLink,
  Plus,
  Send,
  ShieldCheck,
  ChevronRight,
  Filter
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { mentorshipService } from '@/services/mentorshipService';
import {
  MentorshipAssignment,
  MentorshipMeeting,
  MentorshipGoal,
  StudentSessionFeedback,
  MentorshipEscalation,
  MeetingMode,
  GoalCategory,
  EscalationCategory,
  EscalationPriority,
} from '@/types/mentorship.types';
import { MentorshipChatView } from '../mentorship/MentorshipChatView';

export function StudentMentorship() {
  const { profile } = useAuth();
  const { notify } = useToast();

  const studentId = profile?.id || 'SC20260001';
  const studentName = profile?.full_name || 'Saiteja Ginne';
  const studentRoll = profile?.student_data?.rollNo || '23011A0501';

  // Active Tab
  const [activeTab, setActiveTab] = useState<
    | 'mentor'
    | 'chat'
    | 'schedule'
    | 'guidance'
    | 'progress'
    | 'feedback'
    | 'history'
    | 'support'
  >('mentor');

  // Service State
  const [assignment, setAssignment] = useState<MentorshipAssignment | null>(null);
  const [meetings, setMeetings] = useState<MentorshipMeeting[]>([]);
  const [goals, setGoals] = useState<MentorshipGoal[]>([]);
  const [feedbacks, setFeedbacks] = useState<StudentSessionFeedback[]>([]);
  const [escalations, setEscalations] = useState<MentorshipEscalation[]>([]);

  // Meeting Request Form State
  const [reqDate, setReqDate] = useState('2026-11-20');
  const [reqSlot, setReqSlot] = useState('03:30 PM - 04:00 PM');
  const [reqMode, setReqMode] = useState<MeetingMode>('In-Person (Cabin)');
  const [reqPurpose, setReqPurpose] = useState('');
  const [isSubmittingMeeting, setIsSubmittingMeeting] = useState(false);

  // Student Feedback Form State
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackCategory, setFeedbackCategory] = useState('Career Roadmap & Placement Preparation');
  const [feedbackComments, setFeedbackComments] = useState('');
  const [isAnonymousFeedback, setIsAnonymousFeedback] = useState(false);

  // Escalation Form State
  const [escCategory, setEscCategory] = useState<EscalationCategory>('Mentor Unavailability / No Response');
  const [escPriority, setEscPriority] = useState<EscalationPriority>('Medium');
  const [escAuthority, setEscAuthority] = useState<'Department Coordinator' | 'Head of Department (HOD)' | 'Dean of Student Welfare'>('Head of Department (HOD)');
  const [escDescription, setEscDescription] = useState('');

  const loadData = useCallback(() => {
    const asn = mentorshipService.getAssignmentForStudent(studentId);
    setAssignment(asn);
    const mtg = mentorshipService.getMeetings(studentId, 'student');
    setMeetings(mtg);
    const g = mentorshipService.getGoals(studentId);
    setGoals(g);
    const fb = mentorshipService.getFeedbacks(studentId);
    setFeedbacks(fb);
    const esc = mentorshipService.getEscalations({ studentId });
    setEscalations(esc);
  }, [studentId]);

  useEffect(() => {
    loadData();
    const unsubscribe = mentorshipService.subscribe(() => {
      loadData();
    });
    return () => unsubscribe();
  }, [loadData]);

  const handleRequestMeetingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignment) return;
    if (!reqPurpose.trim()) {
      notify('Please enter the purpose or discussion topics for the counseling meeting.');
      return;
    }

    setIsSubmittingMeeting(true);
    try {
      mentorshipService.requestMeeting({
        studentId,
        studentName,
        studentRoll,
        mentorId: assignment.mentorId,
        mentorName: assignment.mentorName,
        meetingDate: reqDate,
        timeSlot: reqSlot,
        mode: reqMode,
        locationOrUrl: reqMode === 'In-Person (Cabin)' ? assignment.mentorCabin : 'https://meet.google.com/uni-mentor-counseling',
        purpose: reqPurpose.trim(),
      });

      notify(`Appointment request for ${reqDate} (${reqSlot}) sent to ${assignment.mentorName}`);
      setReqPurpose('');
      setActiveTab('history');
    } catch (err: any) {
      notify(err.message || 'Unable to book meeting slot. Please check for scheduling conflicts.');
    } finally {
      setIsSubmittingMeeting(false);
    }
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignment) return;
    if (!feedbackComments.trim()) {
      notify('Please provide brief comments regarding the mentorship session.');
      return;
    }

    mentorshipService.submitFeedback({
      meetingId: meetings[0]?.id || 'MTG-SESSION',
      studentId,
      mentorId: assignment.mentorId,
      rating: feedbackRating,
      helpfulnessCategory: feedbackCategory,
      feedbackText: feedbackComments.trim(),
      isAnonymous: isAnonymousFeedback,
    });

    notify('Thank you! Your mentorship session feedback has been submitted.');
    setFeedbackComments('');
  };

  const handleEscalationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignment) return;
    if (!escDescription.trim()) {
      notify('Please provide a detailed description of your mentorship grievance.');
      return;
    }

    mentorshipService.submitEscalation({
      studentId,
      studentName,
      studentRoll,
      department: assignment.department,
      mentorId: assignment.mentorId,
      mentorName: assignment.mentorName,
      category: escCategory,
      priority: escPriority,
      description: escDescription.trim(),
      escalatedTo: escAuthority,
    });

    notify(`Grievance ticket created and escalated to ${escAuthority}. Tracking ID issued.`);
    setEscDescription('');
  };

  const mentorName = assignment?.mentorName || 'Dr. K. Srinivas Rao';
  const mentorEmail = assignment?.mentorEmail || 'hod.cse@smartcampus.edu';
  const mentorCabin = assignment?.mentorCabin || 'Tech Block 3, Room 312';
  const mentorDesignation = assignment?.mentorDesignation || 'HOD & Professor of Computer Science';

  return (
    <div className="space-y-6">
      {/* Top Banner & Assigned Mentor Hero Card */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-emerald-500/30 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative">
          <div className="flex items-start space-x-4 md:space-x-5">
            <div className="relative">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white font-extrabold text-2xl shadow-xl shadow-emerald-950/60 border border-emerald-400/30">
                {mentorName.charAt(0)}
              </div>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-400 border-2 border-slate-950 rounded-full shadow" />
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-emerald-400 px-2.5 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/30">
                  Assigned Faculty Mentor
                </span>
                <span className="text-xs font-mono text-slate-400">
                  ID: {assignment?.mentorId || 'FAC-1001'}
                </span>
              </div>

              <h2 className="text-xl md:text-2xl font-bold text-slate-100 mt-1">
                {mentorName}
              </h2>
              <p className="text-xs md:text-sm text-slate-300">
                {mentorDesignation} • {assignment?.department || 'Computer Science & Engineering'}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-2.5">
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Cabin: {mentorCabin}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Mail className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{mentorEmail}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Next: {assignment?.nextMeetingDate || 'Nov 18 at 03:30 PM'}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto shrink-0">
            <button
              onClick={() => setActiveTab('chat')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center space-x-2 shadow-lg shadow-emerald-950 transition-all"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Chat with Mentor</span>
            </button>
            <button
              onClick={() => setActiveTab('schedule')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center space-x-2 transition-colors"
            >
              <Calendar className="w-4 h-4 text-emerald-400" />
              <span>Request Meeting</span>
            </button>
          </div>
        </div>
      </div>

      {/* 8-Section Navigation Tabs */}
      <div className="flex items-center space-x-1 border-b border-slate-800/80 overflow-x-auto pb-2 text-xs font-semibold scrollbar-none">
        <button
          onClick={() => setActiveTab('mentor')}
          className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'mentor'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>My Mentor</span>
        </button>

        <button
          onClick={() => setActiveTab('chat')}
          className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'chat'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Chat with Mentor</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </button>

        <button
          onClick={() => setActiveTab('schedule')}
          className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'schedule'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Request a Meeting</span>
        </button>

        <button
          onClick={() => setActiveTab('guidance')}
          className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'guidance'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Academic Guidance</span>
        </button>

        <button
          onClick={() => setActiveTab('progress')}
          className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'progress'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>My Progress</span>
        </button>

        <button
          onClick={() => setActiveTab('feedback')}
          className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'feedback'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Mentor Feedback</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'history'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Meeting History ({meetings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('support')}
          className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap flex items-center space-x-1.5 ${
            activeTab === 'support'
              ? 'bg-rose-600 text-white shadow-md'
              : 'text-slate-400 hover:text-rose-400 hover:bg-slate-800/60'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Escalations & Support</span>
        </button>
      </div>

      {/* 1. MY MENTOR PROFILE 360 */}
      {activeTab === 'mentor' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-5 lg:col-span-1 shadow-lg">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Mentor Credentials & Office Hours</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-400 block mb-0.5">Designation & Department</span>
                <span className="font-semibold text-slate-200">{mentorDesignation}</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-400 block mb-0.5">Office Counseling Hours</span>
                <span className="font-semibold text-emerald-400">Mon, Wed, Fri (03:00 PM - 05:00 PM)</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-400 block mb-0.5">Faculty Cabin / Office</span>
                <span className="font-semibold text-slate-200">{mentorCabin}</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-400 block mb-0.5">Institutional Email</span>
                <span className="font-mono text-cyan-300">{mentorEmail}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setActiveTab('schedule')}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-bold text-xs shadow-md"
              >
                Book 1-on-1 Consultation
              </button>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-5 lg:col-span-2 shadow-lg">
            <h3 className="text-sm font-bold text-slate-100 flex items-center justify-between">
              <span>Mentorship Agreement & Academic Standing</span>
              <span className="px-2.5 py-0.5 text-xs font-mono rounded bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                Active Tier-1 Status
              </span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800">
                <span className="text-slate-400 block">Overall Attendance</span>
                <span className="text-xl font-black text-emerald-400 mt-1 block">81.7%</span>
                <span className="text-[11px] text-slate-500">Above 75% statutory bar</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800">
                <span className="text-slate-400 block">Current Cumulative GPA</span>
                <span className="text-xl font-black text-cyan-400 mt-1 block">8.92 / 10.0</span>
                <span className="text-[11px] text-slate-500">Top 5% Departmental Merit</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800">
                <span className="text-slate-400 block">Active Goals Tracked</span>
                <span className="text-xl font-black text-amber-400 mt-1 block">{goals.length} Goals</span>
                <span className="text-[11px] text-slate-500">Milestone evaluations ongoing</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs space-y-2">
              <div className="flex items-center space-x-2 text-emerald-400 font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Mentorship Objectives for Semester 6</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                Regular counseling covers semester coursework synchronization, CIE continuous internal evaluation, tier-1 software engineering placement preparedness, mini-project reviews, and research publications.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. CHAT WITH MENTOR */}
      {activeTab === 'chat' && (
        <MentorshipChatView
          currentUserId={studentId}
          currentUserName={studentName}
          currentUserRole="student"
          partnerId={assignment?.mentorId || 'FAC-1001'}
          partnerName={mentorName}
          partnerRole="faculty"
          partnerSubtext={`${mentorDesignation} • ${mentorCabin}`}
        />
      )}

      {/* 3. REQUEST A MEETING */}
      {activeTab === 'schedule' && (
        <div className="max-w-2xl mx-auto p-6 md:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-emerald-400" />
              <span>Schedule 1-on-1 Mentorship Appointment</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Select an authorized counseling slot with {mentorName}. Automatic conflict prevention ensures no double booking.
            </p>
          </div>

          <form onSubmit={handleRequestMeetingSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 mb-1.5 font-medium">Preferred Consultation Date</label>
                <input
                  type="date"
                  required
                  value={reqDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setReqDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1.5 font-medium">Available Time Slot</label>
                <select
                  value={reqSlot}
                  onChange={(e) => setReqSlot(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 outline-none focus:border-emerald-500"
                >
                  <option value="03:00 PM - 03:30 PM">03:00 PM - 03:30 PM (Cabin Hours)</option>
                  <option value="03:30 PM - 04:00 PM">03:30 PM - 04:00 PM (Cabin Hours)</option>
                  <option value="04:00 PM - 04:30 PM">04:00 PM - 04:30 PM (Online / Cabin)</option>
                  <option value="04:30 PM - 05:00 PM">04:30 PM - 05:00 PM (Evening Slot)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 mb-1.5 font-medium">Meeting Mode</label>
              <div className="grid grid-cols-2 gap-3">
                <label className={`flex items-center space-x-2 p-3 rounded-xl border cursor-pointer transition-all ${
                  reqMode === 'In-Person (Cabin)' ? 'bg-emerald-950/50 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}>
                  <input
                    type="radio"
                    name="mode"
                    checked={reqMode === 'In-Person (Cabin)'}
                    onChange={() => setReqMode('In-Person (Cabin)')}
                    className="hidden"
                  />
                  <span>🏢 In-Person ({mentorCabin})</span>
                </label>
                <label className={`flex items-center space-x-2 p-3 rounded-xl border cursor-pointer transition-all ${
                  reqMode === 'Online (Google Meet)' ? 'bg-emerald-950/50 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}>
                  <input
                    type="radio"
                    name="mode"
                    checked={reqMode === 'Online (Google Meet)'}
                    onChange={() => setReqMode('Online (Google Meet)')}
                    className="hidden"
                  />
                  <span>💻 Online (Google Meet Link)</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 mb-1.5 font-medium">Meeting Purpose & Agenda Details *</label>
              <textarea
                required
                rows={3}
                placeholder="e.g. Discuss Phase 2 distributed database lab checkpoint, clarify CIE 1 internal marks, and seek guidance for Tier-1 placements..."
                value={reqPurpose}
                onChange={(e) => setReqPurpose(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 outline-none focus:border-emerald-500"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmittingMeeting}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-950 transition-all flex items-center justify-center space-x-2"
              >
                <span>Submit Counseling Appointment Request</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. ACADEMIC GUIDANCE */}
      {activeTab === 'guidance' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span>Recommended Study Pathways & Course Advice</span>
            </h3>
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                <span className="font-bold text-emerald-300 block">CS601: Distributed Systems Project</span>
                <p className="text-slate-400">Implement Raft leader heartbeat consensus and simulate node disconnect scenarios before next week checkpoint.</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                <span className="font-bold text-cyan-300 block">CS602: Transformer Neural Architectures</span>
                <p className="text-slate-400">Review multi-head self-attention mathematical formulation and verify matrix dimensional alignment for Unit 3.</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
                <span className="font-bold text-amber-300 block">Tier-1 Placement Resume Target</span>
                <p className="text-slate-400">Highlight distributed concurrency primitives in ATS resume. Currently scored at 96/100 by institutional analyzer.</p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <Award className="w-4 h-4 text-cyan-400" />
              <span>Remedial Action Items & Milestones</span>
            </h3>
            <div className="space-y-3 text-xs">
              {goals.map((g) => (
                <div key={g.id} className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-bold text-slate-200 block">{g.title}</span>
                      <span className="text-[10px] text-slate-400 font-mono">Target: {g.targetDate}</span>
                    </div>
                    <span className="px-2 py-0.5 text-[9.5px] rounded bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                      {g.status}
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${g.progressPercent}%` }} />
                  </div>
                  {g.mentorRemarks && (
                    <p className="text-[11px] text-emerald-300/80 italic">Mentor Note: "{g.mentorRemarks}"</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. MY PROGRESS & CHARTS */}
      {activeTab === 'progress' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <span className="text-xs text-slate-400">Cumulative GPA</span>
              <div className="text-2xl font-bold text-emerald-400 mt-1">8.92</div>
              <p className="text-[10.5px] text-slate-500 mt-1">Tier-1 Super Dream Eligible</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <span className="text-xs text-slate-400">Total Statutory Attendance</span>
              <div className="text-2xl font-bold text-cyan-400 mt-1">81.7%</div>
              <p className="text-[10.5px] text-slate-500 mt-1">+6.7% above deficit cutoff</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <span className="text-xs text-slate-400">Assignment Completion</span>
              <div className="text-2xl font-bold text-amber-400 mt-1">94.0%</div>
              <p className="text-[10.5px] text-slate-500 mt-1">16 of 17 submitted on time</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <span className="text-xs text-slate-400">Mentorship Status</span>
              <div className="text-2xl font-bold text-purple-400 mt-1">Active</div>
              <p className="text-[10.5px] text-slate-500 mt-1">Regular monthly touchpoints</p>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-100">Learning Goals & Milestone Progress</h3>
            <div className="space-y-4">
              {goals.map((g) => (
                <div key={g.id} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-200">{g.title}</span>
                    <span className="font-mono text-emerald-400 font-bold">{g.progressPercent}%</span>
                  </div>
                  <p className="text-slate-400">{g.description}</p>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full transition-all" style={{ width: `${g.progressPercent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. MENTOR FEEDBACK & STUDENT RATING */}
      {activeTab === 'feedback' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <Award className="w-4 h-4 text-emerald-400" />
              <span>Submit Mentorship Session Feedback</span>
            </h3>
            <p className="text-xs text-slate-400">
              Share your feedback regarding counseling quality, guidance usefulness, and support responsiveness.
            </p>

            <form onSubmit={handleFeedbackSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 mb-1.5 font-medium">Session Rating (1 to 5 Stars)</label>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFeedbackRating(star)}
                      className={`p-2 rounded-xl border transition-all ${
                        feedbackRating >= star
                          ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                          : 'bg-slate-950 text-slate-600 border-slate-800'
                      }`}
                    >
                      <Star className={`w-5 h-5 ${feedbackRating >= star ? 'fill-amber-400' : ''}`} />
                    </button>
                  ))}
                  <span className="text-slate-300 font-bold ml-2">{feedbackRating} / 5 Stars</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1.5 font-medium">Session Discussion Domain</label>
                <select
                  value={feedbackCategory}
                  onChange={(e) => setFeedbackCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 outline-none focus:border-emerald-500"
                >
                  <option>Career Roadmap & Placement Preparation</option>
                  <option>Attendance & Academic Remedial Plan</option>
                  <option>Course Project / Lab Guidance</option>
                  <option>Personal Counseling & Campus Adaptation</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-1.5 font-medium">Your Comments / Suggestions</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Share how the counseling session helped you..."
                  value={feedbackComments}
                  onChange={(e) => setFeedbackComments(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="anon"
                  checked={isAnonymousFeedback}
                  onChange={(e) => setIsAnonymousFeedback(e.target.checked)}
                  className="rounded border-slate-700"
                />
                <label htmlFor="anon" className="text-slate-400 text-xs cursor-pointer">
                  Submit feedback anonymously (name withheld from faculty view)
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
              >
                Submit Feedback
              </button>
            </form>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-100">Past Session Feedbacks ({feedbacks.length})</h3>
            <div className="space-y-3 text-xs">
              {feedbacks.map((f) => (
                <div key={f.id} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-emerald-300">{f.helpfulnessCategory}</span>
                    <span className="flex items-center text-amber-400">
                      <Star className="w-3.5 h-3.5 fill-amber-400 mr-1" />
                      {f.rating} / 5
                    </span>
                  </div>
                  <p className="text-slate-300 italic">"{f.feedbackText}"</p>
                  <span className="text-[10px] text-slate-500 block">
                    Recorded on {new Date(f.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
              {feedbacks.length === 0 && (
                <p className="text-slate-500 text-center py-8">No feedback records found.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 7. MEETING HISTORY */}
      {activeTab === 'history' && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center justify-between">
            <span>Mentorship Sessions & Scheduled Logs</span>
            <span className="text-xs text-slate-400">{meetings.length} Records</span>
          </h3>

          <div className="space-y-3 text-xs">
            {meetings.map((m) => (
              <div
                key={m.id}
                className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-200 text-sm">{m.purpose}</span>
                    <div className="flex items-center space-x-3 text-slate-400 mt-1">
                      <span>{m.meetingDate} • {m.timeSlot}</span>
                      <span>•</span>
                      <span>{m.mode}</span>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full font-bold text-[10px] font-mono self-start sm:self-auto uppercase border ${
                      m.status === 'Confirmed'
                        ? 'bg-emerald-950 text-emerald-400 border-emerald-500/40'
                        : m.status === 'Completed'
                        ? 'bg-cyan-950 text-cyan-400 border-cyan-500/40'
                        : m.status === 'Rejected'
                        ? 'bg-rose-950 text-rose-400 border-rose-500/40'
                        : 'bg-amber-950 text-amber-400 border-amber-500/40'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>

                {m.notes && (
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
                    <strong className="text-emerald-400 block mb-0.5">Faculty Notes:</strong>
                    {m.notes}
                  </div>
                )}

                {m.actionItems && m.actionItems.length > 0 && (
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                    <strong className="text-cyan-400 block">Agreed Action Items:</strong>
                    <ul className="list-disc list-inside text-slate-300">
                      {m.actionItems.map((act, i) => (
                        <li key={i}>{act}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}

            {meetings.length === 0 && (
              <p className="text-center py-8 text-slate-500">No meeting history recorded yet.</p>
            )}
          </div>
        </div>
      )}

      {/* 8. SUPPORT REQUESTS & ESCALATIONS */}
      {activeTab === 'support' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>Raise Mentorship Grievance or Escalation</span>
            </h3>
            <p className="text-xs text-slate-400">
              If your assigned mentor is unreachable or if you have an academic grievance that requires higher-level intervention, submit an official escalation ticket.
            </p>

            <form onSubmit={handleEscalationSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 mb-1 font-medium">Concern Category</label>
                <select
                  value={escCategory}
                  onChange={(e) => setEscCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 outline-none focus:border-rose-500"
                >
                  <option value="Mentor Unavailability / No Response">Mentor Unavailability / No Response</option>
                  <option value="Academic Evaluation Dispute">Academic Evaluation Dispute</option>
                  <option value="Biased Conduct / Harassment">Biased Conduct / Harassment</option>
                  <option value="Course Add/Drop Mentorship Deadlock">Course Add/Drop Mentorship Deadlock</option>
                  <option value="General Mentorship Grievance">General Mentorship Grievance</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Priority Level</label>
                  <select
                    value={escPriority}
                    onChange={(e) => setEscPriority(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 outline-none focus:border-rose-500"
                  >
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                    <option value="Critical">Critical Priority</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Escalate Directly To</label>
                  <select
                    value={escAuthority}
                    onChange={(e) => setEscAuthority(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 outline-none focus:border-rose-500"
                  >
                    <option value="Head of Department (HOD)">Head of Department (HOD)</option>
                    <option value="Department Coordinator">Department Coordinator</option>
                    <option value="Dean of Student Welfare">Dean of Student Welfare</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">Detailed Grievance Description *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe the issue, dates, past communication attempts, and requested redressal..."
                  value={escDescription}
                  onChange={(e) => setEscDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 outline-none focus:border-rose-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition-colors"
              >
                Submit Grievance Ticket
              </button>
            </form>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-100">Active Grievance Tickets ({escalations.length})</h3>
            <div className="space-y-3 text-xs">
              {escalations.map((esc) => (
                <div key={esc.id} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-rose-400">{esc.category}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 font-mono">
                      {esc.status}
                    </span>
                  </div>
                  <p className="text-slate-300">{esc.description}</p>
                  <div className="text-[10px] text-slate-500 flex justify-between">
                    <span>Target: {esc.escalatedTo}</span>
                    <span>Created: {new Date(esc.createdAt).toLocaleDateString()}</span>
                  </div>
                  {esc.resolutionRemarks && (
                    <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300">
                      <strong>Resolution:</strong> {esc.resolutionRemarks}
                    </div>
                  )}
                </div>
              ))}
              {escalations.length === 0 && (
                <p className="text-slate-500 text-center py-8">No active escalation tickets.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
