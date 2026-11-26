import type {
  GradeEvaluation,
  EnrichedCourseGradeRecord,
  SemesterGradeRecord,
  EnrichedSemesterGradeRecord,
  FacultyCourseRoster,
  AcademicSummary,
} from "@/types/gradebook.types";

const STORAGE_KEY_ROSTERS = "uniportal_faculty_rosters_v1";

// 10-Point UGC/AICTE CBCS Grade Evaluation
export function evaluateGrade(totalMarks: number): GradeEvaluation {
  const rounded = Math.round(totalMarks);
  if (rounded >= 90) {
    return {
      letter: "O",
      point: 10,
      label: "Outstanding",
      badge: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-600",
    };
  }
  if (rounded >= 80) {
    return {
      letter: "A+",
      point: 9,
      label: "Excellent",
      badge: "bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950/70 dark:text-teal-300 dark:border-teal-600",
    };
  }
  if (rounded >= 70) {
    return {
      letter: "A",
      point: 8,
      label: "Very Good",
      badge: "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-600",
    };
  }
  if (rounded >= 60) {
    return {
      letter: "B+",
      point: 7,
      label: "Good",
      badge: "bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-600",
    };
  }
  if (rounded >= 50) {
    return {
      letter: "B",
      point: 6,
      label: "Above Average",
      badge: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-600",
    };
  }
  if (rounded >= 45) {
    return {
      letter: "C",
      point: 5,
      label: "Average",
      badge: "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-600",
    };
  }
  if (rounded >= 40) {
    return {
      letter: "P",
      point: 4,
      label: "Pass",
      badge: "bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600",
    };
  }
  return {
    letter: "F",
    point: 0,
    label: "Fail",
    badge: "bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-600",
  };
}

export const UNIVERSITY_GRADE_SCALE = [
  { letter: "O", point: 10, marks: "90 – 100", label: "Outstanding", bg: "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800", text: "text-emerald-700 dark:text-emerald-300" },
  { letter: "A+", point: 9, marks: "80 – 89", label: "Excellent", bg: "bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800", text: "text-teal-700 dark:text-teal-300" },
  { letter: "A", point: 8, marks: "70 – 79", label: "Very Good", bg: "bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800", text: "text-blue-700 dark:text-blue-300" },
  { letter: "B+", point: 7, marks: "60 – 69", label: "Good", bg: "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800", text: "text-indigo-700 dark:text-indigo-300" },
  { letter: "B", point: 6, marks: "50 – 59", label: "Above Average", bg: "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800", text: "text-amber-700 dark:text-amber-300" },
  { letter: "C", point: 5, marks: "45 – 49", label: "Average", bg: "bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800", text: "text-orange-700 dark:text-orange-300" },
  { letter: "P", point: 4, marks: "40 – 44", label: "Pass", bg: "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700", text: "text-slate-700 dark:text-slate-300" },
  { letter: "F", point: 0, marks: "Below 40", label: "Fail (Arrear)", bg: "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800", text: "text-rose-700 dark:text-rose-300" },
];

