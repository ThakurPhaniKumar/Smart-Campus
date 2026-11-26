// ==============================================================================
// SMART CAMPUS ERP — IDENTITY REGISTRY & DEPARTMENT MANAGEMENT TYPES
// ==============================================================================

export type StudentStatus = "Active" | "Inactive" | "Suspended" | "Graduated";
export type StudentType = "Regular Day Scholar" | "Hosteller" | "International" | "Lateral Entry";
export type AdmissionQuota = "Merit" | "MGT Direct" | "Sports" | "NRI" | "Government Quota";

export interface StudentMasterRecord {
  id: string; // SC20260001
  rollNumber: string;
  admissionNo: string;
  fullName: string;
  avatarUrl: string;
  email: string;
  phone: string;
  gender: "Male" | "Female" | "Other";
  department: string;
  course: "B.Tech" | "M.Tech" | "MBA" | "MCA" | "Ph.D";
  specialization: string;
  academicYear: string;
  semester: number;
  section: "A" | "B" | "C" | "D";
  admissionDate: string;
  assignedMentor: {
    facultyId: string;
    facultyName: string;
    designation: string;
  };
  status: StudentStatus;
  studentType: StudentType;
  attendancePercentage: number;
  cgpa: number;
  feeStatus: "Paid" | "Pending" | "Overdue" | "Partially Paid";
  feeBalanceFormatted: string;

  // Personal Information
  dateOfBirth: string;
  bloodGroup: string;
  aadharNumber: string;
  apaarNumber: string;
  parentDetails: {
    fatherName: string;
    fatherOccupation: string;
    fatherPhone: string;
    motherName: string;
    motherOccupation: string;
    motherPhone: string;
    guardianAddress: string;
  };
  address: {
    street: string;
    city: string;
    district: string;
    state: string;
    pincode: string;
  };

  // Section 7: Library
  library: {
    activeLoansCount: number;
    rfidCardNumber: string;
    overdueFine: number;
    booksBorrowed: Array<{ title: string; accessionNo: string; issueDate: string; dueDate: string }>;
  };

  // Section 8: Hostel
  hostel?: {
    blockName: string;
    roomNumber: string;
    bedNumber: string;
    wardenName: string;
    messPackage: string;
  };

  // Section 9: Transport
  transport?: {
    routeNumber: string;
    pickupPoint: string;
    busNumber: string;
    passValidUntil: string;
  };

  // Section 10: Certificates & Documents
  documents: Array<{
    id: string;
    name: string;
    type: string;
    verified: boolean;
    uploadedDate: string;
  }>;

  // Section 11: Mentorship Records
  mentorshipHistory: Array<{
    date: string;
    mentorName: string;
    discussionTopic: string;
    actionItems: string;
    status: "Completed" | "Pending Action";
  }>;

  // Section 12: Activity History
  activities: Array<{
    date: string;
    title: string;
    category: "Club" | "Sports" | "Hackathon" | "Academic Honor" | "Disciplinary";
    description: string;
  }>;
}

export type FacultyDesignation =
  | "Professor"
  | "Associate Professor"
  | "Assistant Professor"
  | "HOD"
  | "Dean"
  | "Lab Instructor"
  | "Adjunct Faculty";

export type FacultyStatus = "Active" | "On Leave" | "Sabbatical" | "Resigned";
export type FacultyType = "Regular Full-Time" | "Adjunct / Visiting" | "Emeritus" | "Research Fellow";

export interface FacultyDocumentRecord {
  id: string;
  name: string;
  type: string;
  category: "Degree" | "Certification" | "Appointment" | "Research" | "Identity" | "Other";
  verified: boolean;
  uploadedDate: string;
  fileUrl?: string;
  sizeFormatted?: string;
}

export interface FacultyMasterRecord {
  id: string; // FAC20260001
  employeeNumber: string; // EMP-1001
  fullName: string;
  avatarUrl: string;
  email: string;
  phone: string;
  gender: "Male" | "Female" | "Other";
  department: string;
  designation: FacultyDesignation;
  specialization: string;
  qualification: string;
  experienceYears: number;
  joiningDate: string;
  assignedSubjects: Array<{ code: string; name: string; hoursPerWeek: number }>;
  assignedCourses: string[];
  assignedClasses: string[];
  status: FacultyStatus;
  facultyType: FacultyType;
  mentorAllocation: {
    assignedMenteesCount: number;
    menteeIds: string[];
  };
  researchInterests: string[];
  cabin: string;
  officeHours: string;
  weeklyWorkloadHours: number;
  maxWorkloadHours: number;
  attendanceRate: number;

  // Confidential HR & Payroll (Access controlled)
  payroll: {
    salaryGrade: string;
    basicPay: number;
    allowances: number;
    deductions: number;
    netSalary: number;
    panNumber: string;
    bankAccountNumber: string;
  };

  leaveBalance: {
    casual: number;
    earned: number;
    sick: number;
    duty: number;
  };

  publications: Array<{
    title: string;
    journal: string;
    year: number;
    doi: string;
    citations: number;
  }>;

  performanceRating: number; // e.g. 4.8 / 5.0

  activityHistory: Array<{
    date: string;
    event: string;
    role: string;
    adminAction?: string;
    adminActor?: string;
  }>;

  // Documents & Certificates
  documents?: FacultyDocumentRecord[];
}

export interface DepartmentMasterRecord {
  id: string;
  code: string;
  name: string;
  hodName: string;
  hodEmail: string;
  coordinatorName: string;
  phone: string;
  totalStudents: number;
  totalFaculty: number;
  studentCapacity: number;
  facultyCapacity: number;
  coursesCount: number;
  subjectsCount: number;
  academicYear: string;
  status: "Active" | "Under Review" | "Deactivated";
  establishedYear: number;
  labsCount: number;
  budgetAllocated: string;
  description: string;
}

export interface IdCardVerificationToken {
  token: string;
  entityId: string;
  entityType: "student" | "faculty";
  fullName: string;
  department: string;
  issuedDate: string;
  expiryDate: string;
  isValid: boolean;
  status: "Active" | "Expired" | "Revoked";
}
