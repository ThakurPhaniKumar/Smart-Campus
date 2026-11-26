export type AdminRole =
  | "super_admin"
  | "admin"
  | "faculty"
  | "student"
  | "parent"
  | "accountant"
  | "librarian"
  | "transport_manager"
  | "hostel_warden";

export interface AdminStats {
  totalStudents: number;
  totalFaculty: number;
  totalStaff: number;
  totalDepartments: number;
  totalCourses: number;
  totalActiveClasses: number;
  todayAttendancePercentage: number;
  pendingFeePayments: number;
  totalFeeCollectionFormatted: string;
  upcomingExaminations: number;
  pendingStudentApplications: number;
  pendingLeaveRequests: number;
  unresolvedComplaints: number;
  systemHealth: "optimal" | "warning" | "critical";

  // Visual Analytics Series
  enrollmentTrend: Array<{ year: string; count: number; btech: number; mtech: number; mba: number }>;
  attendanceTrend: Array<{ day: string; percentage: number; threshold: number }>;
  departmentDistribution: Array<{ name: string; code: string; students: number; faculty: number }>;
  feeCollectionStats: {
    collected: number;
    pending: number;
    overdue: number;
    collectedFormatted: string;
    pendingFormatted: string;
    overdueFormatted: string;
  };
  academicPerformance: Array<{ range: string; count: number; percentage: number }>;
}

export interface StudentManagementRecord {
  id: string;
  admissionNo: string;
  rollNumber: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  department: string;
  degree: string;
  semester: number;
  section: string;
  batch: string;
  academicYear: string;
  status: "Active" | "Inactive" | "Suspended" | "Graduated";
  attendancePercentage: number;
  cgpa: number;
  feeStatus: "Paid" | "Pending" | "Overdue" | "Partially Paid";
  feeBalanceFormatted: string;
  admissionDate: string;
  admissionQuota: "Merit" | "MGT Direct" | "Sports" | "NRI";
  bloodGroup: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  address: string;
  documents: Array<{ name: string; type: string; verified: boolean; date: string }>;
}

export interface FacultyManagementRecord {
  id: string;
  employeeId: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  designation: "Professor" | "Associate Professor" | "Assistant Professor" | "HOD" | "Lab Instructor";
  department: string;
  qualification: string;
  cabin: string;
  officeHours: string;
  experienceYears: number;
  handledSubjects: string[];
  assignedSections: string[];
  weeklyWorkloadHours: number;
  maxWorkloadHours: number;
  attendanceRate: number;
  leaveBalance: {
    casual: number;
    earned: number;
    sick: number;
  };
  performanceRating: number;
  status: "Active" | "On Leave" | "Sabbatical" | "Resigned";
}

export interface LeaveRequestRecord {
  id: string;
  facultyId: string;
  facultyName: string;
  department: string;
  leaveType: "Casual" | "Sick" | "Earned" | "Duty / Conference";
  startDate: string;
  endDate: string;
  daysCount: number;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
  appliedDate: string;
  reviewedBy?: string;
  reviewRemarks?: string;
}

export interface DepartmentRecord {
  id: string;
  code: string;
  name: string;
  hodName: string;
  hodEmail: string;
  phone: string;
  totalStudents: number;
  totalFaculty: number;
  programsCount: number;
  labsCount: number;
  establishedYear: number;
}

export interface ProgramRecord {
  id: string;
  code: string;
  name: string;
  departmentCode: string;
  degree: "B.Tech" | "M.Tech" | "MBA" | "MCA" | "Ph.D";
  durationYears: number;
  totalSemesters: number;
  totalCredits: number;
  intakeCapacity: number;
}

export interface SubjectRecord {
  id: string;
  code: string;
  name: string;
  departmentCode: string;
  semester: number;
  credits: number;
  lectureHours: number;
  tutorialHours: number;
  labHours: number;
  prerequisites: string;
  syllabusUnitsCount: number;
}

export interface AcademicCalendarEvent {
  id: string;
  title: string;
  type: "Holiday" | "Examination" | "Term Start" | "Term End" | "Workshop" | "Cultural Fest";
  startDate: string;
  endDate: string;
  description: string;
  targetAudience: "All" | "Students" | "Faculty";
}

export interface AttendanceDeficitStudent {
  studentId: string;
  rollNumber: string;
  fullName: string;
  department: string;
  semester: number;
  section: string;
  attendedClasses: number;
  totalClasses: number;
  percentage: number;
  classesNeededFor75: number;
  warningNoticeSent: boolean;
  parentContact: string;
}