export const DEFAULT_ACADEMIC_DATA: SemesterGradeRecord[] = [
  {
    semester: 1,
    title: "Semester 1 (Fall 2024)",
    termBadge: "Completed",
    courses: [
      {
        code: "CS101",
        name: "Programming for Problem Solving (C & Python)",
        type: "Core Theory + Lab",
        credits: 4,
        faculty: "Dr. R. Venkataraman",
        externals: { obtained: 52, max: 60 },
        internals: [
          { label: "Mid-Term Exam 1", obtained: 14, max: 15 },
          { label: "Mid-Term Exam 2", obtained: 13.5, max: 15 },
          { label: "Coding Assignments & Project", obtained: 5, max: 5 },
          { label: "Lab & Quiz Assessment", obtained: 4.5, max: 5 },
        ],
      },
      {
        code: "MA101",
        name: "Linear Algebra & Multivariable Calculus",
        type: "Mathematics Core",
        credits: 4,
        faculty: "Prof. S. Meenakshi",
        externals: { obtained: 49, max: 60 },
        internals: [
          { label: "Mid-Term Exam 1", obtained: 13, max: 15 },
          { label: "Mid-Term Exam 2", obtained: 14, max: 15 },
          { label: "Tutorial Problem Sets", obtained: 4.5, max: 5 },
          { label: "Quizzes & Attendance", obtained: 4.5, max: 5 },
        ],
      },
      {
        code: "EC102",
        name: "Digital Logic & Computer Design",
        type: "Core Theory",
        credits: 3,
        faculty: "Dr. K. Siddharth",
        externals: { obtained: 46, max: 60 },
        internals: [
          { label: "Mid-Term Exam 1", obtained: 12, max: 15 },
          { label: "Mid-Term Exam 2", obtained: 13, max: 15 },
          { label: "Verilog Circuit Simulation", obtained: 5, max: 5 },
          { label: "Quiz & Attendance", obtained: 4, max: 5 },
        ],
      },
      {
        code: "HS101",
        name: "Professional Technical Communication",
        type: "Humanities",
        credits: 2,
        faculty: "Dr. Ananya Rao",
        externals: { obtained: 55, max: 60 },
        internals: [
          { label: "Mid-Term Written", obtained: 14, max: 15 },
          { label: "Oral Presentation", obtained: 14.5, max: 15 },
          { label: "Technical Report Portfolio", obtained: 5, max: 5 },
          { label: "Group Discussion", obtained: 4.5, max: 5 },
        ],
      },
    ],
  },
  {
    semester: 2,
    title: "Semester 2 (Spring 2025)",
    termBadge: "Completed",
    courses: [
      {
        code: "CS102",
        name: "Data Structures & Algorithms",
        type: "Core Theory + Lab",
        credits: 4,
        faculty: "Dr. Vikramaditya Nair",
        externals: { obtained: 54, max: 60 },
        internals: [
          { label: "Mid-Term Exam 1", obtained: 14.5, max: 15 },
          { label: "Mid-Term Exam 2", obtained: 14, max: 15 },
          { label: "Competitive Coding Challenges", obtained: 5, max: 5 },
          { label: "Lab Viva & Execution", obtained: 4.5, max: 5 },
        ],
      },
      {
        code: "CS104",
        name: "Object-Oriented Programming (Java)",
        type: "Core Theory + Lab",
        credits: 4,
        faculty: "Prof. Neha Kulkarni",
        externals: { obtained: 50, max: 60 },
        internals: [
          { label: "Mid-Term Exam 1", obtained: 13, max: 15 },
          { label: "Mid-Term Exam 2", obtained: 13.5, max: 15 },
          { label: "JavaFX Mini Project", obtained: 5, max: 5 },
          { label: "Code Review Quiz", obtained: 4.5, max: 5 },
        ],
      },
      {
        code: "MA102",
        name: "Discrete Mathematics & Graph Theory",
        type: "Mathematics Core",
        credits: 4,
        faculty: "Dr. P. Subramanian",
        externals: { obtained: 47, max: 60 },
        internals: [
          { label: "Mid-Term Exam 1", obtained: 12.5, max: 15 },
          { label: "Mid-Term Exam 2", obtained: 13.5, max: 15 },
          { label: "Graph Proof Assignments", obtained: 4, max: 5 },
          { label: "Quizzes & Attendance", obtained: 4, max: 5 },
        ],
      },
      {
        code: "CS106",
        name: "Computer Organization & Architecture",
        type: "Core Theory",
        credits: 3,
        faculty: "Dr. M. Harish",
        externals: { obtained: 51, max: 60 },
        internals: [
          { label: "Mid-Term Exam 1", obtained: 13.5, max: 15 },
          { label: "Mid-Term Exam 2", obtained: 14, max: 15 },
          { label: "RISC-V Assembly Lab", obtained: 4.5, max: 5 },
          { label: "Quizzes & Attendance", obtained: 4, max: 5 },
        ],
      },
    ],
  },
  {
    semester: 3,
    title: "Semester 3 (Fall 2025)",
    termBadge: "Completed",
    courses: [
      {
        code: "CS201",
        name: "Operating Systems",
        type: "Core Theory + Lab",
        credits: 4,
        faculty: "Dr. Arvind Swaminathan",
        externals: { obtained: 53, max: 60 },
        internals: [
          { label: "Mid-Term Exam 1", obtained: 14, max: 15 },
          { label: "Mid-Term Exam 2", obtained: 14.5, max: 15 },
          { label: "Linux Kernel Lab Modules", obtained: 5, max: 5 },
          { label: "System Calls Quiz", obtained: 4.5, max: 5 },
        ],
      },
      {
        code: "CS202",
        name: "Database Management Systems (SQL & NoSQL)",
        type: "Core Theory + Lab",
        credits: 4,
        faculty: "Prof. Divya Krishnan",
        externals: { obtained: 56, max: 60 },
        internals: [
          { label: "Mid-Term Exam 1", obtained: 15, max: 15 },
          { label: "Mid-Term Exam 2", obtained: 14, max: 15 },
          { label: "Schema & Normalization Project", obtained: 5, max: 5 },
          { label: "SQL Lab Assessment", obtained: 5, max: 5 },
        ],
      },
      {
        code: "CS203",
        name: "Design & Analysis of Algorithms",
        type: "Core Theory",
        credits: 4,
        faculty: "Dr. R. Venkataraman",
        externals: { obtained: 48, max: 60 },
        internals: [
          { label: "Mid-Term Exam 1", obtained: 13, max: 15 },
          { label: "Mid-Term Exam 2", obtained: 12.5, max: 15 },
          { label: "Dynamic Programming Sets", obtained: 4.5, max: 5 },
          { label: "Quizzes & Attendance", obtained: 4, max: 5 },
        ],
      },
      {
        code: "MA201",
        name: "Probability & Statistics for Computing",
        type: "Mathematics Core",
        credits: 3,
        faculty: "Prof. S. Meenakshi",
        externals: { obtained: 52, max: 60 },
        internals: [
          { label: "Mid-Term Exam 1", obtained: 14, max: 15 },
          { label: "Mid-Term Exam 2", obtained: 13, max: 15 },
          { label: "Python Statistical Modeling", obtained: 5, max: 5 },
          { label: "Quizzes & Attendance", obtained: 4, max: 5 },
        ],
      },
    ],
  },
  {
    semester: 4,
    title: "Semester 4 (Current • 2026)",
    termBadge: "Live Synced with Faculty",
    courses: [
      {
        code: "CS204",
        name: "Computer Networks & Distributed Systems",
        type: "Core Theory + Lab",
        credits: 4,
        faculty: "Dr. K. Siddharth",
        externals: { obtained: 55, max: 60 },
        internals: [
          { label: "Mid-Term Exam 1", obtained: 14.5, max: 15 },
          { label: "Mid-Term Exam 2", obtained: 14.5, max: 15 },
          { label: "Wireshark & Socket Lab", obtained: 5, max: 5 },
          { label: "Protocol Quiz & Attendance", obtained: 4.5, max: 5 },
        ],
      },
      {
        code: "CS205",
        name: "Software Engineering & Agile Full-Stack Dev",
        type: "Core Theory + Project",
        credits: 4,
        faculty: "Prof. Neha Kulkarni",
        externals: { obtained: 57, max: 60 },
        internals: [
          { label: "Mid-Term Exam 1", obtained: 14, max: 15 },
          { label: "Mid-Term Exam 2", obtained: 15, max: 15 },
          { label: "Sprint Deliverable & CI/CD", obtained: 5, max: 5 },
          { label: "Architecture Review Quiz", obtained: 5, max: 5 },
        ],
      },
      {
        code: "CS206",
        name: "Artificial Intelligence & Machine Learning",
        type: "Core Elective",
        credits: 4,
        faculty: "Dr. Vikramaditya Nair",
        externals: { obtained: 51, max: 60 },
        internals: [
          { label: "Mid-Term Exam 1", obtained: 13.5, max: 15 },
          { label: "Mid-Term Exam 2", obtained: 14, max: 15 },
          { label: "ML Model Capstone Notebook", obtained: 5, max: 5 },
          { label: "Math for ML Quiz", obtained: 4.5, max: 5 },
        ],
      },
      {
        code: "CS207",
        name: "Theory of Computation & Compiler Design",
        type: "Core Theory",
        credits: 3,
        faculty: "Dr. P. Subramanian",
        externals: { obtained: 45, max: 60 },
        internals: [
          { label: "Mid-Term Exam 1", obtained: 12, max: 15 },
          { label: "Mid-Term Exam 2", obtained: 13, max: 15 },
          { label: "Automata & Lex/Yacc Lab", obtained: 4.5, max: 5 },
          { label: "Quizzes & Attendance", obtained: 4.5, max: 5 },
        ],
      },
    ],
  },
];

