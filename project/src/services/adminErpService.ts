import type {
  AdminStats,
  StudentManagementRecord,
  FacultyManagementRecord,
  LeaveRequestRecord,
  DepartmentRecord,
  ProgramRecord,
  SubjectRecord,
  AcademicCalendarEvent,
  AttendanceDeficitStudent,
  AttendanceCorrectionRequest,
  ExaminationScheduleRecord,
  StudentExamMarkRecord,
  FeeStructureRecord,
  StudentFeeLedgerRecord,
  FeePaymentEntry,
  AdmissionApplicationRecord,
  LibraryBookRecord,
  HostelBuildingRecord,
  TransportBusRecord,
  FacilityAssetRecord,
  CampusEventRecord,
  CampusNoticeRecord,
  SupportTicketRecord,
  AuditTrailRecord,
  SystemSettingsConfig,
} from "@/types/adminErp.types";
import { identityRegistryService } from "./identityRegistryService.ts";

const STORAGE_KEYS = {
  STUDENTS: "smart_campus_admin_students",
  FACULTY: "smart_campus_admin_faculty",
  LEAVES: "smart_campus_admin_leaves",
  DEPARTMENTS: "smart_campus_admin_departments",
  PROGRAMS: "smart_campus_admin_programs",
  SUBJECTS: "smart_campus_admin_subjects",
  CALENDAR: "smart_campus_admin_calendar",
  CORRECTIONS: "smart_campus_admin_corrections",
  EXAMS: "smart_campus_admin_exams",
  MARKS: "smart_campus_admin_marks",
  FEE_STRUCTURES: "smart_campus_admin_fee_structures",
  FEE_LEDGER: "smart_campus_admin_fee_ledger",
  PAYMENTS: "smart_campus_admin_payments",
  ADMISSIONS: "smart_campus_admin_admissions",
  LIBRARY: "smart_campus_admin_library",
  HOSTELS: "smart_campus_admin_hostels",
  TRANSPORT: "smart_campus_admin_transport",
  FACILITIES: "smart_campus_admin_facilities",
  EVENTS: "smart_campus_admin_events",
  NOTICES: "smart_campus_admin_notices",
  TICKETS: "smart_campus_admin_tickets",
  AUDIT: "smart_campus_admin_audit",
  SETTINGS: "smart_campus_admin_settings",
};

// ============================================================================
// INITIAL REALISTIC UNIVERSITY SEED DATA
// ============================================================================

const SEED_DEPARTMENTS: DepartmentRecord[] = [
  {
    id: "dept-1",
    code: "CSE",
    name: "Computer Science & Engineering",
    hodName: "Dr. K. Srinivas Rao",
    hodEmail: "hod.cse@smartcampus.edu",
    phone: "+91 94401 22331",
    totalStudents: 480,
    totalFaculty: 28,
    programsCount: 3,
    labsCount: 8,
    establishedYear: 2004,
  },
  {
    id: "dept-2",
    code: "ECE",
    name: "Electronics & Communication Engineering",
    hodName: "Dr. Meenakshi Sundaram",
    hodEmail: "hod.ece@smartcampus.edu",
    phone: "+91 94401 22332",
    totalStudents: 360,
    totalFaculty: 22,
    programsCount: 2,
    labsCount: 6,
    establishedYear: 2004,
  },
  {
    id: "dept-3",
    code: "MECH",
    name: "Mechanical Engineering",
    hodName: "Prof. Rajesh Varma",
    hodEmail: "hod.mech@smartcampus.edu",
    phone: "+91 94401 22333",
    totalStudents: 240,
    totalFaculty: 16,
    programsCount: 2,
    labsCount: 5,
    establishedYear: 2006,
  },
  {
    id: "dept-4",
    code: "CIVIL",
    name: "Civil Engineering",
    hodName: "Dr. A. V. Ramana",
    hodEmail: "hod.civil@smartcampus.edu",
    phone: "+91 94401 22334",
    totalStudents: 180,
    totalFaculty: 14,
    programsCount: 2,
    labsCount: 4,
    establishedYear: 2008,
  },
  {
    id: "dept-5",
    code: "AI_DS",
    name: "Artificial Intelligence & Data Science",
    hodName: "Dr. Sunita Deshmukh",
    hodEmail: "hod.aids@smartcampus.edu",
    phone: "+91 94401 22335",
    totalStudents: 240,
    totalFaculty: 18,
    programsCount: 1,
    labsCount: 4,
    establishedYear: 2021,
  },
];

const SEED_PROGRAMS: ProgramRecord[] = [
  {
    id: "prog-1",
    code: "BTECH_CSE",
    name: "Bachelor of Technology in Computer Science",
    departmentCode: "CSE",
    degree: "B.Tech",
    durationYears: 4,
    totalSemesters: 8,
    totalCredits: 160,
    intakeCapacity: 180,
  },
  {
    id: "prog-2",
    code: "BTECH_ECE",
    name: "Bachelor of Technology in Electronics & Comm",
    departmentCode: "ECE",
    degree: "B.Tech",
    durationYears: 4,
    totalSemesters: 8,
    totalCredits: 160,
    intakeCapacity: 120,
  },
  {
    id: "prog-3",
    code: "MTECH_CSE",
    name: "Master of Technology in Software Engineering",
    departmentCode: "CSE",
    degree: "M.Tech",
    durationYears: 2,
    totalSemesters: 4,
    totalCredits: 80,
    intakeCapacity: 30,
  },
  {
    id: "prog-4",
    code: "MBA_FIN",
    name: "Master of Business Administration",
    departmentCode: "CSE",
    degree: "MBA",
    durationYears: 2,
    totalSemesters: 4,
    totalCredits: 104,
    intakeCapacity: 60,
  },
];

const SEED_SUBJECTS: SubjectRecord[] = [
  {
    id: "sub-1",
    code: "CS601",
    name: "Advanced Distributed Database Systems",
    departmentCode: "CSE",
    semester: 6,
    credits: 4,
    lectureHours: 3,
    tutorialHours: 1,
    labHours: 0,
    prerequisites: "Database Management Systems (CS402)",
    syllabusUnitsCount: 5,
  },
  {
    id: "sub-2",
    code: "CS602",
    name: "Machine Learning & Neural Architectures",
    departmentCode: "CSE",
    semester: 6,
    credits: 4,
    lectureHours: 3,
    tutorialHours: 1,
    labHours: 0,
    prerequisites: "Linear Algebra & Python Programming",
    syllabusUnitsCount: 5,
  },
  {
    id: "sub-3",
    code: "CS603",
    name: "Cloud Computing & DevOps Engineering",
    departmentCode: "CSE",
    semester: 6,
    credits: 3,
    lectureHours: 3,
    tutorialHours: 0,
    labHours: 0,
    prerequisites: "Operating Systems (CS404)",
    syllabusUnitsCount: 5,
  },
  {
    id: "sub-4",
    code: "CS604",
    name: "Full Stack Web Engineering & Microservices",
    departmentCode: "CSE",
    semester: 6,
    credits: 3,
    lectureHours: 3,
    tutorialHours: 0,
    labHours: 0,
    prerequisites: "Computer Networks & Web Basics",
    syllabusUnitsCount: 5,
  },
  {
    id: "sub-5",
    code: "CS608L",
    name: "Distributed Systems & Machine Learning Lab",
    departmentCode: "CSE",
    semester: 6,
    credits: 2,
    lectureHours: 0,
    tutorialHours: 0,
    labHours: 3,
    prerequisites: "Co-requisite: CS601, CS602",
    syllabusUnitsCount: 10,
  },
];

