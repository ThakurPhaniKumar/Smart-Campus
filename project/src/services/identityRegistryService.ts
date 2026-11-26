// ==============================================================================
// SMART CAMPUS ERP — MASTER IDENTITY REGISTRY & DEPARTMENT SERVICE
// Provides 1,500 initial synthetic student records and 1,000 faculty records
// Idempotent seeding, in-memory indexing, search, filtering, pagination & QR verification
// ==============================================================================

import type {
  StudentMasterRecord,
  FacultyMasterRecord,
  FacultyDocumentRecord,
  DepartmentMasterRecord,
  IdCardVerificationToken,
  FacultyDesignation,
} from "@/types/identityRegistry.types";

const STORAGE_KEYS = {
  STUDENTS: "smart_campus_identity_students_v2",
  FACULTY: "smart_campus_identity_faculty_v2",
  DEPARTMENTS: "smart_campus_identity_departments_v2",
  SEEDED: "smart_campus_identity_seeded_v2",
  CARDS: "smart_campus_identity_cards_v2",
};

// Safe storage access for browser and headless/test environments
const memoryStorage = new Map<string, string>();
function safeGetItem(key: string): string | null {
  try {
    if (typeof localStorage !== "undefined") {
      return localStorage.getItem(key);
    }
  } catch {}
  return memoryStorage.get(key) ?? null;
}
function safeSetItem(key: string, value: string): void {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(key, value);
      return;
    }
  } catch {}
  memoryStorage.set(key, value);
}

// 12 Mandatory Departments
export const INITIAL_DEPARTMENTS: DepartmentMasterRecord[] = [
  {
    id: "dept-cse",
    code: "CSE",
    name: "Computer Science and Engineering",
    hodName: "Dr. K. Srinivas Rao",
    hodEmail: "hod.cse@smartcampus.edu",
    coordinatorName: "Prof. Ananya Sharma",
    phone: "+91 94401 22331",
    totalStudents: 220,
    totalFaculty: 145,
    studentCapacity: 250,
    facultyCapacity: 160,
    coursesCount: 3,
    subjectsCount: 24,
    academicYear: "2026-2027",
    status: "Active",
    establishedYear: 2004,
    labsCount: 8,
    budgetAllocated: "₹75,00,000",
    description: "Flagship computing science department focused on advanced algorithms, software architecture, and distributed systems.",
  },
  {
    id: "dept-it",
    code: "IT",
    name: "Information Technology",
    hodName: "Dr. Vikramaditya Reddy",
    hodEmail: "hod.it@smartcampus.edu",
    coordinatorName: "Dr. Sneha Pillai",
    phone: "+91 94401 22332",
    totalStudents: 160,
    totalFaculty: 105,
    studentCapacity: 180,
    facultyCapacity: 120,
    coursesCount: 2,
    subjectsCount: 20,
    academicYear: "2026-2027",
    status: "Active",
    establishedYear: 2007,
    labsCount: 6,
    budgetAllocated: "₹50,00,000",
    description: "Enterprise IT infrastructure, web technology stacks, cloud hosting, and secure network engineering.",
  },
  {
    id: "dept-aiml",
    code: "AIML",
    name: "Artificial Intelligence and Machine Learning",
    hodName: "Dr. Radhika Krishnan",
    hodEmail: "hod.aiml@smartcampus.edu",
    coordinatorName: "Prof. Manoj Verma",
    phone: "+91 94401 22333",
    totalStudents: 170,
    totalFaculty: 110,
    studentCapacity: 200,
    facultyCapacity: 130,
    coursesCount: 2,
    subjectsCount: 22,
    academicYear: "2026-2027",
    status: "Active",
    establishedYear: 2020,
    labsCount: 5,
    budgetAllocated: "₹65,00,000",
    description: "Cutting-edge GenAI, deep neural networks, computer vision, natural language processing, and autonomous agents research.",
  },
  {
    id: "dept-ds",
    code: "DS",
    name: "Data Science",
    hodName: "Dr. Arnab Sen Gupta",
    hodEmail: "hod.ds@smartcampus.edu",
    coordinatorName: "Dr. Kavita Joshi",
    phone: "+91 94401 22334",
    totalStudents: 130,
    totalFaculty: 85,
    studentCapacity: 150,
    facultyCapacity: 100,
    coursesCount: 2,
    subjectsCount: 18,
    academicYear: "2026-2027",
    status: "Active",
    establishedYear: 2021,
    labsCount: 4,
    budgetAllocated: "₹45,00,000",
    description: "Big data engineering, statistical modeling, econometric forecasting, business intelligence, and cloud telemetry analytics.",
  },
  {
    id: "dept-ece",
    code: "ECE",
    name: "Electronics and Communication Engineering",
    hodName: "Dr. Meenakshi Sundaram",
    hodEmail: "hod.ece@smartcampus.edu",
    coordinatorName: "Prof. S. R. Naidu",
    phone: "+91 94401 22335",
    totalStudents: 180,
    totalFaculty: 120,
    studentCapacity: 200,
    facultyCapacity: 135,
    coursesCount: 3,
    subjectsCount: 24,
    academicYear: "2026-2027",
    status: "Active",
    establishedYear: 2004,
    labsCount: 7,
    budgetAllocated: "₹60,00,000",
    description: "VLSI chip design, embedded IoT firmware, RF microwave communications, and digital signal processors.",
  },
  {
    id: "dept-eee",
    code: "EEE",
    name: "Electrical and Electronics Engineering",
    hodName: "Dr. G. Venkata Ramana",
    hodEmail: "hod.eee@smartcampus.edu",
    coordinatorName: "Dr. Pooja Hegde",
    phone: "+91 94401 22336",
    totalStudents: 120,
    totalFaculty: 80,
    studentCapacity: 140,
    facultyCapacity: 95,
    coursesCount: 2,
    subjectsCount: 18,
    academicYear: "2026-2027",
    status: "Active",
    establishedYear: 2005,
    labsCount: 6,
    budgetAllocated: "₹40,00,000",
    description: "Power grid systems, renewable solar/wind integration, high-voltage substations, and electric vehicle drives.",
  },
  {
    id: "dept-me",
    code: "ME",
    name: "Mechanical Engineering",
    hodName: "Prof. Rajesh Varma",
    hodEmail: "hod.mech@smartcampus.edu",
    coordinatorName: "Prof. T. S. Chary",
    phone: "+91 94401 22337",
    totalStudents: 110,
    totalFaculty: 75,
    studentCapacity: 130,
    facultyCapacity: 90,
    coursesCount: 2,
    subjectsCount: 20,
    academicYear: "2026-2027",
    status: "Active",
    establishedYear: 2005,
    labsCount: 6,
    budgetAllocated: "₹42,00,000",
    description: "Thermodynamics, fluid mechanics, CAD/CAM robotics, CNC manufacturing, and aerospace automotive propulsion.",
  },
  {
    id: "dept-ce",
    code: "CE",
    name: "Civil Engineering",
    hodName: "Dr. P. R. Subrahmanyam",
    hodEmail: "hod.civil@smartcampus.edu",
    coordinatorName: "Prof. Deepa Nair",
    phone: "+91 94401 22338",
    totalStudents: 90,
    totalFaculty: 60,
    studentCapacity: 110,
    facultyCapacity: 75,
    coursesCount: 2,
    subjectsCount: 18,
    academicYear: "2026-2027",
    status: "Active",
    establishedYear: 2008,
    labsCount: 5,
    budgetAllocated: "₹38,00,000",
    description: "Structural earthquake resilience, geotechnics, smart urban transport planning, and environmental hydraulics.",
  },
  {
    id: "dept-csbs",
    code: "CSBS",
    name: "Computer Science and Business Systems",
    hodName: "Dr. Harish Kulkarni",
    hodEmail: "hod.csbs@smartcampus.edu",
    coordinatorName: "Dr. Rashmi Tiwari",
    phone: "+91 94401 22339",
    totalStudents: 100,
    totalFaculty: 65,
    studentCapacity: 120,
    facultyCapacity: 80,
    coursesCount: 1,
    subjectsCount: 16,
    academicYear: "2026-2027",
    status: "Active",
    establishedYear: 2021,
    labsCount: 4,
    budgetAllocated: "₹35,00,000",
    description: "Curriculum designed in collaboration with corporate tech giants, blending modern software engineering with enterprise financial business systems.",
  },
  {
    id: "dept-mba",
    code: "MBA",
    name: "Master of Business Administration",
    hodName: "Dr. Sumanth Deshmukh",
    hodEmail: "hod.mba@smartcampus.edu",
    coordinatorName: "Prof. Neha Agarwal",
    phone: "+91 94401 22340",
    totalStudents: 90,
    totalFaculty: 60,
    studentCapacity: 110,
    facultyCapacity: 75,
    coursesCount: 1,
    subjectsCount: 16,
    academicYear: "2026-2027",
    status: "Active",
    establishedYear: 2010,
    labsCount: 2,
    budgetAllocated: "₹30,00,000",
    description: "Postgraduate school of management covering Corporate Finance, Marketing Leadership, HR Strategy, and FinTech Analytics.",
  },
  {
    id: "dept-mca",
    code: "MCA",
    name: "Master of Computer Applications",
    hodName: "Dr. L. N. Murthy",
    hodEmail: "hod.mca@smartcampus.edu",
    coordinatorName: "Dr. Suresh Reddy",
    phone: "+91 94401 22341",
    totalStudents: 80,
    totalFaculty: 55,
    studentCapacity: 100,
    facultyCapacity: 70,
    coursesCount: 1,
    subjectsCount: 14,
    academicYear: "2026-2027",
    status: "Active",
    establishedYear: 2011,
    labsCount: 3,
    budgetAllocated: "₹28,00,000",
    description: "Advanced application development, full-stack software lifecycle, mobile platforms, and enterprise database systems.",
  },
  {
    id: "dept-hs",
    code: "H&S",
    name: "Humanities and Sciences",
    hodName: "Dr. Elizabeth Thomas",
    hodEmail: "hod.hs@smartcampus.edu",
    coordinatorName: "Dr. B. K. Raman",
    phone: "+91 94401 22342",
    totalStudents: 50,
    totalFaculty: 40,
    studentCapacity: 70,
    facultyCapacity: 50,
    coursesCount: 1,
    subjectsCount: 12,
    academicYear: "2026-2027",
    status: "Active",
    establishedYear: 2004,
    labsCount: 4,
    budgetAllocated: "₹25,00,000",
    description: "Foundation mathematics, engineering physics, applied chemistry, environmental sciences, and executive professional communication.",
  },
];