export interface AttendanceCorrectionRequest {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  subjectCode: string;
  subjectName: string;
  sessionDate: string;
  slot: string;
  recordedStatus: "Absent" | "Late";
  requestedStatus: "Present" | "On-Duty";
  reason: string;
  proofDocumentUrl?: string;
  status: "Pending" | "Approved" | "Rejected";
  submittedAt: string;
}

export interface ExaminationScheduleRecord {
  id: string;
  examCode: string;
  title: string;
  examType: "Mid-Term 1" | "Mid-Term 2" | "End Semester Final" | "Lab Practical";
  departmentCode: string;
  semester: number;
  academicYear: string;
  startDate: string;
  endDate: string;
  status: "Draft" | "Scheduled" | "In Progress" | "Completed" | "Published";
  subjectsCount: number;
  registeredStudents: number;
  resultsPublishedDate?: string;
}

export interface StudentExamMarkRecord {
  studentId: string;
  rollNumber: string;
  studentName: string;
  subjectCode: string;
  subjectName: string;
  cieMarks: number; // Max 40
  seeMarks: number; // Max 60
  totalMarks: number; // Max 100
  grade: "O" | "A+" | "A" | "B+" | "B" | "C" | "F";
  gradePoints: number;
  status: "Pass" | "Fail" | "Backlog";
}

export interface FeeStructureRecord {
  id: string;
  programCode: string;
  semester: number;
  academicYear: string;
  tuitionFee: number;
  developmentFee: number;
  laboratoryFee: number;
  libraryFee: number;
  examinationFee: number;
  totalFee: number;
  totalFeeFormatted: string;
}

export interface StudentFeeLedgerRecord {
  id: string;
  studentId: string;
  rollNumber: string;
  studentName: string;
  department: string;
  semester: number;
  totalFee: number;
  paidAmount: number;
  balanceAmount: number;
  status: "Paid" | "Partially Paid" | "Pending" | "Overdue";
  dueDate: string;
  lastPaymentDate?: string;
  receiptNumber?: string;
}

export interface FeePaymentEntry {
  id: string;
  receiptNumber: string;
  invoiceId: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  amount: number;
  amountFormatted: string;
  paymentMethod: "UPI" | "Net Banking" | "Credit/Debit Card" | "Demand Draft" | "Cash Desk";
  transactionId: string;
  paymentDate: string;
  collectedBy: string;
  remarks?: string;
}

export interface AdmissionApplicationRecord {
  id: string;
  applicationNo: string;
  fullName: string;
  email: string;
  phone: string;
  gender: string;
  dob: string;
  category: string;
  desiredProgram: string;
  desiredDepartment: string;
  sscPercentage: number;
  interPercentage: number;
  entranceExam: "TS EAMCET" | "JEE Main" | "Management Direct";
  entranceRankOrScore: string;
  documentsSubmitted: string[];
  status: "Submitted" | "Under Review" | "Document Verified" | "Approved" | "Rejected" | "Enrolled";
  appliedDate: string;
  enrolledRollNumber?: string;
}

export interface LibraryBookRecord {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category: string;
  edition: string;
  totalCopies: number;
  availableCopies: number;
  location: string;
}

export interface HostelBuildingRecord {
  id: string;
  name: string;
  type: "Boys" | "Girls";
  wardenName: string;
  wardenPhone: string;
  totalRooms: number;
  occupiedRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  complaintsCount: number;
}

export interface TransportBusRecord {
  id: string;
  busNumber: string;
  vehicleRegistration: string;
  driverName: string;
  driverPhone: string;
  routeTitle: string;
  startPoint: string;
  endPoint: string;
  totalStops: number;
  capacity: number;
  allocatedStudentsCount: number;
}

export interface FacilityAssetRecord {
  id: string;
  name: string;
  building: string;
  roomNumber: string;
  type: "Lecture Hall" | "Computer Lab" | "Hardware Lab" | "Seminar Hall" | "Auditorium";
  capacity: number;
  status: "Operational" | "Under Maintenance" | "Reserved";
  equipmentList: string[];
  pendingTicketsCount: number;
}

export interface CampusEventRecord {
  id: string;
  title: string;
  eventType: "Conference" | "Workshop" | "Hackathon" | "Cultural Fest" | "Sports Tournament";
  organizer: string;
  venue: string;
  startDate: string;
  endDate: string;
  registeredCount: number;
  capacity: number;
  status: "Upcoming" | "Ongoing" | "Completed" | "Cancelled";
}

