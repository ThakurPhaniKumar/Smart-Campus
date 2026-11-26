import type {
  AccreditationMetricRecord,
  UniversityPolicyRecord,
  CommitteeRecord,
  CommitteeMeetingRecord,
  GeneratedCertificateRecord,
  DisciplinaryIncidentRecord,
  AlumniRecord,
  ResearchPublicationRecord,
  ScholarshipRecord,
  PlacementMasterRecord,
  CourseRegistrationWindow,
  SubjectAddDropRequest,
  StudentCreditAudit,
  ExamHallAllocation,
  InvigilationDutyRecord,
  RevaluationRequestRecord,
  QuestionBankItem,
  VisitorPassRecord,
  GatePassRecord,
  InventoryAssetRecord,
  PurchaseOrderRecord,
  VendorRecord,
  PreventiveMaintenanceRecord,
  SecurityIncidentRecord,
  LostAndFoundRecord,
  SmartUtilityMeterRecord,
  StudentLifecycleStageRecord,
  AcademicRiskAlert,
  ParentNotificationLog,
  CounselingAppointmentRecord,
  NoDuesClearanceRecord,
  WorkflowApprovalItem,
  DataImportExportJob,
  DataRetentionPolicyRecord,
  ThirdPartyIntegrationRecord,
  UserSecuritySessionRecord,
  FailedLoginAttemptRecord,
  SecurityPolicyConfig,
  SystemHealthTelemetry,
  DashboardWidgetConfig,
} from "@/types/adminErp.types";
import { adminErpService } from "./adminErpService.ts";

const ADV_STORAGE_KEYS = {
  ACCREDITATION: "smart_campus_adv_accreditation",
  POLICIES: "smart_campus_adv_policies",
  COMMITTEES: "smart_campus_adv_committees",
  COMMITTEE_MEETINGS: "smart_campus_adv_committee_meetings",
  CERTIFICATES: "smart_campus_adv_certificates",
  DISCIPLINARY: "smart_campus_adv_disciplinary",
  ALUMNI: "smart_campus_adv_alumni",
  RESEARCH: "smart_campus_adv_research",
  SCHOLARSHIPS: "smart_campus_adv_scholarships",
  PLACEMENTS_MASTER: "smart_campus_adv_placements_master",
  COURSE_REG_WINDOWS: "smart_campus_adv_course_reg_windows",
  ADD_DROP_REQUESTS: "smart_campus_adv_add_drop_requests",
  CREDIT_AUDITS: "smart_campus_adv_credit_audits",
  EXAM_HALLS: "smart_campus_adv_exam_halls",
  INVIGILATION: "smart_campus_adv_invigilation",
  REVALUATIONS: "smart_campus_adv_revaluations",
  QUESTION_BANK: "smart_campus_adv_question_bank",
  VISITOR_PASSES: "smart_campus_adv_visitor_passes",
  GATE_PASSES: "smart_campus_adv_gate_passes",
  INVENTORY_ASSETS: "smart_campus_adv_inventory_assets",
  PURCHASE_ORDERS: "smart_campus_adv_purchase_orders",
  VENDORS: "smart_campus_adv_vendors",
  PREVENTIVE_MAINT: "smart_campus_adv_preventive_maint",
  SECURITY_INCIDENTS: "smart_campus_adv_security_incidents",
  LOST_AND_FOUND: "smart_campus_adv_lost_found",
  UTILITY_METERS: "smart_campus_adv_utility_meters",
  LIFECYCLE_STAGES: "smart_campus_adv_lifecycle_stages",
  RISK_ALERTS: "smart_campus_adv_risk_alerts",
  PARENT_LOGS: "smart_campus_adv_parent_logs",
  COUNSELING: "smart_campus_adv_counseling",
  NO_DUES: "smart_campus_adv_no_dues",
  WORKFLOW_ITEMS: "smart_campus_adv_workflow_items",
  DATA_JOBS: "smart_campus_adv_data_jobs",
  DATA_RETENTION: "smart_campus_adv_data_retention",
  INTEGRATIONS: "smart_campus_adv_integrations",
  USER_SESSIONS: "smart_campus_adv_user_sessions",
  FAILED_LOGINS: "smart_campus_adv_failed_logins",
  SECURITY_POLICY: "smart_campus_adv_security_policy",
  DASHBOARD_WIDGETS: "smart_campus_adv_dashboard_widgets",
};

function getAdvStored<T>(key: string, seed: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    return seed;
  }
}

function setAdvStored<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error(`Failed to store ${key} in localStorage:`, err);
  }
}

// ============================================================================
// SEED DATASETS
// ============================================================================

const SEED_ACCREDITATION: AccreditationMetricRecord[] = [
  {
    id: "acc-1",
    criterionCode: "CR-1",
    criterionTitle: "Curricular Aspects (Outcome-Based Education)",
    agency: "NAAC",
    targetScore: 4.0,
    achievedScore: 3.82,
    evidenceDocsCount: 42,
    lastAuditedDate: "2026-01-15",
    status: "Compliant",
    coordinator: "Dr. K. Srinivas Rao",
  },
  {
    id: "acc-2",
    criterionCode: "CR-2",
    criterionTitle: "Teaching-Learning and Evaluation (CIE & Rubrics)",
    agency: "NAAC",
    targetScore: 4.0,
    achievedScore: 3.74,
    evidenceDocsCount: 68,
    lastAuditedDate: "2026-02-10",
    status: "Compliant",
    coordinator: "Dr. Sunita Varma",
  },
  {
    id: "acc-3",
    criterionCode: "CR-3",
    criterionTitle: "Research, Innovations and Extension Grants",
    agency: "NIRF",
    targetScore: 100,
    achievedScore: 84.5,
    evidenceDocsCount: 31,
    lastAuditedDate: "2026-02-18",
    status: "In Review",
    coordinator: "Prof. Rajesh Kumar",
  },
  {
    id: "acc-4",
    criterionCode: "CR-4",
    criterionTitle: "Infrastructure and Learning Resources (Digital Library)",
    agency: "NBA",
    targetScore: 100,
    achievedScore: 92.0,
    evidenceDocsCount: 54,
    lastAuditedDate: "2026-01-28",
    status: "Compliant",
    coordinator: "Prof. M. Venkat Reddy",
  },
  {
    id: "acc-5",
    criterionCode: "CR-5",
    criterionTitle: "Student Support and Progression (Placement & Plurality)",
    agency: "NAAC",
    targetScore: 4.0,
    achievedScore: 3.55,
    evidenceDocsCount: 29,
    lastAuditedDate: "2026-02-05",
    status: "Deficit",
    coordinator: "Dr. Priya Sharma",
  },
];

const SEED_POLICIES: UniversityPolicyRecord[] = [
  {
    id: "pol-1",
    policyNumber: "POL-ACAD-2025-01",
    title: "Continuous Internal Evaluation (CIE) & Relative Grading Policy",
    category: "Academic",
    effectiveDate: "2025-06-01",
    reviewDate: "2027-06-01",
    approvalAuthority: "Academic Council",
    status: "Active",
    fileSize: "1.4 MB",
  },
  {
    id: "pol-2",
    policyNumber: "POL-RES-2024-04",
    title: "University Research Grant, Patent Filing & Plagiarism Guidelines",
    category: "Research",
    effectiveDate: "2024-08-15",
    reviewDate: "2026-08-15",
    approvalAuthority: "Board of Governors",
    status: "Active",
    fileSize: "2.1 MB",
  },
  {
    id: "pol-3",
    policyNumber: "POL-STU-2025-02",
    title: "Statutory 75% Attendance, Condonation & Medical Leave Policy",
    category: "Student Conduct",
    effectiveDate: "2025-07-01",
    reviewDate: "2026-07-01",
    approvalAuthority: "Dean of Academic Affairs",
    status: "Active",
    fileSize: "890 KB",
  },
  {
    id: "pol-4",
    policyNumber: "POL-GOV-2023-08",
    title: "Anti-Ragging, Gender Sensitization & Grievance Redressal Mechanism",
    category: "Governance",
    effectiveDate: "2023-09-01",
    reviewDate: "2026-09-01",
    approvalAuthority: "Statutory Oversight Committee",
    status: "Active",
    fileSize: "3.2 MB",
  },
];

const SEED_COMMITTEES: CommitteeRecord[] = [
  {
    id: "com-1",
    name: "Internal Quality Assurance Cell (IQAC)",
    code: "IQAC",
    chairperson: "Prof. K. R. Raman (Vice Chancellor)",
    convener: "Dr. Sunita Varma (Dean Academics)",
    membersCount: 14,
    meetingFrequency: "Quarterly",
    lastMeetingDate: "2026-01-20",
    status: "Active",
  },
  {
    id: "com-2",
    name: "Anti-Ragging Squad & Discipline Committee",
    code: "ARSC",
    chairperson: "Dr. K. Srinivas Rao",
    convener: "Prof. Rajesh Kumar",
    membersCount: 9,
    meetingFrequency: "Monthly",
    lastMeetingDate: "2026-02-01",
    status: "Active",
  },
  {
    id: "com-3",
    name: "Research & Development Advisory Board",
    code: "RDAB",
    chairperson: "Dr. A. P. Sengupta (Distinguished Scientist)",
    convener: "Dr. T. Radhakrishnan",
    membersCount: 11,
    meetingFrequency: "Bi-Annual",
    lastMeetingDate: "2025-11-14",
    status: "Active",
  },
];

const SEED_COMMITTEE_MEETINGS: CommitteeMeetingRecord[] = [
  {
    id: "mtg-1",
    committeeId: "com-1",
    committeeName: "Internal Quality Assurance Cell (IQAC)",
    meetingDate: "2026-01-20",
    venue: "Main Boardroom / Hybrid Webex",
    agenda: "Review of NAAC SSR Criteria 1-4, student feedback synthesis, and LMS migration audit.",
    attendeesCount: 13,
    actionItemsCount: 6,
    minutesStatus: "Approved",
  },
  {
    id: "mtg-2",
    committeeId: "com-2",
    committeeName: "Anti-Ragging Squad & Discipline Committee",
    meetingDate: "2026-02-01",
    venue: "Campus Security Command Center",
    agenda: "Monthly campus surveillance logs, hostel night patrolling schedules, and student helpline audits.",
    attendeesCount: 9,
    actionItemsCount: 3,
    minutesStatus: "Approved",
  },
];