// Helper name banks for synthetic generation
const FIRST_NAMES_MALE = [
  "Aarav", "Aditya", "Akhil", "Chandan", "Challuri", "Deepak", "Devendra", "Girish", "Gautam", "Harish",
  "Ishaan", "Jayant", "Karthik", "Kiran", "Lokesh", "Madhav", "Manish", "Nanda", "Naveen", "Nikhil",
  "Pavan", "Pranav", "Rahul", "Rajesh", "Rohan", "Sachin", "Sai", "Sameer", "Siddharth", "Suresh",
  "Tarun", "Utkarsh", "Varun", "Vignesh", "Vijay", "Vikram", "Vinay", "Vishal", "Yash", "Zubair",
  "Kalyan", "Chaitanya", "Shravan", "Raghava", "Srikar", "Pranay", "Teja", "Ritesh", "Rohit", "Tanmay"
];

const FIRST_NAMES_FEMALE = [
  "Aadhya", "Aishwarya", "Ananya", "Anushka", "Bhavana", "Chitralekha", "Deepika", "Divya", "Gayatri", "Harini",
  "Ishita", "Janani", "Kavya", "Keerthi", "Lavanya", "Meera", "Meenakshi", "Neha", "Nandini", "Pallavi",
  "Pooja", "Pratyusha", "Priyanka", "Radhika", "Ramya", "Rhea", "Ritu", "Sahithi", "Sakshi", "Samiksha",
  "Sandhya", "Shreya", "Sneha", "Spandana", "Swathi", "Tanvi", "Tejaswi", "Vaishnavi", "Varsha", "Yamini",
  "Akshaya", "Charitha", "Devika", "Hemalatha", "Jyothika", "Kousalya", "Madhumitha", "Nirupama", "Preethi", "Sanjana"
];

const LAST_NAMES = [
  "Rao", "Reddy", "Sharma", "Varma", "Goud", "Naidu", "Chowdary", "Gupta", "Kishore", "Verma",
  "Joshi", "Iyer", "Nair", "Patel", "Mehta", "Bose", "Das", "Banerjee", "Chatterjee", "Mishra",
  "Tiwari", "Pandey", "Saxena", "Srivastava", "Deshmukh", "Kulkarni", "Patil", "Bhat", "Hegde", "Pillai",
  "Menon", "Krishnan", "Sundaram", "Subramanian", "Murthy", "Ranganathan", "Acharya", "Chari", "Somayaji", "Tripathi"
];

const SPECIALIZATIONS: Record<string, string[]> = {
  CSE: ["Software Architecture", "Cloud Native Computing", "Cybersecurity", "Distributed Databases", "Compiler Optimization"],
  IT: ["Enterprise Networking", "DevOps & SRE", "Web Technology Systems", "Information Security", "Microservices Architecture"],
  AIML: ["Deep Learning & LLMs", "Computer Vision", "Reinforcement Learning", "NLP & Semantic Search", "Autonomous Robotics"],
  DS: ["Predictive Analytics", "Econometric Big Data", "Data Engineering Pipelines", "Time Series Intelligence", "Business Analytics"],
  ECE: ["VLSI Digital Design", "Embedded Firmware & IoT", "RF & Microwave Engineering", "5G/6G Wireless Protocols", "DSP Architectures"],
  EEE: ["Electric Vehicle Powertrains", "Smart Renewable Grids", "Power Electronics", "Industrial Automation PLC", "High Voltage Substations"],
  ME: ["Automotive Dynamics", "CAD/CAM Additive Manufacturing", "Computational Fluid Dynamics", "Robotics Mechatronics", "Aerospace Propulsion"],
  CE: ["Earthquake Resilient Structures", "Smart Highway Systems", "Hydraulic Environmental Eng", "Geotechnical Soil Mechanics", "BIM Architecture"],
  CSBS: ["Financial FinTech Platforms", "Corporate Software Systems", "Business Process Automation", "Enterprise ERP Architectures", "Algorithmic Trading"],
  MBA: ["Financial Management", "Marketing & Growth Strategy", "Human Capital Systems", "Supply Chain Operations", "FinTech & Venture Capital"],
  MCA: ["Full Stack Engineering", "Mobile Platform Apps", "Enterprise SQL Systems", "Cloud Systems Integration", "Software Quality Testing"],
  "H&S": ["Computational Mathematics", "Applied Quantum Physics", "Material Nanochemistry", "Environmental Science", "Executive Communications"],
};

class IdentityRegistryService {
  private students: StudentMasterRecord[] = [];
  private faculty: FacultyMasterRecord[] = [];
  private departments: DepartmentMasterRecord[] = [];
  private verificationTokens: Map<string, IdCardVerificationToken> = new Map();
  private initialized: boolean = false;
  private listeners: Array<() => void> = [];

