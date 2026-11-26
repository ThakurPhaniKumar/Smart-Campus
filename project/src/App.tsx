import { useState, useEffect } from "react";
import { ShieldAlert } from "lucide-react";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { DataProvider, useData } from "@/context/DataContext";
import { ToastProvider, useToast } from "@/context/ToastContext";
import { ModalProvider } from "@/context/ModalContext";
import { AuthScreen } from "@/components/AuthScreen";
import { Sidebar, Header } from "@/components/Sidebar";
import { ModalContainer } from "@/components/ModalContainer";
import type { TabId } from "@/types";
import { isTabAuthorizedForRole } from "@/components/navigation/navConfig";
import { FileStorageAnalyticsDesk } from "@/components/admin/files/FileStorageAnalyticsDesk";
import { SmartContextMenuProvider } from "@/components/contextmenu/SmartContextMenu";

// Student Views
import { StudentAttendance } from "@/components/views/StudentAttendance";
import { StudentAssignments } from "@/components/views/StudentAssignments";
import { StudentAcademics } from "@/components/views/StudentAcademics";
import { StudentGrades } from "@/components/views/StudentGrades";
import { StudentMentorship } from "@/components/views/StudentMentorship";
import { StudentPlacements } from "@/components/views/StudentPlacements";
import { FeesPaymentSystem } from "@/components/views/FeesPaymentSystem";
import { LibraryView } from "@/components/views/LibraryView";
import { CoursesView } from "@/components/views/CoursesView";
import { NotificationsView } from "@/components/views/NotificationsView";
import { AnnouncementsView } from "@/components/views/AnnouncementsView";
import { AcademicTimetablePro } from "@/components/timetable/AcademicTimetablePro";

// Faculty Views
import { FacultyDashboard } from "@/components/views/FacultyDashboard";
import { FacultyCourses } from "@/components/views/FacultyCourses";
import { FacultyExaminations } from "@/components/views/FacultyExaminations";
import { FacultyStudyMaterials } from "@/components/views/FacultyStudyMaterials";
import { FacultyPerformanceAnalytics } from "@/components/views/FacultyPerformanceAnalytics";
import { FacultyLeavePayroll } from "@/components/views/FacultyLeavePayroll";
import { FacultyResearch } from "@/components/views/FacultyResearch";
import { FacultyMessages, FacultyCalendar, FacultyHelpSupport, FacultySettings } from "@/components/views/FacultyMessagesSettings";
import { FacultySelfAttendance } from "@/components/views/FacultySelfAttendance";
import { FacultyMarkAttendance } from "@/components/views/FacultyMarkAttendance";
import { FacultyAssignments } from "@/components/views/FacultyAssignments";
import { FacultyUploadMaterials } from "@/components/views/FacultyUploadMaterials";
import { FacultyGrades } from "@/components/views/FacultyGrades";
import { FacultyMentees } from "@/components/views/FacultyMentees";
import { FacultyPlacements } from "@/components/views/FacultyPlacements";

// Admin Views
import { AdminDashboard } from "@/components/views/AdminDashboard";
import { AdminUsersManagement } from "@/components/views/AdminUsersManagement";
import { AdminSettingsView } from "@/components/views/AdminSettingsView";
import { AdminStudentDesk } from "@/components/admin/AdminStudentDesk";
import { AdminFacultyDesk } from "@/components/admin/AdminFacultyDesk";
import { AdminAcademicDesk } from "@/components/admin/AdminAcademicDesk";
import { AdminAttendanceDesk } from "@/components/admin/AdminAttendanceDesk";
import { AdminExaminationsDesk } from "@/components/admin/AdminExaminationsDesk";
import { AdminFeesFinanceDesk } from "@/components/admin/AdminFeesFinanceDesk";
import { AdminCampusServicesDesk } from "@/components/admin/AdminCampusServicesDesk";
import { AdminCommunicationsDesk } from "@/components/admin/AdminCommunicationsDesk";
import { AdminAdmissionsDesk } from "@/components/admin/AdminAdmissionsDesk";
import { AdminReportsDesk } from "@/components/admin/AdminReportsDesk";
import { AdminAIAssistantDesk } from "@/components/admin/AdminAIAssistantDesk";
import { AdminAuditLogsDesk } from "@/components/admin/AdminAuditLogsDesk";
import { AdminUnivGovernanceDesk } from "@/components/admin/AdminUnivGovernanceDesk";
import { AdminAdvancedAcademicsDesk } from "@/components/admin/AdminAdvancedAcademicsDesk";
import { AdminCampusOperationsDesk } from "@/components/admin/AdminCampusOperationsDesk";
import { AdminStudentLifecycleDesk } from "@/components/admin/AdminStudentLifecycleDesk";
import { AdminMentorAllocationDesk } from "@/components/admin/AdminMentorAllocationDesk";
import { AdminAssignmentDesk } from "@/components/admin/AdminAssignmentDesk";
import { AdminWorkflowEngineDesk } from "@/components/admin/AdminWorkflowEngineDesk";
import { AdminDataCenterDesk } from "@/components/admin/AdminDataCenterDesk";
import { AdminIntegrationsDesk } from "@/components/admin/AdminIntegrationsDesk";
import { AdminSecurityOperationsDesk } from "@/components/admin/AdminSecurityOperationsDesk";
import { AdminSystemHealthDesk } from "@/components/admin/AdminSystemHealthDesk";
import { InteractiveAcademicCalendar } from "@/components/calendar/InteractiveAcademicCalendar";

