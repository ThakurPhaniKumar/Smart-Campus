import {
  LayoutDashboard,
  CalendarCheck,
  Calendar,
  BookOpen,
  Bell,
  Megaphone,
  CreditCard,
  Library,
  GraduationCap,
  Award,
  Users,
  Briefcase,
  User,
  Settings,
  HelpCircle,
  FolderOpen,
  ShieldAlert,
  ClipboardList,
  Upload,
  UserCheck,
  Building2,
  Bot,
  FileText,
  ShieldCheck,
  Globe,
  Shield,
  Activity,
  Database,
  Layers,
  Wrench,
  CheckCircle,
  Clock,
  Sparkles,
} from "lucide-react";
import type { TabId, Role } from "../../types";
import type { NavCategoryConfig, NavItemConfig, BreadcrumbItem } from "./types";
import { adminErpService } from "../../services/adminErpService.ts";
import { adminAdvancedErpService } from "../../services/adminAdvancedErpService.ts";

// ============================================================================
// ADMIN CATEGORIES
// ============================================================================
export const ADMIN_NAV_CATEGORIES: NavCategoryConfig[] = [
  {
    id: "admin_overview",
    name: "Overview",
    description: "Executive mission control and conversational intelligence",
    items: [
      {
        id: "admin_dashboard",
        label: "Executive Dashboard",
        icon: LayoutDashboard,
        description: "12 master KPIs, vital telemetry, and customizable widgets",
        category: "Overview",
        shortcut: "G D",
      },
      {
        id: "admin_ai",
        label: "AI Campus Assistant",
        icon: Bot,
        description: "Executive conversational intelligence engine with ERP introspection",
        category: "Overview",
        customBadge: "AI",
        badgeColor: "cyan",
        shortcut: "G A",
      },
    ],
  },
  {
    id: "admin_univ_mgmt",
    name: "University Management",
    description: "Student master register, staff HR, admissions & statutory governance",
    items: [
      {
        id: "admin_students",
        label: "Student Master Registry",
        icon: Users,
        description: "Enrolment master, 360 profiles, standing & CSV tools",
        category: "University Management",
        badgeType: "custom",
        customBadge: "1.5k",
        badgeColor: "emerald",
      },
      {
        id: "admin_faculty",
        label: "Faculty & Staff HR",
        icon: UserCheck,
        description: "Faculty directory, cabin assignments, workload & leave governance",
        category: "University Management",
        badgeType: "custom",
        customBadge: "1.0k",
        badgeColor: "cyan",
      },
      {
        id: "admin_admissions",
        label: "Admissions Pipeline",
        icon: GraduationCap,
        description: "5-stage intake pipeline, document checks & 1-click enroll",
        category: "University Management",
        badgeType: "custom",
        customBadge: "Intake",
        badgeColor: "cyan",
      },
      {
        id: "admin_univ_admin",
        label: "Governance & NAAC",
        icon: Award,
        description: "Accreditation criteria, statutory bylaws, certificates & alumni",
        category: "University Management",
        badgeType: "custom",
        customBadge: "NAAC",
        badgeColor: "purple",
      },
    ],
  },
  {
    id: "admin_academic_ops",
    name: "Academic Operations",
    description: "Curriculum architecture, timetable scheduling & examination gradebooks",
    items: [
      {
        id: "admin_academics",
        label: "Departments & Curriculum",
        icon: Building2,
        description: "Academic departments, degree programs & institutional calendar",
        category: "Academic Operations",
      },
      {
        id: "admin_advanced_academics",
        label: "Advanced Academic Ops",
        icon: GraduationCap,
        description: "Registration windows, add/drop, degree credit audit & question bank",
        category: "Academic Operations",
        badgeType: "custom",
        customBadge: "Ops",
        badgeColor: "cyan",
      },
      {
        id: "admin_attendance",
        label: "Attendance & Deficits",
        icon: CalendarCheck,
        description: "Statutory compliance (<75%), recovery tracker & warning letters",
        category: "Academic Operations",
        badgeType: "deficit",
      },
      {
        id: "admin_timetable",
        label: "Academic Timetable Pro",
        icon: Calendar,
        description: "Master schedule matrices, clash detection & room allocations",
        category: "Academic Operations",
        badgeType: "custom",
        customBadge: "Pro",
        badgeColor: "purple",
      },
      {
        id: "admin_examinations",
        label: "Examinations & Grading",
        icon: ClipboardList,
        description: "CIE & SEE marks entry, UGC 10-point gradebook & results publishing",
        category: "Academic Operations",
      },
      {
        id: "admin_calendar",
        label: "Master Academic Calendar",
        icon: Calendar,
        description: "Institutional master schedule, exam windows, university fests & holidays",
        category: "Academic Operations",
        badgeType: "custom",
        customBadge: "2026-27",
        badgeColor: "emerald",
      },
    ],
  },
  {
    id: "admin_campus_ops_cat",
    name: "Campus Operations",
    description: "Physical facilities, fleet transport, inventory & utility meters",
    items: [
      {
        id: "admin_campus_services",
        label: "Campus Infrastructure",
        icon: Building2,
        description: "Hostel occupancy, transport buses & maintenance work orders",
        category: "Campus Operations",
      },
      {
        id: "admin_campus_ops",
        label: "Operations & Logistics",
        icon: Wrench,
        description: "Visitor badges, gate passes, asset serials & power/water meters",
        category: "Campus Operations",
        badgeType: "custom",
        customBadge: "Fleet",
        badgeColor: "amber",
      },
      {
        id: "admin_student_lifecycle",
        label: "Lifecycle & Mentoring",
        icon: Users,
        description: "Student risk monitoring, counseling appointments & no-dues console",
        category: "Campus Operations",
        badgeType: "custom",
        customBadge: "Risk",
        badgeColor: "rose",
      },
    ],
  },
  {
    id: "admin_finance_admin",
    name: "Finance & Administration",
    description: "Tuition structures, bursar ledger, receipts & central workflows",
    items: [
      {
        id: "admin_fees",
        label: "Fees & Financial Ledger",
        icon: CreditCard,
        description: "Fee structures, student accounts, offline receipts & collections",
        category: "Finance & Administration",
      },
      {
        id: "admin_workflows",
        label: "Approval Workflows",
        icon: Layers,
        description: "Multi-tier institutional authorizations, delegations & escalation",
        category: "Finance & Administration",
        badgeType: "approvals",
      },
    ],
  },
  {
    id: "admin_communication",
    name: "Communication",
    description: "Campus broadcast circulars, grievance redressal & assignments",
    items: [
      {
        id: "admin_communications",
        label: "Circulars & Grievances",
        icon: Megaphone,
        description: "Targeted audience circulars, push notifications & student tickets",
        category: "Communication",
      },
      {
        id: "admin_assignments",
        label: "Assignment Management",
        icon: BookOpen,
        description: "EduAssign Pro · Coursework creation & institutional submission records",
        category: "Communication",
        badgeType: "custom",
        customBadge: "EduAssign",
        badgeColor: "emerald",
      },
    ],
  },
  {
    id: "admin_analytics_cat",
    name: "Analytics & Intelligence",
    description: "Institutional regulatory statements & data exports",
    items: [
      {
        id: "admin_reports",
        label: "Reports & Analytics",
        icon: FileText,
        description: "AICTE/NAAC/NIRF regulatory audits, CSV downloads & print memo",
        category: "Analytics & Intelligence",
        badgeType: "custom",
        customBadge: "Audit",
        badgeColor: "emerald",
      },
      {
        id: "admin_data_center",
        label: "Data Center & Backup",
        icon: Database,
        description: "Bulk data migration, CSV templates, retention & point-in-time backup",
        category: "Analytics & Intelligence",
      },
      {
        id: "admin_files",
        label: "File Storage & Attachments",
        icon: FolderOpen,
        description: "IndexedDB persistent store, storage quotas, file versions & audit",
        category: "Analytics & Intelligence",
        badgeType: "custom",
        customBadge: "Store",
        badgeColor: "emerald",
      },
    ],
  },
  {
    id: "admin_sec_settings",
    name: "Security & Settings",
    description: "Security Operations Center, 2FA, API integrations & RBAC",
    items: [
      {
        id: "admin_security",
        label: "Security & SOC",
        icon: Shield,
        description: "Active user sessions, device revocation, threat radar & 2FA policy",
        category: "Security & Settings",
        badgeType: "custom",
        customBadge: "2FA",
        badgeColor: "emerald",
      },
      {
        id: "admin_integrations",
        label: "Integration Center",
        icon: Globe,
        description: "Razorpay, Twilio, SendGrid, ZKTeco Biometrics & DigiLocker ABC",
        category: "Security & Settings",
        badgeType: "custom",
        customBadge: "API",
        badgeColor: "cyan",
      },
      {
        id: "admin_system_health",
        label: "System Telemetry",
        icon: Activity,
        description: "Uptime 99.98%, connection pool, API latency & compute telemetry",
        category: "Security & Settings",
        badgeType: "custom",
        customBadge: "99.9%",
        badgeColor: "emerald",
      },
      {
        id: "admin_users",
        label: "User Role Governance",
        icon: Users,
        description: "RBAC security permissions and staff credentials master",
        category: "Security & Settings",
        badgeType: "custom",
        customBadge: "RBAC",
        badgeColor: "purple",
      },
      {
        id: "admin_audit",
        label: "Security & Audit Logs",
        icon: ShieldCheck,
        description: "Tamper-evident logs of administrative actions & JSON details",
        category: "Security & Settings",
      },
      {
        id: "admin_settings",
        label: "System Settings",
        icon: Settings,
        description: "University branding, grading scale & academic thresholds",
        category: "Security & Settings",
      },
      {
        id: "admin_profile",
        label: "Admin Profile",
        icon: User,
        description: "Manage executive credentials and security settings",
        category: "Security & Settings",
      },
    ],
  },
];

