// ==============================================================================
// SMART CAMPUS ERP — ACADEMIC LEARNING RESOURCE & SYLLABUS MANAGEMENT TYPES
// Module 1 to Module 19: Complete Data Structures for Notes, Syllabus,
// Question Bank, Previous Papers, Study Planner, Versioning & Analytics
// ==============================================================================

export type ResourceType =
  | 'Lecture Notes'
  | 'Handwritten Notes'
  | 'PPT Presentation'
  | 'Lab Manual'
  | 'Previous Paper'
  | 'Question Bank'
  | 'Reference Book'
  | 'Video Lecture'
  | 'Assignment Guide'
  | 'Summary Sheet';

export type ResourceFormat =
  | 'PDF'
  | 'DOCX'
  | 'DOC'
  | 'PPTX'
  | 'PPT'
  | 'XLSX'
  | 'XLS'
  | 'TXT'
  | 'PNG'
  | 'JPG'
  | 'JPEG'
  | 'MP4'
  | 'LINK'
  | 'OTHER';

export type PublicationStatus = 'Approved' | 'Pending Review' | 'Draft' | 'Rejected';

export type TopicFacultyStatus = 'Not Started' | 'In Progress' | 'Completed' | 'Revised';

export type TopicStudentStatus = 'Need to Study' | 'Currently Studying' | 'Completed' | 'Need Revision';

export type QuestionType =
  | 'MCQ'
  | 'Short Answer'
  | 'Long Answer'
  | 'Numerical'
  | 'Programming'
  | 'Practical';

