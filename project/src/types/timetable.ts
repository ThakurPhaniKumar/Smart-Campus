export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export type SessionType = 'Lecture' | 'Lab' | 'Tutorial' | 'Seminar';

export interface CourseCatalogItem {
  key: string;
  code: string;
  name: string;
  short: string;
  facultyId: string | null;
  facultyName: string;
  defaultRoom: string;
  badgeBg: string;
  pillBg: string;
  dot: string;
}

export interface FacultyProfileItem {
  id: string;
  name: string;
  role: string;
  courseKey: string;
  cabin: string;
  email: string;
  officeSlots: Record<string, number[]>; // day -> period indexes
}

export interface TimetableSlot {
  course: string;
  type: SessionType;
  room: string;
  section?: string;
  facultyId?: string;
  facultyName?: string;
  note?: string;
}

export type WeeklySchedule = Record<DayOfWeek, TimetableSlot[]>;

export interface TimetablePeriod {
  periodNumber: number; // 1 to 7
  index: number; // 0 to 6
  startTime: string; // e.g. "09:00"
  endTime: string; // e.g. "09:55"
  displayTime: string; // e.g. "09:00 – 09:55"
  isBreak?: boolean;
}

export interface TimetableConflict {
  type: 'faculty_double_booked' | 'room_double_booked' | 'section_overlap' | 'invalid_assignment';
  severity: 'error' | 'warning';
  day: DayOfWeek;
  periodIndex: number;
  message: string;
  conflictingCourse?: string;
  conflictingFaculty?: string;
  conflictingRoom?: string;
  conflictingSection?: string;
}

export interface FacultyWorkloadStats {
  facultyId: string;
  facultyName: string;
  courseCode: string;
  courseName: string;
  cabin: string;
  lectures: number;
  tutorials: number;
  labs: number;
  totalTeaching: number;
  officeHours: number;
}

export interface TimetableMetadata {
  academicYear: string;
  semester: string;
  section: string;
  program: string;
  isPublished: boolean;
  lastUpdated: string;
  updatedBy: string;
}
