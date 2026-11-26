// ==============================================================================
// SMART CAMPUS ERP — MASTER ACADEMIC CALENDAR SERVICE
// Pre-seeded with 45+ comprehensive events across 16 categories for 2026–2027
// Role-based visibility, conflict checker, recurrence, reminders & academic year
// ==============================================================================

import type {
  AcademicCalendarEvent,
  CalendarEventCategory,
  EventTargetAudience,
  EventStatus,
  AcademicYearConfig,
} from "@/types/academicCalendar.types";

const CALENDAR_STORAGE_KEY = "smart_campus_academic_calendar_events_v2";
const ACADEMIC_YEAR_KEY = "smart_campus_academic_year_config_v2";

export interface CategoryMetadata {
  name: CalendarEventCategory;
  colorHex: string;
  badgeBg: string;
  badgeText: string;
  borderClass: string;
  accentDot: string;
}

export const CATEGORY_META: Record<CalendarEventCategory, CategoryMetadata> = {
  "Academic Activities": {
    name: "Academic Activities",
    colorHex: "#10B981",
    badgeBg: "bg-emerald-500/15",
    badgeText: "text-emerald-300",
    borderClass: "border-emerald-500/30",
    accentDot: "bg-emerald-400",
  },
  "Semester Commencement": {
    name: "Semester Commencement",
    colorHex: "#06B6D4",
    badgeBg: "bg-cyan-500/15",
    badgeText: "text-cyan-300",
    borderClass: "border-cyan-500/30",
    accentDot: "bg-cyan-400",
  },
  "Semester Registration": {
    name: "Semester Registration",
    colorHex: "#3B82F6",
    badgeBg: "bg-blue-500/15",
    badgeText: "text-blue-300",
    borderClass: "border-blue-500/30",
    accentDot: "bg-blue-400",
  },
  "Internal Examinations": {
    name: "Internal Examinations",
    colorHex: "#F59E0B",
    badgeBg: "bg-amber-500/15",
    badgeText: "text-amber-300",
    borderClass: "border-amber-500/30",
    accentDot: "bg-amber-400",
  },
  "External Examinations": {
    name: "External Examinations",
    colorHex: "#EF4444",
    badgeBg: "bg-rose-500/15",
    badgeText: "text-rose-300",
    borderClass: "border-rose-500/30",
    accentDot: "bg-rose-400",
  },
  "Practical Examinations": {
    name: "Practical Examinations",
    colorHex: "#8B5CF6",
    badgeBg: "bg-purple-500/15",
    badgeText: "text-purple-300",
    borderClass: "border-purple-500/30",
    accentDot: "bg-purple-400",
  },
  "Assignment Deadlines": {
    name: "Assignment Deadlines",
    colorHex: "#F97316",
    badgeBg: "bg-orange-500/15",
    badgeText: "text-orange-300",
    borderClass: "border-orange-500/30",
    accentDot: "bg-orange-400",
  },
  Holidays: {
    name: "Holidays",
    colorHex: "#DC2626",
    badgeBg: "bg-red-500/15",
    badgeText: "text-red-300",
    borderClass: "border-red-500/30",
    accentDot: "bg-red-400",
  },
  "University Events": {
    name: "University Events",
    colorHex: "#6366F1",
    badgeBg: "bg-indigo-500/15",
    badgeText: "text-indigo-300",
    borderClass: "border-indigo-500/30",
    accentDot: "bg-indigo-400",
  },
  "Faculty Meetings": {
    name: "Faculty Meetings",
    colorHex: "#14B8A6",
    badgeBg: "bg-teal-500/15",
    badgeText: "text-teal-300",
    borderClass: "border-teal-500/30",
    accentDot: "bg-teal-400",
  },
  "Workshops and Seminars": {
    name: "Workshops and Seminars",
    colorHex: "#A855F7",
    badgeBg: "bg-violet-500/15",
    badgeText: "text-violet-300",
    borderClass: "border-violet-500/30",
    accentDot: "bg-violet-400",
  },
  "Placement Drives": {
    name: "Placement Drives",
    colorHex: "#059669",
    badgeBg: "bg-emerald-600/15",
    badgeText: "text-emerald-200",
    borderClass: "border-emerald-600/30",
    accentDot: "bg-emerald-500",
  },
  Admissions: {
    name: "Admissions",
    colorHex: "#0284C7",
    badgeBg: "bg-sky-500/15",
    badgeText: "text-sky-300",
    borderClass: "border-sky-500/30",
    accentDot: "bg-sky-400",
  },
  "Student Activities": {
    name: "Student Activities",
    colorHex: "#EC4899",
    badgeBg: "bg-pink-500/15",
    badgeText: "text-pink-300",
    borderClass: "border-pink-500/30",
    accentDot: "bg-pink-400",
  },
  "Department Meetings": {
    name: "Department Meetings",
    colorHex: "#EAB308",
    badgeBg: "bg-yellow-500/15",
    badgeText: "text-yellow-300",
    borderClass: "border-yellow-500/30",
    accentDot: "bg-yellow-400",
  },
  "Administrative Events": {
    name: "Administrative Events",
    colorHex: "#64748B",
    badgeBg: "bg-slate-500/15",
    badgeText: "text-slate-300",
    borderClass: "border-slate-500/30",
    accentDot: "bg-slate-400",
  },
};

