export type GradeLetter = "O" | "A+" | "A" | "B+" | "B" | "C" | "P" | "F";

export interface GradeEvaluation {
  letter: GradeLetter;
  point: number;
  label: string;
  badge: string;
}

export interface InternalComponent {
  label: string;
  obtained: number;
  max: number;
}

export interface CourseGradeRecord {
  code: string;
  name: string;
  type: string;
  credits: number;
  faculty: string;
  externals: {
    obtained: number;
    max: number;
  };
  internals: InternalComponent[];
  internalObtained?: number;
  internalMax?: number;
  totalMarks?: number;
  gradeInfo?: GradeEvaluation;
  creditPoints?: number;
}

export interface EnrichedCourseGradeRecord extends CourseGradeRecord {
  internalObtained: number;
  internalMax: number;
  totalMarks: number;
  gradeInfo: GradeEvaluation;
  creditPoints: number;
}

export interface SemesterGradeRecord {
  semester: number;
  title: string;
  termBadge: string;
  courses: CourseGradeRecord[];
  totalCredits?: number;
  weightedGradePoints?: number;
  totalInternalObtained?: number;
  totalInternalMax?: number;
  sgpa?: number;
  internalPercentage?: number;
  hasFailedCourse?: boolean;
}

export interface EnrichedSemesterGradeRecord extends Omit<SemesterGradeRecord, "courses"> {
  courses: EnrichedCourseGradeRecord[];
  totalCredits: number;
  weightedGradePoints: number;
  totalInternalObtained: number;
  totalInternalMax: number;
  sgpa: number;
  internalPercentage: number;
  hasFailedCourse: boolean;
}

export interface FacultyStudentMarks {
  id: string;
  name: string;
  isPrimaryStudent?: boolean;
  m1: number; // Mid-Term 1 (Max 15)
  m2: number; // Mid-Term 2 (Max 15)
  asg: number; // Assignments / Project (Max 5)
  lab: number; // Lab / Quiz (Max 5)
  ext: number; // End-Sem Exam (Max 60)
  intTotal?: number;
  grandTotal?: number;
  gradeInfo?: GradeEvaluation;
  creditPts?: number;
}

export interface FacultyCourseRoster {
  code: string;
  name: string;
  section: string;
  credits: number;
  faculty: string;
  componentLabels: [string, string, string, string];
  students: FacultyStudentMarks[];
}

export interface AcademicSummary {
  semesters: EnrichedSemesterGradeRecord[];
  cumulativeCredits: number;
  cumulativeCreditPoints: number;
  cgpa: number;
}