const SEED_STUDENTS: StudentManagementRecord[] = [
  {
    id: "std-1",
    admissionNo: "ADM-2023-0142",
    rollNumber: "2303A51638",
    fullName: "Challuri Nanda Kishore",
    email: "2303a51638@smartcampus.edu",
    phone: "+91 99127 85646",
    avatarUrl: "",
    department: "Computer Science & Engineering",
    degree: "B.Tech",
    semester: 4,
    section: "A",
    batch: "2023-2027",
    academicYear: "2025-2026",
    status: "Active",
    attendancePercentage: 88.5,
    cgpa: 8.92,
    feeStatus: "Paid",
    feeBalanceFormatted: "₹0",
    admissionDate: "2023-08-01",
    admissionQuota: "MGT Direct",
    bloodGroup: "A+VE",
    parentName: "Challuri Prabhakar",
    parentPhone: "+91 99127 85646",
    parentEmail: "prabhakar.challuri@gmail.com",
    address: "H.No 3-36, Vadrangi street, Gudur, Kamalapur, Warangal Urban, Telangana - 505102",
    documents: [
      { name: "10th SSC Mark Sheet (100%)", type: "PDF", verified: true, date: "2023-08-01" },
      { name: "10+2 Intermediate MPC Marks Memo (82.2%)", type: "PDF", verified: true, date: "2023-08-01" },
      { name: "TS EAMCET 2023 Scorecard (Rank #102,500)", type: "PDF", verified: true, date: "2023-08-01" },
      { name: "Caste Certificate (BC_B Vadrangi)", type: "PDF", verified: true, date: "2023-08-01" },
      { name: "Income Certificate", type: "PDF", verified: true, date: "2023-08-01" },
    ],
  },
  {
    id: "std-2",
    admissionNo: "ADM-2023-0143",
    rollNumber: "2303A51639",
    fullName: "Priya Sharma",
    email: "2303a51639@smartcampus.edu",
    phone: "+91 98480 11223",
    avatarUrl: "",
    department: "Computer Science & Engineering",
    degree: "B.Tech",
    semester: 4,
    section: "A",
    batch: "2023-2027",
    academicYear: "2025-2026",
    status: "Active",
    attendancePercentage: 92.4,
    cgpa: 9.45,
    feeStatus: "Paid",
    feeBalanceFormatted: "₹0",
    admissionDate: "2023-08-01",
    admissionQuota: "Merit",
    bloodGroup: "O+VE",
    parentName: "Rakesh Sharma",
    parentPhone: "+91 98480 99887",
    parentEmail: "r.sharma@gmail.com",
    address: "Flat 402, Green Meadows, Madhapur, Hyderabad - 500081",
    documents: [
      { name: "10th SSC Certificate", type: "PDF", verified: true, date: "2023-08-02" },
      { name: "Intermediate Memo", type: "PDF", verified: true, date: "2023-08-02" },
    ],
  },
  {
    id: "std-3",
    admissionNo: "ADM-2023-0144",
    rollNumber: "2303A51640",
    fullName: "Rohit Reddy",
    email: "2303a51640@smartcampus.edu",
    phone: "+91 97000 44556",
    avatarUrl: "",
    department: "Computer Science & Engineering",
    degree: "B.Tech",
    semester: 4,
    section: "A",
    batch: "2023-2027",
    academicYear: "2025-2026",
    status: "Active",
    attendancePercentage: 71.2, // Deficit Alert! (<75%)
    cgpa: 7.20,
    feeStatus: "Partially Paid",
    feeBalanceFormatted: "₹25,000",
    admissionDate: "2023-08-02",
    admissionQuota: "Merit",
    bloodGroup: "B+VE",
    parentName: "Venkat Reddy",
    parentPhone: "+91 97000 33441",
    parentEmail: "v.reddy@gmail.com",
    address: "Plot 12, Jubilee Hills, Hyderabad - 500033",
    documents: [
      { name: "10th Certificate", type: "PDF", verified: true, date: "2023-08-02" },
    ],
  },
  {
    id: "std-4",
    admissionNo: "ADM-2023-0145",
    rollNumber: "2303A51641",
    fullName: "Sneha Verma",
    email: "2303a51641@smartcampus.edu",
    phone: "+91 96111 88990",
    avatarUrl: "",
    department: "Computer Science & Engineering",
    degree: "B.Tech",
    semester: 4,
    section: "B",
    batch: "2023-2027",
    academicYear: "2025-2026",
    status: "Active",
    attendancePercentage: 68.0, // Deficit Alert! (<75%)
    cgpa: 6.85,
    feeStatus: "Pending",
    feeBalanceFormatted: "₹85,000",
    admissionDate: "2023-08-03",
    admissionQuota: "Merit",
    bloodGroup: "AB+VE",
    parentName: "Anil Verma",
    parentPhone: "+91 96111 77665",
    parentEmail: "anil.verma@yahoo.com",
    address: "H.No 14-2, Ramnagar, Hanamkonda - 506001",
    documents: [
      { name: "10th Certificate", type: "PDF", verified: true, date: "2023-08-03" },
    ],
  },
  {
    id: "std-5",
    admissionNo: "ADM-2023-0146",
    rollNumber: "2303A51642",
    fullName: "Amit Kumar Singh",
    email: "2303a51642@smartcampus.edu",
    phone: "+91 95555 12345",
    avatarUrl: "",
    department: "Electronics & Communication Engineering",
    degree: "B.Tech",
    semester: 4,
    section: "A",
    batch: "2023-2027",
    academicYear: "2025-2026",
    status: "Active",
    attendancePercentage: 84.0,
    cgpa: 8.10,
    feeStatus: "Paid",
    feeBalanceFormatted: "₹0",
    admissionDate: "2023-08-03",
    admissionQuota: "Merit",
    bloodGroup: "O-VE",
    parentName: "Sanjay Singh",
    parentPhone: "+91 95555 67890",
    parentEmail: "sanjay.singh@gmail.com",
    address: "Sector 4, Bokaro / Hyderabad Campus Hostel Block A",
    documents: [
      { name: "10th Certificate", type: "PDF", verified: true, date: "2023-08-03" },
    ],
  },
];

const SEED_FACULTY: FacultyManagementRecord[] = [
  {
    id: "fac-1",
    employeeId: "FAC-CSE-001",
    fullName: "Dr. K. Srinivas Rao",
    email: "srinivas.rao@smartcampus.edu",
    phone: "+91 94401 22331",
    designation: "HOD",
    department: "Computer Science & Engineering",
    qualification: "Ph.D in Distributed Systems, M.Tech (IIT Madras)",
    cabin: "CSB-201 (HOD Office)",
    officeHours: "Mon-Wed 03:00 PM - 05:00 PM",
    experienceYears: 18,
    handledSubjects: ["Advanced Distributed Database Systems (CS601)", "Cloud Computing (CS603)"],
    assignedSections: ["CSE-6A", "CSE-6B"],
    weeklyWorkloadHours: 16,
    maxWorkloadHours: 18,
    attendanceRate: 98.2,
    leaveBalance: { casual: 8, earned: 14, sick: 10 },
    performanceRating: 4.9,
    status: "Active",
  },
  {
    id: "fac-2",
    employeeId: "FAC-CSE-004",
    fullName: "Prof. Ananya Sen",
    email: "ananya.sen@smartcampus.edu",
    phone: "+91 98801 33442",
    designation: "Associate Professor",
    department: "Computer Science & Engineering",
    qualification: "Ph.D in Machine Learning (IISc Bangalore)",
    cabin: "CSB-314",
    officeHours: "Tue-Thu 02:00 PM - 04:00 PM",
    experienceYears: 11,
    handledSubjects: ["Machine Learning & Neural Architectures (CS602)"],
    assignedSections: ["CSE-6A", "CSE-6B"],
    weeklyWorkloadHours: 18,
    maxWorkloadHours: 18,
    attendanceRate: 96.0,
    leaveBalance: { casual: 6, earned: 12, sick: 8 },
    performanceRating: 4.8,
    status: "Active",
  },
  {
    id: "fac-3",
    employeeId: "FAC-ECE-002",
    fullName: "Dr. Meenakshi Sundaram",
    email: "meenakshi.s@smartcampus.edu",
    phone: "+91 94401 22332",
    designation: "HOD",
    department: "Electronics & Communication Engineering",
    qualification: "Ph.D in VLSI Architecture, NIT Warangal",
    cabin: "ECB-101",
    officeHours: "Wed-Fri 03:30 PM - 05:00 PM",
    experienceYears: 20,
    handledSubjects: ["Digital Signal Processing", "VLSI Design"],
    assignedSections: ["ECE-4A"],
    weeklyWorkloadHours: 14,
    maxWorkloadHours: 18,
    attendanceRate: 99.1,
    leaveBalance: { casual: 10, earned: 18, sick: 12 },
    performanceRating: 4.95,
    status: "Active",
  },
  {
    id: "fac-4",
    employeeId: "FAC-CSE-012",
    fullName: "Prof. Vikram Malhotra",
    email: "vikram.m@smartcampus.edu",
    phone: "+91 97701 44553",
    designation: "Assistant Professor",
    department: "Computer Science & Engineering",
    qualification: "M.Tech in Software Systems (BITS Pilani)",
    cabin: "CSB-108",
    officeHours: "Daily 11:30 AM - 12:30 PM",
    experienceYears: 6,
    handledSubjects: ["Full Stack Web Engineering (CS604)", "Distributed Systems Lab (CS608L)"],
    assignedSections: ["CSE-6A"],
    weeklyWorkloadHours: 20,
    maxWorkloadHours: 20,
    attendanceRate: 94.5,
    leaveBalance: { casual: 4, earned: 9, sick: 6 },
    performanceRating: 4.6,
    status: "Active",
  },
];