export interface CampusNoticeRecord {
  id: string;
  title: string;
  category: "Academic" | "Examination" | "Administrative" | "Placement" | "Sports & Cultural";
  targetAudience: "All" | "Students" | "Faculty" | "Staff" | "Specific Dept";
  targetDepartment?: string;
  content: string;
  authorName: string;
  isPinned: boolean;
  publishedDate: string;
}

export interface SupportTicketRecord {
  id: string;
  ticketNumber: string;
  raisedBy: string;
  userRole: "Student" | "Faculty" | "Staff";
  category: "Academics" | "Fee & Finance" | "Hostel" | "Transport" | "IT & Portal" | "General Grievance";
  priority: "Low" | "Medium" | "High" | "Urgent";
  subject: string;
  description: string;
  status: "Open" | "In Progress" | "Resolved" | "Closed";
  createdAt: string;
  resolutionNotes?: string;
}

export interface AuditTrailRecord {
  id: string;
  timestamp: string;
  actorName: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  module: string;
  recordId: string;
  ipAddress: string;
  details: Record<string, any>;
}

export interface SystemSettingsConfig {
  universityName: string;
  universityCode: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  activeAcademicYear: string;
  activeSemester: string;
  minAttendanceThreshold: number;
  condonationLimit: number;
  gradingScale: Array<{ grade: string; points: number; minScore: number; maxScore: number }>;
  theme: "cyber-dark" | "nature-dark" | "tech-light";
  maintenanceMode: boolean;
  selfRegistrationAllowed: boolean;
  allowResultDownloads: boolean;
}

// ==========================================
// ADVANCED UNIVERSITY ADMINISTRATION
// ==========================================
export interface AccreditationMetricRecord {
  id: string;
  criterionCode: string;
  criterionTitle: string;
  agency: "NAAC" | "NBA" | "NIRF";
  targetScore: number;
  achievedScore: number;
  evidenceDocsCount: number;
  lastAuditedDate: string;
  status: "Compliant" | "In Review" | "Deficit";
  coordinator: string;
}

export interface UniversityPolicyRecord {
  id: string;
  policyNumber: string;
  title: string;
  category: "Academic" | "Governance" | "Research" | "Student Conduct" | "Finance";
  effectiveDate: string;
  reviewDate: string;
  approvalAuthority: string;
  status: "Active" | "Under Revision" | "Archived";
  fileSize: string;
}

export interface CommitteeRecord {
  id: string;
  name: string;
  code: string;
  chairperson: string;
  convener: string;
  membersCount: number;
  meetingFrequency: "Monthly" | "Quarterly" | "Bi-Annual" | "As Needed";
  lastMeetingDate: string;
  status: "Active" | "Reconstituted";
}

export interface CommitteeMeetingRecord {
  id: string;
  committeeId: string;
  committeeName: string;
  meetingDate: string;
  venue: string;
  agenda: string;
  attendeesCount: number;
  actionItemsCount: number;
  minutesStatus: "Draft" | "Circulated" | "Approved";
}

export interface GeneratedCertificateRecord {
  id: string;
  certificateNumber: string;
  studentName: string;
  rollNumber: string;
  certificateType: "Bonafide" | "Course Completion" | "Transfer" | "Degree" | "Character & Conduct";
  issueDate: string;
  verificationHash: string;
  authorizedSignatory: string;
  status: "Active" | "Revoked";
}

export interface DisciplinaryIncidentRecord {
  id: string;
  caseNumber: string;
  studentName: string;
  rollNumber: string;
  department: string;
  offenseCategory: "Academic Dishonesty" | "Hostel Violation" | "Ragging / Harassment" | "Campus Misconduct";
  incidentDate: string;
  hearingDate: string;
  verdict: "Warning Issued" | "Suspension" | "Fine Imposed" | "Acquitted" | "Under Inquiry";
  status: "Open" | "Hearing Scheduled" | "Resolved";
  officerInCharge: string;
}

export interface AlumniRecord {
  id: string;
  alumniId: string;
  fullName: string;
  graduationBatch: string;
  degree: string;
  department: string;
  currentCompany: string;
  currentDesignation: string;
  linkedInUrl: string;
  location: string;
  willingToMentor: boolean;
  totalDonationFormatted?: string;
}