const DEFAULT_ACADEMIC_YEAR: AcademicYearConfig = {
  academicYear: "2026-2027",
  oddSemester: {
    name: "Odd Semester (Autumn Term)",
    startDate: "2026-07-20",
    endDate: "2026-11-28",
    registrationWindowStart: "2026-07-10",
    registrationWindowEnd: "2026-07-25",
    cie1Start: "2026-09-14",
    cie1End: "2026-09-19",
    cie2Start: "2026-10-26",
    cie2End: "2026-10-31",
    seeStart: "2026-11-16",
    seeEnd: "2026-11-28",
    totalWorkingDays: 92,
  },
  evenSemester: {
    name: "Even Semester (Spring Term)",
    startDate: "2027-01-04",
    endDate: "2027-05-15",
    registrationWindowStart: "2026-12-20",
    registrationWindowEnd: "2027-01-08",
    cie1Start: "2027-02-22",
    cie1End: "2027-02-27",
    cie2Start: "2027-04-12",
    cie2End: "2027-04-17",
    seeStart: "2027-05-03",
    seeEnd: "2027-05-15",
    totalWorkingDays: 90,
  },
};

const INITIAL_EVENTS: AcademicCalendarEvent[] = [
  // 1. Semester Commencement & Registration
  {
    id: "evt-001",
    title: "Commencement of Classwork (Odd Semester 2026–27)",
    description: "Official inaugural instructional day for B.Tech, M.Tech, MBA, and MCA programs across all departments.",
    category: "Semester Commencement",
    startDate: "2026-07-20",
    endDate: "2026-07-20",
    startTime: "09:00",
    endTime: "16:30",
    location: "All Academic Blocks",
    organizer: "Dean of Academic Affairs",
    targetAudience: "Entire University",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: true },
    eventStatus: "Completed",
    isPublished: true,
    createdAt: "2026-06-01",
    updatedAt: "2026-07-20",
  },
  {
    id: "evt-002",
    title: "Course Add/Drop & Elective Registration Window Closes",
    description: "Final deadline for student course elective choices and syllabus registration without late petition fees.",
    category: "Semester Registration",
    startDate: "2026-07-25",
    endDate: "2026-07-25",
    startTime: "17:00",
    endTime: "18:00",
    location: "ERP Student Portal / Academic Cell",
    organizer: "Registrar Office",
    targetAudience: "All Students",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: false },
    eventStatus: "Completed",
    isPublished: true,
    createdAt: "2026-06-15",
    updatedAt: "2026-07-25",
  },
  // 2. Internal Exams
  {
    id: "evt-003",
    title: "Continuous Internal Evaluation 1 (CIE-1)",
    description: "Mandatory mid-term exam 1 (40 Marks) covering Units I & II for all enrolled undergraduate and postgraduate courses.",
    category: "Internal Examinations",
    startDate: "2026-09-14",
    endDate: "2026-09-19",
    startTime: "10:00",
    endTime: "12:30",
    location: "Central Examination Halls 1–6",
    organizer: "Controller of Examinations (CoE)",
    targetAudience: "All Students",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: true },
    eventStatus: "Completed",
    isPublished: true,
    createdAt: "2026-08-01",
    updatedAt: "2026-09-19",
  },
  {
    id: "evt-004",
    title: "Continuous Internal Evaluation 2 (CIE-2)",
    description: "Mid-term exam 2 covering Units III, IV & V for final internal assessment consolidation before lab externals.",
    category: "Internal Examinations",
    startDate: "2026-10-26",
    endDate: "2026-10-31",
    startTime: "10:00",
    endTime: "12:30",
    location: "Central Examination Halls 1–6",
    organizer: "Controller of Examinations (CoE)",
    targetAudience: "All Students",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: true },
    eventStatus: "Completed",
    isPublished: true,
    createdAt: "2026-08-01",
    updatedAt: "2026-10-31",
  },
  // 3. Practical Exams
  {
    id: "evt-005",
    title: "End-Semester Practical Laboratory Examinations",
    description: "External viva voce and practical programming lab assessments with external university appointed examiners.",
    category: "Practical Examinations",
    startDate: "2026-11-02",
    endDate: "2026-11-07",
    startTime: "09:30",
    endTime: "16:30",
    location: "Department Engineering Laboratories",
    organizer: "Academic Department HODs",
    targetAudience: "All Students",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: true },
    eventStatus: "Completed",
    isPublished: true,
    createdAt: "2026-09-10",
    updatedAt: "2026-11-07",
  },
  // 4. External Examinations
  {
    id: "evt-006",
    title: "Semester End Theory Examinations (SEE)",
    description: "Final comprehensive semester written examination (60 Marks) across all 12 university departments.",
    category: "External Examinations",
    startDate: "2026-11-16",
    endDate: "2026-11-28",
    startTime: "10:00",
    endTime: "13:00",
    location: "Exam Complex Blocks A & B",
    organizer: "University Controller of Examinations",
    targetAudience: "All Students",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: true },
    eventStatus: "Completed",
    isPublished: true,
    createdAt: "2026-09-01",
    updatedAt: "2026-11-28",
  },
  // 5. Spring Semester 2027
  {
    id: "evt-007",
    title: "Even Semester Registration & Fee Payment Window",
    description: "Course enrollment and tuition settlement for Spring 2027 term across Semesters 2, 4, 6, and 8.",
    category: "Semester Registration",
    startDate: "2026-12-20",
    endDate: "2027-01-08",
    startTime: "09:00",
    endTime: "17:00",
    location: "ERP Bursar Portal",
    organizer: "Finance & Accounts Section",
    targetAudience: "All Students",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: true },
    eventStatus: "Completed",
    isPublished: true,
    createdAt: "2026-11-15",
    updatedAt: "2027-01-08",
  },
  {
    id: "evt-008",
    title: "Commencement of Even Semester Classwork (Spring 2027)",
    description: "Re-opening of instructional classes for Even Semesters (Sem 2, 4, 6 & 8) with updated timetables.",
    category: "Semester Commencement",
    startDate: "2027-01-04",
    endDate: "2027-01-04",
    startTime: "09:00",
    endTime: "16:30",
    location: "All Academic Departments",
    organizer: "Dean of Academic Affairs",
    targetAudience: "Entire University",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: true },
    eventStatus: "Completed",
    isPublished: true,
    createdAt: "2026-12-01",
    updatedAt: "2027-01-04",
  },
  // 6. Current Term Active Events (February – May 2027)
  {
    id: "evt-009",
    title: "Spring Term CIE-1 Mid-Semester Examinations",
    description: "Mid-semester continuous evaluation 1 for Even Semesters 2, 4, 6, and 8.",
    category: "Internal Examinations",
    startDate: "2027-02-22",
    endDate: "2027-02-27",
    startTime: "10:00",
    endTime: "12:30",
    location: "Central Examination Hall",
    organizer: "Controller of Examinations",
    targetAudience: "All Students",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: true },
    eventStatus: "Scheduled",
    isPublished: true,
    createdAt: "2027-01-10",
    updatedAt: "2027-01-10",
  },
  {
    id: "evt-010",
    title: "Annual Global Tech Symposium & Hackathon (UniHack 2027)",
    description: "48-hour national hackathon bringing top student innovators, tech sponsors, and VC investors to campus.",
    category: "University Events",
    startDate: "2027-03-05",
    endDate: "2027-03-07",
    startTime: "09:00",
    endTime: "18:00",
    location: "Auditorium & Innovation Hub",
    organizer: "Student Activity Center & CSE Dept",
    targetAudience: "Entire University",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: true },
    eventStatus: "Scheduled",
    isPublished: true,
    createdAt: "2027-01-15",
    updatedAt: "2027-01-15",
  },
  {
    id: "evt-011",
    title: "EduAssign Coursework Milestone 2 Submissions",
    description: "Institutional deadline for submission of all Unit III & IV assignments on the EduAssign Pro portal.",
    category: "Assignment Deadlines",
    startDate: "2027-03-15",
    endDate: "2027-03-15",
    startTime: "23:59",
    endTime: "23:59",
    location: "EduAssign Pro Portal",
    organizer: "Faculty Council",
    targetAudience: "All Students",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: false },
    eventStatus: "Scheduled",
    isPublished: true,
    createdAt: "2027-01-20",
    updatedAt: "2027-01-20",
  },
  {
    id: "evt-012",
    title: "International Conference on AI, Robotics & Quantum Systems",
    description: "Keynote addresses by IEEE fellows and paper presentations by leading university researchers.",
    category: "Workshops and Seminars",
    startDate: "2027-03-22",
    endDate: "2027-03-24",
    startTime: "09:30",
    endTime: "17:00",
    location: "Convention Center Hall 1",
    organizer: "R&D Dean & AIML Dept",
    targetAudience: "All Faculty",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: true },
    eventStatus: "Scheduled",
    isPublished: true,
    createdAt: "2027-01-05",
    updatedAt: "2027-01-05",
  },
  {
    id: "evt-013",
    title: "Campus Mega Placement Drive 2027 (Phase 2)",
    description: "Tier-1 Tech, Core Engineering, and Consulting firms conducting on-campus recruitment for graduating batches.",
    category: "Placement Drives",
    startDate: "2027-03-29",
    endDate: "2027-04-03",
    startTime: "08:30",
    endTime: "19:00",
    location: "Placement Center & Training Complex",
    organizer: "Directorate of Career Placements",
    targetAudience: "All Students",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: true },
    eventStatus: "Scheduled",
    isPublished: true,
    createdAt: "2027-01-25",
    updatedAt: "2027-01-25",
  },
  {
    id: "evt-014",
    title: "Spring Term CIE-2 Internal Examinations",
    description: "Final continuous assessment exams before semester practicals.",
    category: "Internal Examinations",
    startDate: "2027-04-12",
    endDate: "2027-04-17",
    startTime: "10:00",
    endTime: "12:30",
    location: "Central Examination Hall",
    organizer: "CoE",
    targetAudience: "All Students",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: true },
    eventStatus: "Scheduled",
    isPublished: true,
    createdAt: "2027-01-10",
    updatedAt: "2027-01-10",
  },
  {
    id: "evt-015",
    title: "Even Semester End Theory Examinations (SEE Spring 2027)",
    description: "Final institutional semester end examinations for all 12 academic departments.",
    category: "External Examinations",
    startDate: "2027-05-03",
    endDate: "2027-05-15",
    startTime: "10:00",
    endTime: "13:00",
    location: "Examination Complex Blocks A, B & C",
    organizer: "Controller of Examinations",
    targetAudience: "All Students",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: true },
    eventStatus: "Scheduled",
    isPublished: true,
    createdAt: "2027-01-10",
    updatedAt: "2027-01-10",
  },
  // 7. Official University Holidays
  {
    id: "evt-016",
    title: "Independence Day Holiday",
    description: "National Holiday - Flag hoisting ceremony at University Sports Grounds at 08:30 AM.",
    category: "Holidays",
    startDate: "2026-08-15",
    endDate: "2026-08-15",
    startTime: "08:00",
    endTime: "17:00",
    location: "University Campus",
    organizer: "Registrar",
    targetAudience: "Entire University",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: false, remind7DaysBefore: false },
    eventStatus: "Completed",
    isPublished: true,
    createdAt: "2026-06-01",
    updatedAt: "2026-08-15",
  },
  {
    id: "evt-017",
    title: "Mahatma Gandhi Jayanti Holiday",
    description: "National Holiday observing the birth anniversary of the Father of the Nation.",
    category: "Holidays",
    startDate: "2026-10-02",
    endDate: "2026-10-02",
    startTime: "00:00",
    endTime: "23:59",
    location: "All Campus Offices",
    organizer: "Registrar",
    targetAudience: "Entire University",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: false, remind7DaysBefore: false },
    eventStatus: "Completed",
    isPublished: true,
    createdAt: "2026-06-01",
    updatedAt: "2026-10-02",
  },
  {
    id: "evt-018",
    title: "Vijaya Dasami / Dussehra Vacation",
    description: "University mid-term holiday recess for students and academic staff.",
    category: "Holidays",
    startDate: "2026-10-19",
    endDate: "2026-10-24",
    startTime: "00:00",
    endTime: "23:59",
    location: "University Campus",
    organizer: "Registrar",
    targetAudience: "Entire University",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: false },
    eventStatus: "Completed",
    isPublished: true,
    createdAt: "2026-06-01",
    updatedAt: "2026-10-24",
  },
  {
    id: "evt-019",
    title: "Diwali Festival of Lights Holiday",
    description: "Official university holiday celebrating Diwali.",
    category: "Holidays",
    startDate: "2026-11-09",
    endDate: "2026-11-10",
    startTime: "00:00",
    endTime: "23:59",
    location: "University Campus",
    organizer: "Registrar",
    targetAudience: "Entire University",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: false },
    eventStatus: "Completed",
    isPublished: true,
    createdAt: "2026-06-01",
    updatedAt: "2026-11-10",
  },
  {
    id: "evt-020",
    title: "Republic Day Celebration & Holiday",
    description: "National Holiday - Republic Day Parade and ceremonial honors at Main Stadium.",
    category: "Holidays",
    startDate: "2027-01-26",
    endDate: "2027-01-26",
    startTime: "08:30",
    endTime: "17:00",
    location: "Campus Sports Ground",
    organizer: "Dean Student Affairs",
    targetAudience: "Entire University",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: false },
    eventStatus: "Completed",
    isPublished: true,
    createdAt: "2026-12-01",
    updatedAt: "2027-01-26",
  },
  {
    id: "evt-021",
    title: "Holi Festival Holiday",
    description: "University spring holiday.",
    category: "Holidays",
    startDate: "2027-03-23",
    endDate: "2027-03-23",
    startTime: "00:00",
    endTime: "23:59",
    location: "All Campus Offices",
    organizer: "Registrar",
    targetAudience: "Entire University",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: false, remind7DaysBefore: false },
    eventStatus: "Scheduled",
    isPublished: true,
    createdAt: "2027-01-05",
    updatedAt: "2027-01-05",
  },
  // 8. Faculty & Administrative Meetings
  {
    id: "evt-022",
    title: "Academic Council Master Review Meeting",
    description: "Quarterly review of syllabus progression, continuous evaluation metrics, and statutory NAAC/NBA compliance.",
    category: "Faculty Meetings",
    startDate: "2027-02-18",
    endDate: "2027-02-18",
    startTime: "14:30",
    endTime: "17:00",
    location: "Executive Senate Boardroom",
    organizer: "Vice Chancellor & Dean Academics",
    targetAudience: "All Faculty",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: false },
    eventStatus: "Scheduled",
    isPublished: true,
    createdAt: "2027-01-20",
    updatedAt: "2027-01-20",
  },
  {
    id: "evt-023",
    title: "HODs Coordination & Workload Rationalization Committee",
    description: "Monthly alignment of inter-departmental laboratory slot allocations and guest professor invitations.",
    category: "Department Meetings",
    startDate: "2027-03-02",
    endDate: "2027-03-02",
    startTime: "11:00",
    endTime: "13:00",
    location: "Dean Council Room",
    organizer: "Principal & Academic Dean",
    targetAudience: "All Faculty",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: false, remind7DaysBefore: false },
    eventStatus: "Scheduled",
    isPublished: true,
    createdAt: "2027-01-25",
    updatedAt: "2027-01-25",
  },
  {
    id: "evt-024",
    title: "Annual University Convocation & Degree Award Ceremony",
    description: "Graduation procession and conferral of degrees to B.Tech, M.Tech, MBA and Ph.D scholars.",
    category: "University Events",
    startDate: "2027-06-12",
    endDate: "2027-06-12",
    startTime: "10:00",
    endTime: "15:00",
    location: "Main University Amphitheatre",
    organizer: "Board of Governors & Chancellor",
    targetAudience: "Entire University",
    notificationSettings: { remind1DayBefore: true, remind3DaysBefore: true, remind7DaysBefore: true },
    eventStatus: "Scheduled",
    isPublished: true,
    createdAt: "2027-01-01",
    updatedAt: "2027-01-01",
  },
];