export const DEFAULT_FACULTY_ROSTERS: Record<string, FacultyCourseRoster> = {
  CS204: {
    code: "CS204",
    name: "Computer Networks & Distributed Systems",
    section: "B.Tech CSE — Sem 4 • Section A",
    credits: 4,
    faculty: "Dr. K. Siddharth",
    componentLabels: ["Mid-Term Exam 1", "Mid-Term Exam 2", "Wireshark & Socket Lab", "Protocol Quiz & Attendance"],
    students: [
      { id: "2024CS1042", name: "Aarav Sharma", isPrimaryStudent: true, m1: 14.5, m2: 14.5, asg: 5.0, lab: 4.5, ext: 55.0 },
      { id: "2303A51526", name: "Saiteja Ginne", isPrimaryStudent: true, m1: 14.5, m2: 14.5, asg: 5.0, lab: 4.5, ext: 55.0 },
      { id: "2024CS1014", name: "Diya Patel", isPrimaryStudent: false, m1: 15.0, m2: 14.0, asg: 5.0, lab: 5.0, ext: 56.0 },
      { id: "2024CS1028", name: "Rohan Deshmukh", isPrimaryStudent: false, m1: 12.5, m2: 13.0, asg: 4.0, lab: 4.5, ext: 46.0 },
      { id: "2024CS1033", name: "Meera Nair", isPrimaryStudent: false, m1: 13.5, m2: 12.0, asg: 4.5, lab: 4.0, ext: 42.0 },
      { id: "2024CS1051", name: "Kabir Malhotra", isPrimaryStudent: false, m1: 11.0, m2: 10.5, asg: 3.5, lab: 4.0, ext: 36.0 },
      { id: "2024CS1064", name: "Ananya Reddy", isPrimaryStudent: false, m1: 14.0, m2: 13.5, asg: 4.5, lab: 4.5, ext: 49.0 },
      { id: "2024CS1072", name: "Siddharth Joshi", isPrimaryStudent: false, m1: 9.5, m2: 10.0, asg: 3.0, lab: 3.5, ext: 28.0 },
      { id: "2024CS1085", name: "Ishaan Choudhary", isPrimaryStudent: false, m1: 7.0, m2: 6.5, asg: 2.5, lab: 2.0, ext: 18.0 },
    ],
  },
  CS205: {
    code: "CS205",
    name: "Software Engineering & Agile Full-Stack Dev",
    section: "B.Tech CSE — Sem 4 • Section A",
    credits: 4,
    faculty: "Prof. Neha Kulkarni",
    componentLabels: ["Mid-Term Exam 1", "Mid-Term Exam 2", "Sprint Deliverable & CI/CD", "Architecture Review Quiz"],
    students: [
      { id: "2024CS1042", name: "Aarav Sharma", isPrimaryStudent: true, m1: 14.0, m2: 15.0, asg: 5.0, lab: 5.0, ext: 57.0 },
      { id: "2303A51526", name: "Saiteja Ginne", isPrimaryStudent: true, m1: 14.0, m2: 15.0, asg: 5.0, lab: 5.0, ext: 57.0 },
      { id: "2024CS1014", name: "Diya Patel", isPrimaryStudent: false, m1: 14.5, m2: 14.5, asg: 5.0, lab: 4.5, ext: 54.0 },
      { id: "2024CS1028", name: "Rohan Deshmukh", isPrimaryStudent: false, m1: 13.0, m2: 12.5, asg: 4.5, lab: 4.0, ext: 48.0 },
      { id: "2024CS1033", name: "Meera Nair", isPrimaryStudent: false, m1: 14.0, m2: 13.5, asg: 5.0, lab: 4.5, ext: 51.0 },
      { id: "2024CS1051", name: "Kabir Malhotra", isPrimaryStudent: false, m1: 10.5, m2: 11.0, asg: 4.0, lab: 3.5, ext: 38.0 },
      { id: "2024CS1064", name: "Ananya Reddy", isPrimaryStudent: false, m1: 13.5, m2: 14.0, asg: 4.5, lab: 4.5, ext: 50.0 },
      { id: "2024CS1072", name: "Siddharth Joshi", isPrimaryStudent: false, m1: 10.0, m2: 9.5, asg: 3.5, lab: 3.0, ext: 31.0 },
    ],
  },
  CS206: {
    code: "CS206",
    name: "Artificial Intelligence & Machine Learning",
    section: "B.Tech CSE — Sem 4 • Section A",
    credits: 4,
    faculty: "Dr. Vikramaditya Nair",
    componentLabels: ["Mid-Term Exam 1", "Mid-Term Exam 2", "ML Model Capstone Notebook", "Math for ML Quiz"],
    students: [
      { id: "2024CS1042", name: "Aarav Sharma", isPrimaryStudent: true, m1: 13.5, m2: 14.0, asg: 5.0, lab: 4.5, ext: 51.0 },
      { id: "2303A51526", name: "Saiteja Ginne", isPrimaryStudent: true, m1: 13.5, m2: 14.0, asg: 5.0, lab: 4.5, ext: 51.0 },
      { id: "2024CS1014", name: "Diya Patel", isPrimaryStudent: false, m1: 15.0, m2: 15.0, asg: 5.0, lab: 5.0, ext: 58.0 },
      { id: "2024CS1028", name: "Rohan Deshmukh", isPrimaryStudent: false, m1: 11.5, m2: 12.0, asg: 4.0, lab: 4.0, ext: 43.0 },
      { id: "2024CS1033", name: "Meera Nair", isPrimaryStudent: false, m1: 12.5, m2: 13.0, asg: 4.5, lab: 4.5, ext: 45.0 },
      { id: "2024CS1051", name: "Kabir Malhotra", isPrimaryStudent: false, m1: 9.5, m2: 10.0, asg: 3.5, lab: 3.0, ext: 32.0 },
      { id: "2024CS1064", name: "Ananya Reddy", isPrimaryStudent: false, m1: 14.0, m2: 13.5, asg: 5.0, lab: 4.5, ext: 52.0 },
    ],
  },
  CS207: {
    code: "CS207",
    name: "Theory of Computation & Compiler Design",
    section: "B.Tech CSE — Sem 4 • Section A",
    credits: 3,
    faculty: "Dr. P. Subramanian",
    componentLabels: ["Mid-Term Exam 1", "Mid-Term Exam 2", "Automata & Lex/Yacc Lab", "Quizzes & Attendance"],
    students: [
      { id: "2024CS1042", name: "Aarav Sharma", isPrimaryStudent: true, m1: 12.0, m2: 13.0, asg: 4.5, lab: 4.5, ext: 45.0 },
      { id: "2303A51526", name: "Saiteja Ginne", isPrimaryStudent: true, m1: 12.0, m2: 13.0, asg: 4.5, lab: 4.5, ext: 45.0 },
      { id: "2024CS1014", name: "Diya Patel", isPrimaryStudent: false, m1: 14.0, m2: 13.5, asg: 4.5, lab: 4.5, ext: 50.0 },
      { id: "2024CS1028", name: "Rohan Deshmukh", isPrimaryStudent: false, m1: 11.0, m2: 11.5, asg: 4.0, lab: 3.5, ext: 40.0 },
      { id: "2024CS1033", name: "Meera Nair", isPrimaryStudent: false, m1: 13.0, m2: 12.5, asg: 4.5, lab: 4.0, ext: 44.0 },
      { id: "2024CS1051", name: "Kabir Malhotra", isPrimaryStudent: false, m1: 8.5, m2: 9.0, asg: 3.0, lab: 3.0, ext: 25.0 },
      { id: "2024CS1064", name: "Ananya Reddy", isPrimaryStudent: false, m1: 13.5, m2: 13.0, asg: 4.5, lab: 4.5, ext: 48.0 },
    ],
  },
};