export interface ResearchPublicationRecord {
  id: string;
  paperTitle: string;
  primaryAuthor: string;
  department: string;
  journalOrConference: string;
  indexing: "Scopus" | "Web of Science" | "UGC CARE" | "IEEE Xplore";
  publicationYear: number;
  citations: number;
  grantAmountFormatted?: string;
  fundingAgency?: string;
}

export interface ScholarshipRecord {
  id: string;
  code: string;
  title: string;
  category: "Government Merit" | "Need-Based" | "Endowment" | "Sports Excellence" | "Alumni Sponsored";
  minCgpa: number;
  disbursementAmountFormatted: string;
  totalBeneficiaries: number;
  academicYear: string;
  applicationDeadline: string;
  status: "Open" | "Under Screening" | "Disbursed";
}

export interface PlacementMasterRecord {
  id: string;
  driveCode: string;
  companyName: string;
  eligibleBatches: string[];
  eligibleDepartments: string[];
  roleTitle: string;
  ctcLpaFormatted: string;
  driveDate: string;
  registeredCount: number;
  shortlistedCount: number;
  offersReleased: number;
  status: "Upcoming" | "Active" | "Completed";
}

// ==========================================
// ADVANCED ACADEMIC MANAGEMENT
// ==========================================
export interface CourseRegistrationWindow {
  id: string;
  semester: number;
  academicYear: string;
  startDate: string;
  endDate: string;
  minCredits: number;
  maxCredits: number;
  status: "Active" | "Upcoming" | "Closed";
  registeredStudentsCount: number;
}

export interface SubjectAddDropRequest {
  id: string;
  studentName: string;
  rollNumber: string;
  department: string;
  semester: number;
  requestType: "Add" | "Drop" | "Swap";
  subjectCode: string;
  subjectTitle: string;
  reason: string;
  date: string;
  approvalStatus: "Pending Advisor" | "Approved HOD" | "Rejected" | "Completed";
}

export interface StudentCreditAudit {
  rollNumber: string;
  studentName: string;
  department: string;
  totalEarnedCredits: number;
  requiredGraduationCredits: number;
  coreCreditsCompleted: number;
  electiveCreditsCompleted: number;
  internshipCreditsCompleted: number;
  cgpa: number;
  graduationEligibility: "Eligible" | "In Progress" | "Credit Deficit";
}

export interface ExamHallAllocation {
  id: string;
  examCode: string;
  hallNumber: string;
  building: string;
  capacity: number;
  allocatedCount: number;
  examDate: string;
  session: "Morning (09:30 AM - 12:30 PM)" | "Afternoon (02:00 PM - 05:00 PM)";
  invigilatorName: string;
  status: "Confirmed" | "Tentative";
}

export interface InvigilationDutyRecord {
  id: string;
  facultyName: string;
  employeeId: string;
  department: string;
  examDate: string;
  session: "Morning" | "Afternoon";
  hallNumber: string;
  reportingTime: string;
  status: "Assigned" | "Reported" | "Relieved" | "Swapped";
}

export interface RevaluationRequestRecord {
  id: string;
  requestNumber: string;
  studentName: string;
  rollNumber: string;
  subjectCode: string;
  subjectTitle: string;
  originalMarks: number;
  revaluedMarks?: number;
  feePaid: boolean;
  status: "Received" | "Under Evaluation" | "Marks Revised" | "No Change";
  appliedDate: string;
}

export interface QuestionBankItem {
  id: string;
  subjectCode: string;
  subjectTitle: string;
  unit: number;
  bloomLevel: "Remember" | "Understand" | "Apply" | "Analyze" | "Evaluate";
  difficulty: "Easy" | "Medium" | "Challenging";
  marks: number;
  questionText: string;
  authorFaculty: string;
  status: "Approved" | "Draft";
}

// ==========================================
// CAMPUS OPERATIONS & LOGISTICS
// ==========================================
export interface VisitorPassRecord {
  id: string;
  passNumber: string;
  visitorName: string;
  phone: string;
  purpose: string;
  hostName: string;
  hostDepartment: string;
  checkInTime: string;
  checkOutTime?: string;
  badgeNumber: string;
  vehicleNumber?: string;
  status: "Checked In" | "Checked Out";
}

export interface GatePassRecord {
  id: string;
  passNumber: string;
  personName: string;
  personType: "Student" | "Staff" | "Material / Vendor";
  department: string;
  reason: string;
  approvedBy: string;
  expectedOutTime: string;
  actualOutTime?: string;
  actualReturnTime?: string;
  status: "Approved" | "Departed" | "Returned" | "Overdue";
}