const SEED_CERTIFICATES: GeneratedCertificateRecord[] = [
  {
    id: "cert-1",
    certificateNumber: "SCIAT/BONA/2026/0412",
    studentName: "Aditya Verma",
    rollNumber: "2103A51001",
    certificateType: "Bonafide",
    issueDate: "2026-02-04",
    verificationHash: "a9f4c3d821e04b77",
    authorizedSignatory: "Dr. Sunita Varma (Dean Academics)",
    status: "Active",
  },
  {
    id: "cert-2",
    certificateNumber: "SCIAT/DEG/2025/1892",
    studentName: "Meera Subramanian",
    rollNumber: "1903A51084",
    certificateType: "Degree",
    issueDate: "2025-07-22",
    verificationHash: "f7b1e2c904a88319",
    authorizedSignatory: "Dr. K. R. Raman (Vice Chancellor)",
    status: "Active",
  },
  {
    id: "cert-3",
    certificateNumber: "SCIAT/COND/2026/0115",
    studentName: "Rohan Kulkarni",
    rollNumber: "2203A51042",
    certificateType: "Character & Conduct",
    issueDate: "2026-01-18",
    verificationHash: "4c882a1f09bb237e",
    authorizedSignatory: "Prof. Rajesh Kumar (HOD ME)",
    status: "Active",
  },
];

const SEED_DISCIPLINARY: DisciplinaryIncidentRecord[] = [
  {
    id: "disc-1",
    caseNumber: "DSC-2026-004",
    studentName: "Deepak S. Choudhary",
    rollNumber: "2203A52019",
    department: "Electronics & Communication",
    offenseCategory: "Hostel Violation",
    incidentDate: "2026-01-28",
    hearingDate: "2026-02-03",
    verdict: "Warning Issued",
    status: "Resolved",
    officerInCharge: "Chief Hostel Warden",
  },
  {
    id: "disc-2",
    caseNumber: "DSC-2026-009",
    studentName: "Sameer Alam",
    rollNumber: "2303A51088",
    department: "Computer Science",
    offenseCategory: "Academic Dishonesty",
    incidentDate: "2026-02-06",
    hearingDate: "2026-02-12",
    verdict: "Under Inquiry",
    status: "Hearing Scheduled",
    officerInCharge: "Exam Malpractice Committee",
  },
];

const SEED_ALUMNI: AlumniRecord[] = [
  {
    id: "alm-1",
    alumniId: "ALM-2019-041",
    fullName: "Pooja Hegde",
    graduationBatch: "2015-2019",
    degree: "B.Tech CSE",
    department: "Computer Science & Engineering",
    currentCompany: "Google LLC",
    currentDesignation: "Staff Software Engineer",
    linkedInUrl: "https://linkedin.com/in/pooja-hegde-eng",
    location: "Bengaluru, India",
    willingToMentor: true,
    totalDonationFormatted: "₹2,50,000",
  },
  {
    id: "alm-2",
    alumniId: "ALM-2021-118",
    fullName: "Karthik Nambiar",
    graduationBatch: "2017-2021",
    degree: "B.Tech ECE",
    department: "Electronics & Communication",
    currentCompany: "Qualcomm Inc.",
    currentDesignation: "Silicon Design Engineer",
    linkedInUrl: "https://linkedin.com/in/karthik-nambiar-vlsi",
    location: "Hyderabad, India",
    willingToMentor: true,
    totalDonationFormatted: "₹50,000",
  },
];

const SEED_RESEARCH: ResearchPublicationRecord[] = [
  {
    id: "res-1",
    paperTitle: "Energy-Efficient Edge Intelligence via Dynamic Quantization in Autonomous Microgrids",
    primaryAuthor: "Dr. K. Srinivas Rao",
    department: "Computer Science & Engineering",
    journalOrConference: "IEEE Transactions on Sustainable Computing",
    indexing: "IEEE Xplore",
    publicationYear: 2025,
    citations: 18,
    grantAmountFormatted: "₹18,50,000",
    fundingAgency: "DST-SERB Government of India",
  },
  {
    id: "res-2",
    paperTitle: "Fatigue Life Prediction of 3D Printed Inconel 718 Using Physics-Informed Neural Networks",
    primaryAuthor: "Prof. Rajesh Kumar",
    department: "Mechanical Engineering",
    journalOrConference: "Materials Today: Proceedings",
    indexing: "Scopus",
    publicationYear: 2026,
    citations: 4,
    grantAmountFormatted: "₹12,00,000",
    fundingAgency: "AICTE Research Promotion Scheme",
  },
];

const SEED_SCHOLARSHIPS: ScholarshipRecord[] = [
  {
    id: "sch-1",
    code: "SCH-GOV-TS-EPASS",
    title: "Post-Matric Govt Fee Reimbursement Scheme (Telangana ePASS)",
    category: "Government Merit",
    minCgpa: 6.0,
    disbursementAmountFormatted: "₹35,000 / Year",
    totalBeneficiaries: 342,
    academicYear: "2025-2026",
    applicationDeadline: "2026-03-31",
    status: "Open",
  },
  {
    id: "sch-2",
    code: "SCH-ENDOW-FOUNDERS",
    title: "Founders' Merit Fellowship for Academic Excellence",
    category: "Endowment",
    minCgpa: 9.25,
    disbursementAmountFormatted: "₹75,000 / Year",
    totalBeneficiaries: 18,
    academicYear: "2025-2026",
    applicationDeadline: "2026-02-28",
    status: "Under Screening",
  },
];

const SEED_PLACEMENTS_MASTER: PlacementMasterRecord[] = [
  {
    id: "plc-1",
    driveCode: "PLC-2026-MSFT",
    companyName: "Microsoft India R&D",
    eligibleBatches: ["2026"],
    eligibleDepartments: ["CSE", "IT", "ECE"],
    roleTitle: "Software Development Engineer (SDE-1)",
    ctcLpaFormatted: "44.0 LPA",
    driveDate: "2026-03-15",
    registeredCount: 168,
    shortlistedCount: 24,
    offersReleased: 6,
    status: "Active",
  },
  {
    id: "plc-2",
    driveCode: "PLC-2026-TCS-DIG",
    companyName: "Tata Consultancy Services (Digital & Innovator)",
    eligibleBatches: ["2026"],
    eligibleDepartments: ["All Departments"],
    roleTitle: "Systems Architect & Analyst",
    ctcLpaFormatted: "7.5 - 11.5 LPA",
    driveDate: "2026-02-24",
    registeredCount: 384,
    shortlistedCount: 92,
    offersReleased: 0,
    status: "Upcoming",
  },
];

const SEED_COURSE_REG_WINDOWS: CourseRegistrationWindow[] = [
  {
    id: "crw-1",
    semester: 6,
    academicYear: "2025-2026",
    startDate: "2026-01-05",
    endDate: "2026-01-20",
    minCredits: 18,
    maxCredits: 26,
    status: "Closed",
    registeredStudentsCount: 472,
  },
  {
    id: "crw-2",
    semester: 4,
    academicYear: "2025-2026",
    startDate: "2026-01-10",
    endDate: "2026-01-25",
    minCredits: 18,
    maxCredits: 26,
    status: "Closed",
    registeredStudentsCount: 512,
  },
];

const SEED_ADD_DROP_REQUESTS: SubjectAddDropRequest[] = [
  {
    id: "adr-1",
    studentName: "Aditya Verma",
    rollNumber: "2103A51001",
    department: "Computer Science",
    semester: 6,
    requestType: "Swap",
    subjectCode: "CS604A",
    subjectTitle: "Cloud Computing & DevOps",
    reason: "Prerequisite clash resolved; aligns with final semester placement project domain.",
    date: "2026-02-04",
    approvalStatus: "Approved HOD",
  },
  {
    id: "adr-2",
    studentName: "Tanvi Narang",
    rollNumber: "2103A51034",
    department: "Computer Science",
    semester: 6,
    requestType: "Add",
    subjectCode: "CS605B",
    subjectTitle: "Quantum Algorithms (Open Elective)",
    reason: "Interested in pursuing research credits; CGPA is 9.15 (qualifies for extra credits).",
    date: "2026-02-07",
    approvalStatus: "Pending Advisor",
  },
];

const SEED_CREDIT_AUDITS: StudentCreditAudit[] = [
  {
    rollNumber: "2103A51001",
    studentName: "Aditya Verma",
    department: "Computer Science",
    totalEarnedCredits: 132,
    requiredGraduationCredits: 160,
    coreCreditsCompleted: 98,
    electiveCreditsCompleted: 24,
    internshipCreditsCompleted: 10,
    cgpa: 8.78,
    graduationEligibility: "In Progress",
  },
  {
    rollNumber: "2103A51014",
    studentName: "Neha Sharma",
    department: "Computer Science",
    totalEarnedCredits: 162,
    requiredGraduationCredits: 160,
    coreCreditsCompleted: 102,
    electiveCreditsCompleted: 30,
    internshipCreditsCompleted: 12,
    cgpa: 9.35,
    graduationEligibility: "Eligible",
  },
  {
    rollNumber: "2103A51002",
    studentName: "Sneha Reddy",
    department: "Computer Science",
    totalEarnedCredits: 108,
    requiredGraduationCredits: 160,
    coreCreditsCompleted: 82,
    electiveCreditsCompleted: 18,
    internshipCreditsCompleted: 8,
    cgpa: 6.84,
    graduationEligibility: "Credit Deficit",
  },
];

const SEED_EXAM_HALLS: ExamHallAllocation[] = [
  {
    id: "eh-1",
    examCode: "EXAM-2026-CIE2",
    hallNumber: "LH-301",
    building: "APJ Abdul Kalam Academic Block",
    capacity: 60,
    allocatedCount: 56,
    examDate: "2026-02-25",
    session: "Morning (09:30 AM - 12:30 PM)",
    invigilatorName: "Dr. Sunita Varma",
    status: "Confirmed",
  },
  {
    id: "eh-2",
    examCode: "EXAM-2026-CIE2",
    hallNumber: "LH-302",
    building: "APJ Abdul Kalam Academic Block",
    capacity: 60,
    allocatedCount: 58,
    examDate: "2026-02-25",
    session: "Morning (09:30 AM - 12:30 PM)",
    invigilatorName: "Prof. Rajesh Kumar",
    status: "Confirmed",
  },
];