  constructor() {
    this.init();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners() {
    for (const listener of this.listeners) {
      try {
        listener();
      } catch (e) {
        console.error("Error in identityRegistry listener:", e);
      }
    }
  }

  private init() {
    if (this.initialized) return;

    // Load Departments
    const savedDepts = safeGetItem(STORAGE_KEYS.DEPARTMENTS);
    if (savedDepts) {
      try {
        this.departments = JSON.parse(savedDepts);
      } catch {
        this.departments = [...INITIAL_DEPARTMENTS];
      }
    } else {
      this.departments = [...INITIAL_DEPARTMENTS];
      safeSetItem(STORAGE_KEYS.DEPARTMENTS, JSON.stringify(this.departments));
    }

    // Check if initial students and faculty already exist in storage
    const isSeeded = safeGetItem(STORAGE_KEYS.SEEDED);
    const savedStudents = safeGetItem(STORAGE_KEYS.STUDENTS);
    const savedFaculty = safeGetItem(STORAGE_KEYS.FACULTY);

    if (isSeeded && savedFaculty) {
      try {
        const parsedFaculty = JSON.parse(savedFaculty);
        if (Array.isArray(parsedFaculty) && parsedFaculty.length > 0) {
          this.faculty = parsedFaculty;
        }
        if (savedStudents) {
          const parsedStudents = JSON.parse(savedStudents);
          if (Array.isArray(parsedStudents) && parsedStudents.length > 0) {
            this.students = parsedStudents;
          }
        }
        if (this.faculty.length > 0) {
          this.buildVerificationTokens();
          this.initialized = true;
          return;
        }
      } catch (e) {
        console.warn("Re-seeding identity registries due to corrupted cache:", e);
      }
    }

    // Generate exactly 1,500 students & 1,000 faculty
    this.seedMasterRegistries();
    this.buildVerificationTokens();
    this.initialized = true;
  }

  // ============================================================================
  // IDEMPOTENT MASTER SEEDING SCRIPT (1,500 Students & 1,000 Faculty)
  // ============================================================================
  private seedMasterRegistries() {
    console.log("Seeding Master Identity Registries: Generating exactly 1,500 students & 1,000 faculty...");

    const generatedFaculty: FacultyMasterRecord[] = [];
    const generatedStudents: StudentMasterRecord[] = [];

    // 1. GENERATE EXACTLY 1,000 FACULTY RECORDS
    // Distribution across 12 departments:
    // CSE: 145, IT: 105, AIML: 110, DS: 85, ECE: 120, EEE: 80, ME: 75, CE: 60, CSBS: 65, MBA: 60, MCA: 55, H&S: 40 = 1000
    const facultyDeptQuota: Record<string, number> = {
      CSE: 145, IT: 105, AIML: 110, DS: 85, ECE: 120, EEE: 80, ME: 75, CE: 60, CSBS: 65, MBA: 60, MCA: 55, "H&S": 40,
    };

    let facCounter = 1;
    const designations: FacultyDesignation[] = [
      "Professor", "Associate Professor", "Assistant Professor", "Assistant Professor",
      "Assistant Professor", "HOD", "Dean", "Lab Instructor"
    ];

    for (const [deptCode, quota] of Object.entries(facultyDeptQuota)) {
      const deptObj = this.departments.find((d) => d.code === deptCode) || this.departments[0];
      const deptSpecs = SPECIALIZATIONS[deptCode] || ["Advanced Computing"];

      for (let i = 0; i < quota; i++) {
        const idStr = String(facCounter).padStart(4, "0");
        const facId = `FAC2026${idStr}`;
        const empNumber = `EMP-${1000 + facCounter}`;
        const isMale = (facCounter + i) % 2 === 0;
        const firstName = isMale
          ? FIRST_NAMES_MALE[(facCounter * 7 + i) % FIRST_NAMES_MALE.length]
          : FIRST_NAMES_FEMALE[(facCounter * 11 + i) % FIRST_NAMES_FEMALE.length];
        const lastName = LAST_NAMES[(facCounter * 13 + i) % LAST_NAMES.length];
        const fullName = (facCounter % 3 === 0 ? "Dr. " : "Prof. ") + `${firstName} ${lastName}`;
        const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${idStr.slice(-2)}@smartcampus.edu`;
        const phone = `+91 94401 ${String(10000 + facCounter).slice(1)}`;
        const designation = i === 0 ? "HOD" : designations[(facCounter + i) % designations.length];
        const spec = deptSpecs[i % deptSpecs.length];
        const expYears = 3 + ((facCounter * 3) % 23);
        const qualification = expYears > 10 ? "Ph.D from IIT Madras" : expYears > 6 ? "Ph.D from NIT Warangal" : "M.Tech in " + deptCode;

        const facRecord: FacultyMasterRecord = {
          id: facId,
          employeeNumber: empNumber,
          fullName,
          avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${facId}&backgroundColor=b6e3f4,c0aede,d1d4f9`,
          email,
          phone,
          gender: isMale ? "Male" : "Female",
          department: deptObj.name,
          designation,
          specialization: spec,
          qualification,
          experienceYears: expYears,
          joiningDate: `20${15 + (facCounter % 9)}-0${1 + (facCounter % 8)}-15`,
          assignedSubjects: [
            { code: `${deptCode}301`, name: spec, hoursPerWeek: 4 },
            { code: `${deptCode}402`, name: `Applied ${spec}`, hoursPerWeek: 3 },
          ],
          assignedCourses: [`B.Tech ${deptCode}`, `M.Tech ${deptCode}`],
          assignedClasses: [`${deptCode}-4A`, `${deptCode}-6B`],
          status: facCounter % 25 === 0 ? "On Leave" : facCounter % 40 === 0 ? "Sabbatical" : "Active",
          facultyType: facCounter % 15 === 0 ? "Adjunct / Visiting" : "Regular Full-Time",
          mentorAllocation: {
            assignedMenteesCount: 15,
            menteeIds: [],
          },
          researchInterests: [spec, "Scalable Cloud Architecture", "High Reliability Engineering"],
          cabin: `${deptCode}-Cabin ${100 + (facCounter % 80)}`,
          officeHours: "Mon-Wed 02:00 PM - 04:00 PM",
          weeklyWorkloadHours: 14 + (facCounter % 6),
          maxWorkloadHours: 20,
          attendanceRate: 92 + (facCounter % 8),
          payroll: {
            salaryGrade: expYears > 12 ? "Level 14A (₹1,44,200 - ₹2,18,200)" : "Level 12 (₹1,01,500 - ₹1,67,400)",
            basicPay: 101500 + expYears * 3500,
            allowances: 34500,
            deductions: 18200,
            netSalary: 101500 + expYears * 3500 + 34500 - 18200,
            panNumber: `ABCDE${1000 + facCounter}F`,
            bankAccountNumber: `50100${String(3400000 + facCounter)}`,
          },
          leaveBalance: {
            casual: 8 - (facCounter % 4),
            earned: 24 - (facCounter % 8),
            sick: 10 - (facCounter % 3),
            duty: 12 - (facCounter % 5),
          },
          publications: [
            {
              title: `Optimized Frameworks in ${spec}`,
              journal: "IEEE Transactions on Academic Computing",
              year: 2024,
              doi: `10.1109/TAC.2024.${1000 + facCounter}`,
              citations: 18 + (facCounter % 30),
            },
          ],
          performanceRating: Number((4.2 + ((facCounter % 8) * 0.1)).toFixed(1)),
          activityHistory: [
            { date: "2026-02-10", event: "Department Curriculum Revision Committee", role: "Member", adminAction: "COMMITTEE_ASSIGNMENT" },
            { date: "2026-01-15", event: "National Conference on Computing", role: "Session Chair", adminAction: "ACADEMIC_CONFERENCE" },
          ],
          documents: [
            {
              id: `DOC-${facId}-01`,
              name: `${qualification} Degree Certificate`,
              type: "Degree Certificate",
              category: "Degree",
              verified: true,
              uploadedDate: "2024-06-15",
              fileUrl: `/certificates/${facId.toLowerCase()}_degree.pdf`,
              sizeFormatted: "2.4 MB",
            },
            {
              id: `DOC-${facId}-02`,
              name: "Institutional Appointment & Joining Order",
              type: "Appointment Order",
              category: "Appointment",
              verified: true,
              uploadedDate: `20${15 + (facCounter % 9)}-0${1 + (facCounter % 8)}-15`,
              fileUrl: `/contracts/${facId.toLowerCase()}_appointment.pdf`,
              sizeFormatted: "1.1 MB",
            },
            {
              id: `DOC-${facId}-03`,
              name: "Research Publication & Appraisal Index",
              type: "Certification",
              category: "Research",
              verified: facCounter % 2 === 0,
              uploadedDate: "2025-11-20",
              fileUrl: `/awards/${facId.toLowerCase()}_research.pdf`,
              sizeFormatted: "850 KB",
            },
          ],
        };

        generatedFaculty.push(facRecord);
        facCounter++;
      }
    }

    // 2. GENERATE EXACTLY 1,500 STUDENT RECORDS
    // Distribution across 12 departments:
    // CSE: 220, IT: 160, AIML: 170, DS: 130, ECE: 180, EEE: 120, ME: 110, CE: 90, CSBS: 100, MBA: 90, MCA: 80, H&S: 50 = 1500
    const studentDeptQuota: Record<string, number> = {
      CSE: 220, IT: 160, AIML: 170, DS: 130, ECE: 180, EEE: 120, ME: 110, CE: 90, CSBS: 100, MBA: 90, MCA: 80, "H&S": 50,
    };

    let stuCounter = 1;
    const sections: Array<"A" | "B" | "C" | "D"> = ["A", "B", "C", "D"];

    for (const [deptCode, quota] of Object.entries(studentDeptQuota)) {
      const deptObj = this.departments.find((d) => d.code === deptCode) || this.departments[0];
      const deptSpecs = SPECIALIZATIONS[deptCode] || ["Core Engineering"];
      const course = deptCode === "MBA" ? "MBA" : deptCode === "MCA" ? "MCA" : "B.Tech";

      for (let i = 0; i < quota; i++) {
        const idStr = String(stuCounter).padStart(4, "0");
        const studentId = `SC2026${idStr}`;
        const rollNumber = `2303A5${1000 + stuCounter}`;
        const admissionNo = `ADM-2023-${1000 + stuCounter}`;
        const isMale = (stuCounter + i) % 2 === 0;
        const firstName = isMale
          ? FIRST_NAMES_MALE[(stuCounter * 9 + i) % FIRST_NAMES_MALE.length]
          : FIRST_NAMES_FEMALE[(stuCounter * 13 + i) % FIRST_NAMES_FEMALE.length];
        const lastName = LAST_NAMES[(stuCounter * 17 + i) % LAST_NAMES.length];
        const fullName = `${firstName} ${lastName}`;
        const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${idStr.slice(-2)}@smartcampus.edu`;
        const phone = `+91 98480 ${String(10000 + stuCounter).slice(1)}`;
        const semester = 1 + ((stuCounter + i) % 8);
        const section = sections[(stuCounter + i) % sections.length];
        const spec = deptSpecs[i % deptSpecs.length];

        // Assign a faculty mentor from the same or matching faculty
        const assignedFac = generatedFaculty[(stuCounter * 3) % generatedFaculty.length];

        const attendancePct = Number((68 + ((stuCounter * 7) % 31)).toFixed(1));
        const cgpaVal = Number((6.5 + ((stuCounter * 3) % 34) * 0.1).toFixed(2));
        const feePending = stuCounter % 5 === 0;

        const stuRecord: StudentMasterRecord = {
          id: studentId,
          rollNumber,
          admissionNo,
          fullName,
          avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${studentId}&backgroundColor=ffd5dc,ffdfbf,d1d4f9,c0aede`,
          email,
          phone,
          gender: isMale ? "Male" : "Female",
          department: deptObj.name,
          course,
          specialization: spec,
          academicYear: "2026-2027",
          semester,
          section,
          admissionDate: "2023-08-01",
          assignedMentor: {
            facultyId: assignedFac.id,
            facultyName: assignedFac.fullName,
            designation: assignedFac.designation,
          },
          status: stuCounter % 45 === 0 ? "Suspended" : stuCounter % 35 === 0 ? "Inactive" : "Active",
          studentType: stuCounter % 3 === 0 ? "Hosteller" : "Regular Day Scholar",
          attendancePercentage: attendancePct,
          cgpa: cgpaVal,
          feeStatus: feePending ? "Pending" : "Paid",
          feeBalanceFormatted: feePending ? "₹45,000" : "₹0",
          dateOfBirth: `200${4 + (stuCounter % 4)}-0${1 + (stuCounter % 9)}-14`,
          bloodGroup: ["A+VE", "B+VE", "O+VE", "AB+VE", "O-VE"][(stuCounter + i) % 5],
          aadharNumber: `4407 ${6250 + (stuCounter % 900)} ${1000 + stuCounter}`,
          apaarNumber: `3754 ${1080 + (stuCounter % 900)} ${2000 + stuCounter}`,
          parentDetails: {
            fatherName: `${FIRST_NAMES_MALE[(stuCounter * 5) % FIRST_NAMES_MALE.length]} ${lastName}`,
            fatherOccupation: "Executive Officer",
            fatherPhone: `+91 99127 ${String(20000 + stuCounter).slice(1)}`,
            motherName: `${FIRST_NAMES_FEMALE[(stuCounter * 3) % FIRST_NAMES_FEMALE.length]} ${lastName}`,
            motherOccupation: "Educator",
            motherPhone: `+91 99128 ${String(20000 + stuCounter).slice(1)}`,
            guardianAddress: `Plot ${12 + (stuCounter % 80)}, Cyber Enclave, Smart University City, Warangal`,
          },
          address: {
            street: `Road No. ${1 + (stuCounter % 15)}, Green Valley Colony`,
            city: "Warangal Urban",
            district: "Warangal",
            state: "Telangana",
            pincode: "506001",
          },
          library: {
            activeLoansCount: stuCounter % 3,
            rfidCardNumber: `RFID-SC-${10000 + stuCounter}`,
            overdueFine: stuCounter % 7 === 0 ? 120 : 0,
            booksBorrowed: [
              {
                title: "Introduction to Algorithms, Fourth Edition",
                accessionNo: `CS-BK-${2000 + (stuCounter % 500)}`,
                issueDate: "2026-02-01",
                dueDate: "2026-02-28",
              },
            ],
          },
          hostel: stuCounter % 3 === 0 ? {
            blockName: "Aryabhata Hall of Residence",
            roomNumber: `B-${200 + (stuCounter % 40)}`,
            bedNumber: `Bed-${1 + (stuCounter % 2)}`,
            wardenName: "Dr. K. V. Sharma",
            messPackage: "Special South & North Indian Delicacy Mess",
          } : undefined,
          transport: stuCounter % 3 !== 0 ? {
            routeNumber: `Route ${1 + (stuCounter % 12)}`,
            pickupPoint: "Hanamkonda Junction",
            busNumber: `TS-03-EB-${1000 + (stuCounter % 50)}`,
            passValidUntil: "30-Jun-2027",
          } : undefined,
          documents: [
            { id: `doc-1-${studentId}`, name: "SSC 10th Marks Certificate", type: "PDF", verified: true, uploadedDate: "2023-08-01" },
            { id: `doc-2-${studentId}`, name: "10+2 Intermediate MPC Scorecard", type: "PDF", verified: true, uploadedDate: "2023-08-01" },
            { id: `doc-3-${studentId}`, name: "Entrance Exam Rank Card", type: "PDF", verified: true, uploadedDate: "2023-08-01" },
            { id: `doc-4-${studentId}`, name: "Institutional Admission Bonafide", type: "PDF", verified: true, uploadedDate: "2023-08-05" },
          ],
          mentorshipHistory: [
            {
              date: "2026-01-22",
              mentorName: assignedFac.fullName,
              discussionTopic: "Semester Mid-Term Academic Progress & Mini-Project Guidance",
              actionItems: "Submit Phase 1 system architecture diagram and complete AWS certified lab modules.",
              status: "Completed",
            },
          ],
          activities: [
            {
              date: "2026-02-05",
              title: "Annual Hackathon UniHack 2026",
              category: "Hackathon",
              description: "Secured 2nd Runner Up in AI-driven smart infrastructure category.",
            },
          ],
        };

        generatedStudents.push(stuRecord);
        stuCounter++;
      }
    }