// ============================================================================
// FACULTY CATEGORIES
// ============================================================================
export const FACULTY_NAV_CATEGORIES: NavCategoryConfig[] = [
  {
    id: "fac_overview",
    name: "Overview",
    description: "Faculty teaching mission control and performance",
    items: [
      {
        id: "faculty_dashboard",
        label: "Faculty Dashboard",
        icon: LayoutDashboard,
        description: "Teaching overview, upcoming classes, and quick actions",
        category: "Overview",
      },
      {
        id: "faculty_performance",
        label: "Teaching Analytics",
        icon: ClipboardList,
        description: "Student feedback scores, pass percentages, and subject metrics",
        category: "Overview",
      },
      {
        id: "ai_assistant",
        label: "AI Teaching Assistant",
        icon: Sparkles,
        description: "Submission analytics, syllabus coverage & quiz generation",
        category: "Overview",
        customBadge: "AI",
        badgeColor: "emerald",
      },
    ],
  },
  {
    id: "fac_teaching",
    name: "Teaching",
    description: "Class timetable, student attendance logs & enrolled courses",
    items: [
      {
        id: "faculty_timetable",
        label: "Teaching Timetable",
        icon: Calendar,
        description: "Weekly class schedule, classroom allocations & laboratory hours",
        category: "Teaching",
        badgeType: "custom",
        customBadge: "Pro",
        badgeColor: "purple",
      },
      {
        id: "faculty_mark_attendance",
        label: "Mark Attendance",
        icon: CalendarCheck,
        description: "Subject-wise student attendance entry and absent rosters",
        category: "Teaching",
        badgeType: "custom",
        customBadge: "Live",
        badgeColor: "emerald",
      },
      {
        id: "faculty_courses",
        label: "Assigned Courses",
        icon: GraduationCap,
        description: "Current enrolled subjects, student lists & course syllabus",
        category: "Teaching",
      },
    ],
  },
  {
    id: "fac_academic_work",
    name: "Academic Work",
    description: "Examinations, continuous evaluation & gradebooks",
    items: [
      {
        id: "faculty_grades",
        label: "Course Gradebook & Marks",
        icon: Award,
        description: "CIE continuous internal evaluation (40M) & SEE marks entry",
        category: "Academic Work",
        badgeType: "custom",
        customBadge: "UniPortal",
        badgeColor: "cyan",
      },
      {
        id: "faculty_exams",
        label: "Examinations & Marks",
        icon: ClipboardList,
        description: "Midterm exams, invigilation duties, and lab evaluation",
        category: "Academic Work",
      },
      {
        id: "faculty_assignments",
        label: "Assignment Management",
        icon: BookOpen,
        description: "EduAssign Pro · Create homework, evaluate submissions & assign marks",
        category: "Academic Work",
        badgeType: "custom",
        customBadge: "EduAssign",
        badgeColor: "emerald",
      },
      {
        id: "faculty_controls",
        label: "Feature Controls",
        icon: ShieldAlert,
        description: "Toggle student-facing features across the campus portal",
        category: "Academic Work",
      },
    ],
  },
  {
    id: "fac_learning_res",
    name: "Learning Resources",
    description: "Study materials, unit slides & digital library OPAC",
    items: [
      {
        id: "faculty_study_materials",
        label: "Notes & Question Bank",
        icon: Upload,
        description: "Upload lecture slides, unit notes, and maintain question bank",
        category: "Learning Resources",
      },
      {
        id: "library",
        label: "Central Library Desk",
        icon: Library,
        description: "UniPortal ERP · Library book circulation, digital journals & OPAC",
        category: "Learning Resources",
        badgeType: "custom",
        customBadge: "OPAC",
        badgeColor: "cyan",
      },
    ],
  },
  {
    id: "fac_student_support",
    name: "Student Support",
    description: "Mentee counseling, career placement verification",
    items: [
      {
        id: "faculty_mentorship",
        label: "Student Mentees",
        icon: Users,
        description: "1-on-1 student mentoring records, counseling logs & action plans",
        category: "Student Support",
      },
      {
        id: "faculty_placements",
        label: "Placement Verification",
        icon: Briefcase,
        description: "Verify candidate eligibility for active company recruitment drives",
        category: "Student Support",
      },
    ],
  },
  {
    id: "fac_professional",
    name: "Professional",
    description: "Research grants, leave applications & calendar",
    items: [
      {
        id: "faculty_research",
        label: "Research & Grants",
        icon: Award,
        description: "Publications, citations, conference presentations & research funding",
        category: "Professional",
      },
      {
        id: "faculty_leave",
        label: "Leave & Payroll",
        icon: CreditCard,
        description: "Apply for casual/on-duty leave and review salary slips",
        category: "Professional",
      },
      {
        id: "faculty_messages",
        label: "Messages & Channels",
        icon: Bell,
        description: "Inter-departmental messaging and administrative notifications",
        category: "Professional",
      },
      {
        id: "faculty_calendar",
        label: "Academic Calendar",
        icon: Calendar,
        description: "Instructional days, exam schedules, fests & holidays",
        category: "Professional",
      },
    ],
  },
  {
    id: "fac_settings",
    name: "Settings",
    description: "Profile management and system preferences",
    items: [
      {
        id: "faculty_settings",
        label: "Settings",
        icon: Settings,
        description: "Portal notification preferences and account security",
        category: "Settings",
      },
      {
        id: "faculty_help",
        label: "Help & Support",
        icon: HelpCircle,
        description: "ERP user guides, FAQs, and IT support ticket submission",
        category: "Settings",
      },
      {
        id: "faculty_profile",
        label: "My Profile",
        icon: User,
        description: "Faculty professional details, cabin location, and designations",
        category: "Settings",
      },
    ],
  },
];