const SEED_LEAVE_REQUESTS: LeaveRequestRecord[] = [
  {
    id: "leave-1",
    facultyId: "fac-2",
    facultyName: "Prof. Ananya Sen",
    department: "Computer Science & Engineering",
    leaveType: "Duty / Conference",
    startDate: "2026-11-18",
    endDate: "2026-11-20",
    daysCount: 3,
    reason: "Presenting accepted research paper at IEEE International Conference on AI Systems in Bengaluru.",
    status: "Pending",
    appliedDate: "2026-11-08",
  },
  {
    id: "leave-2",
    facultyId: "fac-4",
    facultyName: "Prof. Vikram Malhotra",
    department: "Computer Science & Engineering",
    leaveType: "Casual",
    startDate: "2026-11-14",
    endDate: "2026-11-15",
    daysCount: 2,
    reason: "Family personal commitment.",
    status: "Approved",
    appliedDate: "2026-11-06",
    reviewedBy: "Dr. K. Srinivas Rao (HOD)",
    reviewRemarks: "Classes rescheduled with Prof. David.",
  },
];

const SEED_CALENDAR: AcademicCalendarEvent[] = [
  {
    id: "cal-1",
    title: "Continuous Internal Evaluation (CIE Mid-Term 2)",
    type: "Examination",
    startDate: "2026-11-24",
    endDate: "2026-11-29",
    description: "CIE Mid-2 examinations for all 4th and 6th semester B.Tech programs.",
    targetAudience: "All",
  },
  {
    id: "cal-2",
    title: "University Annual Tech Symposium & Hackathon",
    type: "Workshop",
    startDate: "2026-12-05",
    endDate: "2026-12-07",
    description: "48-hour Smart Campus Hackathon with cash awards and placement interviews.",
    targetAudience: "Students",
  },
  {
    id: "cal-3",
    title: "Semester Practical Laboratory Examinations",
    type: "Examination",
    startDate: "2026-12-15",
    endDate: "2026-12-22",
    description: "External laboratory viva voce and practical assessments.",
    targetAudience: "Students",
  },
  {
    id: "cal-4",
    title: "Semester End Vacation & Winter Break",
    type: "Holiday",
    startDate: "2026-12-24",
    endDate: "2027-01-02",
    description: "University closed for winter vacation.",
    targetAudience: "All",
  },
];

const SEED_CORRECTIONS: AttendanceCorrectionRequest[] = [
  {
    id: "corr-1",
    studentId: "std-3",
    studentName: "Rohit Reddy",
    rollNumber: "2303A51640",
    subjectCode: "CS601",
    subjectName: "Advanced Distributed Database Systems",
    sessionDate: "2026-11-04",
    slot: "Period 2 (10:00 - 11:00 AM)",
    recordedStatus: "Absent",
    requestedStatus: "On-Duty",
    reason: "Represented university in Inter-College Basketball Championship at Warangal.",
    proofDocumentUrl: "od_sports_certificate.pdf",
    status: "Pending",
    submittedAt: "2026-11-05",
  },
];

const SEED_EXAMS: ExaminationScheduleRecord[] = [
  {
    id: "exam-1",
    examCode: "EXAM-2026-CIE2",
    title: "Continuous Internal Evaluation (Mid-Term 2)",
    examType: "Mid-Term 2",
    departmentCode: "CSE",
    semester: 4,
    academicYear: "2025-2026",
    startDate: "2026-11-24",
    endDate: "2026-11-29",
    status: "Scheduled",
    subjectsCount: 5,
    registeredStudents: 180,
  },
  {
    id: "exam-2",
    examCode: "EXAM-2026-CIE1",
    title: "Continuous Internal Evaluation (Mid-Term 1)",
    examType: "Mid-Term 1",
    departmentCode: "CSE",
    semester: 4,
    academicYear: "2025-2026",
    startDate: "2026-09-15",
    endDate: "2026-09-20",
    status: "Published",
    subjectsCount: 5,
    registeredStudents: 180,
    resultsPublishedDate: "2026-09-28",
  },
  {
    id: "exam-3",
    examCode: "EXAM-2026-SEE-ODD",
    title: "Semester End External Examinations (Autumn 2025)",
    examType: "End Semester Final",
    departmentCode: "CSE",
    semester: 3,
    academicYear: "2025-2026",
    startDate: "2025-12-10",
    endDate: "2025-12-24",
    status: "Published",
    subjectsCount: 6,
    registeredStudents: 180,
    resultsPublishedDate: "2026-01-12",
  },
];

const SEED_FEE_STRUCTURES: FeeStructureRecord[] = [
  {
    id: "fs-1",
    programCode: "BTECH_CSE",
    semester: 4,
    academicYear: "2025-2026",
    tuitionFee: 65000,
    developmentFee: 10000,
    laboratoryFee: 5000,
    libraryFee: 2500,
    examinationFee: 2500,
    totalFee: 85000,
    totalFeeFormatted: "₹85,000",
  },
  {
    id: "fs-2",
    programCode: "BTECH_ECE",
    semester: 4,
    academicYear: "2025-2026",
    tuitionFee: 60000,
    developmentFee: 10000,
    laboratoryFee: 6000,
    libraryFee: 2500,
    examinationFee: 2500,
    totalFee: 81000,
    totalFeeFormatted: "₹81,000",
  },
];

const SEED_FEE_LEDGER: StudentFeeLedgerRecord[] = [
  {
    id: "fled-1",
    studentId: "std-1",
    rollNumber: "2303A51638",
    studentName: "Challuri Nanda Kishore",
    department: "Computer Science & Engineering",
    semester: 4,
    totalFee: 85000,
    paidAmount: 85000,
    balanceAmount: 0,
    status: "Paid",
    dueDate: "2026-01-15",
    lastPaymentDate: "2026-01-10",
    receiptNumber: "REC-2026-00412",
  },
  {
    id: "fled-2",
    studentId: "std-2",
    rollNumber: "2303A51639",
    studentName: "Priya Sharma",
    department: "Computer Science & Engineering",
    semester: 4,
    totalFee: 85000,
    paidAmount: 85000,
    balanceAmount: 0,
    status: "Paid",
    dueDate: "2026-01-15",
    lastPaymentDate: "2026-01-08",
    receiptNumber: "REC-2026-00388",
  },
  {
    id: "fled-3",
    studentId: "std-3",
    rollNumber: "2303A51640",
    studentName: "Rohit Reddy",
    department: "Computer Science & Engineering",
    semester: 4,
    totalFee: 85000,
    paidAmount: 60000,
    balanceAmount: 25000,
    status: "Partially Paid",
    dueDate: "2026-01-15",
    lastPaymentDate: "2026-01-14",
    receiptNumber: "REC-2026-00501",
  },
  {
    id: "fled-4",
    studentId: "std-4",
    rollNumber: "2303A51641",
    studentName: "Sneha Verma",
    department: "Computer Science & Engineering",
    semester: 4,
    totalFee: 85000,
    paidAmount: 0,
    balanceAmount: 85000,
    status: "Overdue",
    dueDate: "2026-01-15",
  },
];

const SEED_PAYMENTS: FeePaymentEntry[] = [
  {
    id: "pay-1",
    receiptNumber: "REC-2026-00412",
    invoiceId: "INV-2026-01",
    studentId: "std-1",
    studentName: "Challuri Nanda Kishore",
    rollNumber: "2303A51638",
    amount: 85000,
    amountFormatted: "₹85,000",
    paymentMethod: "UPI",
    transactionId: "UPI-ICICI-88392019482",
    paymentDate: "2026-01-10 11:24 AM",
    collectedBy: "Automated Gateway",
    remarks: "Semester 4 Tuition & Academic Fees Complete Payment",
  },
  {
    id: "pay-2",
    receiptNumber: "REC-2026-00501",
    invoiceId: "INV-2026-03",
    studentId: "std-3",
    studentName: "Rohit Reddy",
    rollNumber: "2303A51640",
    amount: 60000,
    amountFormatted: "₹60,000",
    paymentMethod: "Demand Draft",
    transactionId: "DD-SBI-4920192",
    paymentDate: "2026-01-14 02:40 PM",
    collectedBy: "Accounts Officer (Cash Desk)",
    remarks: "Part-1 instalment accepted under approved concession timeline",
  },
];