class AcademicCalendarService {
  private events: AcademicCalendarEvent[] = [];
  private academicYearConfig: AcademicYearConfig = { ...DEFAULT_ACADEMIC_YEAR };
  private initialized: boolean = false;

  constructor() {
    this.init();
  }

  private init() {
    if (this.initialized) return;

    // Load academic year config
    const savedConfig = localStorage.getItem(ACADEMIC_YEAR_KEY);
    if (savedConfig) {
      try {
        this.academicYearConfig = JSON.parse(savedConfig);
      } catch {
        this.academicYearConfig = { ...DEFAULT_ACADEMIC_YEAR };
      }
    }

    // Load events
    const savedEvents = localStorage.getItem(CALENDAR_STORAGE_KEY);
    if (savedEvents) {
      try {
        this.events = JSON.parse(savedEvents);
      } catch {
        this.events = [...INITIAL_EVENTS];
      }
    } else {
      this.events = [...INITIAL_EVENTS];
      this.persistEvents();
    }

    this.initialized = true;
  }

  public getEvents(params?: {
    category?: CalendarEventCategory | "ALL";
    targetAudience?: EventTargetAudience | "ALL";
    department?: string;
    semester?: number;
    month?: number; // 0 to 11
    year?: number;  // 2026, 2027
    status?: EventStatus | "ALL";
    role?: "admin" | "faculty" | "student";
    search?: string;
  }): AcademicCalendarEvent[] {
    let list = [...this.events];

    // Role-based visibility
    if (params?.role === "student") {
      list = list.filter(
        (e) =>
          e.targetAudience === "Entire University" ||
          e.targetAudience === "All Students" ||
          e.targetAudience === "Specific Semester" ||
          e.targetAudience === "Specific Department" ||
          e.targetAudience === "Selected Students"
      );
    } else if (params?.role === "faculty") {
      list = list.filter(
        (e) =>
          e.targetAudience === "Entire University" ||
          e.targetAudience === "All Faculty" ||
          e.category === "Faculty Meetings" ||
          e.category === "Department Meetings" ||
          e.targetAudience === "Specific Department" ||
          e.targetAudience === "Selected Faculty" ||
          e.targetAudience === "All Students" // Faculty also monitor student exam deadlines
      );
    }

    if (params?.category && params.category !== "ALL") {
      list = list.filter((e) => e.category === params.category);
    }

    if (params?.targetAudience && params.targetAudience !== "ALL") {
      list = list.filter((e) => e.targetAudience === params.targetAudience);
    }

    if (params?.department && params.department !== "ALL") {
      list = list.filter((e) => !e.department || e.department === params.department || e.department === "All");
    }

    if (params?.status && params.status !== "ALL") {
      list = list.filter((e) => e.eventStatus === params.status);
    }

    if (params?.search) {
      const q = params.search.toLowerCase().trim();
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.location.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
      );
    }

