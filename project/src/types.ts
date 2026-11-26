export type Role = "student" | "faculty" | "admin";

export interface SyllabusUnit {
  unit: string;
  title: string;
  topics: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  credits: number;
  faculty_name: string | null;
  semester: number | null;
  syllabus_units: SyllabusUnit[] | null;
}

export interface CIEMarks {
  mid1: number;
  mid2: number;
  quiz: number;
  assignment: number;
  lab?: number;
  total?: number;
}

export interface DateAttendanceLog {
  date: string;
  slot: string;
  status: "Present" | "Absent" | "Late" | "On-Duty" | string;
  venue: string;
}

export interface CourseDetail {
  code: string;
  title: string;
  faculty: string;
  attended: number;
  total: number;
  credits: number;
  marks: CIEMarks;
  dateLogs: DateAttendanceLog[];
}

export interface TimetableSlot {
  time: string;
  code: string;
  name: string;
  venue: string;
  type: string;
  faculty?: string;
  role?: string;
}

export interface ClassStudent {
  id: string;
  roll: string;
  name: string;
  email: string;
  phone?: string;
  attended: number;
  total: number;
  status: "P" | "A" | "L" | "OD" | string;
  marks: CIEMarks;
}

export interface ClassSection {
  id: string;
  code: string;
  name: string;
  dept: string;
  academicYear: string;
  venue: string;
  coordinator: string;
  primaryCourse: string;
  totalCredits: number;
  students: ClassStudent[];
  courses: CourseDetail[];
  timetable: Record<string, TimetableSlot[]>;
}

export interface SubjectAttendance {
  code: string;
  title?: string;
  faculty?: string;
  attended: number;
  total: number;
  mid1Marks: number;
  mid2Marks: number;
  quizMarks?: number;
  assignmentMarks?: number;
  internalTotal: number;
  marks?: CIEMarks;
  dateLogs?: DateAttendanceLog[];
}

export interface SemesterRecord {
  sem: string;
  sgpa: number;
  credits: number;
}

export interface StudyMaterial {
  id: string;
  subject_code: string;
  unit: string | null;
  title: string;
  uploader_id: string | null;
  uploader_name: string | null;
  file_url: string | null;
  ref_link: string | null;
  file_size: string | null;
  format: string | null;
  created_at: string;
  // Feature #9 — versioning
  archived?: boolean;
  version?: number;
}

export interface Assignment {
  id: string;
  subject_code: string;
  title: string;
  description: string | null;
  attachment_url?: string | null;
  attachment_name?: string | null;
  due_date: string | null;
  max_marks: number;
  created_by: string | null;
  created_at: string;
}

export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  student_name?: string;
  student_roll?: string;
  file_url: string | null;
  submitted_at: string;
  marks_obtained: number | null;
  feedback: string | null;
  // Feature #2 — AI grading metadata
  ai_graded?: boolean;
  ai_confidence?: number;
}

export interface PlacementDrive {
  id: string;
  company: string;
  role: string | null;
  ctc: string | null;
  location: string | null;
  min_cgpa: number | null;
  deadline: string | null;
  description: string | null;
  created_at: string;
}

export interface Application {
  id: string;
  drive_id: string;
  student_id: string;
  resume_url: string | null;
  status: string;
  applied_at: string;
}

export interface MentorshipLog {
  id: string;
  mentor_id: string;
  student_id: string;
  meeting_date: string | null;
  topic: string | null;
  remarks: string | null;
  action_items: string[] | null;
  created_at: string;
  // Feature #6 — health score snapshot
  health_score_snapshot?: number;
}