// Calculate enriched stats for a semester
export function calculateSemesterStats(semObj: SemesterGradeRecord): EnrichedSemesterGradeRecord {
  let totalCredits = 0;
  let weightedGradePoints = 0;
  let totalInternalObtained = 0;
  let totalInternalMax = 0;
  let hasFailedCourse = false;

  const enrichedCourses: EnrichedCourseGradeRecord[] = semObj.courses.map((course) => {
    const internalObtained = course.internals.reduce((sum, item) => sum + item.obtained, 0);
    const internalMax = course.internals.reduce((sum, item) => sum + item.max, 0);
    const totalMarks = Number((internalObtained + course.externals.obtained).toFixed(1));
    const gradeInfo = evaluateGrade(totalMarks);
    const creditPoints = course.credits * gradeInfo.point;

    if (gradeInfo.letter === "F") {
      hasFailedCourse = true;
    }

    totalCredits += course.credits;
    weightedGradePoints += creditPoints;
    totalInternalObtained += internalObtained;
    totalInternalMax += internalMax;

    return {
      ...course,
      internalObtained: Number(internalObtained.toFixed(1)),
      internalMax,
      totalMarks,
      gradeInfo,
      creditPoints,
    };
  });

  const sgpa = totalCredits > 0 ? Number((weightedGradePoints / totalCredits).toFixed(2)) : 0;
  const internalPercentage = totalInternalMax > 0 ? Number(((totalInternalObtained / totalInternalMax) * 100).toFixed(1)) : 0;

  return {
    ...semObj,
    courses: enrichedCourses,
    totalCredits,
    weightedGradePoints,
    totalInternalObtained: Number(totalInternalObtained.toFixed(1)),
    totalInternalMax,
    sgpa,
    internalPercentage,
    hasFailedCourse,
  };
}