const SEED_INVIGILATION: InvigilationDutyRecord[] = [
  {
    id: "inv-1",
    facultyName: "Dr. Sunita Varma",
    employeeId: "FAC-1002",
    department: "Computer Science & Engineering",
    examDate: "2026-02-25",
    session: "Morning",
    hallNumber: "LH-301",
    reportingTime: "08:45 AM",
    status: "Reported",
  },
  {
    id: "inv-2",
    facultyName: "Prof. Rajesh Kumar",
    employeeId: "FAC-1003",
    department: "Mechanical Engineering",
    examDate: "2026-02-25",
    session: "Morning",
    hallNumber: "LH-302",
    reportingTime: "08:45 AM",
    status: "Assigned",
  },
];

const SEED_REVALUATIONS: RevaluationRequestRecord[] = [
  {
    id: "rev-1",
    requestNumber: "REV-2025-089",
    studentName: "Rahul Sharma",
    rollNumber: "2103A51003",
    subjectCode: "CS601",
    subjectTitle: "Compiler Design",
    originalMarks: 34,
    revaluedMarks: 46,
    feePaid: true,
    status: "Marks Revised",
    appliedDate: "2026-01-20",
  },
  {
    id: "rev-2",
    requestNumber: "REV-2026-014",
    studentName: "Sneha Reddy",
    rollNumber: "2103A51002",
    subjectCode: "CS602",
    subjectTitle: "Software Engineering & Agile",
    originalMarks: 38,
    feePaid: true,
    status: "Under Evaluation",
    appliedDate: "2026-02-04",
  },
];

const SEED_QUESTION_BANK: QuestionBankItem[] = [
  {
    id: "qb-1",
    subjectCode: "CS601",
    subjectTitle: "Compiler Design",
    unit: 2,
    bloomLevel: "Apply",
    difficulty: "Medium",
    marks: 10,
    questionText: "Construct the Canonical LR(1) parsing table for the given augmented grammar and evaluate state conflicts.",
    authorFaculty: "Dr. K. Srinivas Rao",
    status: "Approved",
  },
  {
    id: "qb-2",
    subjectCode: "CS603",
    subjectTitle: "Artificial Intelligence & ML",
    unit: 3,
    bloomLevel: "Analyze",
    difficulty: "Challenging",
    marks: 12,
    questionText: "Derive the backpropagation weight update equation using gradient descent with momentum for a 3-layer neural network.",
    authorFaculty: "Dr. Sunita Varma",
    status: "Approved",
  },
];

const SEED_VISITORS: VisitorPassRecord[] = [
  {
    id: "vis-1",
    passNumber: "VIS-2026-0184",
    visitorName: "M. S. Narayana",
    phone: "+91 98490 11223",
    purpose: "Guest Lecture on Silicon VLSI Testing",
    hostName: "Dr. K. Srinivas Rao",
    hostDepartment: "CSE",
    checkInTime: "2026-02-10 10:15",
    badgeNumber: "BADGE-04",
    vehicleNumber: "TS 03 EA 9012",
    status: "Checked In",
  },
  {
    id: "vis-2",
    passNumber: "VIS-2026-0182",
    visitorName: "Smt. Kamala Devi",
    phone: "+91 97001 88442",
    purpose: "Parent-Faculty Consultation regarding Attendance",
    hostName: "Prof. Rajesh Kumar",
    hostDepartment: "MECH",
    checkInTime: "2026-02-10 09:30",
    checkOutTime: "2026-02-10 11:45",
    badgeNumber: "BADGE-12",
    status: "Checked Out",
  },
];

const SEED_GATE_PASSES: GatePassRecord[] = [
  {
    id: "gp-1",
    passNumber: "GP-2026-0512",
    personName: "Aditya Verma",
    personType: "Student",
    department: "CSE",
    reason: "Authorized IEEE Conference Presentation Travel (Hyderabad)",
    approvedBy: "Dean of Student Affairs",
    expectedOutTime: "2026-02-10 12:00",
    actualOutTime: "2026-02-10 12:10",
    status: "Departed",
  },
  {
    id: "gp-2",
    passNumber: "GP-2026-0514",
    personName: "Srikanth Labs Equipment Ltd",
    personType: "Material / Vendor",
    department: "ECE Lab",
    reason: "Return of Oscilloscope Units for Calibration",
    approvedBy: "Head of Lab Infrastructure",
    expectedOutTime: "2026-02-10 15:00",
    status: "Approved",
  },
];

const SEED_INVENTORY_ASSETS: InventoryAssetRecord[] = [
  {
    id: "ast-1",
    assetTag: "AST-IT-2024-0091",
    name: "Dell Precision 5820 AI Workstation (Xeon, 64GB, RTX 4080)",
    category: "IT Hardware",
    location: "Center of Excellence in Deep Learning (Room 402)",
    department: "Computer Science",
    serialNumber: "SN-DEL-98442-X01",
    purchaseDate: "2024-03-15",
    purchaseCostFormatted: "₹2,85,000",
    vendorName: "Dell India Enterprise",
    condition: "Good",
  },
  {
    id: "ast-2",
    assetTag: "AST-LAB-2023-0142",
    name: "Keysight InfiniiVision 4-Channel 1GHz Digital Storage Oscilloscope",
    category: "Laboratory Equipment",
    location: "Embedded Systems & IoT Lab (Lab 2)",
    department: "Electronics & Communication",
    serialNumber: "SN-KEY-44102-B88",
    purchaseDate: "2023-08-20",
    purchaseCostFormatted: "₹4,12,000",
    vendorName: "Agilent Technologies",
    condition: "Good",
  },
  {
    id: "ast-3",
    assetTag: "AST-HVAC-2022-005",
    name: "Voltas 11-Ton Variable Refrigerant Flow Central Chiller Unit",
    category: "Electrical & HVAC",
    location: "Main Auditorium Roof Deck",
    department: "Estate & Physical Infrastructure",
    serialNumber: "SN-VOL-11TR-990",
    purchaseDate: "2022-04-10",
    purchaseCostFormatted: "₹8,50,000",
    vendorName: "Voltas Commercial Air Conditioning",
    condition: "Needs Maintenance",
  },
];

const SEED_PURCHASE_ORDERS: PurchaseOrderRecord[] = [
  {
    id: "po-1",
    poNumber: "PO-2026-0038",
    title: "Procurement of 30 Dell Core-i7 Desktop Systems for Web Tech Lab",
    department: "Computer Science",
    vendorName: "CompuServe Infotech Solutions",
    totalAmountFormatted: "₹18,60,000",
    requestedBy: "Dr. K. Srinivas Rao (HOD CSE)",
    requestDate: "2026-01-25",
    status: "Approved Registrar",
    itemsCount: 30,
  },
  {
    id: "po-2",
    poNumber: "PO-2026-0041",
    title: "Annual Consumables for Chemistry & Nanomaterials Research Laboratory",
    department: "Basic Sciences",
    vendorName: "Sigma-Aldrich India Chemicals",
    totalAmountFormatted: "₹3,45,000",
    requestedBy: "Dr. V. Ramanathan",
    requestDate: "2026-02-04",
    status: "Pending Finance",
    itemsCount: 45,
  },
];

const SEED_VENDORS: VendorRecord[] = [
  {
    id: "ven-1",
    vendorCode: "VEN-IT-008",
    companyName: "CompuServe Infotech Solutions Ltd",
    contactPerson: "Mr. Rakesh Bhatnagar",
    phone: "+91 98450 44332",
    email: "enterprise@compuserve.in",
    category: "IT Equipment",
    gstin: "36AAACC1208R1Z5",
    rating: 4.8,
    status: "Active",
  },
  {
    id: "ven-2",
    vendorCode: "VEN-LAB-014",
    companyName: "Scientific Instruments & Glassware Corp",
    contactPerson: "K. Mohan Rao",
    phone: "+91 94408 99112",
    email: "sales@sciinstruments.co.in",
    category: "Lab Consumables",
    gstin: "36BBPPS4491Q1Z8",
    rating: 4.5,
    status: "Active",
  },
];

const SEED_PREVENTIVE_MAINT: PreventiveMaintenanceRecord[] = [
  {
    id: "pm-1",
    assetTag: "AST-HVAC-2022-005",
    equipmentName: "Voltas 11-Ton VRF Central Chiller Unit",
    location: "Main Auditorium Roof Deck",
    frequency: "Monthly",
    lastServicedDate: "2026-01-12",
    nextDueDate: "2026-02-12",
    assignedTechnician: "S. Manikandan (HVAC Engg)",
    status: "Scheduled",
  },
  {
    id: "pm-2",
    assetTag: "GEN-DGT-250KVA",
    equipmentName: "Kirloskar 250kVA Emergency Diesel Generator",
    location: "Substation Block A",
    frequency: "Quarterly",
    lastServicedDate: "2025-11-20",
    nextDueDate: "2026-02-20",
    assignedTechnician: "G. Venkatesh (Electrical Foreman)",
    status: "Scheduled",
  },
];

const SEED_SECURITY_INCIDENTS: SecurityIncidentRecord[] = [
  {
    id: "sec-1",
    incidentNumber: "SEC-2026-014",
    incidentType: "Unauthorized Access",
    location: "North Gate Pedestrian Turnstile",
    timestamp: "2026-02-09 21:40",
    reportedBy: "Security Guard Post 2",
    severity: "Low",
    actionTaken: "Individual stopped; RFID card found invalid; identity documented and turned away.",
    status: "Closed",
  },
  {
    id: "sec-2",
    incidentNumber: "SEC-2026-015",
    incidentType: "Traffic & Parking Violation",
    location: "Main Administrative Courtyard",
    timestamp: "2026-02-10 10:05",
    reportedBy: "Campus Marshal",
    severity: "Low",
    actionTaken: "Four-wheeler parked in ambulance bay; vehicle wheel-clamped and fine levied.",
    status: "Action Taken",
  },
];

const SEED_LOST_FOUND: LostAndFoundRecord[] = [
  {
    id: "lf-1",
    itemCode: "LNF-2026-029",
    itemName: "Apple iPad Air (Sky Blue, with Apple Pencil)",
    category: "Electronics",
    foundLocation: "Central Library 2nd Floor Reading Bay 4",
    foundDate: "2026-02-08",
    reportedBy: "Library Assistant",
    status: "In Custody",
  },
  {
    id: "lf-2",
    itemCode: "LNF-2026-026",
    itemName: "Brown Leather Wallet with SBI Debit Card & Driving License",
    category: "Documents & Cards",
    foundLocation: "Campus Canteen Table 14",
    foundDate: "2026-02-05",
    reportedBy: "Canteen Supervisor",
    claimantName: "Vikas M. (2203A51044)",
    claimedDate: "2026-02-06",
    status: "Claimed",
  },
];