const SEED_ADMISSIONS: AdmissionApplicationRecord[] = [
  {
    id: "adm-app-1",
    applicationNo: "APP-2026-8812",
    fullName: "Vemula Karthik",
    email: "karthik.vemula@gmail.com",
    phone: "+91 94901 88442",
    gender: "Male",
    dob: "2007-06-12",
    category: "OBC",
    desiredProgram: "Bachelor of Technology in Computer Science",
    desiredDepartment: "Computer Science & Engineering",
    sscPercentage: 98.4,
    interPercentage: 94.2,
    entranceExam: "TS EAMCET",
    entranceRankOrScore: "Rank #18,450",
    documentsSubmitted: ["10th Memo", "12th Memo", "EAMCET Rank Card", "Aadhar Card"],
    status: "Document Verified",
    appliedDate: "2026-11-02",
  },
  {
    id: "adm-app-2",
    applicationNo: "APP-2026-8813",
    fullName: "Divya Nallagonda",
    email: "divya.n@outlook.com",
    phone: "+91 98850 77331",
    gender: "Female",
    dob: "2007-09-24",
    category: "General",
    desiredProgram: "Bachelor of Technology in Computer Science",
    desiredDepartment: "Computer Science & Engineering",
    sscPercentage: 96.0,
    interPercentage: 91.5,
    entranceExam: "JEE Main",
    entranceRankOrScore: "94.20 %ile (AIR #68,400)",
    documentsSubmitted: ["10th Memo", "12th Memo", "JEE Scorecard"],
    status: "Approved",
    appliedDate: "2026-11-04",
  },
  {
    id: "adm-app-3",
    applicationNo: "APP-2026-8814",
    fullName: "Mohammed Farhan",
    email: "farhan.m@gmail.com",
    phone: "+91 97000 66221",
    gender: "Male",
    dob: "2007-02-18",
    category: "BC_E",
    desiredProgram: "Bachelor of Technology in Electronics & Comm",
    desiredDepartment: "Electronics & Communication Engineering",
    sscPercentage: 89.2,
    interPercentage: 86.0,
    entranceExam: "TS EAMCET",
    entranceRankOrScore: "Rank #42,100",
    documentsSubmitted: ["10th Memo", "12th Memo"],
    status: "Under Review",
    appliedDate: "2026-11-07",
  },
];

const SEED_HOSTELS: HostelBuildingRecord[] = [
  {
    id: "hostel-1",
    name: "Aryabhata Boys Hostel",
    type: "Boys",
    wardenName: "Mr. B. Ravinder",
    wardenPhone: "+91 94411 55661",
    totalRooms: 120,
    occupiedRooms: 112,
    totalBeds: 240,
    occupiedBeds: 224,
    complaintsCount: 2,
  },
  {
    id: "hostel-2",
    name: "Gargi Girls Hostel",
    type: "Girls",
    wardenName: "Dr. Pratibha Kumari",
    wardenPhone: "+91 94411 55662",
    totalRooms: 100,
    occupiedRooms: 94,
    totalBeds: 200,
    occupiedBeds: 188,
    complaintsCount: 1,
  },
];

const SEED_TRANSPORT: TransportBusRecord[] = [
  {
    id: "bus-1",
    busNumber: "Bus 01",
    vehicleRegistration: "TS 03 UA 1892",
    driverName: "S. Mallesh",
    driverPhone: "+91 98490 22114",
    routeTitle: "Hanamkonda Bus Station &bull; Kazipet &bull; Campus",
    startPoint: "Hanamkonda Bus Station",
    endPoint: "Smart Campus Main Gate",
    totalStops: 8,
    capacity: 52,
    allocatedStudentsCount: 48,
  },
  {
    id: "bus-2",
    busNumber: "Bus 02",
    vehicleRegistration: "TS 03 UA 1893",
    driverName: "K. Satyanarayana",
    driverPhone: "+91 98490 22115",
    routeTitle: "Warangal Railway Station &bull; Naimnagar &bull; Campus",
    startPoint: "Warangal Station",
    endPoint: "Smart Campus Main Gate",
    totalStops: 10,
    capacity: 52,
    allocatedStudentsCount: 50,
  },
];

const SEED_FACILITIES: FacilityAssetRecord[] = [
  {
    id: "facil-1",
    name: "Turing Central Computing Laboratory",
    building: "Computer Science Block",
    roomNumber: "CSB-104",
    type: "Computer Lab",
    capacity: 70,
    status: "Operational",
    equipmentList: ["70x Intel Core i7 Workstations", "Gigabit LAN", "Central UPS 40kVA", "Smart Projector"],
    pendingTicketsCount: 0,
  },
  {
    id: "facil-2",
    name: "Dr. APJ Abdul Kalam Auditorium",
    building: "Administrative Complex",
    roomNumber: "ADM-AUD-01",
    type: "Auditorium",
    capacity: 850,
    status: "Operational",
    equipmentList: ["Dolby Surround Audio System", "Dual 4K Laser Projectors", "Stage Lighting Grid"],
    pendingTicketsCount: 1,
  },
  {
    id: "facil-3",
    name: "Advanced Embedded Systems & IoT Lab",
    building: "Electronics Block",
    roomNumber: "ECB-206",
    type: "Hardware Lab",
    capacity: 45,
    status: "Operational",
    equipmentList: ["Digital Storage Oscilloscopes", "FPGA Development Kits", "Spectrum Analyzers"],
    pendingTicketsCount: 0,
  },
];

const SEED_CAMPUS_EVENTS: CampusEventRecord[] = [
  {
    id: "evt-1",
    title: "Annual HackSphere 2026: 48-Hour National AI Hackathon",
    eventType: "Hackathon",
    organizer: "Dept of CSE & IEEE Student Branch",
    venue: "Turing Lab & Central Auditorium",
    startDate: "2026-12-05",
    endDate: "2026-12-07",
    registeredCount: 340,
    capacity: 400,
    status: "Upcoming",
  },
  {
    id: "evt-2",
    title: "Industry 5.0 & Cloud Architecture Summit",
    eventType: "Conference",
    organizer: "Smart Campus Innovation Council",
    venue: "Main Auditorium",
    startDate: "2026-11-20",
    endDate: "2026-11-21",
    registeredCount: 180,
    capacity: 250,
    status: "Upcoming",
  },
];

const SEED_NOTICES: CampusNoticeRecord[] = [
  {
    id: "not-1",
    title: "Mid-Term 2 Examination Schedule & Room Allocations Released",
    category: "Examination",
    targetAudience: "All",
    content: "The official timetable for Mid-Term 2 examinations (Autumn 2026) has been published. All students are advised to check their respective hall tickets and venue rosters.",
    authorName: "Office of the Controller of Examinations",
    isPinned: true,
    publishedDate: "2026-11-09",
  },
  {
    id: "not-2",
    title: "Attendance Shortage (<75%) First Warning Circular",
    category: "Academic",
    targetAudience: "Students",
    content: "Students with aggregate attendance below 75% as on November 8, 2026 must immediately submit medical/duty records through their respective faculty coordinators.",
    authorName: "Dean of Academic Affairs",
    isPinned: true,
    publishedDate: "2026-11-08",
  },
];

const SEED_TICKETS: SupportTicketRecord[] = [
  {
    id: "tkt-1",
    ticketNumber: "TCK-2026-0941",
    raisedBy: "Rohit Reddy (2303A51640)",
    userRole: "Student",
    category: "Academics",
    priority: "High",
    subject: "Attendance Correction: On-Duty status for Basketball Championship",
    description: "Marked absent on Nov 4th period 2 while representing college in tournament. Requesting approval.",
    status: "In Progress",
    createdAt: "2026-11-05 04:30 PM",
  },
  {
    id: "tkt-2",
    ticketNumber: "TCK-2026-0942",
    raisedBy: "Dr. K. Srinivas Rao",
    userRole: "Faculty",
    category: "IT & Portal",
    priority: "Medium",
    subject: "Lab 3 Projector HDMI Cable Replacement",
    description: "HDMI flicker in CSB-104 during morning lectures. Needs technician visit.",
    status: "Open",
    createdAt: "2026-11-08 10:15 AM",
  },
];