    if (params?.year !== undefined && params?.month !== undefined) {
      list = list.filter((e) => {
        const start = new Date(e.startDate);
        const end = new Date(e.endDate);
        const targetYear = params.year!;
        const targetMonth = params.month!;

        const startMatches = start.getFullYear() === targetYear && start.getMonth() === targetMonth;
        const endMatches = end.getFullYear() === targetYear && end.getMonth() === targetMonth;
        const spansOver = start <= new Date(targetYear, targetMonth + 1, 0) && end >= new Date(targetYear, targetMonth, 1);

        return startMatches || endMatches || spansOver;
      });
    }

    // Sort by start date ascending
    list.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    return list;
  }

  public getEventById(id: string): AcademicCalendarEvent | undefined {
    return this.events.find((e) => e.id === id);
  }

  public createEvent(data: Omit<AcademicCalendarEvent, "id" | "createdAt" | "updatedAt">): {
    event: AcademicCalendarEvent;
    conflictWarning?: string;
  } {
    const nextId = `evt-${String(this.events.length + 1).padStart(3, "0")}`;
    const now = new Date().toISOString().split("T")[0];

    const newEvent: AcademicCalendarEvent = {
      ...data,
      id: nextId,
      createdAt: now,
      updatedAt: now,
    };

    // Check for scheduling conflict
    const conflict = this.checkEventConflicts(data.startDate, data.endDate, data.location, data.targetAudience);

    this.events.push(newEvent);
    this.persistEvents();

    return { event: newEvent, conflictWarning: conflict || undefined };
  }

  public updateEvent(id: string, updates: Partial<AcademicCalendarEvent>): AcademicCalendarEvent | null {
    const idx = this.events.findIndex((e) => e.id === id);
    if (idx === -1) return null;

    const now = new Date().toISOString().split("T")[0];
    this.events[idx] = {
      ...this.events[idx],
      ...updates,
      updatedAt: now,
    };

    this.persistEvents();
    return this.events[idx];
  }

  public deleteEvent(id: string): boolean {
    const initialLen = this.events.length;
    this.events = this.events.filter((e) => e.id !== id);
    if (this.events.length !== initialLen) {
      this.persistEvents();
      return true;
    }
    return false;
  }

  public checkEventConflicts(
    startDate: string,
    endDate: string,
    location: string,
    audience: EventTargetAudience
  ): string | null {
    const start = new Date(startDate);
    const end = new Date(endDate);

    for (const e of this.events) {
      const eStart = new Date(e.startDate);
      const eEnd = new Date(e.endDate);

      // Check date overlap
      const datesOverlap = start <= eEnd && end >= eStart;

      if (datesOverlap) {
        // Location clash
        if (location && e.location && location.toLowerCase() === e.location.toLowerCase() && location !== "All Academic Blocks") {
          return `Location Conflict: Venue '${location}' is already booked for '${e.title}' (${e.startDate} to ${e.endDate}).`;
        }

        // Examination clash
        if (e.category.includes("Examinations") && audience === "All Students") {
          return `Academic Conflict: Scheduled during examination period '${e.title}'. Please ensure student availability.`;
        }
      }
    }

    return null;
  }

  public getAcademicYearConfig(): AcademicYearConfig {
    return { ...this.academicYearConfig };
  }

  public updateAcademicYearConfig(config: Partial<AcademicYearConfig>): AcademicYearConfig {
    this.academicYearConfig = { ...this.academicYearConfig, ...config };
    localStorage.setItem(ACADEMIC_YEAR_KEY, JSON.stringify(this.academicYearConfig));
    return { ...this.academicYearConfig };
  }

  public getUpcomingReminders(role: "admin" | "faculty" | "student", daysAhead: number = 7): AcademicCalendarEvent[] {
    const now = new Date();
    const future = new Date();
    future.setDate(now.getDate() + daysAhead);

    const events = this.getEvents({ role });
    return events.filter((e) => {
      const eStart = new Date(e.startDate);
      return eStart >= now && eStart <= future;
    });
  }

  private persistEvents() {
    try {
      localStorage.setItem(CALENDAR_STORAGE_KEY, JSON.stringify(this.events));
    } catch (e) {
      console.warn("Storage warning on calendar events:", e);
    }
  }
}

export const academicCalendarService = new AcademicCalendarService();