export interface InventoryAssetRecord {
  id: string;
  assetTag: string;
  name: string;
  category: "IT Hardware" | "Laboratory Equipment" | "Office Furniture" | "Electrical & HVAC";
  location: string;
  department: string;
  serialNumber: string;
  purchaseDate: string;
  purchaseCostFormatted: string;
  vendorName: string;
  condition: "Good" | "Needs Maintenance" | "Damaged" | "Scrapped";
}

export interface PurchaseOrderRecord {
  id: string;
  poNumber: string;
  title: string;
  department: string;
  vendorName: string;
  totalAmountFormatted: string;
  requestedBy: string;
  requestDate: string;
  status: "Pending HOD" | "Pending Finance" | "Approved Registrar" | "Dispatched" | "Delivered";
  itemsCount: number;
}

export interface VendorRecord {
  id: string;
  vendorCode: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  category: "IT Equipment" | "Stationery & Books" | "Lab Consumables" | "Facility Maintenance";
  gstin: string;
  rating: number;
  status: "Active" | "Under Review" | "Blacklisted";
}

export interface PreventiveMaintenanceRecord {
  id: string;
  assetTag: string;
  equipmentName: string;
  location: string;
  frequency: "Weekly" | "Monthly" | "Quarterly" | "Bi-Annual";
  lastServicedDate: string;
  nextDueDate: string;
  assignedTechnician: string;
  status: "Scheduled" | "Overdue" | "In Progress" | "Completed";
}

export interface SecurityIncidentRecord {
  id: string;
  incidentNumber: string;
  incidentType: "Unauthorized Access" | "Theft / Loss" | "Vandalism" | "Traffic & Parking Violation";
  location: string;
  timestamp: string;
  reportedBy: string;
  severity: "Low" | "Moderate" | "High" | "Critical";
  actionTaken: string;
  status: "Investigating" | "Action Taken" | "Closed";
}

export interface LostAndFoundRecord {
  id: string;
  itemCode: string;
  itemName: string;
  category: "Electronics" | "Documents & Cards" | "Bags & Accessories" | "Keys & Misc";
  foundLocation: string;
  foundDate: string;
  reportedBy: string;
  claimantName?: string;
  claimedDate?: string;
  status: "In Custody" | "Claimed" | "Auctioned / Disposed";
}

export interface SmartUtilityMeterRecord {
  id: string;
  meterCode: string;
  buildingName: string;
  meterType: "Electricity" | "Water";
  currentReading: number;
  unit: "kWh" | "kL";
  dailyAverage: number;
  monthlyBudget: number;
  status: "Normal" | "Elevated" | "Threshold Alert";
}

// ==========================================
// STUDENT LIFECYCLE MANAGEMENT
// ==========================================
export interface StudentLifecycleStageRecord {
  rollNumber: string;
  studentName: string;
  department: string;
  semester: number;
  stage: "First-Year Induction" | "Active Academic" | "Academic Watchlist" | "Internship Phase" | "Graduation Audit" | "Alumni Transition";
  academicStanding: "Good Standing" | "Remedial Needed" | "Severe Risk";
  facultyMentor: string;
  lastMentoringDate: string;
  placementReadinessScore: number;
}

export interface AcademicRiskAlert {
  id: string;
  studentName: string;
  rollNumber: string;
  department: string;
  riskFactor: "Critical Attendance (<65%)" | "CIE Failure (<40%)" | "Continuous Absences" | "Fee Default";
  severity: "High" | "Critical";
  mentorName: string;
  parentContacted: boolean;
  actionPlan: string;
  status: "Active Alert" | "Counseling Scheduled" | "Resolved";
}

export interface ParentNotificationLog {
  id: string;
  studentName: string;
  rollNumber: string;
  parentName: string;
  channel: "SMS" | "Email" | "WhatsApp";
  messageCategory: "Attendance Deficit" | "Midterm Results" | "Fee Reminder" | "General Circular";
  timestamp: string;
  deliveryStatus: "Delivered" | "Read" | "Failed";
}

export interface CounselingAppointmentRecord {
  id: string;
  studentName: string;
  rollNumber: string;
  mentorName: string;
  appointmentDate: string;
  timeSlot: string;
  focusArea: "Academic Progression" | "Career & Placement" | "Personal Counseling" | "Attendance Recovery";
  notes: string;
  status: "Upcoming" | "Completed" | "No-Show";
}