const SEED_UTILITY_METERS: SmartUtilityMeterRecord[] = [
  {
    id: "utl-1",
    meterCode: "MTR-ELEC-ADM-01",
    buildingName: "Administrative & Faculty Complex",
    meterType: "Electricity",
    currentReading: 14820,
    unit: "kWh",
    dailyAverage: 340,
    monthlyBudget: 11000,
    status: "Normal",
  },
  {
    id: "utl-2",
    meterCode: "MTR-ELEC-LAB-02",
    buildingName: "High Performance Computing & Server Farm",
    meterType: "Electricity",
    currentReading: 38450,
    unit: "kWh",
    dailyAverage: 890,
    monthlyBudget: 28000,
    status: "Elevated",
  },
  {
    id: "utl-3",
    meterCode: "MTR-WTR-HST-01",
    buildingName: "Godavari Boys Hostel & Dining Hall",
    meterType: "Water",
    currentReading: 8420,
    unit: "kL",
    dailyAverage: 180,
    monthlyBudget: 6000,
    status: "Normal",
  },
];

const SEED_LIFECYCLE_STAGES: StudentLifecycleStageRecord[] = [
  {
    rollNumber: "2103A51001",
    studentName: "Aditya Verma",
    department: "Computer Science",
    semester: 6,
    stage: "Active Academic",
    academicStanding: "Good Standing",
    facultyMentor: "Dr. Sunita Varma",
    lastMentoringDate: "2026-02-02",
    placementReadinessScore: 88,
  },
  {
    rollNumber: "2103A51002",
    studentName: "Sneha Reddy",
    department: "Computer Science",
    semester: 6,
    stage: "Academic Watchlist",
    academicStanding: "Remedial Needed",
    facultyMentor: "Dr. K. Srinivas Rao",
    lastMentoringDate: "2026-02-05",
    placementReadinessScore: 62,
  },
  {
    rollNumber: "2103A51003",
    studentName: "Rahul Sharma",
    department: "Computer Science",
    semester: 6,
    stage: "Academic Watchlist",
    academicStanding: "Severe Risk",
    facultyMentor: "Prof. Rajesh Kumar",
    lastMentoringDate: "2026-02-06",
    placementReadinessScore: 48,
  },
];

const SEED_RISK_ALERTS: AcademicRiskAlert[] = [
  {
    id: "rsk-1",
    studentName: "Rahul Sharma",
    rollNumber: "2103A51003",
    department: "Computer Science",
    riskFactor: "Critical Attendance (<65%)",
    severity: "Critical",
    mentorName: "Prof. Rajesh Kumar",
    parentContacted: true,
    actionPlan: "Weekly attendance lock, mandatory remedial tutorials, parent meeting scheduled for 15-Feb.",
    status: "Active Alert",
  },
  {
    id: "rsk-2",
    studentName: "Sneha Reddy",
    rollNumber: "2103A51002",
    department: "Computer Science",
    riskFactor: "CIE Failure (<40%)",
    severity: "High",
    mentorName: "Dr. K. Srinivas Rao",
    parentContacted: false,
    actionPlan: "Special mentoring session for Compiler Design; re-quiz scheduled.",
    status: "Counseling Scheduled",
  },
];

const SEED_PARENT_LOGS: ParentNotificationLog[] = [
  {
    id: "plog-1",
    studentName: "Rahul Sharma",
    rollNumber: "2103A51003",
    parentName: "Mr. Arvind Sharma",
    channel: "SMS",
    messageCategory: "Attendance Deficit",
    timestamp: "2026-02-08 17:30",
    deliveryStatus: "Delivered",
  },
  {
    id: "plog-2",
    studentName: "Aditya Verma",
    rollNumber: "2103A51001",
    parentName: "Smt. Shashi Verma",
    channel: "WhatsApp",
    messageCategory: "Midterm Results",
    timestamp: "2026-02-04 11:20",
    deliveryStatus: "Read",
  },
];

const SEED_COUNSELING: CounselingAppointmentRecord[] = [
  {
    id: "cns-1",
    studentName: "Sneha Reddy",
    rollNumber: "2103A51002",
    mentorName: "Dr. K. Srinivas Rao",
    appointmentDate: "2026-02-14",
    timeSlot: "03:30 PM - 04:15 PM",
    focusArea: "Attendance Recovery",
    notes: "Review progress in Compiler Design and address morning session commuting delays.",
    status: "Upcoming",
  },
  {
    id: "cns-2",
    studentName: "Aditya Verma",
    rollNumber: "2103A51001",
    mentorName: "Dr. Sunita Varma",
    appointmentDate: "2026-02-02",
    timeSlot: "04:00 PM - 04:30 PM",
    focusArea: "Career & Placement",
    notes: "Reviewed ATS resume and Microsoft SDE internship preparation milestones.",
    status: "Completed",
  },
];

const SEED_NO_DUES: NoDuesClearanceRecord[] = [
  {
    id: "nd-1",
    rollNumber: "2003A51008",
    studentName: "Varun Teja",
    department: "Computer Science",
    libraryCleared: true,
    labCleared: true,
    hostelCleared: true,
    accountsCleared: true,
    sportsCleared: true,
    overallStatus: "Approved For Degree",
    clearanceDate: "2026-01-30",
  },
  {
    id: "nd-2",
    rollNumber: "2003A51042",
    studentName: "Harini M.",
    department: "Computer Science",
    libraryCleared: false,
    labCleared: true,
    hostelCleared: true,
    accountsCleared: true,
    sportsCleared: true,
    overallStatus: "Pending Clearances",
  },
];

const SEED_WORKFLOW_ITEMS: WorkflowApprovalItem[] = [
  {
    id: "wf-1",
    trackingId: "WF-2026-041",
    requestType: "Faculty Leave",
    requesterName: "Dr. Sunita Varma",
    requesterRole: "Faculty",
    department: "Computer Science",
    submissionDate: "2026-02-08",
    currentStep: "Dean / Registrar",
    priority: "Normal",
    detailsSummary: "On-Duty Leave for 3 days to deliver Keynote at IEEE INDICON 2026, New Delhi.",
    status: "Pending",
    history: [
      {
        step: "Submission",
        actor: "Dr. Sunita Varma",
        decision: "Initiated",
        date: "2026-02-08 09:15",
        remarks: "Applied with official IEEE invitation letter.",
      },
      {
        step: "HOD Endorsement",
        actor: "Dr. K. Srinivas Rao",
        decision: "Approved",
        date: "2026-02-08 14:30",
        remarks: "Lecture adjustments verified with Prof. Ramesh.",
      },
    ],
  },
  {
    id: "wf-2",
    trackingId: "WF-2026-042",
    requestType: "Purchase Order",
    requesterName: "Dr. K. Srinivas Rao",
    requesterRole: "Faculty",
    department: "Computer Science",
    submissionDate: "2026-02-05",
    currentStep: "Finance Clearance",
    priority: "High",
    detailsSummary: "Procurement of 30 Dell Core-i7 Desktop Systems for Web Tech Lab (PO-2026-0038).",
    status: "Pending",
    history: [
      {
        step: "Submission",
        actor: "Dr. K. Srinivas Rao",
        decision: "Initiated",
        date: "2026-02-05 11:00",
        remarks: "Submitted with 3 comparative vendor quotes.",
      },
      {
        step: "HOD Approval",
        actor: "Dr. K. Srinivas Rao",
        decision: "Approved",
        date: "2026-02-05 11:30",
        remarks: "Approved under Department Annual Lab Modernization Budget.",
      },
    ],
  },
  {
    id: "wf-3",
    trackingId: "WF-2026-043",
    requestType: "Student Add/Drop",
    requesterName: "Tanvi Narang",
    requesterRole: "Student",
    department: "Computer Science",
    submissionDate: "2026-02-07",
    currentStep: "HOD Review",
    priority: "Normal",
    detailsSummary: "Add Quantum Algorithms (CS605B) elective; current CGPA 9.15.",
    status: "Pending",
    history: [
      {
        step: "Student Application",
        actor: "Tanvi Narang",
        decision: "Initiated",
        date: "2026-02-07 16:40",
        remarks: "Submitted through Student Portal Course Desk.",
      },
    ],
  },
];

const SEED_DATA_JOBS: DataImportExportJob[] = [
  {
    id: "job-1",
    jobId: "JOB-EXP-2026-018",
    type: "Export",
    dataset: "Students",
    totalRecords: 1480,
    successCount: 1480,
    failedCount: 0,
    initiatedBy: "Admin Master",
    timestamp: "2026-02-09 18:20",
    status: "Completed",
  },
  {
    id: "job-2",
    jobId: "JOB-IMP-2026-004",
    type: "Import",
    dataset: "Examination Marks",
    totalRecords: 480,
    successCount: 478,
    failedCount: 2,
    initiatedBy: "Controller of Examinations",
    timestamp: "2026-02-04 14:15",
    status: "Completed",
  },
];

const SEED_DATA_RETENTION: DataRetentionPolicyRecord[] = [
  {
    id: "ret-1",
    category: "Student Examination & Academic Transcripts",
    retentionYears: 25,
    autoArchive: true,
    lastArchiveDate: "2025-12-31",
    archivedRecordsCount: 14200,
  },
  {
    id: "ret-2",
    category: "Daily Attendance & RFID Access Logs",
    retentionYears: 5,
    autoArchive: true,
    lastArchiveDate: "2026-01-31",
    archivedRecordsCount: 289400,
  },
  {
    id: "ret-3",
    category: "Financial Bursar Fee Payment Records",
    retentionYears: 10,
    autoArchive: true,
    lastArchiveDate: "2025-12-31",
    archivedRecordsCount: 38100,
  },
];