    this.students = generatedStudents;
    this.faculty = generatedFaculty;

    // Save to storage
    try {
      safeSetItem(STORAGE_KEYS.STUDENTS, JSON.stringify(this.students));
      safeSetItem(STORAGE_KEYS.FACULTY, JSON.stringify(this.faculty));
      safeSetItem(STORAGE_KEYS.SEEDED, "true");
      console.log(`Identity Registries successfully seeded: ${this.students.length} students, ${this.faculty.length} faculty.`);
    } catch (e) {
      console.warn("Storage quota limit reached when persisting all records; keeping in memory:", e);
    }
  }

  private buildVerificationTokens() {
    this.verificationTokens.clear();
    // Pre-index verification tokens for students & faculty
    for (const s of this.students) {
      const token = `SC-SEC-${s.id}-${s.rollNumber}`;
      this.verificationTokens.set(s.id, {
        token,
        entityId: s.id,
        entityType: "student",
        fullName: s.fullName,
        department: s.department,
        issuedDate: s.admissionDate,
        expiryDate: "30-JUN-2027",
        isValid: s.status === "Active",
        status: s.status === "Active" ? "Active" : "Revoked",
      });
    }

    for (const f of this.faculty) {
      const token = `FAC-SEC-${f.id}-${f.employeeNumber}`;
      this.verificationTokens.set(f.id, {
        token,
        entityId: f.id,
        entityType: "faculty",
        fullName: f.fullName,
        department: f.department,
        issuedDate: f.joiningDate,
        expiryDate: "31-DEC-2029",
        isValid: f.status === "Active",
        status: f.status === "Active" ? "Active" : "Revoked",
      });
    }
  }

  // ============================================================================
  // STUDENT QUERIES & CRUD
  // ============================================================================
  public getStudents(params?: {
    search?: string;
    department?: string;
    course?: string;
    semester?: number | "ALL";
    section?: string;
    status?: string;
    deficitOnly?: boolean;
    page?: number;
    pageSize?: number;
    sortBy?: "name" | "id" | "cgpa" | "attendance" | "rollNumber";
    sortOrder?: "asc" | "desc";
  }): { records: StudentMasterRecord[]; total: number; page: number; totalPages: number } {
    let result = [...this.students];

    if (params?.search) {
      const q = params.search.toLowerCase().trim();
      result = result.filter(
        (s) =>
          s.fullName.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q) ||
          s.rollNumber.toLowerCase().includes(q) ||
          s.admissionNo.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.department.toLowerCase().includes(q)
      );
    }

    if (params?.department && params.department !== "ALL") {
      result = result.filter(
        (s) => s.department.toLowerCase() === params.department!.toLowerCase() || s.department.includes(params.department!)
      );
    }

    if (params?.course && params.course !== "ALL") {
      result = result.filter((s) => s.course === params.course);
    }

    if (params?.semester && params.semester !== "ALL") {
      result = result.filter((s) => s.semester === Number(params.semester));
    }

    if (params?.section && params.section !== "ALL") {
      result = result.filter((s) => s.section === params.section);
    }

    if (params?.status && params.status !== "ALL") {
      result = result.filter((s) => s.status === params.status);
    }

    if (params?.deficitOnly) {
      result = result.filter((s) => s.attendancePercentage < 75);
    }

    // Sorting
    const sortField = params?.sortBy || "id";
    const sortOrder = params?.sortOrder || "asc";
    result.sort((a, b) => {
      let cmp = 0;
      if (sortField === "name") cmp = a.fullName.localeCompare(b.fullName);
      else if (sortField === "id") cmp = a.id.localeCompare(b.id);
      else if (sortField === "rollNumber") cmp = a.rollNumber.localeCompare(b.rollNumber);
      else if (sortField === "cgpa") cmp = a.cgpa - b.cgpa;
      else if (sortField === "attendance") cmp = a.attendancePercentage - b.attendancePercentage;
      return sortOrder === "asc" ? cmp : -cmp;
    });

    const total = result.length;
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 15;
    const totalPages = Math.ceil(total / pageSize) || 1;
    const startIdx = (page - 1) * pageSize;
    const paginated = result.slice(startIdx, startIdx + pageSize);

    return { records: paginated, total, page, totalPages };
  }

  public getStudentById(id: string): StudentMasterRecord | undefined {
    return this.students.find((s) => s.id === id || s.rollNumber === id);
  }

  public addStudent(record: Omit<StudentMasterRecord, "id"> & { id?: string }): StudentMasterRecord {
    const nextNum = this.students.length + 1;
    const id = record.id || `SC2026${String(nextNum).padStart(4, "0")}`;
    const newStudent: StudentMasterRecord = {
      ...record,
      id,
      avatarUrl: record.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${id}&backgroundColor=ffd5dc,ffdfbf`,
    } as StudentMasterRecord;

    this.students.unshift(newStudent);
    this.persistStudents();
    this.buildVerificationTokens();
    this.updateDepartmentCounts();
    return newStudent;
  }

  public updateStudent(id: string, updates: Partial<StudentMasterRecord>): StudentMasterRecord | null {
    const idx = this.students.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    this.students[idx] = { ...this.students[idx], ...updates };
    this.persistStudents();
    this.buildVerificationTokens();
    this.updateDepartmentCounts();
    return this.students[idx];
  }

  public deleteStudent(id: string): boolean {
    const initialLen = this.students.length;
    this.students = this.students.filter((s) => s.id !== id);
    if (this.students.length !== initialLen) {
      this.persistStudents();
      this.buildVerificationTokens();
      this.updateDepartmentCounts();
      return true;
    }
    return false;
  }

  public bulkUpdateStudents(ids: string[], updates: Partial<StudentMasterRecord>): number {
    let count = 0;
    this.students = this.students.map((s) => {
      if (ids.includes(s.id)) {
        count++;
        return { ...s, ...updates };
      }
      return s;
    });
    if (count > 0) {
      this.persistStudents();
      this.buildVerificationTokens();
      this.updateDepartmentCounts();
    }
    return count;
  }

  // ============================================================================
  // FACULTY QUERIES & CRUD
  // ============================================================================
  public getFaculty(params?: {
    search?: string;
    department?: string;
    designation?: string;
    status?: string;
    facultyType?: string;
    workloadStatus?: "ALL" | "NORMAL" | "OVERLOADED" | "UNDERLOADED";
    page?: number;
    pageSize?: number;
    sortBy?: "name" | "id" | "experience" | "attendance" | "designation" | "department" | "status" | "workload";
    sortOrder?: "asc" | "desc";
  }): { records: FacultyMasterRecord[]; total: number; page: number; totalPages: number } {
    let result = [...this.faculty];

    if (params?.search) {
      const q = params.search.toLowerCase().trim();
      result = result.filter(
        (f) =>
          (f.fullName || "").toLowerCase().includes(q) ||
          (f.id || "").toLowerCase().includes(q) ||
          (f.employeeNumber || "").toLowerCase().includes(q) ||
          (f.email || "").toLowerCase().includes(q) ||
          (f.department || "").toLowerCase().includes(q) ||
          (f.specialization || "").toLowerCase().includes(q) ||
          (f.qualification || "").toLowerCase().includes(q) ||
          (f.cabin || "").toLowerCase().includes(q) ||
          (f.phone || "").toLowerCase().includes(q)
      );
    }

    if (params?.department && params.department !== "ALL") {
      const targetDept = params.department.toLowerCase().trim();
      result = result.filter(
        (f) =>
          (f.department || "").toLowerCase() === targetDept ||
          (f.department || "").toLowerCase().includes(targetDept)
      );
    }

    if (params?.designation && params.designation !== "ALL") {
      result = result.filter((f) => (f.designation || "").trim() === params.designation!.trim());
    }

    if (params?.status && params.status !== "ALL") {
      result = result.filter((f) => (f.status || "").trim() === params.status!.trim());
    }

    if (params?.facultyType && params.facultyType !== "ALL") {
      result = result.filter((f) => (f.facultyType || "").trim() === params.facultyType!.trim());
    }

    if (params?.workloadStatus && params.workloadStatus !== "ALL") {
      if (params.workloadStatus === "OVERLOADED") {
        result = result.filter((f) => (f.weeklyWorkloadHours || 0) > (f.maxWorkloadHours || 18));
      } else if (params.workloadStatus === "UNDERLOADED") {
        result = result.filter((f) => (f.weeklyWorkloadHours || 0) < 12);
      } else if (params.workloadStatus === "NORMAL") {
        result = result.filter((f) => {
          const w = f.weeklyWorkloadHours || 0;
          return w >= 12 && w <= (f.maxWorkloadHours || 18);
        });
      }
    }

    // Sorting
    const sortField = params?.sortBy || "id";
    const sortOrder = params?.sortOrder || "asc";
    result.sort((a, b) => {
      let cmp = 0;
      if (sortField === "name") cmp = (a.fullName || "").localeCompare(b.fullName || "");
      else if (sortField === "id") cmp = (a.id || "").localeCompare(b.id || "");
      else if (sortField === "experience") cmp = (a.experienceYears || 0) - (b.experienceYears || 0);
      else if (sortField === "attendance") cmp = (a.attendanceRate || 0) - (b.attendanceRate || 0);
      else if (sortField === "workload") cmp = (a.weeklyWorkloadHours || 0) - (b.weeklyWorkloadHours || 0);
      else if (sortField === "designation") cmp = (a.designation || "").localeCompare(b.designation || "");
      else if (sortField === "department") cmp = (a.department || "").localeCompare(b.department || "");
      else if (sortField === "status") cmp = (a.status || "").localeCompare(b.status || "");
      return sortOrder === "asc" ? cmp : -cmp;
    });

    const total = result.length;
    const pageSize = params?.pageSize || 15;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.max(1, Math.min(params?.page || 1, totalPages));
    const startIdx = (page - 1) * pageSize;
    const paginated = result.slice(startIdx, startIdx + pageSize);

    return { records: paginated, total, page, totalPages };
  }

  public getFacultyById(id: string): FacultyMasterRecord | undefined {
    return this.faculty.find((f) => f.id === id || f.employeeNumber === id);
  }

  public addFaculty(record: Partial<FacultyMasterRecord> & { fullName: string; email: string; id?: string }): FacultyMasterRecord {
    // 1. Required fields validation
    if (!record.fullName || !record.fullName.trim()) {
      throw new Error("Faculty full name is required.");
    }
    if (!record.email || !record.email.trim()) {
      throw new Error("Faculty institutional email is required.");
    }

    const cleanEmail = record.email.trim().toLowerCase();
    // 2. Prevent duplicate email
    const emailExists = this.faculty.some((f) => (f.email || "").trim().toLowerCase() === cleanEmail);
    if (emailExists) {
      throw new Error(`A faculty member with email "${record.email}" is already registered.`);
    }

    // 3. Unique ID
    let id = record.id?.trim();
    if (id) {
      if (this.faculty.some((f) => f.id.toLowerCase() === id!.toLowerCase())) {
        throw new Error(`Faculty ID "${id}" is already in use.`);
      }
    } else {
      let candidateNum = this.faculty.length + 1;
      do {
        id = `FAC2026${String(candidateNum).padStart(4, "0")}`;
        candidateNum++;
      } while (this.faculty.some((f) => f.id === id));
    }

    // 4. Unique employee number
    let employeeNumber = record.employeeNumber?.trim();
    if (employeeNumber) {
      if (this.faculty.some((f) => (f.employeeNumber || "").toLowerCase() === employeeNumber!.toLowerCase())) {
        throw new Error(`Employee Number "${employeeNumber}" is already in use.`);
      }
    } else {
      let candidateEmp = 1000 + this.faculty.length + 1;
      do {
        employeeNumber = `EMP-${candidateEmp}`;
        candidateEmp++;
      } while (this.faculty.some((f) => f.employeeNumber === employeeNumber));
    }

    const newFaculty: FacultyMasterRecord = {
      ...record,
      id,
      employeeNumber,
      fullName: record.fullName.trim(),
      email: cleanEmail,
      phone: record.phone?.trim() || "+91 94401 00000",
      avatarUrl: record.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${id}&backgroundColor=b6e3f4,c0aede`,
      gender: record.gender || "Male",
      department: record.department || "Computer Science and Engineering",
      designation: record.designation || "Assistant Professor",
      specialization: record.specialization || "General Computing",
      qualification: record.qualification || "Ph.D in CSE",
      experienceYears: record.experienceYears ?? 5,
      joiningDate: record.joiningDate || new Date().toISOString().split("T")[0],
      assignedSubjects: record.assignedSubjects || [{ code: "CS101", name: record.specialization || "Computing", hoursPerWeek: 4 }],
      assignedCourses: record.assignedCourses || ["B.Tech"],
      assignedClasses: record.assignedClasses || ["Section A", "Section B"],
      status: record.status || "Active",
      facultyType: record.facultyType || "Regular Full-Time",
      mentorAllocation: record.mentorAllocation || { assignedMenteesCount: 15, menteeIds: [] },
      researchInterests: record.researchInterests || [record.specialization || "Computer Science"],
      cabin: record.cabin || "CS-101",
      officeHours: record.officeHours || "Mon-Wed 02:00 PM - 04:00 PM",
      weeklyWorkloadHours: record.weeklyWorkloadHours ?? 16,
      maxWorkloadHours: record.maxWorkloadHours ?? 18,
      attendanceRate: record.attendanceRate ?? 95,
      payroll: record.payroll || {
        salaryGrade: "Level 12 (₹1,01,500 - ₹1,67,400)",
        basicPay: 101500,
        allowances: 34500,
        deductions: 18200,
        netSalary: 117800,
        panNumber: "ABCDE1234F",
        bankAccountNumber: "50100987654321",
      },
      leaveBalance: record.leaveBalance || { casual: 8, earned: 24, sick: 10, duty: 12 },
      publications: record.publications || [],
      performanceRating: record.performanceRating ?? 4.8,
      activityHistory: record.activityHistory || [
        {
          date: new Date().toISOString().split("T")[0],
          event: "Faculty Profile Registered in Institutional Directory",
          role: "Administrator Action",
          adminAction: "RECORD_CREATED",
          adminActor: "Admin Portal",
        },
      ],
      documents: record.documents || [
        {
          id: `DOC-${id}-01`,
          name: `${record.qualification || "Educational"} Degree Certificate`,
          type: "Degree Certificate",
          category: "Degree",
          verified: true,
          uploadedDate: new Date().toISOString().split("T")[0],
          fileUrl: `/certificates/${id.toLowerCase()}_degree.pdf`,
          sizeFormatted: "1.8 MB",
        },
      ],
    } as FacultyMasterRecord;

    this.faculty.unshift(newFaculty);
    this.persistFaculty();
    this.buildVerificationTokens();
    this.updateDepartmentCounts();
    return newFaculty;
  }

  public updateFaculty(id: string, updates: Partial<FacultyMasterRecord>): FacultyMasterRecord | null {
    const idx = this.faculty.findIndex((f) => f.id === id);
    if (idx === -1) return null;

    // Check duplicate email if email is being updated
    if (updates.email) {
      const cleanEmail = updates.email.trim().toLowerCase();
      const duplicate = this.faculty.find(
        (f) => f.id !== id && (f.email || "").trim().toLowerCase() === cleanEmail
      );
      if (duplicate) {
        throw new Error(`Email "${updates.email}" is already in use by another faculty member (${duplicate.fullName} - ${duplicate.id}).`);
      }
    }

    // Prevent changing ID to collide with another record
    if (updates.id && updates.id !== id) {
      const idExists = this.faculty.some((f) => f.id !== id && f.id.toLowerCase() === updates.id!.toLowerCase());
      if (idExists) {
        throw new Error(`Faculty ID "${updates.id}" is already assigned to another faculty member.`);
      }
    }

    // Append update activity log if not already updated
    const currentActivities = updates.activityHistory || this.faculty[idx].activityHistory || [];
    const updatedActivities = [...currentActivities];
    
    // Automatically record admin update note if updating key details
    if (updates.designation && updates.designation !== this.faculty[idx].designation) {
      updatedActivities.unshift({
        date: new Date().toISOString().split("T")[0],
        event: `Designation updated to ${updates.designation}`,
        role: "Administrative Action",
        adminAction: "DESIGNATION_UPDATE",
      });
    }

    this.faculty[idx] = {
      ...this.faculty[idx],
      ...updates,
      // Never allow overwriting id to undefined
      id: updates.id || this.faculty[idx].id,
      email: updates.email ? updates.email.trim().toLowerCase() : this.faculty[idx].email,
      fullName: updates.fullName ? updates.fullName.trim() : this.faculty[idx].fullName,
      activityHistory: updatedActivities,
    };

    this.persistFaculty();
    this.buildVerificationTokens();
    this.updateDepartmentCounts();
    return this.faculty[idx];
  }

  public addFacultyDocument(facultyId: string, doc: Omit<FacultyDocumentRecord, "id">): FacultyDocumentRecord | null {
    const fac = this.faculty.find((f) => f.id === facultyId);
    if (!fac) return null;
    if (!fac.documents) fac.documents = [];
    const newDoc: FacultyDocumentRecord = {
      ...doc,
      id: `DOC-${facultyId}-${Date.now().toString().slice(-4)}`,
    };
    fac.documents.unshift(newDoc);
    
    if (!fac.activityHistory) fac.activityHistory = [];
    fac.activityHistory.unshift({
      date: new Date().toISOString().split("T")[0],
      event: `Uploaded document: "${newDoc.name}" (${newDoc.category})`,
      role: "Administrative Action",
      adminAction: "DOCUMENT_UPLOADED",
    });

    this.persistFaculty();
    return newDoc;
  }

  public updateFacultyDocument(facultyId: string, docId: string, updates: Partial<FacultyDocumentRecord>): FacultyDocumentRecord | null {
    const fac = this.faculty.find((f) => f.id === facultyId);
    if (!fac || !fac.documents) return null;
    const docIdx = fac.documents.findIndex((d) => d.id === docId);
    if (docIdx === -1) return null;

    fac.documents[docIdx] = { ...fac.documents[docIdx], ...updates };

    if (updates.verified !== undefined) {
      if (!fac.activityHistory) fac.activityHistory = [];
      fac.activityHistory.unshift({
        date: new Date().toISOString().split("T")[0],
        event: `Document "${fac.documents[docIdx].name}" ${updates.verified ? "verified" : "marked unverified"} by Admin`,
        role: "Administrative Action",
        adminAction: "DOCUMENT_VERIFIED",
      });
    }

    this.persistFaculty();
    return fac.documents[docIdx];
  }

  public deleteFacultyDocument(facultyId: string, docId: string): boolean {
    const fac = this.faculty.find((f) => f.id === facultyId);
    if (!fac || !fac.documents) return false;
    const initialLen = fac.documents.length;
    const docToDelete = fac.documents.find((d) => d.id === docId);
    fac.documents = fac.documents.filter((d) => d.id !== docId);
    if (fac.documents.length !== initialLen) {
      if (!fac.activityHistory) fac.activityHistory = [];
      fac.activityHistory.unshift({
        date: new Date().toISOString().split("T")[0],
        event: `Deleted document: "${docToDelete?.name || docId}"`,
        role: "Administrative Action",
        adminAction: "DOCUMENT_DELETED",
      });
      this.persistFaculty();
      return true;
    }
    return false;
  }

  public updateFacultyWorkload(
    facultyId: string,
    workload: {
      weeklyWorkloadHours: number;
      maxWorkloadHours?: number;
      assignedSubjects: Array<{ code: string; name: string; hoursPerWeek: number }>;
      assignedCourses?: string[];
      assignedClasses?: string[];
    }
  ): FacultyMasterRecord | null {
    const fac = this.faculty.find((f) => f.id === facultyId);
    if (!fac) return null;

    fac.weeklyWorkloadHours = workload.weeklyWorkloadHours;
    if (workload.maxWorkloadHours !== undefined) {
      fac.maxWorkloadHours = workload.maxWorkloadHours;
    }
    fac.assignedSubjects = workload.assignedSubjects;
    if (workload.assignedCourses) {
      fac.assignedCourses = workload.assignedCourses;
    }
    if (workload.assignedClasses) {
      fac.assignedClasses = workload.assignedClasses;
    }

    if (!fac.activityHistory) fac.activityHistory = [];
    fac.activityHistory.unshift({
      date: new Date().toISOString().split("T")[0],
      event: `Workload reallocated: ${workload.weeklyWorkloadHours} hrs/week across ${workload.assignedSubjects.length} subject(s)`,
      role: "Dean of Academics / Admin",
      adminAction: "WORKLOAD_UPDATED",
    });

    this.persistFaculty();
    return fac;
  }

  public addFacultyActivity(
    facultyId: string,
    activity: { event: string; role: string; date?: string; adminAction?: string; adminActor?: string }
  ): boolean {
    const fac = this.faculty.find((f) => f.id === facultyId);
    if (!fac) return false;
    if (!fac.activityHistory) fac.activityHistory = [];
    fac.activityHistory.unshift({
      date: activity.date || new Date().toISOString().split("T")[0],
      event: activity.event,
      role: activity.role,
      adminAction: activity.adminAction,
      adminActor: activity.adminActor,
    });
    this.persistFaculty();
    return true;
  }

  public getFacultyDashboardStats() {
    const totalFaculty = this.faculty.length;
    const activeFaculty = this.faculty.filter((f) => f.status === "Active").length;
    const onLeaveFaculty = this.faculty.filter((f) => f.status === "On Leave").length;
    const sabbaticalFaculty = this.faculty.filter((f) => f.status === "Sabbatical").length;
    const resignedFaculty = this.faculty.filter((f) => f.status === "Resigned").length;

    const totalWorkloadHours = this.faculty.reduce((sum, f) => sum + (f.weeklyWorkloadHours || 0), 0);
    const avgWorkloadHours = totalFaculty > 0 ? Number((totalWorkloadHours / totalFaculty).toFixed(1)) : 0;

    const departmentStats = this.departments.map((d) => {
      const deptFaculty = this.faculty.filter((f) => f.department === d.name || f.department.includes(d.code));
      const deptStudents = this.students.filter((s) => s.department === d.name || s.department.includes(d.code));
      const activeDeptFaculty = deptFaculty.filter((f) => f.status === "Active").length;
      const deptWorkload = deptFaculty.reduce((acc, f) => acc + (f.weeklyWorkloadHours || 0), 0);
      const avgDeptWorkload = deptFaculty.length > 0 ? Number((deptWorkload / (deptFaculty.length || 1)).toFixed(1)) : 0;
      const sfr = deptFaculty.length > 0 ? (deptStudents.length / deptFaculty.length).toFixed(1) : "N/A";

      return {
        id: d.id,
        code: d.code,
        name: d.name,
        hodName: d.hodName,
        totalFaculty: deptFaculty.length,
        activeFaculty: activeDeptFaculty,
        onLeaveFaculty: deptFaculty.length - activeDeptFaculty,
        totalStudents: deptStudents.length,
        sfr,
        avgWorkload: avgDeptWorkload,
      };
    });

    return {
      totalFaculty,
      activeFaculty,
      onLeaveFaculty,
      sabbaticalFaculty,
      resignedFaculty,
      avgWorkloadHours,
      departmentStats,
    };
  }

  public deleteFaculty(id: string): boolean {
    const initialLen = this.faculty.length;
    this.faculty = this.faculty.filter((f) => f.id !== id);
    if (this.faculty.length !== initialLen) {
      this.persistFaculty();
      this.buildVerificationTokens();
      this.updateDepartmentCounts();
      return true;
    }
    return false;
  }

  public bulkUpdateFaculty(ids: string[], updates: Partial<FacultyMasterRecord>): number {
    let count = 0;
    this.faculty = this.faculty.map((f) => {
      if (ids.includes(f.id)) {
        count++;
        return { ...f, ...updates };
      }
      return f;
    });
    if (count > 0) {
      this.persistFaculty();
      this.buildVerificationTokens();
      this.updateDepartmentCounts();
    }
    return count;
  }

  // ============================================================================
  // DEPARTMENTS MANAGEMENT
  // ============================================================================
  public getDepartments(): DepartmentMasterRecord[] {
    return [...this.departments];
  }

  public getDepartmentByCode(code: string): DepartmentMasterRecord | undefined {
    return this.departments.find((d) => d.code.toLowerCase() === code.toLowerCase());
  }

  public updateDepartment(id: string, updates: Partial<DepartmentMasterRecord>): DepartmentMasterRecord | null {
    const idx = this.departments.findIndex((d) => d.id === id || d.code === id);
    if (idx === -1) return null;
    this.departments[idx] = { ...this.departments[idx], ...updates };
    safeSetItem(STORAGE_KEYS.DEPARTMENTS, JSON.stringify(this.departments));
    return this.departments[idx];
  }

  public addDepartment(dept: Omit<DepartmentMasterRecord, "id">): DepartmentMasterRecord {
    const newDept: DepartmentMasterRecord = {
      ...dept,
      id: `dept-${dept.code.toLowerCase()}`,
    };
    this.departments.push(newDept);
    safeSetItem(STORAGE_KEYS.DEPARTMENTS, JSON.stringify(this.departments));
    return newDept;
  }

  private updateDepartmentCounts() {
    this.departments = this.departments.map((d) => {
      const studentCount = this.students.filter((s) => s.department === d.name || s.department.includes(d.code)).length;
      const facultyCount = this.faculty.filter((f) => f.department === d.name || f.department.includes(d.code)).length;
      return {
        ...d,
        totalStudents: studentCount,
        totalFaculty: facultyCount,
      };
    });
    safeSetItem(STORAGE_KEYS.DEPARTMENTS, JSON.stringify(this.departments));
  }

  // ============================================================================
  // DASHBOARD STATISTICS
  // ============================================================================
  public getIdentityDashboardStats() {
    const totalStudents = this.students.length;
    const totalFaculty = this.faculty.length;
    const totalDepartments = this.departments.length;

    const activeStudents = this.students.filter((s) => s.status === "Active").length;
    const inactiveStudents = totalStudents - activeStudents;

    const activeFaculty = this.faculty.filter((f) => f.status === "Active").length;
    const inactiveFaculty = totalFaculty - activeFaculty;

    const overallRatio = (totalStudents / (totalFaculty || 1)).toFixed(2);

    // Distribution by Department
    const studentsByDepartment = this.departments.map((d) => ({
      code: d.code,
      name: d.name,
      students: this.students.filter((s) => s.department === d.name || s.department.includes(d.code)).length,
      faculty: this.faculty.filter((f) => f.department === d.name || f.department.includes(d.code)).length,
      ratio: (
        this.students.filter((s) => s.department === d.name || s.department.includes(d.code)).length /
        (this.faculty.filter((f) => f.department === d.name || f.department.includes(d.code)).length || 1)
      ).toFixed(2),
    }));

    // Students by Semester
    const studentsBySemester = [1, 2, 3, 4, 5, 6, 7, 8].map((sem) => ({
      semester: `Sem ${sem}`,
      count: this.students.filter((s) => s.semester === sem).length,
    }));

    // Faculty by Designation
    const facultyByDesignation = [
      "Professor",
      "Associate Professor",
      "Assistant Professor",
      "HOD",
      "Dean",
      "Lab Instructor",
      "Adjunct Faculty",
    ].map((desig) => ({
      designation: desig,
      count: this.faculty.filter((f) => f.designation === desig).length,
    }));

    return {
      totalStudents,
      totalFaculty,
      totalDepartments,
      activeStudents,
      inactiveStudents,
      activeFaculty,
      inactiveFaculty,
      overallRatio,
      studentsByDepartment,
      studentsBySemester,
      facultyByDesignation,
    };
  }

  // ============================================================================
  // DIGITAL ID CARDS & QR VERIFICATION
  // ============================================================================
  public verifyIdentityCard(tokenOrId: string): IdCardVerificationToken | null {
    // Check by ID or token string
    if (this.verificationTokens.has(tokenOrId)) {
      return this.verificationTokens.get(tokenOrId)!;
    }

    for (const item of this.verificationTokens.values()) {
      if (item.token === tokenOrId || item.entityId === tokenOrId) {
        return item;
      }
    }

    return null;
  }

  public renewIdentityCard(entityId: string): IdCardVerificationToken | null {
    const existing = this.verificationTokens.get(entityId);
    if (!existing) return null;

    const renewed: IdCardVerificationToken = {
      ...existing,
      expiryDate: "30-JUN-2028",
      status: "Active",
      isValid: true,
    };
    this.verificationTokens.set(entityId, renewed);
    return renewed;
  }

  public replaceLostCard(entityId: string): IdCardVerificationToken | null {
    const existing = this.verificationTokens.get(entityId);
    if (!existing) return null;

    const newToken = `${existing.entityType === "student" ? "SC" : "FAC"}-SEC-${entityId}-REP${Date.now().toString().slice(-4)}`;
    const replaced: IdCardVerificationToken = {
      ...existing,
      token: newToken,
      issuedDate: new Date().toISOString().split("T")[0],
      status: "Active",
      isValid: true,
    };
    this.verificationTokens.set(entityId, replaced);
    return replaced;
  }

  // Helper persistence
  private persistStudents() {
    try {
      safeSetItem(STORAGE_KEYS.STUDENTS, JSON.stringify(this.students.slice(0, 500)));
    } catch (e) {
      console.warn("Storage quota warning on students:", e);
    }
  }

  private persistFaculty() {
    try {
      safeSetItem(STORAGE_KEYS.FACULTY, JSON.stringify(this.faculty));
    } catch (e) {
      console.warn("Storage quota warning on faculty; storing most recent records:", e);
      try {
        safeSetItem(STORAGE_KEYS.FACULTY, JSON.stringify(this.faculty.slice(0, 750)));
      } catch (err2) {
        console.warn("Could not save faculty to storage:", err2);
      }
    }
    this.notifyListeners();
  }
}

export const identityRegistryService = new IdentityRegistryService();