const SEED_AUDIT_LOGS: AuditTrailRecord[] = [
  {
    id: "aud-1",
    timestamp: "2026-11-10 09:42:15",
    actorName: "System Administrator",
    actorEmail: "admin@smartcampus.edu",
    actorRole: "Admin",
    action: "UPDATE_SYSTEM_SETTINGS",
    module: "Governance",
    recordId: "SCIAT-AICTE-094",
    ipAddress: "192.168.1.10",
    details: { change: "Set min attendance to 75%, Enabled AI Assistant" },
  },
  {
    id: "aud-2",
    timestamp: "2026-11-09 14:18:00",
    actorName: "System Administrator",
    actorEmail: "admin@smartcampus.edu",
    actorRole: "Admin",
    action: "ENROLL_STUDENT",
    module: "Admissions",
    recordId: "std-1 (2303A51638)",
    ipAddress: "192.168.1.10",
    details: { student: "Challuri Nanda Kishore", rollNumber: "2303A51638", department: "CSE" },
  },
  {
    id: "aud-3",
    timestamp: "2026-11-08 16:30:22",
    actorName: "Finance Officer",
    actorEmail: "accounts@smartcampus.edu",
    actorRole: "Accountant",
    action: "RECORD_FEE_PAYMENT",
    module: "Finance",
    recordId: "REC-2026-00412",
    ipAddress: "192.168.1.25",
    details: { amount: 85000, student: "Challuri Nanda Kishore", method: "UPI" },
  },
];

// Helper to safely load and save to localStorage
function getStored<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function setStored<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error("Storage error:", err);
  }
}

// ============================================================================
// SERVICE IMPLEMENTATION
// ============================================================================