// ============================================================================
// STUDENT CATEGORIES
// ============================================================================
export const STUDENT_NAV_CATEGORIES: NavCategoryConfig[] = [
  {
    id: "stu_overview",
    name: "Overview",
    description: "Your daily campus dashboard and alert stream",
    items: [
      {
        id: "overview",
        label: "Campus Overview",
        icon: LayoutDashboard,
        description: "Your academic day, schedule preview, and live alerts",
        category: "Overview",
      },
      {
        id: "notifications",
        label: "Notifications Tray",
        icon: Bell,
        description: "Important academic deadlines, notices, and exam schedules",
        category: "Overview",
      },
      {
        id: "ai_assistant",
        label: "AI Campus Assistant",
        icon: Sparkles,
        description: "Intelligent academic helper, lecture summaries & exam prep",
        category: "Overview",
        customBadge: "AI",
        badgeColor: "emerald",
      },
    ],
  },
  {
    id: "stu_academics",
    name: "My Academics",
    description: "Subject attendance, weekly schedule, curriculum & syllabus",
    items: [
      {
        id: "attendance",
        label: "Attendance Tracker",
        icon: CalendarCheck,
        description: "Subject-wise & aggregate attendance percentage with <75% deficit alerts",
        category: "My Academics",
        badgeType: "custom",
        customBadge: "Live",
        badgeColor: "emerald",
      },
      {
        id: "timetable",
        label: "My Timetable",
        icon: Calendar,
        description: "Weekly Monday-Saturday schedule with classrooms and faculty names",
        category: "My Academics",
        badgeType: "custom",
        customBadge: "Pro",
        badgeColor: "purple",
      },
      {
        id: "courses",
        label: "Course Curriculum",
        icon: GraduationCap,
        description: "Current semester enrolled subjects, syllabus units & credits",
        category: "My Academics",
      },
      {
        id: "grades_performance",
        label: "Gradebook & SGPA/CGPA",
        icon: Award,
        description: "Credit-weighted semester grades, CIE (40M) breakdowns & simulator",
        category: "My Academics",
        badgeType: "custom",
        customBadge: "UniPortal",
        badgeColor: "cyan",
      },
      {
        id: "academics_syllabus",
        label: "Lecture Notes & Syllabus",
        icon: FolderOpen,
        description: "Course syllabus (Units I-V) and faculty uploaded study materials",
        category: "My Academics",
      },
    ],
  },
  {
    id: "stu_learning",
    name: "Learning",
    description: "Assignments submission workspace & Central Library",
    items: [
      {
        id: "assignments",
        label: "Assignment Management",
        icon: BookOpen,
        description: "EduAssign Pro · Homework submissions, status tracking & deadlines",
        category: "Learning",
        badgeType: "custom",
        customBadge: "EduAssign",
        badgeColor: "emerald",
      },
      {
        id: "library",
        label: "Library Services",
        icon: Library,
        description: "Book searches, RFID borrow loans, overdue fines & digital resources",
        category: "Learning",
        badgeType: "custom",
        customBadge: "OPAC",
        badgeColor: "cyan",
      },
    ],
  },
  {
    id: "stu_finance",
    name: "Results & Finance",
    description: "Bursar fee ledger, payment receipts & financial clearance",
    items: [
      {
        id: "fees",
        label: "Fee Ledger & Payments",
        icon: CreditCard,
        description: "Tuition breakdowns, online payments, receipts & balance status",
        category: "Results & Finance",
      },
    ],
  },
  {
    id: "stu_campus_life",
    name: "Campus Life",
    description: "Corporate placement drives & mentorship guidance",
    items: [
      {
        id: "placements",
        label: "Campus Placements",
        icon: Briefcase,
        description: "Active company recruitment drives, eligibility & application tracker",
        category: "Campus Life",
        badgeType: "custom",
        customBadge: "Drives",
        badgeColor: "cyan",
      },
      {
        id: "mentorship",
        label: "Mentorship & Guidance",
        icon: Users,
        description: "Assigned faculty mentor, 1-on-1 appointment booking & counseling",
        category: "Campus Life",
      },
    ],
  },
  {
    id: "stu_comms",
    name: "Communication",
    description: "Official campus circulars and announcements",
    items: [
      {
        id: "announcements",
        label: "Campus Circulars",
        icon: Megaphone,
        description: "Official university circulars, academic notices, and holiday alerts",
        category: "Communication",
      },
    ],
  },
  {
    id: "stu_account",
    name: "My Account",
    description: "Comprehensive student profile & registration file",
    items: [
      {
        id: "profile",
        label: "Student Profile & Exams",
        icon: User,
        description: "EduPortal · Registration records, parent contact, entrance exam scores",
        category: "My Account",
        badgeType: "custom",
        customBadge: "EduPortal",
        badgeColor: "purple",
      },
    ],
  },
];

