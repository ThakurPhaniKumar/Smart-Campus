// ==============================================================================
// SMART CAMPUS ERP — MENTORSHIP & GUIDANCE SYSTEM TYPES
// ==============================================================================

import { StoredFileMetadata } from './fileStorage.types';

export type MentorshipStatus = 'Active' | 'Under Review' | 'Graduated' | 'Reassigned';

export interface MentorProfileInfo {
  mentorId: string;
  name: string;
  designation: string;
  department: string;
  email: string;
  phone: string;
  cabin: string;
  avatarUrl?: string;
  specializations: string[];
  officeHours: string;
  maxCapacity: number;
  currentMenteesCount: number;
}

export interface MentorshipAssignment {
  id: string; // ASN-2026-xxxxx
  studentId: string;
  studentName: string;
  studentRoll: string;
  department: string;
  semester: number;
  section: string;
  mentorId: string;
  mentorName: string;
  mentorEmail: string;
  mentorDesignation: string;
  mentorCabin: string;
  mentorAvatar?: string;
  status: MentorshipStatus;
  assignedDate: string;
  lastConversationTimestamp?: string;
  nextMeetingDate?: string;
  pendingRequestsCount: number;
}

export type MessageStatus = 'sent' | 'delivered' | 'read';

export interface MentorshipMessage {
  id: string; // MSG-xxxxx
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: 'student' | 'faculty' | 'admin';
  recipientId: string;
  recipientName: string;
  content: string;
  timestamp: string;
  status: MessageStatus;
  attachments?: StoredFileMetadata[];
  replyToMessageId?: string;
  replyToSnippet?: string;
  isEdited?: boolean;
  editedAt?: string;
  isDeleted?: boolean;
}

export interface MentorshipConversation {
  id: string; // CONV-studentId-mentorId
  studentId: string;
  studentName: string;
  studentRoll: string;
  studentAvatar?: string;
  mentorId: string;
  mentorName: string;
  mentorAvatar?: string;
  lastMessage?: string;
  lastMessageTimestamp?: string;
  lastMessageAt?: string;
  unreadCountStudent: number;
  unreadCountMentor: number;
  isTypingStudent?: boolean;
  isTypingMentor?: boolean;
}

export type MeetingStatus =
  | 'Pending'
  | 'Requested'
  | 'Confirmed'
  | 'Rejected'
  | 'Rescheduled'
  | 'Completed'
  | 'Cancelled';

export type MeetingMode = 'In-Person (Cabin)' | 'Online (Google Meet)' | 'Telephonic';

export interface MentorshipMeeting {
  id: string; // MTG-2026-xxxxx
  studentId: string;
  studentName: string;
  studentRoll: string;
  mentorId: string;
  mentorName: string;
  meetingDate: string; // YYYY-MM-DD
  scheduledDate?: string;
  timeSlot: string; // e.g. "03:00 PM - 03:30 PM"
  durationMinutes?: number | string;
  mode: MeetingMode;
  locationOrUrl: string;
  location?: string;
  meetingLink?: string;
  purpose: string;
  topic?: string;
  status: MeetingStatus;
  notes?: string;
  studentNotes?: string;
  rejectionReason?: string;
  rescheduleProposedSlot?: string;
  actionItems?: string[];
  createdAt: string;
  updatedAt: string;
}

export type GoalCategory = 'Academic' | 'Career Guidance' | 'Skill Enhancement' | 'Remedial Improvement';
export type GoalStatus = 'In Progress' | 'Achieved' | 'Needs Review' | 'Deferred';

export interface MentorshipGoal {
  id: string; // GOAL-xxxxx
  studentId: string;
  mentorId: string;
  title: string;
  description: string;
  category: GoalCategory;
  targetDate: string;
  progressPercent: number; // 0 - 100
  progress?: number;
  priority?: 'Low' | 'Medium' | 'High' | string;
  status: GoalStatus;
  mentorRemarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConfidentialMentorNote {
  id: string; // NOTE-xxxxx
  studentId: string;
  studentName: string;
  studentRoll: string;
  mentorId: string;
  mentorName: string;
  topic: string;
  category?: string;
  observationNote: string;
  content?: string;
  concerns?: string[];
  riskAssessment: 'Low Risk' | 'Medium Attention' | 'High Risk / Severe Deficit';
  confidentialLevel: 'Private to Mentor' | 'Shared with HOD & Dean';
  interventionRequired?: boolean;
  followUpAction?: string;
  createdAt: string;
  recordedAt?: string;
  updatedAt: string;
}

export interface StudentSessionFeedback {
  id: string; // SFB-xxxxx
  meetingId: string;
  studentId: string;
  mentorId: string;
  rating: number; // 1 to 5
  helpfulnessCategory: string;
  feedbackText: string;
  isAnonymous: boolean;
  createdAt: string;
}

export type EscalationCategory =
  | 'Mentor Unavailability / No Response'
  | 'Academic Evaluation Dispute'
  | 'Biased Conduct / Harassment'
  | 'Course Add/Drop Mentorship Deadlock'
  | 'General Mentorship Grievance';

export type EscalationPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type EscalationStatus = 'Submitted' | 'Under Investigation' | 'Hearing Scheduled' | 'Resolved' | 'Dismissed';

export interface MentorshipEscalation {
  id: string; // ESC-2026-xxxxx
  studentId: string;
  studentName: string;
  studentRoll: string;
  department: string;
  mentorId: string;
  mentorName: string;
  category: EscalationCategory;
  priority: EscalationPriority;
  urgency?: EscalationPriority;
  description: string;
  reason?: string;
  escalatedTo: 'Department Coordinator' | 'Head of Department (HOD)' | 'Dean of Student Welfare';
  status: EscalationStatus;
  resolutionRemarks?: string;
  resolvedBy?: string;
  createdAt: string;
  updatedAt: string;
}