export type QuestionDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface ResourceVersionRecord {
  version: number;
  fileId?: string;
  fileUrl?: string;
  fileName: string;
  fileSize: string;
  format: ResourceFormat;
  changeLog: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface LectureResource {
  id: string; // RES-2026-xxxxx
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  department: string;
  course: string;
  semester: number;
  academicYear: string;
  unitNumber?: string; // "Unit I", "Unit II", etc.
  unitTitle?: string;
  topicId?: string;
  topicTitle?: string;
  title: string;
  description: string;
  resourceType: ResourceType;
  format: ResourceFormat;
  fileSize: string;
  fileId?: string; // IndexedDB file ID
  fileUrl?: string; // Blob or public URL
  externalLink?: string;
  uploaderId: string;
  uploaderName: string;
  uploaderRole: 'faculty' | 'admin';
  version: number;
  versionsHistory: ResourceVersionRecord[];
  isPublished: boolean;
  approvalStatus: PublicationStatus;
  rejectionReason?: string;
  sectionAllocation?: string[]; // e.g. ["CSE-6A", "CSE-6B"]
  viewsCount: number;
  downloadsCount: number;
  isBookmarked?: boolean;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SyllabusTopic {
  id: string; // TOPIC-xxxxx
  unitId: string;
  topicNumber: number;
  title: string;
  subtopics: string[];
  lectureHoursPlanned: number;
  lectureHoursTaken?: number;
  facultyStatus: TopicFacultyStatus;
  facultyCompletedAt?: string;
  facultyNotes?: string;
}

export interface SyllabusUnit {
  id: string; // UNIT-xxxxx
  subjectId: string;
  unitNumber: string; // "Unit I", "Unit II", etc.
  unitIndex: number; // 1 to 5
  title: string;
  description: string;
  topics: SyllabusTopic[];
  hoursAllocated: number;
  practicalHours?: number;
  learningOutcomes?: string[];
}

export interface CourseOutcome {
  code: string; // "CO1", "CO2", etc.
  description: string;
  bloomsLevel: 'Remember (L1)' | 'Understand (L2)' | 'Apply (L3)' | 'Analyze (L4)' | 'Evaluate (L5)' | 'Create (L6)';
  targetAttainmentPercentage?: number;
}

export interface ReferenceBook {
  title: string;
  authors: string;
  publisher: string;
  edition: string;
  year?: string;
  isbn?: string;
  isTextbook: boolean;
  libraryAccessionNo?: string;
}

export interface RecommendedOnlineResource {
  name: string;
  url: string;
  platform: 'NPTEL' | 'Coursera' | 'MIT OpenCourseWare' | 'edX' | 'YouTube' | 'IEEE Xplore' | 'Official Docs';
  description?: string;
}

export interface AssessmentComponent {
  component: string; // e.g. "Continuous Internal Evaluation (CIE) Mid 1", "Semester End Exam (SEE)"
  maxMarks: number;
  weightage: string;
  details?: string;
}

export interface SubjectSyllabus {
  id: string; // SYL-2026-xxxxx
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  department: string;
  course: string;
  semester: number;
  academicYear: string;
  credits: number;
  assignedFacultyId?: string;
  assignedFacultyName?: string;
  courseObjectives: string[];
  courseOutcomes: CourseOutcome[];
  units: SyllabusUnit[];
  practicalSyllabus: string[];
  referenceBooks: ReferenceBook[];
  recommendedResources: RecommendedOnlineResource[];
  assessmentPattern: AssessmentComponent[];
  officialPdfUrl?: string;
  officialPdfFileId?: string;
  officialPdfName?: string;
  lastUpdated: string;
  updatedBy: string;
}

export interface StudentTopicProgressRecord {
  id: string;
  studentId: string;
  subjectCode: string;
  topicId: string;
  status: TopicStudentStatus;
  confidenceRating?: number; // 1 to 5
  lastRevisedDate?: string;
  studentNotes?: string;
  updatedAt: string;
}

export interface QuestionBankItem {
  id: string; // QB-2026-xxxxx
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  department: string;
  semester: number;
  unitNumber: string;
  topic: string;
  questionType: QuestionType;
  difficulty: QuestionDifficulty;
  marks: number;
  questionText: string;
  options?: string[]; // For MCQs (A, B, C, D)
  correctAnswer?: string;
  explanation?: string;
  sampleCodeSnippet?: string;
  bloomsLevel?: string;
  frequencyInExams?: number;
  authorFacultyId: string;
  authorFacultyName: string;
  createdAt: string;
}

export interface PreviousQuestionPaper {
  id: string; // PQP-2026-xxxxx
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  department: string;
  semester: number;
  academicYear: string;
  examinationName: string; // e.g. "B.Tech VI Semester End Examinations", "Midterm II Examination"
  examYear: number; // 2025, 2024, 2023, 2022
  paperType: 'Regular Midterm' | 'Regular Semester End' | 'Supplementary' | 'Model Paper';
  fileId?: string; // IndexedDB file ID
  fileUrl?: string;
  fileName: string;
  fileSize: string;
  format: ResourceFormat;
  downloadsCount: number;
  uploadedBy: string;
  uploadedAt: string;
}

export interface StudentStudyPlanTask {
  id: string; // TASK-xxxxx
  studentId: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  title: string;
  unitOrTopic?: string;
  targetDate: string; // YYYY-MM-DD
  targetDurationMinutes?: number;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'In Progress' | 'Completed';
  reminderEnabled: boolean;
  notes?: string;
  completedAt?: string;
  createdAt: string;
}

export interface ResourceBookmark {
  id: string; // BM-xxxxx
  studentId: string;
  resourceId: string;
  resourceType: ResourceType;
  title: string;
  subjectCode: string;
  bookmarkedAt: string;
  notes?: string;
}

export interface RecentlyViewedRecord {
  id: string;
  studentId: string;
  resourceId: string;
  resourceTitle: string;
  subjectCode: string;
  format: ResourceFormat;
  viewedAt: string;
}

export interface AcademicResourceAnalytics {
  totalSubjects: number;
  totalUploadedResources: number;
  publishedMaterials: number;
  pendingApproval: number;
  draftMaterials: number;
  missingSubjectMaterials: number;
  totalSyllabusUnits: number;
  completedSyllabusUnits: number;
  overallSyllabusProgressPercent: number;
  departmentUploads: { department: string; count: number; coveragePercent: number }[];
  facultyUploads: { facultyName: string; department: string; uploadedCount: number; completionPercent: number }[];
  mostViewedResources: { id: string; title: string; subjectCode: string; viewsCount: number; format: string }[];
  mostDownloadedResources: { id: string; title: string; subjectCode: string; downloadsCount: number; format: string }[];
  resourceTypeDistribution: { type: ResourceType; count: number }[];
}