// Helper to look up navigation categories by role
export function getNavCategoriesForRole(role: Role): NavCategoryConfig[] {
  if (role === "admin") return ADMIN_NAV_CATEGORIES;
  if (role === "faculty") return FACULTY_NAV_CATEGORIES;
  return STUDENT_NAV_CATEGORIES;
}

// Helper to flatten items
export function getAllNavItemsForRole(role: Role): NavItemConfig[] {
  const categories = getNavCategoriesForRole(role);
  return categories.flatMap((c) => c.items);
}

// Dynamic badge calculator using live ERP data
export function getDynamicBadgeValue(item: NavItemConfig, role: Role): { label: string; color: string } | null {
  if (role === "admin") {
    if (item.badgeType === "deficit") {
      const deficits = adminErpService.getAttendanceDeficitStudents();
      if (deficits.length > 0) {
        return { label: `<75% (${deficits.length})`, color: "rose" };
      }
    }
    if (item.badgeType === "approvals") {
      const workflows = adminAdvancedErpService.getWorkflowItems().filter((w) => w.status === "Pending");
      if (workflows.length > 0) {
        return { label: `${workflows.length} Pending`, color: "amber" };
      }
    }
    if (item.badgeType === "leaves") {
      const leaves = adminErpService.getLeaves().filter((l) => l.status === "Pending");
      if (leaves.length > 0) {
        return { label: `${leaves.length} New`, color: "purple" };
      }
    }
  }

  if (item.customBadge) {
    return { label: item.customBadge, color: item.badgeColor || "cyan" };
  }

  return null;
}