// Compute cumulative academic summary across all semesters
export function calculateAcademicSummary(academicList: SemesterGradeRecord[]): AcademicSummary {
  const enrichedSemesters = academicList.map(calculateSemesterStats);
  let cumulativeCredits = 0;
  let cumulativeCreditPoints = 0;

  enrichedSemesters.forEach((sem) => {
    cumulativeCredits += sem.totalCredits;
    cumulativeCreditPoints += sem.weightedGradePoints;
  });

  const cgpa = cumulativeCredits > 0 ? Number((cumulativeCreditPoints / cumulativeCredits).toFixed(2)) : 0;

  return {
    semesters: enrichedSemesters,
    cumulativeCredits,
    cumulativeCreditPoints,
    cgpa,
  };
}

// Synchronize Faculty Rosters into Student Semester 4 Record
export function syncFacultyMarksIntoAcademicData(
  rosters: Record<string, FacultyCourseRoster>,
  targetRollOrId: string = "2024CS1042",
  baseAcademicData: SemesterGradeRecord[] = DEFAULT_ACADEMIC_DATA
): SemesterGradeRecord[] {
  // Deep clone to avoid mutations
  const cloned: SemesterGradeRecord[] = JSON.parse(JSON.stringify(baseAcademicData));
  const sem4 = cloned.find((s) => s.semester === 4);
  if (!sem4) return cloned;

  sem4.courses.forEach((course) => {
    const rCourse = rosters[course.code];
    if (!rCourse) return;
    // Match by target roll or standard primary student
    const studentEntry =
      rCourse.students.find((s) => s.id === targetRollOrId) ||
      rCourse.students.find((s) => s.id === "2024CS1042") ||
      rCourse.students.find((s) => s.isPrimaryStudent);

    if (studentEntry) {
      course.externals.obtained = studentEntry.ext;
      if (course.internals[0]) course.internals[0].obtained = studentEntry.m1;
      if (course.internals[1]) course.internals[1].obtained = studentEntry.m2;
      if (course.internals[2]) course.internals[2].obtained = studentEntry.asg;
      if (course.internals[3]) course.internals[3].obtained = studentEntry.lab;
    }
  });

  return cloned;
}

// Storage helpers
export function loadSavedFacultyRosters(): Record<string, FacultyCourseRoster> {
  if (typeof window === "undefined") return DEFAULT_FACULTY_ROSTERS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ROSTERS);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error("Failed to load saved faculty rosters:", err);
  }
  return JSON.parse(JSON.stringify(DEFAULT_FACULTY_ROSTERS));
}

export function saveFacultyRosters(rosters: Record<string, FacultyCourseRoster>): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY_ROSTERS, JSON.stringify(rosters));
    // Dispatch custom event for immediate multi-view sync
    window.dispatchEvent(new CustomEvent("gradebook_roster_updated", { detail: rosters }));
  } catch (err) {
    console.error("Failed to save faculty rosters:", err);
  }
}

export function loadSavedAcademicData(targetRoll?: string): SemesterGradeRecord[] {
  const rosters = loadSavedFacultyRosters();
  return syncFacultyMarksIntoAcademicData(rosters, targetRoll);
}
