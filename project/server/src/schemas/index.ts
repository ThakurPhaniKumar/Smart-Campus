import { z } from 'zod';

export const paginationSchema = z.object({
  page: z.string().optional().default('1').transform((v) => Math.max(1, parseInt(v, 10) || 1)),
  limit: z.string().optional().default('20').transform((v) => Math.min(100, Math.max(1, parseInt(v, 10) || 20))),
  search: z.string().optional(),
});

// Attendance Schemas
export const createAttendanceSessionSchema = z.object({
  courseCode: z.string().min(2).max(20),
  sectionId: z.string().uuid().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  slot: z.string().min(1).max(50),
  topic: z.string().max(255).optional(),
  venue: z.string().max(100).optional(),
  records: z.array(
    z.object({
      studentId: z.string().uuid(),
      status: z.enum(['Present', 'Absent', 'Late', 'On-Duty']),
      remarks: z.string().max(255).optional(),
    })
  ).min(1, 'At least one student record is required'),
});

// Assignment Schemas
export const createAssignmentSchema = z.object({
  subjectCode: z.string().min(2).max(50),
  title: z.string().min(3).max(255),
  description: z.string().optional(),
  dueDate: z.string().optional().nullable(),
  maxMarks: z.number().int().min(1).max(500).default(100),
  attachmentUrl: z.string().optional().nullable(),
  attachmentName: z.string().max(255).optional().nullable(),
  assignmentType: z.string().optional(),
  acceptedFileTypes: z.string().optional(),
  maxFileSize: z.number().optional(),
  allowLateSubmission: z.boolean().optional(),
  rubric: z.string().optional().nullable(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
});

export const gradeSubmissionSchema = z.object({
  marksObtained: z.number().min(0).max(500),
  letterGrade: z.string().max(10).optional().nullable(),
  feedback: z.string().max(4000).optional().nullable(),
  rubricScores: z.record(z.any()).optional().nullable(),
  aiGraded: z.boolean().optional(),
  aiConfidence: z.number().min(0).max(1).optional(),
});

export const submitAssignmentSchema = z.object({
  assignmentId: z.string().min(1),
  filePath: z.string().min(1, 'File path is required in storage'),
  originalFileName: z.string().optional(),
  fileType: z.string().optional(),
  fileSize: z.number().optional(),
  studentComments: z.string().optional().nullable(),
  repositoryUrl: z.string().optional().nullable(),
});

// Fees & Payments
export const createPaymentOrderSchema = z.object({
  invoiceId: z.string().uuid(),
  amount: z.number().positive(),
  paymentMethod: z.enum(['card', 'upi', 'netbanking']).default('card'),
});

export const verifyPaymentSchema = z.object({
  orderId: z.string().min(1),
  paymentId: z.string().min(1),
  signature: z.string().min(1),
  invoiceId: z.string().uuid(),
});

// Library
export const loanActionSchema = z.object({
  loanId: z.string().uuid(),
});

export const reserveBookSchema = z.object({
  bookId: z.string().uuid(),
});

// Announcements
export const createAnnouncementSchema = z.object({
  title: z.string().min(3).max(255),
  content: z.string().min(5),
  targetRole: z.enum(['all', 'student', 'faculty', 'admin']).default('all'),
  department: z.string().optional().nullable(),
  isImportant: z.boolean().default(false),
  expiresAt: z.string().datetime().optional().nullable(),
});

// Placements
export const applyPlacementSchema = z.object({
  driveId: z.string().uuid(),
  resumePath: z.string().min(1, 'Resume path is required'),
});

export const createDriveSchema = z.object({
  company: z.string().min(2).max(200),
  role: z.string().min(2).max(200),
  ctc: z.string().max(100),
  location: z.string().max(100).optional(),
  minCgpa: z.number().min(0).max(10).optional(),
  deadline: z.string().datetime().optional(),
  description: z.string().optional(),
});

// Mentorship
export const createAppointmentSchema = z.object({
  mentorId: z.string().uuid(),
  scheduledAt: z.string().datetime(),
  agenda: z.string().min(5).max(500),
});

export const logMentorshipMeetingSchema = z.object({
  studentId: z.string().uuid(),
  meetingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  topic: z.string().min(2).max(255),
  remarks: z.string().max(2000).optional(),
  actionItems: z.array(z.string().max(255)).default([]),
  healthScoreSnapshot: z.number().min(0).max(100).optional(),
});

// AI Schemas
export const aiChatSchema = z.object({
  message: z.string().min(1).max(4000),
  history: z.array(
    z.object({
      role: z.enum(['user', 'model', 'assistant', 'system']),
      content: z.string().max(4000),
    })
  ).optional().default([]),
  context: z.record(z.any()).optional(),
});

export const aiGradeSchema = z.object({
  assignmentTitle: z.string().min(1),
  rubric: z.string().optional(),
  studentAnswer: z.string().min(1),
  maxMarks: z.number().positive().default(100),
});

export const aiAtsScoreSchema = z.object({
  resumeText: z.string().min(20).max(50000),
  targetRole: z.string().min(2).max(100),
  jobDescription: z.string().max(10000).optional(),
});

export const aiDocumentAnalysisSchema = z.object({
  documentTitle: z.string().min(1).max(250),
  documentContent: z.string().min(1).max(250000),
  task: z.enum(['summarize', 'explain_section', 'extract_points', 'generate_mcq', 'generate_qa', 'flashcards']),
  sectionQuery: z.string().max(1000).optional(),
});

export const aiCampusQuerySchema = z.object({
  query: z.string().min(1).max(2000),
  role: z.enum(['student', 'faculty', 'admin']),
  targetUserId: z.string().optional(),
  context: z.record(z.any()).optional(),
});

// Admin Schemas
export const updateUserRoleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(['student', 'faculty', 'admin']),
  department: z.string().optional().nullable(),
});

export const createFacultySchema = z.object({
  fullName: z.string().min(2, 'Full name must have at least 2 characters').max(100),
  email: z.string().email('Valid institutional email is required'),
  phone: z.string().min(5).max(30).optional().nullable(),
  employeeId: z.string().min(2).max(50).optional().nullable(),
  designation: z.string().min(2).max(100).optional().default('Assistant Professor'),
  department: z.string().min(2).max(100).optional().default('Computer Science and Engineering'),
  qualification: z.string().max(100).optional().default('Ph.D in CSE'),
  specialization: z.string().max(200).optional(),
  experienceYears: z.number().min(0).max(60).optional().default(1),
  joiningDate: z.string().optional(),
  cabin: z.string().max(50).optional(),
  officeHours: z.string().max(100).optional(),
  status: z.enum(['Active', 'On Leave', 'Sabbatical', 'Resigned']).optional().default('Active'),
  facultyType: z.enum(['Regular Full-Time', 'Adjunct / Visiting', 'Emeritus', 'Research Fellow']).optional().default('Regular Full-Time'),
  avatarUrl: z.string().url().optional().nullable(),
});

export const updateFacultySchema = createFacultySchema.partial();