// Breadcrumb builder
export function getBreadcrumbTrail(tabId: TabId, role: Role): BreadcrumbItem[] {
  const portalName = role === "admin" ? "Administration" : role === "faculty" ? "Faculty / Mentor ERP" : "Student Portal";
  const categories = getNavCategoriesForRole(role);

  for (const cat of categories) {
    const item = cat.items.find((i) => i.id === tabId);
    if (item) {
      return [
        { label: portalName },
        { label: cat.name, isCategory: true },
        { label: item.label, tabId: item.id },
      ];
    }
  }

  return [{ label: portalName }, { label: "Overview", tabId: "overview" }];
}

// Role-based Access Control Authorization Guard
export function isTabAuthorizedForRole(tabId: TabId, role: Role): boolean {
  if (role === "admin") return true; // Administrator has institutional oversight

  if (role === "student") {
    // Strictly prevent student from viewing admin or faculty modules
    if (tabId.startsWith("admin_")) return false;
    if (tabId.startsWith("faculty_")) return false;
    if (tabId === "assignment_management") return false;
    return true;
  }

  if (role === "faculty") {
    // Strictly prevent faculty from viewing administrative governance modules
    if (tabId.startsWith("admin_")) return false;
    if (tabId === "assignment_management") return false;
    return true;
  }

  return false;
}