const SEED_INTEGRATIONS: ThirdPartyIntegrationRecord[] = [
  {
    id: "int-1",
    providerKey: "razorpay",
    name: "Razorpay University Gateway",
    category: "Payment Gateway",
    isEnabled: true,
    health: "Healthy",
    lastPingTimestamp: "2026-02-10 10:40",
    maskedSecret: "rzp_live_••••••••••••8819",
    endpointUrl: "https://api.razorpay.com/v1",
    syncInterval: "Realtime Webhook",
    errorCount: 0,
  },
  {
    id: "int-2",
    providerKey: "sendgrid",
    name: "Twilio SendGrid Campus Dispatcher",
    category: "Email Provider",
    isEnabled: true,
    health: "Healthy",
    lastPingTimestamp: "2026-02-10 10:35",
    maskedSecret: "SG.•••••••••••••••••••••••••a18Z",
    endpointUrl: "https://api.sendgrid.com/v3/mail/send",
    syncInterval: "Asynchronous Queue",
    errorCount: 1,
  },
  {
    id: "int-3",
    providerKey: "twilio",
    name: "Twilio SMS & WhatsApp Gateway",
    category: "SMS Dispatcher",
    isEnabled: true,
    health: "Healthy",
    lastPingTimestamp: "2026-02-10 10:30",
    maskedSecret: "AC•••••••••••••••••••••••••••••77f",
    endpointUrl: "https://api.twilio.com/2010-04-01",
    syncInterval: "Immediate Dispatch",
    errorCount: 0,
  },
  {
    id: "int-4",
    providerKey: "zkteco",
    name: "ZKTeco Biometric Time & Attendance",
    category: "Attendance Biometrics",
    isEnabled: true,
    health: "Healthy",
    lastPingTimestamp: "2026-02-10 10:42",
    maskedSecret: "ZK-API-SECRET-••••••••910",
    endpointUrl: "https://bio-gateway.smartcampus.edu/zk/sync",
    syncInterval: "Every 5 Minutes",
    errorCount: 0,
  },
  {
    id: "int-5",
    providerKey: "moodle",
    name: "Moodle LMS Course Sync",
    category: "Learning Management",
    isEnabled: true,
    health: "Healthy",
    lastPingTimestamp: "2026-02-10 09:15",
    maskedSecret: "mdl_wstoken_••••••••••••33b",
    endpointUrl: "https://lms.smartcampus.edu/webservice/rest/server.php",
    syncInterval: "Hourly Batch",
    errorCount: 0,
  },
  {
    id: "int-6",
    providerKey: "digilocker",
    name: "National DigiLocker & ABC (Academic Bank of Credits)",
    category: "Govt Sync",
    isEnabled: true,
    health: "Healthy",
    lastPingTimestamp: "2026-02-10 08:00",
    maskedSecret: "GOV-ABC-API-•••••••••••••421",
    endpointUrl: "https://api.digitallocker.gov.in/public/oauth2/1/token",
    syncInterval: "Daily Nightly Sync",
    errorCount: 0,
  },
];

const SEED_USER_SESSIONS: UserSecuritySessionRecord[] = [
  {
    id: "sess-1",
    userEmail: "admin@smartcampus.edu",
    userName: "System Administrator",
    role: "Admin",
    ipAddress: "192.168.1.10",
    deviceType: "Desktop",
    browser: "Chrome 122.0 / Windows 11",
    loginTime: "2026-02-10 08:30:15",
    lastActiveTime: "Just now",
    isCurrent: true,
    status: "Active",
  },
  {
    id: "sess-2",
    userEmail: "hod.cse@smartcampus.edu",
    userName: "Dr. K. Srinivas Rao",
    role: "Faculty",
    ipAddress: "192.168.1.44",
    deviceType: "Desktop",
    browser: "Firefox 123.0 / MacOS",
    loginTime: "2026-02-10 09:15:00",
    lastActiveTime: "12 mins ago",
    isCurrent: false,
    status: "Active",
  },
  {
    id: "sess-3",
    userEmail: "2103a51001@smartcampus.edu",
    userName: "Aditya Verma",
    role: "Student",
    ipAddress: "10.14.22.18",
    deviceType: "Mobile",
    browser: "Safari Mobile / iOS 17.3",
    loginTime: "2026-02-10 10:11:42",
    lastActiveTime: "25 mins ago",
    isCurrent: false,
    status: "Active",
  },
];

const SEED_FAILED_LOGINS: FailedLoginAttemptRecord[] = [
  {
    id: "fl-1",
    attemptedEmail: "unknown.user@smartcampus.edu",
    ipAddress: "185.220.101.5",
    timestamp: "2026-02-10 03:14:22",
    reason: "Invalid Credentials",
    actionTaken: "IP Throttled",
  },
  {
    id: "fl-2",
    attemptedEmail: "bursar.accounts@smartcampus.edu",
    ipAddress: "192.168.1.115",
    timestamp: "2026-02-09 17:02:10",
    reason: "Invalid Credentials",
    actionTaken: "Warning Logged",
  },
];

const SEED_SECURITY_POLICY: SecurityPolicyConfig = {
  requireTwoFactor: true,
  maxFailedLogins: 5,
  lockoutMinutes: 30,
  passwordMinLength: 10,
  requireSpecialChars: true,
  sessionTimeoutMinutes: 60,
  enforceIpRestriction: false,
};

const SEED_TELEMETRY: SystemHealthTelemetry = {
  serverStatus: "Optimal",
  uptimeFormatted: "99.98% (42 Days, 18 Hours)",
  dbPoolActive: 14,
  dbPoolMax: 50,
  avgApiLatencyMs: 42,
  serverCpuUsagePercent: 18.4,
  serverRamUsagePercent: 34.8,
  storageUsedGb: 142.6,
  storageLimitGb: 1024,
  backgroundJobsRunning: 4,
  failedQueuedTasks: 0,
  lastAutomatedBackup: "2026-02-10 02:00:00 (UTC+05:30)",
};

const SEED_DASHBOARD_WIDGETS: DashboardWidgetConfig[] = [
  { id: "kpis", label: "Executive KPIs", category: "Core", enabled: true, order: 1, size: "full" },
  { id: "deficit_alert", label: "Statutory Deficit Alert (<75%)", category: "Academic", enabled: true, order: 2, size: "full" },
  { id: "quick_actions", label: "Strategic Action Tiles", category: "Operations", enabled: true, order: 3, size: "full" },
  { id: "pending_approvals", label: "Central Approval Workflows Queue", category: "Governance", enabled: true, order: 4, size: "half" },
  { id: "student_risk", label: "Academic Risk Early Warnings", category: "Student Lifecycle", enabled: true, order: 5, size: "half" },
  { id: "enrollment_chart", label: "Student Enrollment Trends", category: "Analytics", enabled: true, order: 6, size: "half" },
  { id: "dept_chart", label: "Department Student Distribution", category: "Analytics", enabled: true, order: 7, size: "half" },
  { id: "placement_stats", label: "Campus Placement Highlights", category: "Careers", enabled: true, order: 8, size: "half" },
  { id: "live_telemetry", label: "Live System Health & Infrastructure", category: "System", enabled: true, order: 9, size: "half" },
  { id: "milestones", label: "Upcoming Academic Calendar Milestones", category: "Academic", enabled: true, order: 10, size: "half" },
  { id: "audit_feed", label: "Administrative Audit Feed", category: "Security", enabled: true, order: 11, size: "half" },
];

// ============================================================================
// SERVICE API METHODS
// ============================================================================