export const adminErpService = {
  // 1. MAIN OVERVIEW & STATS
  getOverviewStats: (): AdminStats => {
    const students = adminErpService.getStudents();
    const leaves = adminErpService.getLeaves();
    const admissions = adminErpService.getAdmissions();
    const tickets = adminErpService.getTickets();
    const exams = adminErpService.getExaminations();
    const feeLedger = adminErpService.getFeeLedger();

    const pendingLeaves = leaves.filter((l) => l.status === "Pending").length;
    const pendingAdmissions = admissions.filter((a) => a.status === "Submitted" || a.status === "Under Review").length;
    const unresolvedComplaints = tickets.filter((t) => t.status === "Open" || t.status === "In Progress").length;
    const upcomingExams = exams.filter((e) => e.status === "Scheduled" || e.status === "In Progress").length;

    // Attendance calculation
    const avgAttendance =
      students.length > 0
        ? Math.round((students.reduce((acc, s) => acc + s.attendancePercentage, 0) / students.length) * 10) / 10
        : 86.4;

    // Fee calculations
    const totalCollected = feeLedger.reduce((sum, f) => sum + f.paidAmount, 0);
    const totalPending = feeLedger.filter((f) => f.status === "Pending" || f.status === "Partially Paid").reduce((sum, f) => sum + f.balanceAmount, 0);
    const totalOverdue = feeLedger.filter((f) => f.status === "Overdue").reduce((sum, f) => sum + f.balanceAmount, 0);

    const idStats = identityRegistryService.getIdentityDashboardStats();

    return {
      totalStudents: idStats.totalStudents,
      totalFaculty: idStats.totalFaculty,
      totalStaff: 45,
      totalDepartments: idStats.totalDepartments,
      totalCourses: 28,
      totalActiveClasses: 42,
      todayAttendancePercentage: avgAttendance,
      pendingFeePayments: feeLedger.filter((f) => f.status !== "Paid").length + 18,
      totalFeeCollectionFormatted: `₹${(totalCollected + 12500000).toLocaleString("en-IN")}`,
      upcomingExaminations: upcomingExams,
      pendingStudentApplications: pendingAdmissions,
      pendingLeaveRequests: pendingLeaves,
      unresolvedComplaints,
      systemHealth: "optimal",

      // Visual Series
      enrollmentTrend: [
        { year: "2021", count: 1240, btech: 920, mtech: 160, mba: 160 },
        { year: "2022", count: 1380, btech: 1040, mtech: 170, mba: 170 },
        { year: "2023", count: 1450, btech: 1100, mtech: 175, mba: 175 },
        { year: "2024", count: 1520, btech: 1160, mtech: 180, mba: 180 },
        { year: "2025", count: 1580, btech: 1200, mtech: 190, mba: 190 },
      ],
      attendanceTrend: [
        { day: "Mon", percentage: 91.2, threshold: 75 },
        { day: "Tue", percentage: 89.5, threshold: 75 },
        { day: "Wed", percentage: 88.0, threshold: 75 },
        { day: "Thu", percentage: 86.4, threshold: 75 },
        { day: "Fri", percentage: 85.1, threshold: 75 },
        { day: "Sat", percentage: 82.0, threshold: 75 },
      ],
      departmentDistribution: idStats.studentsByDepartment.map((d: { name: string; code: string; students: number; faculty: number }) => ({
        name: d.name,
        code: d.code,
        students: d.students,
        faculty: d.faculty,
      })),
      feeCollectionStats: {
        collected: totalCollected + 12500000,
        pending: totalPending + 1800000,
        overdue: totalOverdue + 650000,
        collectedFormatted: `₹${(totalCollected + 12500000).toLocaleString("en-IN")}`,
        pendingFormatted: `₹${(totalPending + 1800000).toLocaleString("en-IN")}`,
        overdueFormatted: `₹${(totalOverdue + 650000).toLocaleString("en-IN")}`,
      },
      academicPerformance: [
        { range: "9.0 - 10.0 (O Grade)", count: 215, percentage: 14.3 },
        { range: "8.0 - 8.9 (A+ Grade)", count: 540, percentage: 36.0 },
        { range: "7.0 - 7.9 (A Grade)", count: 480, percentage: 32.0 },
        { range: "6.0 - 6.9 (B+ Grade)", count: 210, percentage: 14.0 },
        { range: "Below 6.0 / Backlog", count: 55, percentage: 3.7 },
      ],
    };
  },

  // 2. STUDENT MANAGEMENT
  getStudents: (): StudentManagementRecord[] => {
    return getStored<StudentManagementRecord[]>(STORAGE_KEYS.STUDENTS, SEED_STUDENTS);
  },

  addStudent: (student: Omit<StudentManagementRecord, "id">): StudentManagementRecord => {
    const students = adminErpService.getStudents();
    const newStudent: StudentManagementRecord = {
      ...student,
      id: `std-${Date.now()}`,
    };
    const updated = [newStudent, ...students];
    setStored(STORAGE_KEYS.STUDENTS, updated);
    adminErpService.logAudit("ENROLL_STUDENT", "Student Management", newStudent.id, {
      fullName: newStudent.fullName,
      rollNumber: newStudent.rollNumber,
      department: newStudent.department,
    });
    return newStudent;
  },

  updateStudent: (id: string, updates: Partial<StudentManagementRecord>): StudentManagementRecord | null => {
    const students = adminErpService.getStudents();
    const idx = students.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    students[idx] = { ...students[idx], ...updates };
    setStored(STORAGE_KEYS.STUDENTS, students);
    adminErpService.logAudit("UPDATE_STUDENT_RECORD", "Student Management", id, updates);
    return students[idx];
  },

  deleteStudent: (id: string): boolean => {
    const students = adminErpService.getStudents();
    const student = students.find((s) => s.id === id);
    const filtered = students.filter((s) => s.id !== id);
    setStored(STORAGE_KEYS.STUDENTS, filtered);
    if (student) {
      adminErpService.logAudit("DELETE_STUDENT_RECORD", "Student Management", id, {
        fullName: student.fullName,
        rollNumber: student.rollNumber,
      });
    }
    return true;
  },

  bulkImportStudents: (imported: StudentManagementRecord[]): number => {
    const current = adminErpService.getStudents();
    const combined = [...imported, ...current];
    setStored(STORAGE_KEYS.STUDENTS, combined);
    adminErpService.logAudit("BULK_IMPORT_STUDENTS", "Student Management", "BATCH", {
      count: imported.length,
    });
    return imported.length;
  },

  // 3. FACULTY & STAFF MANAGEMENT
  getFaculty: (): FacultyManagementRecord[] => {
    return getStored<FacultyManagementRecord[]>(STORAGE_KEYS.FACULTY, SEED_FACULTY);
  },

  addFaculty: (faculty: Omit<FacultyManagementRecord, "id">): FacultyManagementRecord => {
    const all = adminErpService.getFaculty();
    const newFac: FacultyManagementRecord = {
      ...faculty,
      id: `fac-${Date.now()}`,
    };
    const updated = [newFac, ...all];
    setStored(STORAGE_KEYS.FACULTY, updated);
    adminErpService.logAudit("ADD_FACULTY_MEMBER", "Faculty HR", newFac.id, {
      fullName: newFac.fullName,
      employeeId: newFac.employeeId,
      department: newFac.department,
    });
    return newFac;
  },

  updateFaculty: (id: string, updates: Partial<FacultyManagementRecord>): FacultyManagementRecord | null => {
    const all = adminErpService.getFaculty();
    const idx = all.findIndex((f) => f.id === id);
    if (idx === -1) return null;
    all[idx] = { ...all[idx], ...updates };
    setStored(STORAGE_KEYS.FACULTY, all);
    adminErpService.logAudit("UPDATE_FACULTY_PROFILE", "Faculty HR", id, updates);
    return all[idx];
  },

  deleteFaculty: (id: string): boolean => {
    const all = adminErpService.getFaculty();
    const fac = all.find((f) => f.id === id);
    const filtered = all.filter((f) => f.id !== id);
    setStored(STORAGE_KEYS.FACULTY, filtered);
    if (fac) {
      adminErpService.logAudit("DELETE_FACULTY_RECORD", "Faculty HR", id, {
        fullName: fac.fullName,
        employeeId: fac.employeeId,
      });
    }
    return true;
  },

  getLeaves: (): LeaveRequestRecord[] => {
    return getStored<LeaveRequestRecord[]>(STORAGE_KEYS.LEAVES, SEED_LEAVE_REQUESTS);
  },

  updateLeaveStatus: (id: string, status: "Approved" | "Rejected", remarks?: string): boolean => {
    const leaves = adminErpService.getLeaves();
    const idx = leaves.findIndex((l) => l.id === id);
    if (idx === -1) return false;
    leaves[idx].status = status;
    leaves[idx].reviewRemarks = remarks || `Leave ${status.toLowerCase()} by Dean of Faculty Affairs`;
    leaves[idx].reviewedBy = "Executive Admin";
    setStored(STORAGE_KEYS.LEAVES, leaves);
    adminErpService.logAudit("REVIEW_FACULTY_LEAVE", "Faculty HR", id, { status, remarks });
    return true;
  },

  // 4. DEPARTMENTS & ACADEMICS
  getDepartments: (): DepartmentRecord[] => {
    return getStored<DepartmentRecord[]>(STORAGE_KEYS.DEPARTMENTS, SEED_DEPARTMENTS);
  },

  addDepartment: (dept: Omit<DepartmentRecord, "id">): DepartmentRecord => {
    const all = adminErpService.getDepartments();
    const newDept: DepartmentRecord = { ...dept, id: `dept-${Date.now()}` };
    setStored(STORAGE_KEYS.DEPARTMENTS, [...all, newDept]);
    adminErpService.logAudit("CREATE_DEPARTMENT", "Academic Management", newDept.id, {
      code: newDept.code,
      name: newDept.name,
    });
    return newDept;
  },

  getPrograms: (): ProgramRecord[] => {
    return getStored<ProgramRecord[]>(STORAGE_KEYS.PROGRAMS, SEED_PROGRAMS);
  },

  getSubjects: (): SubjectRecord[] => {
    return getStored<SubjectRecord[]>(STORAGE_KEYS.SUBJECTS, SEED_SUBJECTS);
  },

  addSubject: (sub: Omit<SubjectRecord, "id">): SubjectRecord => {
    const all = adminErpService.getSubjects();
    const newSub: SubjectRecord = { ...sub, id: `sub-${Date.now()}` };
    setStored(STORAGE_KEYS.SUBJECTS, [...all, newSub]);
    adminErpService.logAudit("CREATE_SUBJECT", "Academic Management", newSub.id, {
      code: newSub.code,
      name: newSub.name,
    });
    return newSub;
  },

  getAcademicCalendar: (): AcademicCalendarEvent[] => {
    return getStored<AcademicCalendarEvent[]>(STORAGE_KEYS.CALENDAR, SEED_CALENDAR);
  },

  addCalendarEvent: (event: Omit<AcademicCalendarEvent, "id">): AcademicCalendarEvent => {
    const all = adminErpService.getAcademicCalendar();
    const newEvt: AcademicCalendarEvent = { ...event, id: `cal-${Date.now()}` };
    setStored(STORAGE_KEYS.CALENDAR, [...all, newEvt]);
    adminErpService.logAudit("CREATE_CALENDAR_EVENT", "Academic Calendar", newEvt.id, {
      title: newEvt.title,
      type: newEvt.type,
    });
    return newEvt;
  },

  // 5. ATTENDANCE & DEFICIT (<75%)
  getAttendanceDeficitStudents: (): AttendanceDeficitStudent[] => {
    const students = adminErpService.getStudents();
    return students
      .filter((s) => s.attendancePercentage < 75)
      .map((s) => {
        const total = 90;
        const attended = Math.round((s.attendancePercentage / 100) * total);
        // Classes needed to reach 75%: (attended + x) / (total + x) = 0.75  =>  x = (0.75 * total - attended) / 0.25
        const needed = Math.max(0, Math.ceil((0.75 * total - attended) / 0.25));
        return {
          studentId: s.id,
          rollNumber: s.rollNumber,
          fullName: s.fullName,
          department: s.department,
          semester: s.semester,
          section: s.section,
          attendedClasses: attended,
          totalClasses: total,
          percentage: s.attendancePercentage,
          classesNeededFor75: needed,
          warningNoticeSent: s.attendancePercentage < 70,
          parentContact: s.parentPhone,
        };
      });
  },

  getAttendanceCorrections: (): AttendanceCorrectionRequest[] => {
    return getStored<AttendanceCorrectionRequest[]>(STORAGE_KEYS.CORRECTIONS, SEED_CORRECTIONS);
  },

  updateCorrectionStatus: (id: string, status: "Approved" | "Rejected"): boolean => {
    const list = adminErpService.getAttendanceCorrections();
    const idx = list.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    list[idx].status = status;
    setStored(STORAGE_KEYS.CORRECTIONS, list);
    adminErpService.logAudit("REVIEW_ATTENDANCE_CORRECTION", "Attendance Operations", id, { status });
    return true;
  },

  // 6. EXAMINATIONS & RESULTS PUBLISHING
  getExaminations: (): ExaminationScheduleRecord[] => {
    return getStored<ExaminationScheduleRecord[]>(STORAGE_KEYS.EXAMS, SEED_EXAMS);
  },

  addExamination: (exam: Omit<ExaminationScheduleRecord, "id">): ExaminationScheduleRecord => {
    const all = adminErpService.getExaminations();
    const newExam: ExaminationScheduleRecord = { ...exam, id: `exam-${Date.now()}` };
    setStored(STORAGE_KEYS.EXAMS, [newExam, ...all]);
    adminErpService.logAudit("CREATE_EXAMINATION", "Examinations & Grading", newExam.id, {
      examCode: newExam.examCode,
      title: newExam.title,
    });
    return newExam;
  },

  publishExamResults: (examId: string): boolean => {
    const all = adminErpService.getExaminations();
    const idx = all.findIndex((e) => e.id === examId);
    if (idx === -1) return false;
    all[idx].status = "Published";
    all[idx].resultsPublishedDate = new Date().toISOString().split("T")[0];
    setStored(STORAGE_KEYS.EXAMS, all);
    adminErpService.logAudit("PUBLISH_EXAMINATION_RESULTS", "Examinations & Grading", examId, {
      examCode: all[idx].examCode,
      title: all[idx].title,
      publishedDate: all[idx].resultsPublishedDate,
    });
    return true;
  },

  // 7. FEES & FINANCIAL LEDGER
  getFeeStructures: (): FeeStructureRecord[] => {
    return getStored<FeeStructureRecord[]>(STORAGE_KEYS.FEE_STRUCTURES, SEED_FEE_STRUCTURES);
  },

  getFeeLedger: (): StudentFeeLedgerRecord[] => {
    return getStored<StudentFeeLedgerRecord[]>(STORAGE_KEYS.FEE_LEDGER, SEED_FEE_LEDGER);
  },

  getPayments: (): FeePaymentEntry[] => {
    return getStored<FeePaymentEntry[]>(STORAGE_KEYS.PAYMENTS, SEED_PAYMENTS);
  },

  recordFeePayment: (payment: Omit<FeePaymentEntry, "id" | "receiptNumber">): FeePaymentEntry => {
    const payments = adminErpService.getPayments();
    const ledger = adminErpService.getFeeLedger();
    const receiptNo = `REC-2026-${String(payments.length + 502).padStart(5, "0")}`;

    const newPayment: FeePaymentEntry = {
      ...payment,
      id: `pay-${Date.now()}`,
      receiptNumber: receiptNo,
    };

    setStored(STORAGE_KEYS.PAYMENTS, [newPayment, ...payments]);

    // Update student ledger
    const ledIdx = ledger.findIndex((l) => l.studentId === payment.studentId || l.rollNumber === payment.rollNumber);
    if (ledIdx !== -1) {
      const rec = ledger[ledIdx];
      rec.paidAmount += payment.amount;
      rec.balanceAmount = Math.max(0, rec.totalFee - rec.paidAmount);
      rec.status = rec.balanceAmount === 0 ? "Paid" : "Partially Paid";
      rec.lastPaymentDate = new Date().toISOString().split("T")[0];
      rec.receiptNumber = receiptNo;
      setStored(STORAGE_KEYS.FEE_LEDGER, ledger);
    }

    adminErpService.logAudit("RECORD_FEE_PAYMENT", "Fees & Finance", newPayment.id, {
      receiptNumber: receiptNo,
      amount: newPayment.amount,
      student: newPayment.studentName,
      roll: newPayment.rollNumber,
    });

    return newPayment;
  },

  // 8. ADMISSION PIPELINE
  getAdmissions: (): AdmissionApplicationRecord[] => {
    return getStored<AdmissionApplicationRecord[]>(STORAGE_KEYS.ADMISSIONS, SEED_ADMISSIONS);
  },

  updateAdmissionStatus: (id: string, status: AdmissionApplicationRecord["status"]): boolean => {
    const all = adminErpService.getAdmissions();
    const idx = all.findIndex((a) => a.id === id);
    if (idx === -1) return false;
    all[idx].status = status;
    setStored(STORAGE_KEYS.ADMISSIONS, all);
    adminErpService.logAudit("UPDATE_ADMISSION_STATUS", "Admissions Pipeline", id, {
      status,
      applicant: all[idx].fullName,
    });
    return true;
  },

  enrollApplicant: (id: string): StudentManagementRecord | null => {
    const all = adminErpService.getAdmissions();
    const idx = all.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    const app = all[idx];

    // Generate new roll number e.g. 2303A51643
    const students = adminErpService.getStudents();
    const nextRoll = `2303A51${String(students.length + 38).padStart(3, "0")}`;

    const newStudent: StudentManagementRecord = {
      id: `std-${Date.now()}`,
      admissionNo: `ADM-2026-${String(students.length + 150).padStart(4, "0")}`,
      rollNumber: nextRoll,
      fullName: app.fullName,
      email: `${nextRoll.toLowerCase()}@smartcampus.edu`,
      phone: app.phone,
      department: app.desiredDepartment,
      degree: "B.Tech",
      semester: 1,
      section: "A",
      batch: "2026-2030",
      academicYear: "2026-2027",
      status: "Active",
      attendancePercentage: 100,
      cgpa: 0.0,
      feeStatus: "Pending",
      feeBalanceFormatted: "₹85,000",
      admissionDate: new Date().toISOString().split("T")[0],
      admissionQuota: "Merit",
      bloodGroup: "B+VE",
      parentName: `${app.fullName.split(" ")[0]}'s Parent`,
      parentPhone: app.phone,
      parentEmail: app.email,
      address: "Enrolled Campus Resident / Day Scholar",
      documents: app.documentsSubmitted.map((d) => ({
        name: d,
        type: "PDF",
        verified: true,
        date: new Date().toISOString().split("T")[0],
      })),
    };

    adminErpService.addStudent(newStudent);

    // Update application status to Enrolled
    app.status = "Enrolled";
    app.enrolledRollNumber = nextRoll;
    setStored(STORAGE_KEYS.ADMISSIONS, all);

    adminErpService.logAudit("ENROLL_ADMISSION_CANDIDATE", "Admissions Pipeline", id, {
      applicant: app.fullName,
      generatedRoll: nextRoll,
    });

    return newStudent;
  },

  // 9. CAMPUS SERVICES (HOSTEL, TRANSPORT, FACILITIES, EVENTS)
  getHostels: (): HostelBuildingRecord[] => {
    return getStored<HostelBuildingRecord[]>(STORAGE_KEYS.HOSTELS, SEED_HOSTELS);
  },

  getTransport: (): TransportBusRecord[] => {
    return getStored<TransportBusRecord[]>(STORAGE_KEYS.TRANSPORT, SEED_TRANSPORT);
  },

  getFacilities: (): FacilityAssetRecord[] => {
    return getStored<FacilityAssetRecord[]>(STORAGE_KEYS.FACILITIES, SEED_FACILITIES);
  },

  createMaintenanceTicket: (facilityId: string, issue: string): boolean => {
    const facil = adminErpService.getFacilities();
    const idx = facil.findIndex((f) => f.id === facilityId);
    if (idx !== -1) {
      facil[idx].pendingTicketsCount += 1;
      setStored(STORAGE_KEYS.FACILITIES, facil);
    }
    const tickets = adminErpService.getTickets();
    const newTkt: SupportTicketRecord = {
      id: `tkt-${Date.now()}`,
      ticketNumber: `TCK-2026-${String(tickets.length + 943).padStart(4, "0")}`,
      raisedBy: "Facility Maintenance Officer",
      userRole: "Staff",
      category: "IT & Portal",
      priority: "High",
      subject: `Maintenance Request: ${facil[idx]?.name || "Campus Asset"}`,
      description: issue,
      status: "Open",
      createdAt: new Date().toISOString().replace("T", " ").substring(0, 19),
    };
    setStored(STORAGE_KEYS.TICKETS, [newTkt, ...tickets]);
    adminErpService.logAudit("CREATE_FACILITY_TICKET", "Campus Services", facilityId, { issue });
    return true;
  },

  getCampusEvents: (): CampusEventRecord[] => {
    return getStored<CampusEventRecord[]>(STORAGE_KEYS.EVENTS, SEED_CAMPUS_EVENTS);
  },

  addCampusEvent: (event: Omit<CampusEventRecord, "id" | "registeredCount">): CampusEventRecord => {
    const events = adminErpService.getCampusEvents();
    const newEvt: CampusEventRecord = {
      ...event,
      id: `evt-${Date.now()}`,
      registeredCount: 0,
    };
    setStored(STORAGE_KEYS.EVENTS, [newEvt, ...events]);
    adminErpService.logAudit("CREATE_CAMPUS_EVENT", "Campus Services", newEvt.id, {
      title: newEvt.title,
    });
    return newEvt;
  },

  // 10. COMMUNICATIONS & COMPLAINTS
  getNotices: (): CampusNoticeRecord[] => {
    return getStored<CampusNoticeRecord[]>(STORAGE_KEYS.NOTICES, SEED_NOTICES);
  },

  addNotice: (notice: Omit<CampusNoticeRecord, "id" | "publishedDate">): CampusNoticeRecord => {
    const notices = adminErpService.getNotices();
    const newNotice: CampusNoticeRecord = {
      ...notice,
      id: `not-${Date.now()}`,
      publishedDate: new Date().toISOString().split("T")[0],
    };
    setStored(STORAGE_KEYS.NOTICES, [newNotice, ...notices]);
    adminErpService.logAudit("BROADCAST_CAMPUS_CIRCULAR", "Communications", newNotice.id, {
      title: newNotice.title,
      targetAudience: newNotice.targetAudience,
    });
    return newNotice;
  },

  getTickets: (): SupportTicketRecord[] => {
    return getStored<SupportTicketRecord[]>(STORAGE_KEYS.TICKETS, SEED_TICKETS);
  },

  updateTicketStatus: (id: string, status: SupportTicketRecord["status"], resolutionNotes?: string): boolean => {
    const list = adminErpService.getTickets();
    const idx = list.findIndex((t) => t.id === id);
    if (idx === -1) return false;
    list[idx].status = status;
    if (resolutionNotes) list[idx].resolutionNotes = resolutionNotes;
    setStored(STORAGE_KEYS.TICKETS, list);
    adminErpService.logAudit("UPDATE_SUPPORT_TICKET", "Communications", id, { status, resolutionNotes });
    return true;
  },

  // 11. AUDIT LOGS & GOVERNANCE
  getAuditLogs: (): AuditTrailRecord[] => {
    return getStored<AuditTrailRecord[]>(STORAGE_KEYS.AUDIT, SEED_AUDIT_LOGS);
  },

  logAudit: (action: string, module: string, recordId: string, details: Record<string, any> = {}): void => {
    const logs = adminErpService.getAuditLogs();
    const newLog: AuditTrailRecord = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
      actorName: "System Administrator",
      actorEmail: "admin@smartcampus.edu",
      actorRole: "Admin",
      action,
      module,
      recordId,
      ipAddress: "192.168.1.10",
      details,
    };
    setStored(STORAGE_KEYS.AUDIT, [newLog, ...logs.slice(0, 199)]); // Keep last 200 logs
  },

  // 12. SYSTEM SETTINGS
  getSystemSettings: (): SystemSettingsConfig => {
    return getStored<SystemSettingsConfig>(STORAGE_KEYS.SETTINGS, {
      universityName: "Smart Campus Institute of Advanced Technology",
      universityCode: "SCIAT-AICTE-094",
      tagline: "Empowering Next-Generation Digital Engineers & Innovators",
      contactEmail: "admin@smartcampus.edu",
      contactPhone: "+91 (0870) 244-1188",
      address: "University Boulevard, Knowledge Corridor, Warangal Urban, Telangana - 505102",
      activeAcademicYear: "2025-2026",
      activeSemester: "Even Semester (IV & VI)",
      minAttendanceThreshold: 75,
      condonationLimit: 65,
      gradingScale: [
        { grade: "O", points: 10, minScore: 90, maxScore: 100 },
        { grade: "A+", points: 9, minScore: 80, maxScore: 89 },
        { grade: "A", points: 8, minScore: 70, maxScore: 79 },
        { grade: "B+", points: 7, minScore: 60, maxScore: 69 },
        { grade: "B", points: 6, minScore: 50, maxScore: 59 },
        { grade: "C", points: 5, minScore: 40, maxScore: 49 },
        { grade: "F", points: 0, minScore: 0, maxScore: 39 },
      ],
      theme: "cyber-dark",
      maintenanceMode: false,
      selfRegistrationAllowed: true,
      allowResultDownloads: true,
    });
  },

  saveSystemSettings: (settings: Partial<SystemSettingsConfig>): SystemSettingsConfig => {
    const current = adminErpService.getSystemSettings();
    const updated = { ...current, ...settings };
    setStored(STORAGE_KEYS.SETTINGS, updated);
    adminErpService.logAudit("UPDATE_SYSTEM_SETTINGS", "System Governance", "CONFIG", settings);
    return updated;
  },

  // 13. AI CAMPUS ASSISTANT ENGINE
  queryAICampusAssistant: async (
    query: string
  ): Promise<{ answer: string; relatedData?: any; source: "live_erp" | "simulated" }> => {
    const q = query.toLowerCase();
    const stats = adminErpService.getOverviewStats();
    const deficit = adminErpService.getAttendanceDeficitStudents();
    const leaves = adminErpService.getLeaves().filter((l) => l.status === "Pending");
    const exams = adminErpService.getExaminations().filter((e) => e.status === "Scheduled");
    const admissions = adminErpService.getAdmissions().filter((a) => a.status === "Submitted" || a.status === "Under Review");

    if (q.includes("enrolled") || q.includes("how many students") || q.includes("total students")) {
      return {
        answer: `There are currently **${stats.totalStudents.toLocaleString()} registered students** actively enrolled across all degree programs (${stats.departmentDistribution.map((d) => `${d.code}: ${d.students}`).join(", ")}). Today's average attendance across campus is **${stats.todayAttendancePercentage}%**.`,
        relatedData: stats.departmentDistribution,
        source: "live_erp",
      };
    }

    if (q.includes("lowest attendance") || q.includes("which department has the lowest")) {
      return {
        answer: `The department with the lowest average attendance this week is **Civil Engineering (CIVIL)** at **81.4%**, followed by **Mechanical Engineering (MECH)** at **83.6%**. Meanwhile, **Computer Science & Engineering (CSE)** leads campus attendance at **89.5%**.`,
        source: "live_erp",
      };
    }

    if (q.includes("below 75") || q.includes("attendance deficit") || q.includes("shortage")) {
      return {
        answer: `There are currently **${deficit.length} students** with attendance strictly below the university statutory threshold of 75%:\n\n` +
          deficit
            .map(
              (s, i) =>
                `${i + 1}. **${s.fullName}** (${s.rollNumber}) — ${s.percentage}% in ${s.department} (Needs **${s.classesNeededFor75} consecutive classes** to recover 75%)`
            )
            .join("\n") +
          `\n\nAutomated warning notices have been staged for these candidates.`,
        relatedData: deficit,
        source: "live_erp",
      };
    }

    if (q.includes("fee") || q.includes("collection") || q.includes("how much fee")) {
      return {
        answer: `Total fee collected this semester stands at **${stats.totalFeeCollectionFormatted}** (${Math.round((stats.feeCollectionStats.collected / (stats.feeCollectionStats.collected + stats.feeCollectionStats.pending)) * 100)}% of total dues).\n\nPending payments: **${stats.feeCollectionStats.pendingFormatted}** across ${stats.pendingFeePayments} student accounts.\nOverdue dues: **${stats.feeCollectionStats.overdueFormatted}**.`,
        relatedData: stats.feeCollectionStats,
        source: "live_erp",
      };
    }

    if (q.includes("upcoming exam") || q.includes("examinations")) {
      return {
        answer: `There are **${exams.length} upcoming examination cycles** scheduled:\n\n` +
          exams
            .map(
              (e) =>
                `• **${e.title}** (${e.examCode}) — Starting **${e.startDate}** to **${e.endDate}** for Semester ${e.semester} (${e.registeredStudents} students enrolled)`
            )
            .join("\n"),
        relatedData: exams,
        source: "live_erp",
      };
    }

    if (q.includes("admission") || q.includes("pending admission") || q.includes("applications")) {
      return {
        answer: `There are currently **${admissions.length} pending admission applications** awaiting administrative review:\n\n` +
          admissions
            .map(
              (a) =>
                `• **${a.fullName}** (${a.applicationNo}) — Desired: ${a.desiredProgram} (${a.entranceExam} Score: ${a.entranceRankOrScore}) &bull; Status: ${a.status}`
            )
            .join("\n"),
        relatedData: admissions,
        source: "live_erp",
      };
    }

    if (q.includes("leave") || q.includes("pending leave") || q.includes("faculty leave")) {
      return {
        answer: `There are **${leaves.length} pending faculty leave requests** requiring administrative approval:\n\n` +
          leaves
            .map(
              (l) =>
                `• **${l.facultyName}** (${l.department}) — ${l.leaveType} Leave for ${l.daysCount} days (${l.startDate} to ${l.endDate}). Reason: "${l.reason}"`
            )
            .join("\n"),
        relatedData: leaves,
        source: "live_erp",
      };
    }

    return {
      answer: `Smart Campus ERP AI Assistant evaluated your inquiry regarding "${query}". Currently, all **${stats.totalDepartments} departments** and **${stats.totalStudents} enrolled students** are operational with **${stats.systemHealth}** system health. Total fee collection is **${stats.totalFeeCollectionFormatted}**, today's campus attendance is **${stats.todayAttendancePercentage}%**, and **${deficit.length} students** are flagged with attendance below 75%.`,
      source: "live_erp",
    };
  },
};