// Shared Views
import { ProfileView } from "@/components/views/ProfileView";
import { CampusOverview } from "@/components/views/CampusViews";
import { FacultyPortalControls } from "@/components/views/FacultyPortalControls";
import { FeatureControlsProvider } from "@/context/FeatureControlsContext";
import { AIChatBot } from "@/components/AIChatBot";
import { AICampusAssistantView } from "@/components/ai/AICampusAssistantView";

const TAB_META: Record<TabId, { title: string; subtitle: string }> = {
  // Student tabs
  overview: { title: "Campus Overview", subtitle: "Your academic day, key actions, and campus updates at a glance" },
  attendance: { title: "Attendance Management (Student)", subtitle: "Daily subject-wise & overall % tracking with deficit alerts (<75%)" },
  timetable: { title: "My Timetable", subtitle: "Your classes, rooms, faculty, and upcoming academic schedule" },
  assignments: { title: "Assignment Management", subtitle: "EduAssign Pro · Coursework submissions, grading desk, course directory & study checklist" },
  notifications: { title: "Notifications", subtitle: "Important academic, administrative, and campus alerts" },
  announcements: { title: "Campus Announcements", subtitle: "Stay current with university news and upcoming events" },
  fees: { title: "Fees & Payments", subtitle: "Review your fee ledger, payment status, and receipts" },
  library: { title: "Central Library & Digital Resource Management", subtitle: "UniPortal ERP · OPAC catalog search, book circulation, RFID loan pass, overdue fines & study pods" },
  courses: { title: "Course Information", subtitle: "Current semester subjects, faculty, credits, and course resources" },
  academics_syllabus: { title: "Academics, Syllabus & Lecture Notes (Student)", subtitle: "Access enrolled subject syllabus (Units I-V) and faculty materials" },
  grades_performance: { title: "Grades, SGPA/CGPA & Internal Breakdowns", subtitle: "UniPortal ERP · Credit-weighted semester grade points, continuous internal evaluation (40M) & What-If simulator" },
  mentorship: { title: "Mentorship System & 1-on-1 Guidance (Student)", subtitle: "View assigned mentor, schedule counseling appointments, and review action items" },
  placements: { title: "Campus Placement Drives & Master Resume (Student)", subtitle: "Browse active company drives, check eligibility, upload ATS resume & apply" },
  profile: { title: "Student Profile & Entrance Exam Portal", subtitle: "EduPortal · Comprehensive registration file, academic qualifications, entrance exams & emergency pass" },
  ai_assistant: { title: "AI Campus Assistant", subtitle: "Intelligent campus conversational assistant, grounded records intelligence, unified search & document analysis" },
  // Faculty tabs
  faculty_dashboard: { title: "Faculty Dashboard", subtitle: "Welcome to your faculty management portal with quick stats and actions" },
  faculty_profile: { title: "My Profile", subtitle: "Update your professional information and contact details" },
  faculty_courses: { title: "My Courses", subtitle: "Manage courses, sections, students, and course materials" },
  faculty_timetable: { title: "Teaching Timetable", subtitle: "View your class schedule, rooms, and teaching assignments" },
  faculty_attendance: { title: "Faculty Attendance & Logs", subtitle: "View your attendance records and on-duty logs" },
  faculty_mark_attendance: { title: "Mark Attendance", subtitle: "Mark student attendance for your assigned classes" },
  faculty_assignments: { title: "Assignment Management", subtitle: "EduAssign Pro · Coursework creation, evaluation desk & submissions roster" },
  faculty_exams: { title: "Examinations & Marks", subtitle: "Conduct exams, enter marks, and publish results" },
  faculty_study_materials: { title: "Study Materials & Question Bank", subtitle: "Upload lecture notes, assignments, and maintain question bank" },
  faculty_question_bank: { title: "Question Bank", subtitle: "Create and manage question bank for assessments" },
  faculty_performance: { title: "Performance Analytics", subtitle: "Track teaching effectiveness and student performance metrics" },
  faculty_research: { title: "Research & Publications", subtitle: "Manage research projects, publications, and collaborations" },
  faculty_messages: { title: "Messages & Communication", subtitle: "Chat with colleagues, students, and administration" },
  faculty_mentorship: { title: "Mentorship", subtitle: "Manage mentees and counseling logs" },
  faculty_calendar: { title: "Academic Calendar", subtitle: "View classes, exams, and important dates" },
  faculty_leave: { title: "Leave & Payroll", subtitle: "Apply for leave and view salary information" },
  faculty_documents: { title: "Documents", subtitle: "Access and request certificates and documents" },
  faculty_help: { title: "Help & Support", subtitle: "Get assistance with ERP system usage" },
  faculty_settings: { title: "Settings & Preferences", subtitle: "Customize your profile and notification preferences" },
  faculty_controls: { title: "Portal Feature Controls", subtitle: "Toggle student-facing features on or off across the entire portal" },
  faculty_academics: { title: "Manage Syllabus & Lecture Notes", subtitle: "Upload lecture slides, unit notes, and lab manuals" },
  faculty_grades: { title: "Course Gradebook & Marks Console", subtitle: "UniPortal ERP · Continuous internal evaluation (40M), end-sem marks (60M), +2 grace curve & live sync" },
  faculty_placements: { title: "Placement Statistics", subtitle: "View placement statistics and verify candidates" },
  faculty_payroll: { title: "Payroll Management", subtitle: "View salary information and payroll details" },
  // Admin tabs
  admin_dashboard: { title: "Executive Command Center", subtitle: "University-wide telemetry, 12 master KPIs, vital trends & strategic operations" },
  admin_students: { title: "Student Master Registry", subtitle: "Central student repository, enrolment master, academic standing, and 360 profiles" },
  admin_faculty: { title: "Faculty & Staff HR", subtitle: "Faculty directory, department allocations, teaching workload tracking, and leave governance" },
  admin_academics: { title: "Departments & Curriculum", subtitle: "Academic architecture, degree programs, curriculum credits, and institutional calendar" },
  admin_attendance: { title: "Attendance & Deficit Watchlist", subtitle: "Statutory attendance compliance (<75%), condonation alerts, and correction petitions" },
  admin_timetable: { title: "Academic Timetable Pro", subtitle: "Institutional master schedule, faculty workloads, slot assignment, and conflict management" },
  admin_examinations: { title: "Examinations & Grading", subtitle: "CIE and SEE marks console, UGC 10-point scale gradebook, and result publishing controls" },
  admin_fees: { title: "Fees & Financial Ledger", subtitle: "Tuition structures, student accounts, collections, and official bursar receipts" },
  admin_assignments: { title: "Assignment Management", subtitle: "EduAssign Pro · Institutional coursework, evaluation desk & submission archives" },
  assignment_management: { title: "Assignment Management", subtitle: "EduAssign Pro · Comprehensive coursework, evaluation desk & academic task hub" },
  admin_campus_services: { title: "Campus Infrastructure & Services", subtitle: "Hostels, transport fleet, facility maintenance tickets, and campus events" },
  admin_communications: { title: "Communications & Grievance Redressal", subtitle: "Targeted campus circulars, emergency announcements, and support petitions" },
  admin_admissions: { title: "Admissions Pipeline", subtitle: "Incoming applicant verification, merit screening, and one-click student enrolment" },
  admin_users: { title: "User & Role Governance", subtitle: "RBAC governance, security permissions, and staff credentials master" },
  admin_reports: { title: "Reports & Statistical Audits", subtitle: "Official university statements for AICTE, NAAC, NIRF, and Board of Governors" },
  admin_ai: { title: "AI Campus Assistant", subtitle: "Executive conversational intelligence engine with live database introspection" },
  admin_audit: { title: "Security Governance & Audit Trail", subtitle: "Tamper-evident logs of administrative actions, role updates, and system modifications" },
  admin_profile: { title: "Admin Profile", subtitle: "Manage administrative executive profile" },
  admin_courses: { title: "Course Management", subtitle: "Manage all courses and academic programs" },
  admin_announcements: { title: "Announcements", subtitle: "Post and manage campus announcements" },
  admin_calendar: { title: "Master Academic Calendar", subtitle: "Institutional master schedule, examination windows, university fests & holiday governance" },
  admin_settings: { title: "System Settings", subtitle: "Configure ERP system settings, grading boundaries, and thresholds" },
  // Advanced Enterprise Modules
  admin_univ_admin: { title: "University Governance & Accreditation", subtitle: "NAAC/NBA/NIRF criteria, statutory bylaws, committees, certificate verifier & alumni" },
  admin_advanced_academics: { title: "Advanced Academic Operations", subtitle: "Course registration windows, add/drop petitions, degree credit audits, and exam seating" },
  admin_campus_ops: { title: "Campus Operations & Logistics", subtitle: "Visitor and gate passes, asset tracking, procurement POs, preventive maintenance & smart utilities" },
  admin_student_lifecycle: { title: "Student Lifecycle & Mentoring", subtitle: "Candidate progression stages, academic risk early warnings, parent communications & no-dues console" },
  admin_mentorship: { title: "Student-Mentor Allocation & Escalations", subtitle: "Department-wide mentor allocation, faculty workload limits, and grievance redressal" },
  admin_workflows: { title: "Centralized Workflow & Approval Engine", subtitle: "Multi-tier institutional authorizations, audit escalation logs, and delegation history" },
  admin_data_center: { title: "Data Management & Migration Center", subtitle: "Bulk records ingestion, CSV validation templates, archive retention policies & backups" },
  admin_integrations: { title: "Third-Party Integration Center", subtitle: "Payment gateways, biometric attendance timeclocks, SMS/WhatsApp, LMS & DigiLocker" },
  admin_security: { title: "Security Operations Center (SOC)", subtitle: "Session governance, active device management, brute-force defense logs & 2FA enforcement" },
  admin_system_health: { title: "System Health & Infrastructure Telemetry", subtitle: "Real-time backend heartbeats, connection pool quotas, API latency percentiles & worker queues" },
  admin_files: { title: "File Storage & Attachment Console", subtitle: "Audited IndexedDB repository, storage quota analytics, and version management" },
};