export interface NoDuesClearanceRecord {
  id: string;
  rollNumber: string;
  studentName: string;
  department: string;
  libraryCleared: boolean;
  labCleared: boolean;
  hostelCleared: boolean;
  accountsCleared: boolean;
  sportsCleared: boolean;
  overallStatus: "Pending Clearances" | "Approved For Degree";
  clearanceDate?: string;
}

// ==========================================
// WORKFLOW AUTOMATION ENGINE
// ==========================================
export interface WorkflowApprovalItem {
  id: string;
  trackingId: string;
  requestType: "Student Add/Drop" | "Faculty Leave" | "Fee Concession" | "Purchase Order" | "Certificate Bonafide" | "Exam Revaluation";
  requesterName: string;
  requesterRole: "Student" | "Faculty" | "Staff";
  department: string;
  submissionDate: string;
  currentStep: "HOD Review" | "Finance Clearance" | "Dean / Registrar" | "Finalized";
  priority: "Normal" | "High" | "Urgent";
  detailsSummary: string;
  status: "Pending" | "Approved" | "Rejected" | "Escalated";
  history: Array<{
    step: string;
    actor: string;
    decision: "Approved" | "Rejected" | "Escalated" | "Initiated";
    date: string;
    remarks: string;
  }>;
}

// ==========================================
// DATA MANAGEMENT CENTER
// ==========================================
export interface DataImportExportJob {
  id: string;
  jobId: string;
  type: "Import" | "Export";
  dataset: "Students" | "Faculty" | "Examination Marks" | "Fee Ledger" | "Campus Assets";
  totalRecords: number;
  successCount: number;
  failedCount: number;
  initiatedBy: string;
  timestamp: string;
  status: "Completed" | "Failed" | "Processing";
}

export interface DataRetentionPolicyRecord {
  id: string;
  category: string;
  retentionYears: number;
  autoArchive: boolean;
  lastArchiveDate: string;
  archivedRecordsCount: number;
}

// ==========================================
// INTEGRATION CENTER
// ==========================================
export interface ThirdPartyIntegrationRecord {
  id: string;
  providerKey: "razorpay" | "stripe" | "sendgrid" | "twilio" | "gcalendar" | "zkteco" | "moodle" | "digilocker";
  name: string;
  category: "Payment Gateway" | "Email Provider" | "SMS Dispatcher" | "Attendance Biometrics" | "Learning Management" | "Govt Sync";
  isEnabled: boolean;
  health: "Healthy" | "Degraded" | "Offline";
  lastPingTimestamp: string;
  maskedSecret: string;
  endpointUrl: string;
  syncInterval: string;
  errorCount: number;
}

// ==========================================
// ADVANCED SECURITY CENTER
// ==========================================
export interface UserSecuritySessionRecord {
  id: string;
  userEmail: string;
  userName: string;
  role: string;
  ipAddress: string;
  deviceType: "Desktop" | "Mobile" | "Tablet";
  browser: string;
  loginTime: string;
  lastActiveTime: string;
  isCurrent: boolean;
  status: "Active" | "Revoked";
}

export interface FailedLoginAttemptRecord {
  id: string;
  attemptedEmail: string;
  ipAddress: string;
  timestamp: string;
  reason: "Invalid Credentials" | "Account Locked" | "Invalid 2FA Token" | "Rate Limited";
  actionTaken: "Warning Logged" | "IP Throttled" | "Account Temporarily Suspended";
}

export interface SecurityPolicyConfig {
  requireTwoFactor: boolean;
  maxFailedLogins: number;
  lockoutMinutes: number;
  passwordMinLength: number;
  requireSpecialChars: boolean;
  sessionTimeoutMinutes: number;
  enforceIpRestriction: boolean;
}

// ==========================================
// SYSTEM TELEMETRY & HEALTH
// ==========================================
export interface SystemHealthTelemetry {
  serverStatus: "Optimal" | "Degraded" | "Maintenance";
  uptimeFormatted: string;
  dbPoolActive: number;
  dbPoolMax: number;
  avgApiLatencyMs: number;
  serverCpuUsagePercent: number;
  serverRamUsagePercent: number;
  storageUsedGb: number;
  storageLimitGb: number;
  backgroundJobsRunning: number;
  failedQueuedTasks: number;
  lastAutomatedBackup: string;
}

// ==========================================
// DASHBOARD WIDGET CONFIGURATION
// ==========================================
export interface DashboardWidgetConfig {
  id: string;
  label: string;
  category: string;
  enabled: boolean;
  order: number;
  size: "full" | "half";
}