export interface StudentData {
  rollNo?: string;
  program?: string;
  batch?: string;
  semester?: string;
  section?: string;
  emergencyContact?: string;
  bloodGroup?: string;
  address?: string;
  cgpa?: number;
  totalCredits?: string;
  mentorId?: string;
  mentorName?: string;
  mentorEmail?: string;
  mentorCabin?: string;
  resumeUrl?: string;
  resumeAtsScore?: number;
  // Feature #3 — extended ATS metadata
  resumeAtsLastUpdated?: string;
  resumeRole?: string;
  skills?: string[];
  semesters?: SemesterRecord[];
  subjectAttendance?: SubjectAttendance[];
  // Feature #10 — offline sync timestamp
  lastSyncedAt?: string;
}

export interface Mentee {
  roll: string;
  name: string;
  cgpa: number;
  attendance: number;
  status: string;
  remarks: string;
  // Feature #6
  healthScore?: number;
  healthGrade?: string;
}

export interface DirectoryStudent {
  roll: string;
  name: string;
  dept: string;
  section: string;
  cgpa: number;
  attendance: number;
  cs301Attendance: string;
  cs304Attendance: string;
  asgSubmitted: string;
  internalScore: string;
}

export interface FacultyAttendanceLog {
  date: string;
  inTime: string;
  outTime: string;
  status: string;
  mode: string;
}

export interface FacultyData {
  designation?: string;
  handledSubjects?: string[];
  cabin?: string;
  officeHours?: string;
  specialization?: string;
  qualification?: string;
  experience?: string;
  totalMentees?: number;
  facultyAttendance?: FacultyAttendanceLog[];
  monthlyRate?: number;
  casualLeave?: number;
  odDays?: number;
  mentees?: Mentee[];
  studentDirectory?: DirectoryStudent[];
}

export interface Profile {
  id: string;
  role: Role;
  full_name: string;
  institution_id: string;
  email: string;
  department: string | null;
  phone: string | null;
  avatar_url: string | null;
  student_data: StudentData | null;
  faculty_data: FacultyData | null;
  created_at: string;
}

export type TabId =
  // Universal AI Assistant tab
  | "ai_assistant"
  // Student tabs
  | "overview"
  | "attendance"
  | "timetable"
  | "assignments"
  | "notifications"
  | "announcements"
  | "fees"
  | "library"
  | "courses"
  | "academics_syllabus"
  | "grades_performance"
  | "mentorship"
  | "placements"
  | "profile"
  // Faculty tabs
  | "faculty_dashboard"
  | "faculty_profile"
  | "faculty_courses"
  | "faculty_timetable"
  | "faculty_attendance"
  | "faculty_mark_attendance"
  | "faculty_assignments"
  | "faculty_academics"
  | "faculty_grades"
  | "faculty_mentorship"
  | "faculty_placements"
  | "faculty_exams"
  | "faculty_study_materials"
  | "faculty_question_bank"
  | "faculty_performance"
  | "faculty_research"
  | "faculty_messages"
  | "faculty_calendar"
  | "faculty_leave"
  | "faculty_payroll"
  | "faculty_documents"
  | "faculty_help"
  | "faculty_settings"
  | "faculty_controls"
  // Admin tabs
  | "admin_dashboard"
  | "admin_students"
  | "admin_faculty"
  | "admin_academics"
  | "admin_attendance"
  | "admin_timetable"
  | "admin_examinations"
  | "admin_fees"
  | "admin_assignments"
  | "assignment_management"
  | "admin_campus_services"
  | "admin_communications"
  | "admin_admissions"
  | "admin_users"
  | "admin_reports"
  | "admin_ai"
  | "admin_audit"
  | "admin_settings"
  | "admin_profile"
  | "admin_courses"
  | "admin_announcements"
  | "admin_calendar"
  // Advanced Enterprise Modules
  | "admin_univ_admin"
  | "admin_advanced_academics"
  | "admin_campus_ops"
  | "admin_student_lifecycle"
  | "admin_mentorship"
  | "admin_workflows"
  | "admin_data_center"
  | "admin_integrations"
  | "admin_security"
  | "admin_system_health"
  | "admin_files";

export interface Toast {
  id: number;
  message: string;
}
