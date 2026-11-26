// ==============================================================================
// SMART CAMPUS ERP — SMART ASSIGNMENT & ASSESSMENT MANAGEMENT SYSTEM TYPES
// ==============================================================================

export type AssignmentType =
  | 'Individual Assignment'
  | 'Group Assignment'
  | 'Practical Assignment'
  | 'Programming Assignment'
  | 'Research Assignment'
  | 'Case Study'
  | 'Lab Report'
  | 'Project Work'
  | 'Quiz or Worksheet';

export type StudentAssignmentStatus =
  | 'New'
  | 'Pending'
  | 'Submitted'
  | 'Late Submitted'
  | 'Overdue'
  | 'Under Evaluation'
  | 'Evaluated'
  | 'Returned for Correction';

export type EvaluationStatus =
  | 'unsubmitted'
  | 'pending_evaluation'
  | 'draft_evaluation'
  | 'evaluated'
  | 'returned';

export type LetterGrade = 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D' | 'F';

export type AssignmentPublishStatus = 'draft' | 'published' | 'scheduled' | 'archived';

export interface AssignmentAttachment {
  id: string;
  name: string;
  sizeBytes: number;
  sizeDisplay: string;
  fileType: string;
  extension: string;
  fileUrl?: string;
  fileId?: string; // IndexedDB persistent file id
  uploadedAt: string;
}

export interface AssignmentRecipientConfig {
  targetType: 'all' | 'department' | 'course' | 'semester' | 'section' | 'custom_students';
  departments: string[];
  courses: string[];
  academicYears: string[];
  semesters: number[];
  sections: string[];
  studentIds: string[];
  totalAllocatedCount: number;
}

export interface AssignmentAnnouncement {
  id: string;
  text: string;
  date: string;
  facultyName: string;
}

export interface AssignmentItem {
  id: string;
  title: string;
  assignmentCode: string; // e.g. "ASG-CS601-01"
  description: string;
  instructions: string;
  type: AssignmentType;
  subjectCode: string;
  subjectName: string;
  department: string;
  unitNumber?: string;
  topic?: string;
  academicYear: string;
  semester: number;
  maxMarks: number;
  
  assignedDate: string; // ISO string
  startDate?: string;
  dueDate: string; // ISO string

  // Submission Rules
  allowLateSubmission: boolean;
  lateSubmissionPenaltyPercent: number; // e.g. 5% per day
  maxSubmissions: number; // e.g. 1, 2, 3 or unlimited
  allowMultipleFiles: boolean;
  acceptedFileTypes: string; // e.g. ".pdf,.docx,.zip,.py,.ipynb,.png,.jpg"
  maxFileSizeMb: number; // e.g. 25 MB
  isGroupAssignment: boolean;
  groupSizeLimit?: number;
  enablePlagiarismCheck: boolean;
  publishEvaluationImmediately: boolean;

  // Publishing & Governance
  status: AssignmentPublishStatus;
  scheduledPublishDate?: string;
  facultyId: string;
  facultyName: string;
  facultyDepartment: string;
  recipients: AssignmentRecipientConfig;
  attachments: AssignmentAttachment[];
  learningObjectives?: string[];
  announcements?: AssignmentAnnouncement[];
  
  createdAt: string;
  updatedAt: string;

  // Enriched Student View Context (Dynamically attached per user)
  studentStatus?: StudentAssignmentStatus;
  submission?: SubmissionItem | null;
  remainingTimeFormatted?: string;
  isOverdue?: boolean;
}

export interface SubmissionFile {
  id: string;
  name: string;
  sizeBytes: number;
  sizeDisplay: string;
  fileType: string;
  extension: string;
  fileUrl?: string;
  fileId?: string; // IndexedDB persistent storage key
}

export interface SubmissionVersion {
  version: number;
  submittedAt: string;
  files: SubmissionFile[];
  studentComments?: string;
  repositoryUrl?: string;
  isLate: boolean;
}

export interface AssignmentEvaluation {
  id: string;
  assignmentId: string;
  submissionId: string;
  studentId: string;
  evaluatorId: string;
  evaluatorName: string;
  marksObtained: number;
  maxMarks: number;
  percentage: number;
  letterGrade: LetterGrade;
  feedback: string;
  improvementSuggestions?: string;
  status: 'draft' | 'published' | 'returned';
  evaluatedAt: string;
  publishedAt?: string;
  correctedAttachments?: AssignmentAttachment[];
  plagiarismScorePercent?: number;
}

export interface SubmissionItem {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  studentRoll: string;
  studentEmail: string;
  department: string;
  course: string;
  semester: number;
  section: string;
  files: SubmissionFile[];
  studentComments?: string;
  repositoryUrl?: string;
  submittedAt: string;
  version: number;
  versionHistory: SubmissionVersion[];
  isLate: boolean;
  status: StudentAssignmentStatus;
  evaluation?: AssignmentEvaluation | null;
}

// Student KPI summary
export interface StudentAssignmentKPIs {
  totalAssignments: number;
  pendingCount: number;
  submittedCount: number;
  overdueCount: number;
  evaluatedCount: number;
  returnedCount: number;
  averageScorePercent: number;
}

// Faculty KPI summary
export interface FacultyAssignmentKPIs {
  totalCreated: number;
  publishedCount: number;
  draftCount: number;
  activeCount: number;
  totalSubmissions: number;
  pendingEvaluationCount: number;
  evaluatedSubmissionsCount: number;
  overdueSubmissionsCount: number;
  averageClassScorePercent: number;
  overallSubmissionRatePercent: number;
}

// Calendar event for agenda/month/week views
export interface AssignmentCalendarEvent {
  id: string;
  assignmentId: string;
  title: string;
  subjectCode: string;
  subjectName: string;
  date: string; // ISO date
  type: 'deadline' | 'assigned' | 'submitted' | 'evaluated';
  status: StudentAssignmentStatus | AssignmentPublishStatus;
  maxMarks: number;
  isOverdue?: boolean;
}

// Course summary for filters and allocations
export interface CourseSubjectInfo {
  code: string;
  name: string;
  department: string;
  semester: number;
  academicYear: string;
  credits: number;
  facultyName: string;
  sections: string[];
}
