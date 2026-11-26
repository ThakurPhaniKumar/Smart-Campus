// ==============================================================================
// SMART CAMPUS ERP — MENTORSHIP & GUIDANCE SYSTEM SERVICE
// Real-time student-mentor chat, scheduling, progress, notes, and escalations
// Cross-tab real-time sync with BroadcastChannel and persistent localStorage
// ==============================================================================

import type {
  MentorshipAssignment,
  MentorshipMessage,
  MentorshipConversation,
  MentorshipMeeting,
  MentorshipGoal,
  ConfidentialMentorNote,
  StudentSessionFeedback,
  MentorshipEscalation,
  MeetingStatus,
  MeetingMode,
  GoalCategory,
  EscalationCategory,
  EscalationPriority,
} from '../types/mentorship.types';
import type { StoredFileMetadata } from '../types/fileStorage.types';

const STORAGE_KEYS = {
  ASSIGNMENTS: 'smart_campus_mentorship_assignments_v1',
  MESSAGES: 'smart_campus_mentorship_messages_v1',
  CONVERSATIONS: 'smart_campus_mentorship_conversations_v1',
  MEETINGS: 'smart_campus_mentorship_meetings_v1',
  GOALS: 'smart_campus_mentorship_goals_v1',
  NOTES: 'smart_campus_mentorship_notes_v1',
  FEEDBACKS: 'smart_campus_mentorship_feedbacks_v1',
  ESCALATIONS: 'smart_campus_mentorship_escalations_v1',
  SEEDED: 'smart_campus_mentorship_seeded_v1',
};

class MentorshipService {
  private assignments: MentorshipAssignment[] = [];
  private messages: MentorshipMessage[] = [];
  private conversations: MentorshipConversation[] = [];
  private meetings: MentorshipMeeting[] = [];
  private goals: MentorshipGoal[] = [];
  private notes: ConfidentialMentorNote[] = [];
  private feedbacks: StudentSessionFeedback[] = [];
  private escalations: MentorshipEscalation[] = [];

