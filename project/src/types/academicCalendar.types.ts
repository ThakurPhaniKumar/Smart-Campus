// ==============================================================================
// SMART CAMPUS ERP — ACADEMIC CALENDAR & EVENT MANAGEMENT TYPES
// ==============================================================================

export type CalendarEventCategory =
  | "Academic Activities"
  | "Semester Commencement"
  | "Semester Registration"
  | "Internal Examinations"
  | "External Examinations"
  | "Practical Examinations"
  | "Assignment Deadlines"
  | "Holidays"
  | "University Events"
  | "Faculty Meetings"
  | "Workshops and Seminars"
  | "Placement Drives"
  | "Admissions"
  | "Student Activities"
  | "Department Meetings"
  | "Administrative Events";

export type EventTargetAudience =
  | "Entire University"
  | "All Students"
  | "All Faculty"
  | "Specific Department"
  | "Specific Course"
  | "Specific Semester"
  | "Selected Students"
  | "Selected Faculty";

export type EventStatus = "Scheduled" | "Ongoing" | "Completed" | "Cancelled";

export interface AcademicCalendarEvent {
  id: string;
  title: string;
  description: string;
  category: CalendarEventCategory;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  location: string;
  organizer: string;
  targetAudience: EventTargetAudience;
  department?: string;
  course?: string;
  semester?: number;
  notificationSettings: {
    remind1DayBefore: boolean;
    remind3DaysBefore: boolean;
    remind7DaysBefore: boolean;
  };
  eventStatus: EventStatus;
  isPublished: boolean;
  isRecurring?: boolean;
  recurrenceRule?: "daily" | "weekly" | "monthly";
  attachments?: Array<{ name: string; size: string; url: string }>;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AcademicYearConfig {
  academicYear: string; // e.g. "2026-2027"
  oddSemester: {
    name: "Odd Semester (Autumn Term)";
    startDate: string;
    endDate: string;
    registrationWindowStart: string;
    registrationWindowEnd: string;
    cie1Start: string;
    cie1End: string;
    cie2Start: string;
    cie2End: string;
    seeStart: string;
    seeEnd: string;
    totalWorkingDays: number;
  };
  evenSemester: {
    name: "Even Semester (Spring Term)";
    startDate: string;
    endDate: string;
    registrationWindowStart: string;
    registrationWindowEnd: string;
    cie1Start: string;
    cie1End: string;
    cie2Start: string;
    cie2End: string;
    seeStart: string;
    seeEnd: string;
    totalWorkingDays: number;
  };
}