function Dashboard() {
  const { isDarkMode, theme } = useTheme();
  const { profile, loading } = useAuth();
  const { loadData } = useData();
  const { notify } = useToast();
  const isStudent = profile?.role === "student";
  const isAdmin = profile?.role === "admin";
  const defaultTab: TabId = isStudent ? "attendance" : isAdmin ? "admin_dashboard" : "faculty_dashboard";

  const getInitialTab = (): TabId => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const tabParam = urlParams.get("tab") as TabId | null;
      if (tabParam && TAB_META[tabParam]) {
        if (profile && !isTabAuthorizedForRole(tabParam, profile.role)) {
          return defaultTab;
        }
        return tabParam;
      }
    } catch {
      // Ignore search param read error in restricted environments
    }
    return defaultTab;
  };

  const [activeTab, setActiveTab] = useState<TabId>(getInitialTab);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get("tab") !== activeTab) {
        url.searchParams.set("tab", activeTab);
        window.history.replaceState({ tab: activeTab }, "", url.toString());
      }
    } catch {
      // Ignore history state errors in sandbox
    }
  }, [activeTab]);

  useEffect(() => {
    const handleNav = (e: Event) => {
      const customEvent = e as CustomEvent<TabId>;
      if (customEvent.detail) {
        const targetTab = customEvent.detail;
        if (profile && !isTabAuthorizedForRole(targetTab, profile.role)) {
          notify(`Access Denied: Your role (${profile.role}) cannot access this section.`);
          return;
        }
        setActiveTab(targetTab);
      }
    };
    window.addEventListener("smart_campus_navigate_tab", handleNav);
    return () => window.removeEventListener("smart_campus_navigate_tab", handleNav);
  }, [profile, notify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tabParam = urlParams.get("tab") as TabId | null;
    if (tabParam && TAB_META[tabParam]) {
      if (profile && !isTabAuthorizedForRole(tabParam, profile.role)) {
        setActiveTab(defaultTab);
      } else {
        setActiveTab(tabParam);
      }
    } else {
      setActiveTab(defaultTab);
    }
  }, [defaultTab, profile]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0B1220]">
        <div className="text-emerald-400 text-sm font-mono animate-pulse flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          Initializing Smart Campus ERP...
        </div>
      </div>
    );
  }

  if (!profile) return null;

  const meta = TAB_META[activeTab] ?? TAB_META.profile;

  const renderView = () => {
    if (profile && !isTabAuthorizedForRole(activeTab, profile.role)) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[460px] p-8 text-center bg-slate-900/40 rounded-2xl border border-rose-500/20 m-6">
          <div className="p-4 rounded-2xl bg-rose-500/10 text-rose-400 mb-4 border border-rose-500/20">
            <ShieldAlert className="w-12 h-12" />
          </div>
          <h2 className="text-xl font-bold text-slate-100 mb-2">Access Restricted</h2>
          <p className="text-sm text-slate-400 max-w-md mb-6 leading-relaxed">
            You do not have the required permissions to access the <span className="text-slate-200 font-medium">{TAB_META[activeTab]?.title || activeTab}</span> view with your current role ({profile.role}).
          </p>
          <button
            onClick={() => setActiveTab(defaultTab)}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition-all shadow-lg shadow-emerald-900/30 flex items-center gap-2"
          >
            Return to Dashboard
          </button>
        </div>
      );
    }

    switch (activeTab) {
      // Student views
      case "overview": return <CampusOverview profile={profile} />;
      case "timetable": return <AcademicTimetablePro />;
      case "notifications": return <NotificationsView />;
      case "announcements": return <AnnouncementsView />;
      case "fees": return <FeesPaymentSystem />;
      case "library": return <LibraryView />;
      case "courses": return <CoursesView />;
      case "attendance": return <StudentAttendance />;
      case "assignments": return <StudentAssignments />;
      case "academics_syllabus": return <StudentAcademics />;
      case "grades_performance": return <StudentGrades />;
      case "mentorship": return <StudentMentorship />;
      case "placements": return <StudentPlacements />;
      // Faculty views - New dashboard and management
      case "faculty_dashboard": return <FacultyDashboard profile={profile} onSelectTab={setActiveTab} />;
      case "faculty_profile": return <ProfileView profile={profile} />;
      case "faculty_courses": return <FacultyCourses />;
      case "faculty_exams": return <FacultyExaminations />;
      case "faculty_study_materials": return <FacultyStudyMaterials />;
      case "faculty_performance": return <FacultyPerformanceAnalytics />;
      case "faculty_leave": return <FacultyLeavePayroll />;
      case "faculty_research": return <FacultyResearch />;
      case "faculty_messages": return <FacultyMessages />;
      case "faculty_calendar": return <FacultyCalendar />;
      case "faculty_help": return <FacultyHelpSupport />;
      case "faculty_settings": return <FacultySettings />;
      case "faculty_controls": return <FacultyPortalControls />;
      // Faculty views - Legacy/compatibility
      case "faculty_timetable": return <AcademicTimetablePro />;
      case "faculty_attendance": return <FacultySelfAttendance />;
      case "faculty_mark_attendance": return <FacultyMarkAttendance />;
      case "faculty_assignments": return <FacultyAssignments />;
      case "faculty_academics": return <FacultyUploadMaterials />;
      case "faculty_grades": return <FacultyGrades />;
      case "faculty_mentorship": return <FacultyMentees />;
      case "faculty_placements": return <FacultyPlacements />;
      case "faculty_question_bank": return <FacultyStudyMaterials />;
      case "faculty_payroll": return <FacultyLeavePayroll />;
      case "faculty_documents": return <FacultyLeavePayroll />;
      // Admin views
      case "admin_dashboard": return <AdminDashboard profile={profile} onSelectTab={setActiveTab} />;
      case "admin_students": return <AdminStudentDesk />;
      case "admin_faculty": return <AdminFacultyDesk />;
      case "admin_academics":
      case "admin_courses": return <AdminAcademicDesk />;
      case "admin_calendar": return <InteractiveAcademicCalendar role="admin" />;
      case "admin_attendance": return <AdminAttendanceDesk />;
      case "admin_timetable": return <AcademicTimetablePro />;
      case "admin_examinations": return <AdminExaminationsDesk />;
      case "admin_fees": return <AdminFeesFinanceDesk />;
      case "admin_assignments":
      case "assignment_management": return <AdminAssignmentDesk />;
      case "admin_campus_services": return <AdminCampusServicesDesk />;
      case "admin_communications":
      case "admin_announcements": return <AdminCommunicationsDesk />;
      case "admin_admissions": return <AdminAdmissionsDesk />;
      case "admin_users": return <AdminUsersManagement />;
      case "admin_reports": return <AdminReportsDesk />;
      case "ai_assistant":
      case "admin_ai": return <AICampusAssistantView profile={profile} onSelectTab={setActiveTab} />;
      case "admin_audit": return <AdminAuditLogsDesk />;
      case "admin_settings": return <AdminSettingsView />;
      case "admin_profile": return <ProfileView profile={profile} />;
      // Advanced Enterprise Modules
      case "admin_univ_admin": return <AdminUnivGovernanceDesk />;
      case "admin_advanced_academics": return <AdminAdvancedAcademicsDesk />;
      case "admin_campus_ops": return <AdminCampusOperationsDesk />;
      case "admin_student_lifecycle": return <AdminStudentLifecycleDesk />;
      case "admin_mentorship": return <AdminMentorAllocationDesk />;
      case "admin_workflows": return <AdminWorkflowEngineDesk />;
      case "admin_data_center": return <AdminDataCenterDesk />;
      case "admin_integrations": return <AdminIntegrationsDesk />;
      case "admin_security": return <AdminSecurityOperationsDesk />;
      case "admin_system_health": return <AdminSystemHealthDesk />;
      case "admin_files": return <FileStorageAnalyticsDesk />;
      // Default
      case "profile": return <ProfileView profile={profile} />;
      default: return null;
    }
  };

  return (
    <SmartContextMenuProvider
      onNavigateTab={(tab) => setActiveTab(tab as TabId)}
      onNotify={(msg) => notify(msg)}
    >
      <div
        className={`flex flex-1 h-screen overflow-hidden relative transition-colors duration-300 ${
          isDarkMode
            ? "bg-[#0B1220] text-[#F1F5F9]"
            : "bg-[#F8FAFC] text-slate-900"
        }`}
      >
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
        />
        <main
          className={`flex-1 flex flex-col overflow-y-auto relative z-10 ${
            isDarkMode
              ? "bg-[#0B1220] text-[#F1F5F9]"
              : "bg-[#F8FAFC] text-slate-900"
          }`}
        >
          <Header
            title={meta.title}
            subtitle={meta.subtitle}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onToggleMobileSidebar={() => setMobileOpen((prev) => !prev)}
          />
          <div className="p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6 animate-fade-in" key={activeTab}>
            {renderView()}
          </div>
        </main>
        <AIChatBot />
      </div>
    </SmartContextMenuProvider>
  );
}

function AppContent() {
  const { session, loading } = useAuth();
  const { isDarkMode } = useTheme();

  if (loading) {
    return (
      <div className={`flex items-center justify-center h-screen ${isDarkMode ? "bg-[#030712]" : "bg-[#F8FAFC]"}`}>
        <div className={`text-sm font-mono animate-pulse ${isDarkMode ? "text-cyan-400" : "text-blue-600"}`}>
          Initializing Smart Campus ERP...
        </div>
      </div>
    );
  }

  if (!session) {
    return <AuthScreen />;
  }

  return (
    <DataProvider>
      <Dashboard />
      <ModalContainer />
    </DataProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <FeatureControlsProvider>
        <ToastProvider>
          <AuthProvider>
            <ModalProvider>
              <AppContent />
            </ModalProvider>
          </AuthProvider>
        </ToastProvider>
      </FeatureControlsProvider>
    </ThemeProvider>
  );
}