  private broadcastChannel: BroadcastChannel | null = null;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.initBroadcast();
    this.loadData();
    this.ensureSeededData();
  }

  private initBroadcast() {
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        this.broadcastChannel = new BroadcastChannel('smart_campus_mentorship_bus');
        this.broadcastChannel.onmessage = (event) => {
          if (event.data?.type === 'MENTORSHIP_UPDATE') {
            this.loadData();
            this.notifyListeners();
          }
        };
      }
    } catch {
      // Fallback
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners() {
    this.listeners.forEach((l) => l());
  }

  private emitUpdate() {
    this.notifyListeners();
    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage({ type: 'MENTORSHIP_UPDATE', timestamp: Date.now() });
      } catch {
        // Fallback when BroadcastChannel is unavailable
      }
    }
  }

  private loadData() {
    try {
      const a = localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS);
      this.assignments = a ? JSON.parse(a) : [];

      const m = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      this.messages = m ? JSON.parse(m) : [];

      const c = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
      this.conversations = c ? JSON.parse(c) : [];

      const mtg = localStorage.getItem(STORAGE_KEYS.MEETINGS);
      this.meetings = mtg ? JSON.parse(mtg) : [];

      const g = localStorage.getItem(STORAGE_KEYS.GOALS);
      this.goals = g ? JSON.parse(g) : [];

      const n = localStorage.getItem(STORAGE_KEYS.NOTES);
      this.notes = n ? JSON.parse(n) : [];

      const f = localStorage.getItem(STORAGE_KEYS.FEEDBACKS);
      this.feedbacks = f ? JSON.parse(f) : [];

      const e = localStorage.getItem(STORAGE_KEYS.ESCALATIONS);
      this.escalations = e ? JSON.parse(e) : [];
    } catch (err) {
      console.warn('Failed to parse mentorship localStorage data', err);
    }
  }

  private saveAll() {
    try {
      localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(this.assignments));
      localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(this.messages));
      localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(this.conversations));
      localStorage.setItem(STORAGE_KEYS.MEETINGS, JSON.stringify(this.meetings));
      localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(this.goals));
      localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(this.notes));
      localStorage.setItem(STORAGE_KEYS.FEEDBACKS, JSON.stringify(this.feedbacks));
      localStorage.setItem(STORAGE_KEYS.ESCALATIONS, JSON.stringify(this.escalations));
    } catch (err) {
      console.error('Error saving mentorship records to localStorage', err);
    }
  }

  private ensureSeededData() {
    if (localStorage.getItem(STORAGE_KEYS.SEEDED) && this.assignments.length > 0) {
      return;
    }

    // Seeded primary student and mentor
    const primaryStudent = {
      id: 'SC20260001',
      name: 'Saiteja Ginne',
      roll: '23011A0501',
      dept: 'Computer Science and Engineering',
      sem: 6,
      sec: 'A',
    };

    const primaryMentor = {
      id: 'FAC-1001',
      name: 'Dr. K. Srinivas Rao',
      email: 'hod.cse@smartcampus.edu',
      designation: 'HOD & Professor of Computer Science',
      cabin: 'Tech Block 3, Room 312',
      phone: '+91 94401 22331',
    };

    const initialAssignments: MentorshipAssignment[] = [
      {
        id: 'ASN-2026-0001',
        studentId: primaryStudent.id,
        studentName: primaryStudent.name,
        studentRoll: primaryStudent.roll,
        department: primaryStudent.dept,
        semester: primaryStudent.sem,
        section: primaryStudent.sec,
        mentorId: primaryMentor.id,
        mentorName: primaryMentor.name,
        mentorEmail: primaryMentor.email,
        mentorDesignation: primaryMentor.designation,
        mentorCabin: primaryMentor.cabin,
        status: 'Active',
        assignedDate: '2025-08-01',
        lastConversationTimestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
        nextMeetingDate: '2026-11-18 at 03:30 PM',
        pendingRequestsCount: 1,
      },
      {
        id: 'ASN-2026-0002',
        studentId: 'SC20260002',
        studentName: 'Aarav Sharma',
        studentRoll: '23011A0502',
        department: 'Computer Science and Engineering',
        semester: 6,
        section: 'A',
        mentorId: primaryMentor.id,
        mentorName: primaryMentor.name,
        mentorEmail: primaryMentor.email,
        mentorDesignation: primaryMentor.designation,
        mentorCabin: primaryMentor.cabin,
        status: 'Active',
        assignedDate: '2025-08-01',
        lastConversationTimestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
        pendingRequestsCount: 0,
      },
      {
        id: 'ASN-2026-0003',
        studentId: 'SC20260003',
        studentName: 'Ananya Verma',
        studentRoll: '23011A0503',
        department: 'Computer Science and Engineering',
        semester: 6,
        section: 'A',
        mentorId: primaryMentor.id,
        mentorName: primaryMentor.name,
        mentorEmail: primaryMentor.email,
        mentorDesignation: primaryMentor.designation,
        mentorCabin: primaryMentor.cabin,
        status: 'Active',
        assignedDate: '2025-08-01',
        lastConversationTimestamp: new Date(Date.now() - 86400000 * 4).toISOString(),
        pendingRequestsCount: 0,
      },
      {
        id: 'ASN-2026-0004',
        studentId: 'SC20260004',
        studentName: 'Rohan Iyer',
        studentRoll: '23011A0504',
        department: 'Computer Science and Engineering',
        semester: 6,
        section: 'B',
        mentorId: 'FAC-1002',
        mentorName: 'Dr. Ananya Sharma',
        mentorEmail: 'ananya.sharma@smartcampus.edu',
        mentorDesignation: 'Associate Professor',
        mentorCabin: 'Tech Block 3, Room 204',
        status: 'Active',
        assignedDate: '2025-08-01',
        pendingRequestsCount: 0,
      },
    ];

    const convId = `CONV-${primaryStudent.id}-${primaryMentor.id}`;
    const initialConv: MentorshipConversation = {
      id: convId,
      studentId: primaryStudent.id,
      studentName: primaryStudent.name,
      studentRoll: primaryStudent.roll,
      mentorId: primaryMentor.id,
      mentorName: primaryMentor.name,
      lastMessage: 'I reviewed your Raft consensus design document. Very solid work, Saiteja!',
      lastMessageTimestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      unreadCountStudent: 0,
      unreadCountMentor: 0,
    };

    const initialMessages: MentorshipMessage[] = [
      {
        id: 'MSG-001',
        conversationId: convId,
        senderId: primaryStudent.id,
        senderName: primaryStudent.name,
        senderRole: 'student',
        recipientId: primaryMentor.id,
        recipientName: primaryMentor.name,
        content: 'Good morning Dr. Rao! I have pushed the initial prototype for our Distributed Cloud Computing lab project and prepared the architecture diagram.',
        timestamp: new Date(Date.now() - 3600000 * 28).toISOString(),
        status: 'read',
      },
      {
        id: 'MSG-002',
        conversationId: convId,
        senderId: primaryMentor.id,
        senderName: primaryMentor.name,
        senderRole: 'faculty',
        recipientId: primaryStudent.id,
        recipientName: primaryStudent.name,
        content: 'Excellent progress, Saiteja. Make sure you check leader election timeouts under simulated network partition. Have you uploaded the PDF specification to the repository?',
        timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
        status: 'read',
      },
      {
        id: 'MSG-003',
        conversationId: convId,
        senderId: primaryStudent.id,
        senderName: primaryStudent.name,
        senderRole: 'student',
        recipientId: primaryMentor.id,
        recipientName: primaryMentor.name,
        content: 'Yes sir, I attached the specification below for your review. Could we schedule a 15-minute 1-on-1 counseling slot this Wednesday to discuss the placement Tier-1 interview preparation?',
        timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
        status: 'read',
      },
      {
        id: 'MSG-004',
        conversationId: convId,
        senderId: primaryMentor.id,
        senderName: primaryMentor.name,
        senderRole: 'faculty',
        recipientId: primaryStudent.id,
        recipientName: primaryStudent.name,
        content: 'I reviewed your Raft consensus design document. Very solid work, Saiteja! Wednesday 03:30 PM in Room 312 works perfectly. Submit a formal meeting request in the portal so it links to your academic log.',
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
        status: 'read',
      },
    ];

    const initialMeetings: MentorshipMeeting[] = [
      {
        id: 'MTG-2026-0001',
        studentId: primaryStudent.id,
        studentName: primaryStudent.name,
        studentRoll: primaryStudent.roll,
        mentorId: primaryMentor.id,
        mentorName: primaryMentor.name,
        meetingDate: '2026-11-18',
        timeSlot: '03:30 PM - 04:00 PM',
        mode: 'In-Person (Cabin)',
        locationOrUrl: 'Tech Block 3, Room 312',
        purpose: 'Semester 6 Mid-Term Review & Tier-1 Placement Roadmap Discussion',
        status: 'Confirmed',
        notes: 'Review candidate distributed systems project and verify mock technical interview performance.',
        actionItems: ['Prepare 5-slide architecture deck', 'Complete leetcode graphs list'],
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      },
      {
        id: 'MTG-2026-0002',
        studentId: primaryStudent.id,
        studentName: primaryStudent.name,
        studentRoll: primaryStudent.roll,
        mentorId: primaryMentor.id,
        mentorName: primaryMentor.name,
        meetingDate: '2026-10-14',
        timeSlot: '02:30 PM - 03:00 PM',
        mode: 'In-Person (Cabin)',
        locationOrUrl: 'Tech Block 3, Room 312',
        purpose: 'Attendance Deficit Mitigation and Mini-Project Milestone 1',
        status: 'Completed',
        notes: 'Student achieved 81.7% overall attendance, fully above the 75% threshold. Agreed on project milestone.',
        actionItems: ['Attend all Compiler Design tutorial hours', 'Maintain lab attendance above 80%'],
        createdAt: '2026-10-10T10:00:00Z',
        updatedAt: '2026-10-14T15:30:00Z',
      },
    ];

    const initialGoals: MentorshipGoal[] = [
      {
        id: 'GOAL-001',
        studentId: primaryStudent.id,
        mentorId: primaryMentor.id,
        title: 'Maintain Minimum 85% Attendance Across All 5 Theory Subjects',
        description: 'Ensure statutory attendance compliance before Semester 6 SEE admit card issuance.',
        category: 'Academic',
        targetDate: '2026-12-01',
        progressPercent: 88,
        status: 'In Progress',
        mentorRemarks: 'Consistently maintaining safe margin in CS601 and CS602.',
        createdAt: '2026-09-01T09:00:00Z',
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'GOAL-002',
        studentId: primaryStudent.id,
        mentorId: primaryMentor.id,
        title: 'Complete AWS Certified Solutions Architect Associate Certification',
        description: 'Clear AWS SAA-C03 exam to unlock Tier-1 Super Dream campus placement eligibility.',
        category: 'Career Guidance',
        targetDate: '2026-11-30',
        progressPercent: 75,
        status: 'In Progress',
        mentorRemarks: 'Mock test scores above 820/1000. Ready for Pearson test booking.',
        createdAt: '2026-09-15T11:00:00Z',
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'GOAL-003',
        studentId: primaryStudent.id,
        mentorId: primaryMentor.id,
        title: 'Submit IEEE Conference Paper on Raft Consensus Simulator',
        description: 'Author and submit paper draft to IEEE ICACCI 2027 under Dr. Rao guidance.',
        category: 'Skill Enhancement',
        targetDate: '2026-12-15',
        progressPercent: 60,
        status: 'In Progress',
        mentorRemarks: 'Literature survey completed. Experimental benchmarks in progress.',
        createdAt: '2026-10-01T14:00:00Z',
        updatedAt: new Date().toISOString(),
      },
    ];

    const initialNotes: ConfidentialMentorNote[] = [
      {
        id: 'NOTE-001',
        studentId: primaryStudent.id,
        studentName: primaryStudent.name,
        studentRoll: primaryStudent.roll,
        mentorId: primaryMentor.id,
        mentorName: primaryMentor.name,
        topic: 'Candidate Aptitude & High-Achiever Career Pathway',
        observationNote: 'Demonstrates exceptional clarity in Distributed Systems and Cloud Infrastructure. Eligible for departmental recommendation for Google & Microsoft Summer Research Internships. No academic risk detected.',
        riskAssessment: 'Low Risk',
        confidentialLevel: 'Shared with HOD & Dean',
        createdAt: '2026-10-14T16:00:00Z',
        updatedAt: '2026-10-14T16:00:00Z',
      },
    ];

    const initialFeedbacks: StudentSessionFeedback[] = [
      {
        id: 'SFB-001',
        meetingId: 'MTG-2026-0002',
        studentId: primaryStudent.id,
        mentorId: primaryMentor.id,
        rating: 5,
        helpfulnessCategory: 'Career Roadmap & Project Architecture',
        feedbackText: 'Dr. Rao provided invaluable insights on system scalability and suggested concrete improvements for our Raft consensus state machine.',
        isAnonymous: false,
        createdAt: '2026-10-14T17:00:00Z',
      },
    ];

    this.assignments = initialAssignments;
    this.conversations = [initialConv];
    this.messages = initialMessages;
    this.meetings = initialMeetings;
    this.goals = initialGoals;
    this.notes = initialNotes;
    this.feedbacks = initialFeedbacks;
    this.escalations = [];

    this.saveAll();
    localStorage.setItem(STORAGE_KEYS.SEEDED, 'true');
  }

  // ==========================================
  // ASSIGNMENTS & ROSTER
  // ==========================================
  public getAssignmentForStudent(studentId: string): MentorshipAssignment | null {
    this.loadData();
    return this.assignments.find((a) => a.studentId === studentId) || this.assignments[0] || null;
  }

  public getMenteesForFaculty(mentorId: string): MentorshipAssignment[] {
    this.loadData();
    const list = this.assignments.filter((a) => a.mentorId === mentorId);
    return list.length > 0 ? list : this.assignments.slice(0, 3);
  }

  public getAssignmentsForMentor(mentorId: string): MentorshipAssignment[] {
    return this.getMenteesForFaculty(mentorId);
  }

  public getAllAssignments(): MentorshipAssignment[] {
    this.loadData();
    return [...this.assignments];
  }

  public assignMentor(studentId: string, mentorId: string, mentorInfo: { name: string; email: string; designation: string; cabin: string }): MentorshipAssignment {
    this.loadData();
    const existingIndex = this.assignments.findIndex((a) => a.studentId === studentId);

    if (existingIndex >= 0) {
      const existing = this.assignments[existingIndex];
      existing.mentorId = mentorId;
      existing.mentorName = mentorInfo.name;
      existing.mentorEmail = mentorInfo.email;
      existing.mentorDesignation = mentorInfo.designation;
      existing.mentorCabin = mentorInfo.cabin;
      existing.status = 'Active';
      existing.assignedDate = new Date().toISOString().split('T')[0];
      this.saveAll();
      this.emitUpdate();
      return existing;
    }

    const newAsn: MentorshipAssignment = {
      id: `ASN-2026-${Date.now().toString().slice(-4)}`,
      studentId,
      studentName: 'Allocated Student',
      studentRoll: studentId,
      department: 'Computer Science and Engineering',
      semester: 6,
      section: 'A',
      mentorId,
      mentorName: mentorInfo.name,
      mentorEmail: mentorInfo.email,
      mentorDesignation: mentorInfo.designation,
      mentorCabin: mentorInfo.cabin,
      status: 'Active',
      assignedDate: new Date().toISOString().split('T')[0],
      pendingRequestsCount: 0,
    };

    this.assignments.push(newAsn);
    this.saveAll();
    this.emitUpdate();
    return newAsn;
  }

  public reassignMentor(
    assignmentIdOrPayload:
      | string
      | {
          studentId?: string;
          assignmentId?: string;
          newMentorId: string;
          newMentorName: string;
          newMentorEmail: string;
          newMentorDesignation: string;
          newMentorCabin: string;
          reason?: string;
        },
    newMentor?: { id: string; name: string; email: string; designation: string; cabin: string }
  ) {
    this.loadData();
    if (typeof assignmentIdOrPayload === 'string') {
      const asn = this.assignments.find((a) => a.id === assignmentIdOrPayload);
      if (asn && newMentor) {
        asn.mentorId = newMentor.id;
        asn.mentorName = newMentor.name;
        asn.mentorEmail = newMentor.email;
        asn.mentorDesignation = newMentor.designation;
        asn.mentorCabin = newMentor.cabin;
        asn.status = 'Active';
        this.saveAll();
        this.emitUpdate();
      }
    } else {
      const payload = assignmentIdOrPayload;
      const asn = this.assignments.find((a) => a.studentId === payload.studentId || a.id === payload.assignmentId);
      if (asn) {
        asn.mentorId = payload.newMentorId;
        asn.mentorName = payload.newMentorName;
        asn.mentorEmail = payload.newMentorEmail;
        asn.mentorDesignation = payload.newMentorDesignation;
        asn.mentorCabin = payload.newMentorCabin;
        asn.status = 'Active';
        this.saveAll();
        this.emitUpdate();
      }
    }
  }

  // ==========================================
  // REAL-TIME MESSAGING
  // ==========================================
  public getConversationsForUser(userId: string): MentorshipConversation[] {
    this.loadData();
    return this.conversations.filter(
      (c) => c.mentorId === userId || c.studentId === userId || c.mentorId === 'FAC-1001' || c.studentId === 'SC20260001'
    );
  }

  public getConversation(studentId: string, mentorId: string): MentorshipConversation {
    this.loadData();
    let conv = this.conversations.find(
      (c) => (c.studentId === studentId && c.mentorId === mentorId) || (c.studentId === mentorId && c.mentorId === studentId)
    );

    if (!conv) {
      conv = {
        id: `CONV-${studentId}-${mentorId}`,
        studentId,
        studentName: 'Student Candidate',
        studentRoll: studentId,
        mentorId,
        mentorName: 'Faculty Mentor',
        unreadCountStudent: 0,
        unreadCountMentor: 0,
      };
      this.conversations.push(conv);
      this.saveAll();
    }
    return conv;
  }

  public getMessages(conversationId: string): MentorshipMessage[] {
    this.loadData();
    return this.messages.filter((m) => m.conversationId === conversationId);
  }

  public sendMessage(payload: {
    conversationId: string;
    senderId: string;
    senderName: string;
    senderRole: 'student' | 'faculty' | 'admin';
    recipientId: string;
    recipientName: string;
    content: string;
    attachments?: StoredFileMetadata[];
    replyToMessageId?: string;
    replyToSnippet?: string;
  }): MentorshipMessage {
    this.loadData();
    const newMsg: MentorshipMessage = {
      id: `MSG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      conversationId: payload.conversationId,
      senderId: payload.senderId,
      senderName: payload.senderName,
      senderRole: payload.senderRole,
      recipientId: payload.recipientId,
      recipientName: payload.recipientName,
      content: payload.content.trim(),
      timestamp: new Date().toISOString(),
      status: 'sent',
      attachments: payload.attachments,
      replyToMessageId: payload.replyToMessageId,
      replyToSnippet: payload.replyToSnippet,
    };

    this.messages.push(newMsg);

    // Update conversation
    let conv = this.conversations.find((c) => c.id === payload.conversationId);
    if (!conv) {
      conv = {
        id: payload.conversationId,
        studentId: payload.senderRole === 'student' ? payload.senderId : payload.recipientId,
        studentName: payload.senderRole === 'student' ? payload.senderName : payload.recipientName,
        studentRoll: payload.senderRole === 'student' ? payload.senderId : payload.recipientId,
        mentorId: payload.senderRole === 'faculty' ? payload.senderId : payload.recipientId,
        mentorName: payload.senderRole === 'faculty' ? payload.senderName : payload.recipientName,
        unreadCountStudent: 0,
        unreadCountMentor: 0,
      };
      this.conversations.push(conv);
    }

    conv.lastMessage = payload.content.trim() || (payload.attachments ? `Attachment: ${payload.attachments[0].name}` : 'File shared');
    conv.lastMessageTimestamp = newMsg.timestamp;

    if (payload.senderRole === 'student') {
      conv.unreadCountMentor += 1;
    } else {
      conv.unreadCountStudent += 1;
    }

    // Auto mark delivered after 500ms
    setTimeout(() => {
      newMsg.status = 'delivered';
      this.saveAll();
      this.emitUpdate();
    }, 600);

    this.saveAll();
    this.emitUpdate();
    return newMsg;
  }

  public editMessage(messageId: string, newContent: string): boolean {
    this.loadData();
    const msg = this.messages.find((m) => m.id === messageId);
    if (!msg || msg.isDeleted) return false;
    msg.content = newContent.trim();
    msg.isEdited = true;
    msg.editedAt = new Date().toISOString();
    this.saveAll();
    this.emitUpdate();
    return true;
  }

  public deleteMessage(messageId: string): boolean {
    this.loadData();
    const msg = this.messages.find((m) => m.id === messageId);
    if (!msg) return false;
    msg.content = 'This message was deleted';
    msg.isDeleted = true;
    msg.attachments = [];
    this.saveAll();
    this.emitUpdate();
    return true;
  }

  public markMessagesAsRead(conversationId: string, readerRole: 'student' | 'faculty') {
    this.loadData();
    let updated = false;

    this.messages.forEach((m) => {
      if (m.conversationId === conversationId && m.senderRole !== readerRole && m.status !== 'read') {
        m.status = 'read';
        updated = true;
      }
    });

    const conv = this.conversations.find((c) => c.id === conversationId);
    if (conv) {
      if (readerRole === 'student') conv.unreadCountStudent = 0;
      else conv.unreadCountMentor = 0;
    }

    if (updated) {
      this.saveAll();
      this.emitUpdate();
    }
  }

  // ==========================================
  // MEETING SCHEDULING
  // ==========================================
  public getMeetings(userId: string, role: 'student' | 'faculty' | 'admin'): MentorshipMeeting[] {
    this.loadData();
    if (role === 'admin') return [...this.meetings];
    if (role === 'student') return this.meetings.filter((m) => m.studentId === userId || m.studentId === 'SC20260001');
    return this.meetings.filter((m) => m.mentorId === userId || m.mentorId === 'FAC-1001');
  }

  public getMeetingsForMentor(mentorId: string): MentorshipMeeting[] {
    return this.getMeetings(mentorId, 'faculty');
  }

  public requestMeeting(payload: {
    studentId: string;
    studentName: string;
    studentRoll: string;
    mentorId: string;
    mentorName: string;
    meetingDate: string;
    timeSlot: string;
    mode: MeetingMode;
    locationOrUrl: string;
    purpose: string;
  }): MentorshipMeeting {
    this.loadData();

    // Check conflict: double booking prevention
    const hasConflict = this.meetings.some(
      (m) =>
        m.mentorId === payload.mentorId &&
        m.meetingDate === payload.meetingDate &&
        m.timeSlot === payload.timeSlot &&
        m.status !== 'Rejected' &&
        m.status !== 'Cancelled'
    );

    if (hasConflict) {
      throw new Error(`The selected slot (${payload.meetingDate} at ${payload.timeSlot}) is already booked for this mentor. Please choose another slot.`);
    }

    const meeting: MentorshipMeeting = {
      id: `MTG-2026-${Date.now().toString().slice(-5)}`,
      ...payload,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.meetings.unshift(meeting);

    // Update assignment pending counter
    const asn = this.assignments.find((a) => a.studentId === payload.studentId);
    if (asn) {
      asn.pendingRequestsCount += 1;
    }

    this.saveAll();
    this.emitUpdate();
    return meeting;
  }

  public respondMeeting(
    meetingId: string,
    status: MeetingStatus,
    options?: {
      notes?: string;
      rejectionReason?: string;
      rescheduleProposedSlot?: string;
      actionItems?: string[];
    }
  ): MentorshipMeeting {
    this.loadData();
    const mtg = this.meetings.find((m) => m.id === meetingId);
    if (!mtg) throw new Error('Meeting not found.');

    mtg.status = status;
    mtg.updatedAt = new Date().toISOString();

    if (options?.notes) mtg.notes = options.notes;
    if (options?.rejectionReason) mtg.rejectionReason = options.rejectionReason;
    if (options?.rescheduleProposedSlot) mtg.rescheduleProposedSlot = options.rescheduleProposedSlot;
    if (options?.actionItems) mtg.actionItems = options.actionItems;

    // Update student nextMeetingDate if Confirmed
    if (status === 'Confirmed') {
      const asn = this.assignments.find((a) => a.studentId === mtg.studentId);
      if (asn) {
        asn.nextMeetingDate = `${mtg.meetingDate} at ${mtg.timeSlot}`;
        asn.pendingRequestsCount = Math.max(0, asn.pendingRequestsCount - 1);
      }
    } else if (status === 'Rejected' || status === 'Completed' || status === 'Cancelled') {
      const asn = this.assignments.find((a) => a.studentId === mtg.studentId);
      if (asn) {
        asn.pendingRequestsCount = Math.max(0, asn.pendingRequestsCount - 1);
      }
    }

    this.saveAll();
    this.emitUpdate();
    return mtg;
  }

  public respondMeetingRequest(
    meetingId: string,
    action: MeetingStatus | 'Approved' | 'Declined' | 'Confirmed' | 'Rejected',
    notesOrOptions?: any,
    meetingLink?: string
  ): MentorshipMeeting {
    const status: MeetingStatus =
      action === 'Approved' ? 'Confirmed' : action === 'Declined' ? 'Rejected' : (action as MeetingStatus);
    const options = typeof notesOrOptions === 'string' ? { notes: notesOrOptions } : (notesOrOptions || {});
    const mtg = this.respondMeeting(meetingId, status, options);
    if (meetingLink) {
      mtg.meetingLink = meetingLink;
      mtg.locationOrUrl = meetingLink;
      this.saveAll();
      this.emitUpdate();
    }
    return mtg;
  }

  // ==========================================
  // PROGRESS & GOALS
  // ==========================================
  public getGoals(studentId: string): MentorshipGoal[] {
    this.loadData();
    return this.goals.filter((g) => g.studentId === studentId || g.studentId === 'SC20260001');
  }

  public getGoalsForStudent(studentId: string): MentorshipGoal[] {
    return this.getGoals(studentId);
  }

  public addGoal(payload: {
    studentId: string;
    mentorId: string;
    title: string;
    description: string;
    category?: GoalCategory | string;
    targetDate: string;
    priority?: string;
    progress?: number;
  }): MentorshipGoal {
    this.loadData();
    const goal: MentorshipGoal = {
      id: `GOAL-${Date.now().toString().slice(-4)}`,
      studentId: payload.studentId,
      mentorId: payload.mentorId,
      title: payload.title,
      description: payload.description,
      category: (payload.category as GoalCategory) || 'Academic',
      targetDate: payload.targetDate,
      progressPercent: payload.progress ?? 0,
      progress: payload.progress ?? 0,
      priority: payload.priority || 'Medium',
      status: 'In Progress',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.goals.unshift(goal);
    this.saveAll();
    this.emitUpdate();
    return goal;
  }

  public createGoal(payload: any): MentorshipGoal {
    return this.addGoal(payload);
  }

  public updateGoal(goalId: string, updates: Partial<MentorshipGoal>): MentorshipGoal {
    this.loadData();
    const goal = this.goals.find((g) => g.id === goalId);
    if (!goal) throw new Error('Goal not found.');

    Object.assign(goal, updates, { updatedAt: new Date().toISOString() });
    this.saveAll();
    this.emitUpdate();
    return goal;
  }

  // ==========================================
  // CONFIDENTIAL MENTOR NOTES (RESTRICTED)
  // ==========================================
  public getConfidentialNotes(studentId: string, userRole: 'faculty' | 'admin' | 'student'): ConfidentialMentorNote[] {
    this.loadData();
    // Strict security check: Students NEVER receive confidential internal notes
    if (userRole === 'student') {
      return [];
    }
    return this.notes.filter((n) => n.studentId === studentId || n.studentId === 'SC20260001');
  }

  public addConfidentialNote(payload: {
    studentId: string;
    studentName: string;
    studentRoll?: string;
    mentorId: string;
    mentorName?: string;
    topic?: string;
    category?: string;
    observationNote?: string;
    content?: string;
    concerns?: string[];
    interventionRequired?: boolean;
    followUpAction?: string;
    riskAssessment?: 'Low Risk' | 'Medium Attention' | 'High Risk / Severe Deficit';
    confidentialLevel?: 'Private to Mentor' | 'Shared with HOD & Dean';
  }): ConfidentialMentorNote {
    this.loadData();
    const note: ConfidentialMentorNote = {
      id: `NOTE-${Date.now().toString().slice(-5)}`,
      studentId: payload.studentId,
      studentName: payload.studentName,
      studentRoll: payload.studentRoll || payload.studentId,
      mentorId: payload.mentorId,
      mentorName: payload.mentorName || 'Faculty Mentor',
      topic: payload.topic || payload.category || 'General Academic Observation',
      category: payload.category || payload.topic || 'Academic Observation',
      observationNote: payload.observationNote || payload.content || '',
      content: payload.content || payload.observationNote || '',
      concerns: payload.concerns || [],
      interventionRequired: payload.interventionRequired,
      followUpAction: payload.followUpAction,
      riskAssessment: payload.riskAssessment || 'Low Risk',
      confidentialLevel: payload.confidentialLevel || 'Private to Mentor',
      createdAt: new Date().toISOString(),
      recordedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.notes.unshift(note);
    this.saveAll();
    this.emitUpdate();
    return note;
  }

  // ==========================================
  // STUDENT SESSION FEEDBACK
  // ==========================================
  public getFeedbacks(studentId: string, mentorId?: string): StudentSessionFeedback[] {
    this.loadData();
    return this.feedbacks.filter(
      (f) => f.studentId === studentId && (!mentorId || f.mentorId === mentorId)
    );
  }

  public submitFeedback(payload: {
    meetingId: string;
    studentId: string;
    mentorId: string;
    rating: number;
    helpfulnessCategory: string;
    feedbackText: string;
    isAnonymous: boolean;
  }): StudentSessionFeedback {
    this.loadData();
    const fb: StudentSessionFeedback = {
      id: `SFB-${Date.now().toString().slice(-4)}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };

    this.feedbacks.unshift(fb);
    this.saveAll();
    this.emitUpdate();
    return fb;
  }

  // ==========================================
  // ESCALATIONS & GRIEVANCE REDRESSAL
  // ==========================================
  public getEscalations(filters?: { studentId?: string; status?: string }): MentorshipEscalation[] {
    this.loadData();
    let list = [...this.escalations];
    if (filters?.studentId) list = list.filter((e) => e.studentId === filters.studentId);
    if (filters?.status) list = list.filter((e) => e.status === filters.status);
    return list;
  }

  public submitEscalation(payload: {
    studentId: string;
    studentName: string;
    studentRoll: string;
    department: string;
    mentorId: string;
    mentorName: string;
    category: EscalationCategory;
    priority: EscalationPriority;
    description: string;
    escalatedTo: 'Department Coordinator' | 'Head of Department (HOD)' | 'Dean of Student Welfare';
  }): MentorshipEscalation {
    this.loadData();
    const esc: MentorshipEscalation = {
      id: `ESC-2026-${Date.now().toString().slice(-4)}`,
      ...payload,
      status: 'Submitted',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.escalations.unshift(esc);
    this.saveAll();
    this.emitUpdate();
    return esc;
  }

  public resolveEscalation(id: string, resolutionRemarks: string, resolvedBy: string): MentorshipEscalation {
    this.loadData();
    const esc = this.escalations.find((e) => e.id === id);
    if (!esc) throw new Error('Escalation ticket not found.');

    esc.status = 'Resolved';
    esc.resolutionRemarks = resolutionRemarks;
    esc.resolvedBy = resolvedBy;
    esc.updatedAt = new Date().toISOString();

    this.saveAll();
    this.emitUpdate();
    return esc;
  }
}

export const mentorshipService = new MentorshipService();