export const adminAdvancedErpService = {
  // 1. UNIVERSITY ADMINISTRATION
  getAccreditationMetrics: (): AccreditationMetricRecord[] => {
    return getAdvStored<AccreditationMetricRecord[]>(ADV_STORAGE_KEYS.ACCREDITATION, SEED_ACCREDITATION);
  },

  updateAccreditationMetric: (id: string, updates: Partial<AccreditationMetricRecord>): boolean => {
    const list = adminAdvancedErpService.getAccreditationMetrics();
    const idx = list.findIndex((m) => m.id === id);
    if (idx === -1) return false;
    list[idx] = { ...list[idx], ...updates };
    setAdvStored(ADV_STORAGE_KEYS.ACCREDITATION, list);
    adminErpService.logAudit("UPDATE_ACCREDITATION_METRIC", "Accreditation", id, updates);
    return true;
  },

  getPolicies: (): UniversityPolicyRecord[] => {
    return getAdvStored<UniversityPolicyRecord[]>(ADV_STORAGE_KEYS.POLICIES, SEED_POLICIES);
  },

  addPolicy: (policy: Omit<UniversityPolicyRecord, "id">): UniversityPolicyRecord => {
    const list = adminAdvancedErpService.getPolicies();
    const newPol: UniversityPolicyRecord = { ...policy, id: `pol-${Date.now()}` };
    setAdvStored(ADV_STORAGE_KEYS.POLICIES, [newPol, ...list]);
    adminErpService.logAudit("CREATE_POLICY", "University Governance", newPol.id, { title: newPol.title });
    return newPol;
  },

  getCommittees: (): CommitteeRecord[] => {
    return getAdvStored<CommitteeRecord[]>(ADV_STORAGE_KEYS.COMMITTEES, SEED_COMMITTEES);
  },

  addCommittee: (committee: Omit<CommitteeRecord, "id">): CommitteeRecord => {
    const list = adminAdvancedErpService.getCommittees();
    const newCom: CommitteeRecord = { ...committee, id: `com-${Date.now()}` };
    setAdvStored(ADV_STORAGE_KEYS.COMMITTEES, [newCom, ...list]);
    adminErpService.logAudit("CREATE_COMMITTEE", "Committees & Governance", newCom.id, { name: newCom.name });
    return newCom;
  },

  getCommitteeMeetings: (): CommitteeMeetingRecord[] => {
    return getAdvStored<CommitteeMeetingRecord[]>(ADV_STORAGE_KEYS.COMMITTEE_MEETINGS, SEED_COMMITTEE_MEETINGS);
  },

  recordCommitteeMeeting: (meeting: Omit<CommitteeMeetingRecord, "id">): CommitteeMeetingRecord => {
    const list = adminAdvancedErpService.getCommitteeMeetings();
    const newMtg: CommitteeMeetingRecord = { ...meeting, id: `mtg-${Date.now()}` };
    setAdvStored(ADV_STORAGE_KEYS.COMMITTEE_MEETINGS, [newMtg, ...list]);
    adminErpService.logAudit("RECORD_COMMITTEE_MEETING", "Committees & Governance", newMtg.id, { agenda: newMtg.agenda });
    return newMtg;
  },

  getCertificates: (): GeneratedCertificateRecord[] => {
    return getAdvStored<GeneratedCertificateRecord[]>(ADV_STORAGE_KEYS.CERTIFICATES, SEED_CERTIFICATES);
  },

  generateCertificate: (
    studentName: string,
    rollNumber: string,
    certificateType: GeneratedCertificateRecord["certificateType"],
    signatory: string
  ): GeneratedCertificateRecord => {
    const list = adminAdvancedErpService.getCertificates();
    const randHash = Math.random().toString(16).substring(2, 10) + Math.random().toString(16).substring(2, 10);
    const newCert: GeneratedCertificateRecord = {
      id: `cert-${Date.now()}`,
      certificateNumber: `SCIAT/${certificateType.substring(0, 4).toUpperCase()}/2026/${String(list.length + 101).padStart(4, "0")}`,
      studentName,
      rollNumber,
      certificateType,
      issueDate: new Date().toISOString().split("T")[0],
      verificationHash: randHash,
      authorizedSignatory: signatory,
      status: "Active",
    };
    setAdvStored(ADV_STORAGE_KEYS.CERTIFICATES, [newCert, ...list]);
    adminErpService.logAudit("GENERATE_STUDENT_CERTIFICATE", "Certificates", newCert.id, {
      certificateNumber: newCert.certificateNumber,
      student: studentName,
    });
    return newCert;
  },

  verifyCertificateByHash: (hash: string): GeneratedCertificateRecord | null => {
    const list = adminAdvancedErpService.getCertificates();
    const cleanHash = hash.trim().toLowerCase();
    return list.find((c) => c.verificationHash.toLowerCase() === cleanHash || c.certificateNumber.toLowerCase() === cleanHash) || null;
  },

  getDisciplinaryCases: (): DisciplinaryIncidentRecord[] => {
    return getAdvStored<DisciplinaryIncidentRecord[]>(ADV_STORAGE_KEYS.DISCIPLINARY, SEED_DISCIPLINARY);
  },

  updateDisciplinaryVerdict: (id: string, verdict: DisciplinaryIncidentRecord["verdict"], status: DisciplinaryIncidentRecord["status"]): boolean => {
    const list = adminAdvancedErpService.getDisciplinaryCases();
    const idx = list.findIndex((d) => d.id === id);
    if (idx === -1) return false;
    list[idx].verdict = verdict;
    list[idx].status = status;
    setAdvStored(ADV_STORAGE_KEYS.DISCIPLINARY, list);
    adminErpService.logAudit("UPDATE_DISCIPLINARY_CASE", "Disciplinary Governance", id, { verdict, status });
    return true;
  },

  getAlumni: (): AlumniRecord[] => {
    return getAdvStored<AlumniRecord[]>(ADV_STORAGE_KEYS.ALUMNI, SEED_ALUMNI);
  },

  addAlumni: (alumni: Omit<AlumniRecord, "id">): AlumniRecord => {
    const list = adminAdvancedErpService.getAlumni();
    const newAlm: AlumniRecord = { ...alumni, id: `alm-${Date.now()}` };
    setAdvStored(ADV_STORAGE_KEYS.ALUMNI, [newAlm, ...list]);
    adminErpService.logAudit("ADD_ALUMNI_MEMBER", "Alumni Relations", newAlm.id, { name: newAlm.fullName });
    return newAlm;
  },

  getResearchPublications: (): ResearchPublicationRecord[] => {
    return getAdvStored<ResearchPublicationRecord[]>(ADV_STORAGE_KEYS.RESEARCH, SEED_RESEARCH);
  },

  addResearchPublication: (paper: Omit<ResearchPublicationRecord, "id">): ResearchPublicationRecord => {
    const list = adminAdvancedErpService.getResearchPublications();
    const newPaper: ResearchPublicationRecord = { ...paper, id: `res-${Date.now()}` };
    setAdvStored(ADV_STORAGE_KEYS.RESEARCH, [newPaper, ...list]);
    adminErpService.logAudit("ADD_RESEARCH_PUBLICATION", "Research & Grants", newPaper.id, { title: newPaper.paperTitle });
    return newPaper;
  },

  getScholarships: (): ScholarshipRecord[] => {
    return getAdvStored<ScholarshipRecord[]>(ADV_STORAGE_KEYS.SCHOLARSHIPS, SEED_SCHOLARSHIPS);
  },

  updateScholarshipStatus: (id: string, status: ScholarshipRecord["status"]): boolean => {
    const list = adminAdvancedErpService.getScholarships();
    const idx = list.findIndex((s) => s.id === id);
    if (idx === -1) return false;
    list[idx].status = status;
    setAdvStored(ADV_STORAGE_KEYS.SCHOLARSHIPS, list);
    adminErpService.logAudit("UPDATE_SCHOLARSHIP_STATUS", "Scholarships", id, { status });
    return true;
  },

  getPlacementDrives: (): PlacementMasterRecord[] => {
    return getAdvStored<PlacementMasterRecord[]>(ADV_STORAGE_KEYS.PLACEMENTS_MASTER, SEED_PLACEMENTS_MASTER);
  },

  addPlacementDrive: (drive: Omit<PlacementMasterRecord, "id" | "registeredCount" | "shortlistedCount" | "offersReleased">): PlacementMasterRecord => {
    const list = adminAdvancedErpService.getPlacementDrives();
    const newDrive: PlacementMasterRecord = {
      ...drive,
      id: `plc-${Date.now()}`,
      registeredCount: 0,
      shortlistedCount: 0,
      offersReleased: 0,
    };
    setAdvStored(ADV_STORAGE_KEYS.PLACEMENTS_MASTER, [newDrive, ...list]);
    adminErpService.logAudit("CREATE_PLACEMENT_DRIVE", "Placements Master", newDrive.id, { company: newDrive.companyName });
    return newDrive;
  },

  // 2. ADVANCED ACADEMIC OPERATIONS
  getCourseRegWindows: (): CourseRegistrationWindow[] => {
    return getAdvStored<CourseRegistrationWindow[]>(ADV_STORAGE_KEYS.COURSE_REG_WINDOWS, SEED_COURSE_REG_WINDOWS);
  },

  toggleCourseRegWindow: (id: string, status: CourseRegistrationWindow["status"]): boolean => {
    const list = adminAdvancedErpService.getCourseRegWindows();
    const idx = list.findIndex((w) => w.id === id);
    if (idx === -1) return false;
    list[idx].status = status;
    setAdvStored(ADV_STORAGE_KEYS.COURSE_REG_WINDOWS, list);
    adminErpService.logAudit("TOGGLE_COURSE_REG_WINDOW", "Academics", id, { status });
    return true;
  },

  getAddDropRequests: (): SubjectAddDropRequest[] => {
    return getAdvStored<SubjectAddDropRequest[]>(ADV_STORAGE_KEYS.ADD_DROP_REQUESTS, SEED_ADD_DROP_REQUESTS);
  },

  processAddDropRequest: (id: string, status: SubjectAddDropRequest["approvalStatus"]): boolean => {
    const list = adminAdvancedErpService.getAddDropRequests();
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) return false;
    list[idx].approvalStatus = status;
    setAdvStored(ADV_STORAGE_KEYS.ADD_DROP_REQUESTS, list);
    adminErpService.logAudit("PROCESS_ADD_DROP_REQUEST", "Academics", id, { status });
    return true;
  },

  getCreditAudits: (): StudentCreditAudit[] => {
    return getAdvStored<StudentCreditAudit[]>(ADV_STORAGE_KEYS.CREDIT_AUDITS, SEED_CREDIT_AUDITS);
  },

  getExamHalls: (): ExamHallAllocation[] => {
    return getAdvStored<ExamHallAllocation[]>(ADV_STORAGE_KEYS.EXAM_HALLS, SEED_EXAM_HALLS);
  },

  allocateExamHall: (hall: Omit<ExamHallAllocation, "id">): ExamHallAllocation => {
    const list = adminAdvancedErpService.getExamHalls();
    const newHall: ExamHallAllocation = { ...hall, id: `eh-${Date.now()}` };
    setAdvStored(ADV_STORAGE_KEYS.EXAM_HALLS, [newHall, ...list]);
    adminErpService.logAudit("ALLOCATE_EXAM_HALL", "Examinations", newHall.id, { hall: newHall.hallNumber });
    return newHall;
  },

  getInvigilationDuties: (): InvigilationDutyRecord[] => {
    return getAdvStored<InvigilationDutyRecord[]>(ADV_STORAGE_KEYS.INVIGILATION, SEED_INVIGILATION);
  },

  assignInvigilationDuty: (duty: Omit<InvigilationDutyRecord, "id">): InvigilationDutyRecord => {
    const list = adminAdvancedErpService.getInvigilationDuties();
    const newDuty: InvigilationDutyRecord = { ...duty, id: `inv-${Date.now()}` };
    setAdvStored(ADV_STORAGE_KEYS.INVIGILATION, [newDuty, ...list]);
    adminErpService.logAudit("ASSIGN_INVIGILATION_DUTY", "Examinations", newDuty.id, { faculty: newDuty.facultyName });
    return newDuty;
  },

  getRevaluationRequests: (): RevaluationRequestRecord[] => {
    return getAdvStored<RevaluationRequestRecord[]>(ADV_STORAGE_KEYS.REVALUATIONS, SEED_REVALUATIONS);
  },

  processRevaluation: (id: string, status: RevaluationRequestRecord["status"], revisedMarks?: number): boolean => {
    const list = adminAdvancedErpService.getRevaluationRequests();
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) return false;
    list[idx].status = status;
    if (revisedMarks !== undefined) list[idx].revaluedMarks = revisedMarks;
    setAdvStored(ADV_STORAGE_KEYS.REVALUATIONS, list);
    adminErpService.logAudit("PROCESS_REVALUATION", "Examinations", id, { status, revisedMarks });
    return true;
  },

  getQuestionBank: (): QuestionBankItem[] => {
    return getAdvStored<QuestionBankItem[]>(ADV_STORAGE_KEYS.QUESTION_BANK, SEED_QUESTION_BANK);
  },

  addQuestionBankItem: (item: Omit<QuestionBankItem, "id">): QuestionBankItem => {
    const list = adminAdvancedErpService.getQuestionBank();
    const newItem: QuestionBankItem = { ...item, id: `qb-${Date.now()}` };
    setAdvStored(ADV_STORAGE_KEYS.QUESTION_BANK, [newItem, ...list]);
    adminErpService.logAudit("ADD_QUESTION_BANK_ITEM", "Academics", newItem.id, { subject: newItem.subjectCode });
    return newItem;
  },

  // 3. CAMPUS OPERATIONS & LOGISTICS
  getVisitorPasses: (): VisitorPassRecord[] => {
    return getAdvStored<VisitorPassRecord[]>(ADV_STORAGE_KEYS.VISITOR_PASSES, SEED_VISITORS);
  },

  issueVisitorPass: (pass: Omit<VisitorPassRecord, "id" | "passNumber" | "checkInTime" | "status">): VisitorPassRecord => {
    const list = adminAdvancedErpService.getVisitorPasses();
    const newPass: VisitorPassRecord = {
      ...pass,
      id: `vis-${Date.now()}`,
      passNumber: `VIS-2026-${String(list.length + 185).padStart(4, "0")}`,
      checkInTime: new Date().toISOString().replace("T", " ").substring(0, 16),
      status: "Checked In",
    };
    setAdvStored(ADV_STORAGE_KEYS.VISITOR_PASSES, [newPass, ...list]);
    adminErpService.logAudit("ISSUE_VISITOR_PASS", "Campus Operations", newPass.id, { visitor: newPass.visitorName });
    return newPass;
  },

  checkoutVisitorPass: (id: string): boolean => {
    const list = adminAdvancedErpService.getVisitorPasses();
    const idx = list.findIndex((v) => v.id === id);
    if (idx === -1) return false;
    list[idx].status = "Checked Out";
    list[idx].checkOutTime = new Date().toISOString().replace("T", " ").substring(0, 16);
    setAdvStored(ADV_STORAGE_KEYS.VISITOR_PASSES, list);
    adminErpService.logAudit("CHECKOUT_VISITOR_PASS", "Campus Operations", id, { visitor: list[idx].visitorName });
    return true;
  },

  getGatePasses: (): GatePassRecord[] => {
    return getAdvStored<GatePassRecord[]>(ADV_STORAGE_KEYS.GATE_PASSES, SEED_GATE_PASSES);
  },

  issueGatePass: (pass: Omit<GatePassRecord, "id" | "passNumber" | "status">): GatePassRecord => {
    const list = adminAdvancedErpService.getGatePasses();
    const newPass: GatePassRecord = {
      ...pass,
      id: `gp-${Date.now()}`,
      passNumber: `GP-2026-${String(list.length + 515).padStart(4, "0")}`,
      status: "Approved",
    };
    setAdvStored(ADV_STORAGE_KEYS.GATE_PASSES, [newPass, ...list]);
    adminErpService.logAudit("ISSUE_GATE_PASS", "Campus Operations", newPass.id, { person: newPass.personName });
    return newPass;
  },

  updateGatePassStatus: (id: string, status: GatePassRecord["status"]): boolean => {
    const list = adminAdvancedErpService.getGatePasses();
    const idx = list.findIndex((g) => g.id === id);
    if (idx === -1) return false;
    list[idx].status = status;
    if (status === "Departed") list[idx].actualOutTime = new Date().toISOString().replace("T", " ").substring(0, 16);
    if (status === "Returned") list[idx].actualReturnTime = new Date().toISOString().replace("T", " ").substring(0, 16);
    setAdvStored(ADV_STORAGE_KEYS.GATE_PASSES, list);
    adminErpService.logAudit("UPDATE_GATE_PASS_STATUS", "Campus Operations", id, { status });
    return true;
  },

  getInventoryAssets: (): InventoryAssetRecord[] => {
    return getAdvStored<InventoryAssetRecord[]>(ADV_STORAGE_KEYS.INVENTORY_ASSETS, SEED_INVENTORY_ASSETS);
  },

  addInventoryAsset: (asset: Omit<InventoryAssetRecord, "id">): InventoryAssetRecord => {
    const list = adminAdvancedErpService.getInventoryAssets();
    const newAsset: InventoryAssetRecord = { ...asset, id: `ast-${Date.now()}` };
    setAdvStored(ADV_STORAGE_KEYS.INVENTORY_ASSETS, [newAsset, ...list]);
    adminErpService.logAudit("ADD_INVENTORY_ASSET", "Campus Assets", newAsset.id, { name: newAsset.name });
    return newAsset;
  },

  updateAssetCondition: (id: string, condition: InventoryAssetRecord["condition"]): boolean => {
    const list = adminAdvancedErpService.getInventoryAssets();
    const idx = list.findIndex((a) => a.id === id);
    if (idx === -1) return false;
    list[idx].condition = condition;
    setAdvStored(ADV_STORAGE_KEYS.INVENTORY_ASSETS, list);
    adminErpService.logAudit("UPDATE_ASSET_CONDITION", "Campus Assets", id, { condition });
    return true;
  },

  getPurchaseOrders: (): PurchaseOrderRecord[] => {
    return getAdvStored<PurchaseOrderRecord[]>(ADV_STORAGE_KEYS.PURCHASE_ORDERS, SEED_PURCHASE_ORDERS);
  },

  updatePurchaseOrderStatus: (id: string, status: PurchaseOrderRecord["status"]): boolean => {
    const list = adminAdvancedErpService.getPurchaseOrders();
    const idx = list.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    list[idx].status = status;
    setAdvStored(ADV_STORAGE_KEYS.PURCHASE_ORDERS, list);
    adminErpService.logAudit("UPDATE_PURCHASE_ORDER", "Procurement", id, { status });
    return true;
  },

  getVendors: (): VendorRecord[] => {
    return getAdvStored<VendorRecord[]>(ADV_STORAGE_KEYS.VENDORS, SEED_VENDORS);
  },

  addVendor: (vendor: Omit<VendorRecord, "id">): VendorRecord => {
    const list = adminAdvancedErpService.getVendors();
    const newVen: VendorRecord = { ...vendor, id: `ven-${Date.now()}` };
    setAdvStored(ADV_STORAGE_KEYS.VENDORS, [newVen, ...list]);
    adminErpService.logAudit("ADD_VENDOR", "Vendor Management", newVen.id, { company: newVen.companyName });
    return newVen;
  },

  getPreventiveMaintenance: (): PreventiveMaintenanceRecord[] => {
    return getAdvStored<PreventiveMaintenanceRecord[]>(ADV_STORAGE_KEYS.PREVENTIVE_MAINT, SEED_PREVENTIVE_MAINT);
  },

  completeMaintenanceTask: (id: string): boolean => {
    const list = adminAdvancedErpService.getPreventiveMaintenance();
    const idx = list.findIndex((m) => m.id === id);
    if (idx === -1) return false;
    list[idx].status = "Completed";
    list[idx].lastServicedDate = new Date().toISOString().split("T")[0];
    setAdvStored(ADV_STORAGE_KEYS.PREVENTIVE_MAINT, list);
    adminErpService.logAudit("COMPLETE_PREVENTIVE_MAINT", "Facility Operations", id, { equipment: list[idx].equipmentName });
    return true;
  },

  getSecurityIncidents: (): SecurityIncidentRecord[] => {
    return getAdvStored<SecurityIncidentRecord[]>(ADV_STORAGE_KEYS.SECURITY_INCIDENTS, SEED_SECURITY_INCIDENTS);
  },

  reportSecurityIncident: (incident: Omit<SecurityIncidentRecord, "id" | "incidentNumber" | "timestamp">): SecurityIncidentRecord => {
    const list = adminAdvancedErpService.getSecurityIncidents();
    const newInc: SecurityIncidentRecord = {
      ...incident,
      id: `sec-${Date.now()}`,
      incidentNumber: `SEC-2026-${String(list.length + 16).padStart(3, "0")}`,
      timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
    };
    setAdvStored(ADV_STORAGE_KEYS.SECURITY_INCIDENTS, [newInc, ...list]);
    adminErpService.logAudit("REPORT_SECURITY_INCIDENT", "Campus Security", newInc.id, { type: newInc.incidentType });
    return newInc;
  },

  getLostAndFound: (): LostAndFoundRecord[] => {
    return getAdvStored<LostAndFoundRecord[]>(ADV_STORAGE_KEYS.LOST_AND_FOUND, SEED_LOST_FOUND);
  },

  claimLostItem: (id: string, claimantName: string): boolean => {
    const list = adminAdvancedErpService.getLostAndFound();
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return false;
    list[idx].status = "Claimed";
    list[idx].claimantName = claimantName;
    list[idx].claimedDate = new Date().toISOString().split("T")[0];
    setAdvStored(ADV_STORAGE_KEYS.LOST_AND_FOUND, list);
    adminErpService.logAudit("CLAIM_LOST_ITEM", "Campus Operations", id, { claimant: claimantName });
    return true;
  },

  getSmartUtilityMeters: (): SmartUtilityMeterRecord[] => {
    return getAdvStored<SmartUtilityMeterRecord[]>(ADV_STORAGE_KEYS.UTILITY_METERS, SEED_UTILITY_METERS);
  },

  recordUtilityReading: (id: string, newReading: number): boolean => {
    const list = adminAdvancedErpService.getSmartUtilityMeters();
    const idx = list.findIndex((m) => m.id === id);
    if (idx === -1) return false;
    list[idx].currentReading = newReading;
    list[idx].status = newReading > list[idx].monthlyBudget * 0.9 ? "Threshold Alert" : "Normal";
    setAdvStored(ADV_STORAGE_KEYS.UTILITY_METERS, list);
    adminErpService.logAudit("RECORD_UTILITY_METER", "Utilities", id, { reading: newReading });
    return true;
  },

  // 4. STUDENT LIFECYCLE MANAGEMENT
  getStudentLifecycleStages: (): StudentLifecycleStageRecord[] => {
    return getAdvStored<StudentLifecycleStageRecord[]>(ADV_STORAGE_KEYS.LIFECYCLE_STAGES, SEED_LIFECYCLE_STAGES);
  },

  getAcademicRiskAlerts: (): AcademicRiskAlert[] => {
    return getAdvStored<AcademicRiskAlert[]>(ADV_STORAGE_KEYS.RISK_ALERTS, SEED_RISK_ALERTS);
  },

  resolveRiskAlert: (id: string, actionPlan: string): boolean => {
    const list = adminAdvancedErpService.getAcademicRiskAlerts();
    const idx = list.findIndex((a) => a.id === id);
    if (idx === -1) return false;
    list[idx].status = "Resolved";
    list[idx].actionPlan = actionPlan;
    setAdvStored(ADV_STORAGE_KEYS.RISK_ALERTS, list);
    adminErpService.logAudit("RESOLVE_ACADEMIC_RISK", "Student Lifecycle", id, { actionPlan });
    return true;
  },

  getParentNotificationLogs: (): ParentNotificationLog[] => {
    return getAdvStored<ParentNotificationLog[]>(ADV_STORAGE_KEYS.PARENT_LOGS, SEED_PARENT_LOGS);
  },

  sendParentNotification: (log: Omit<ParentNotificationLog, "id" | "timestamp" | "deliveryStatus">): ParentNotificationLog => {
    const list = adminAdvancedErpService.getParentNotificationLogs();
    const newLog: ParentNotificationLog = {
      ...log,
      id: `plog-${Date.now()}`,
      timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
      deliveryStatus: "Delivered",
    };
    setAdvStored(ADV_STORAGE_KEYS.PARENT_LOGS, [newLog, ...list]);
    adminErpService.logAudit("DISPATCH_PARENT_NOTIFICATION", "Student Lifecycle", newLog.id, {
      student: newLog.studentName,
      category: newLog.messageCategory,
    });
    return newLog;
  },

  getCounselingAppointments: (): CounselingAppointmentRecord[] => {
    return getAdvStored<CounselingAppointmentRecord[]>(ADV_STORAGE_KEYS.COUNSELING, SEED_COUNSELING);
  },

  scheduleCounselingAppointment: (appt: Omit<CounselingAppointmentRecord, "id" | "status">): CounselingAppointmentRecord => {
    const list = adminAdvancedErpService.getCounselingAppointments();
    const newAppt: CounselingAppointmentRecord = {
      ...appt,
      id: `cns-${Date.now()}`,
      status: "Upcoming",
    };
    setAdvStored(ADV_STORAGE_KEYS.COUNSELING, [newAppt, ...list]);
    adminErpService.logAudit("SCHEDULE_COUNSELING_APPOINTMENT", "Student Mentoring", newAppt.id, { student: newAppt.studentName });
    return newAppt;
  },

  getNoDuesClearances: (): NoDuesClearanceRecord[] => {
    return getAdvStored<NoDuesClearanceRecord[]>(ADV_STORAGE_KEYS.NO_DUES, SEED_NO_DUES);
  },

  updateNoDuesClearance: (id: string, field: "libraryCleared" | "labCleared" | "hostelCleared" | "accountsCleared" | "sportsCleared", value: boolean): boolean => {
    const list = adminAdvancedErpService.getNoDuesClearances();
    const idx = list.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    list[idx][field] = value;
    const allCleared = list[idx].libraryCleared && list[idx].labCleared && list[idx].hostelCleared && list[idx].accountsCleared && list[idx].sportsCleared;
    list[idx].overallStatus = allCleared ? "Approved For Degree" : "Pending Clearances";
    if (allCleared) list[idx].clearanceDate = new Date().toISOString().split("T")[0];
    setAdvStored(ADV_STORAGE_KEYS.NO_DUES, list);
    adminErpService.logAudit("UPDATE_NO_DUES_CLEARANCE", "Graduation", id, { [field]: value });
    return true;
  },

  // 5. WORKFLOW AUTOMATION ENGINE
  getWorkflowItems: (): WorkflowApprovalItem[] => {
    return getAdvStored<WorkflowApprovalItem[]>(ADV_STORAGE_KEYS.WORKFLOW_ITEMS, SEED_WORKFLOW_ITEMS);
  },

  processWorkflowStep: (
    id: string,
    decision: "Approved" | "Rejected" | "Escalated",
    actorName: string,
    remarks: string
  ): boolean => {
    const list = adminAdvancedErpService.getWorkflowItems();
    const idx = list.findIndex((w) => w.id === id);
    if (idx === -1) return false;
    const item = list[idx];

    item.history.push({
      step: item.currentStep,
      actor: actorName,
      decision,
      date: new Date().toISOString().replace("T", " ").substring(0, 16),
      remarks,
    });

    if (decision === "Rejected") {
      item.status = "Rejected";
    } else if (decision === "Escalated") {
      item.status = "Escalated";
      item.currentStep = "Dean / Registrar";
    } else {
      // Advance step
      if (item.currentStep === "HOD Review") {
        item.currentStep = "Finance Clearance";
      } else if (item.currentStep === "Finance Clearance") {
        item.currentStep = "Dean / Registrar";
      } else {
        item.currentStep = "Finalized";
        item.status = "Approved";
      }
    }

    setAdvStored(ADV_STORAGE_KEYS.WORKFLOW_ITEMS, list);
    adminErpService.logAudit("PROCESS_WORKFLOW_STEP", "Workflow Engine", id, { decision, actor: actorName, remarks });
    return true;
  },

  // 6. DATA MANAGEMENT CENTER
  getDataJobs: (): DataImportExportJob[] => {
    return getAdvStored<DataImportExportJob[]>(ADV_STORAGE_KEYS.DATA_JOBS, SEED_DATA_JOBS);
  },

  triggerDataJob: (type: "Import" | "Export", dataset: DataImportExportJob["dataset"], count: number): DataImportExportJob => {
    const list = adminAdvancedErpService.getDataJobs();
    const newJob: DataImportExportJob = {
      id: `job-${Date.now()}`,
      jobId: `JOB-${type.substring(0, 3).toUpperCase()}-2026-${String(list.length + 19).padStart(3, "0")}`,
      type,
      dataset,
      totalRecords: count,
      successCount: count,
      failedCount: 0,
      initiatedBy: "Executive Administrator",
      timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
      status: "Completed",
    };
    setAdvStored(ADV_STORAGE_KEYS.DATA_JOBS, [newJob, ...list]);
    adminErpService.logAudit("TRIGGER_DATA_OPERATION", "Data Center", newJob.id, { type, dataset, count });
    return newJob;
  },

  getDataRetentionPolicies: (): DataRetentionPolicyRecord[] => {
    return getAdvStored<DataRetentionPolicyRecord[]>(ADV_STORAGE_KEYS.DATA_RETENTION, SEED_DATA_RETENTION);
  },

  // 7. INTEGRATION CENTER
  getIntegrations: (): ThirdPartyIntegrationRecord[] => {
    return getAdvStored<ThirdPartyIntegrationRecord[]>(ADV_STORAGE_KEYS.INTEGRATIONS, SEED_INTEGRATIONS);
  },

  toggleIntegration: (id: string, isEnabled: boolean): boolean => {
    const list = adminAdvancedErpService.getIntegrations();
    const idx = list.findIndex((i) => i.id === id);
    if (idx === -1) return false;
    list[idx].isEnabled = isEnabled;
    setAdvStored(ADV_STORAGE_KEYS.INTEGRATIONS, list);
    adminErpService.logAudit("TOGGLE_THIRD_PARTY_INTEGRATION", "Integration Center", id, { isEnabled });
    return true;
  },

  testIntegrationPing: (id: string): { success: boolean; latencyMs: number; message: string } => {
    const list = adminAdvancedErpService.getIntegrations();
    const item = list.find((i) => i.id === id);
    if (!item) return { success: false, latencyMs: 0, message: "Integration not found" };
    item.lastPingTimestamp = new Date().toISOString().replace("T", " ").substring(0, 16);
    item.health = "Healthy";
    setAdvStored(ADV_STORAGE_KEYS.INTEGRATIONS, list);
    return {
      success: true,
      latencyMs: Math.floor(Math.random() * 30) + 25,
      message: `Connection handshake verified with ${item.name} via ${item.endpointUrl}. Health code HTTP 200 OK.`,
    };
  },

  // 8. ADVANCED SECURITY CENTER
  getUserSessions: (): UserSecuritySessionRecord[] => {
    return getAdvStored<UserSecuritySessionRecord[]>(ADV_STORAGE_KEYS.USER_SESSIONS, SEED_USER_SESSIONS);
  },

  revokeUserSession: (id: string): boolean => {
    const list = adminAdvancedErpService.getUserSessions();
    const idx = list.findIndex((s) => s.id === id);
    if (idx === -1) return false;
    list[idx].status = "Revoked";
    setAdvStored(ADV_STORAGE_KEYS.USER_SESSIONS, list);
    adminErpService.logAudit("REVOKE_USER_SESSION", "Security Operations", id, { user: list[idx].userEmail });
    return true;
  },

  getFailedLogins: (): FailedLoginAttemptRecord[] => {
    return getAdvStored<FailedLoginAttemptRecord[]>(ADV_STORAGE_KEYS.FAILED_LOGINS, SEED_FAILED_LOGINS);
  },

  getSecurityPolicy: (): SecurityPolicyConfig => {
    return getAdvStored<SecurityPolicyConfig>(ADV_STORAGE_KEYS.SECURITY_POLICY, SEED_SECURITY_POLICY);
  },

  updateSecurityPolicy: (policy: Partial<SecurityPolicyConfig>): SecurityPolicyConfig => {
    const current = adminAdvancedErpService.getSecurityPolicy();
    const updated = { ...current, ...policy };
    setAdvStored(ADV_STORAGE_KEYS.SECURITY_POLICY, updated);
    adminErpService.logAudit("UPDATE_SECURITY_POLICY", "Security Governance", "POLICY", policy);
    return updated;
  },

  // 9. SYSTEM TELEMETRY & HEALTH
  getSystemHealthTelemetry: (): SystemHealthTelemetry => {
    return SEED_TELEMETRY;
  },

  // 10. DASHBOARD WIDGETS CONFIGURATION
  getDashboardWidgetsConfig: (): DashboardWidgetConfig[] => {
    return getAdvStored<DashboardWidgetConfig[]>(ADV_STORAGE_KEYS.DASHBOARD_WIDGETS, SEED_DASHBOARD_WIDGETS);
  },

  saveDashboardWidgetsConfig: (widgets: DashboardWidgetConfig[]): void => {
    setAdvStored(ADV_STORAGE_KEYS.DASHBOARD_WIDGETS, widgets);
    adminErpService.logAudit("UPDATE_DASHBOARD_LAYOUT", "Dashboard Governance", "LAYOUT", { count: widgets.length });
  },
};
