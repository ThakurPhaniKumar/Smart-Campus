import { api } from '../lib/api.ts';
import { supabase } from '../lib/supabase.ts';
import type {
  CourseCatalogItem,
  FacultyProfileItem,
  TimetableSlot,
  WeeklySchedule,
  TimetablePeriod,
  TimetableConflict,
  FacultyWorkloadStats,
  TimetableMetadata,
  DayOfWeek,
  SessionType,
} from '../types/timetable.ts';

export const DAYS_LIST: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const TIMETABLE_PERIODS: TimetablePeriod[] = [
  { periodNumber: 1, index: 0, startTime: '09:00', endTime: '09:55', displayTime: '09:00 – 09:55' },
  { periodNumber: 2, index: 1, startTime: '09:55', endTime: '10:50', displayTime: '09:55 – 10:50' },
  { periodNumber: 3, index: 2, startTime: '11:05', endTime: '12:00', displayTime: '11:05 – 12:00' },
  { periodNumber: 4, index: 3, startTime: '12:00', endTime: '12:55', displayTime: '12:00 – 12:55' },
  { periodNumber: 5, index: 4, startTime: '01:45', endTime: '02:40', displayTime: '01:45 – 02:40' },
  { periodNumber: 6, index: 5, startTime: '02:40', endTime: '03:35', displayTime: '02:40 – 03:35' },
  { periodNumber: 7, index: 6, startTime: '03:35', endTime: '04:30', displayTime: '03:35 – 04:30' },
];

export const COURSES_CATALOG: Record<string, CourseCatalogItem> = {
  QC: {
    key: 'QC',
    code: 'CS-701',
    name: 'QUANTUM COMPUTING',
    short: 'Quantum Computing',
    facultyId: 'FAC-1',
    facultyName: 'Dr. A. Vishwanath',
    defaultRoom: 'LH-302',
    badgeBg: 'bg-indigo-50 border-indigo-200 text-indigo-900 dark:bg-emerald-950/40 dark:border-emerald-500/30 dark:text-emerald-300',
    pillBg: 'bg-indigo-600 text-white dark:bg-emerald-600',
    dot: 'bg-indigo-500 dark:bg-emerald-400',
  },
  AVR: {
    key: 'AVR',
    code: 'CS-702',
    name: 'AUGMENTED AND VIRTUAL REALITY',
    short: 'Augmented & VR',
    facultyId: 'FAC-2',
    facultyName: 'Prof. S. Madhavi',
    defaultRoom: 'XR-Studio 1',
    badgeBg: 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-teal-950/40 dark:border-teal-500/30 dark:text-teal-300',
    pillBg: 'bg-emerald-600 text-white dark:bg-teal-600',
    dot: 'bg-emerald-500 dark:bg-teal-400',
  },
  RL: {
    key: 'RL',
    code: 'CS-703',
    name: 'REINFORCEMENT LEARNING',
    short: 'Reinforcement Learning',
    facultyId: 'FAC-3',
    facultyName: 'Dr. R. Karthik',
    defaultRoom: 'AI-Lab 204',
    badgeBg: 'bg-purple-50 border-purple-200 text-purple-900 dark:bg-violet-950/40 dark:border-violet-500/30 dark:text-violet-300',
    pillBg: 'bg-purple-600 text-white dark:bg-violet-600',
    dot: 'bg-purple-500 dark:bg-violet-400',
  },
  DCO: {
    key: 'DCO',
    code: 'CS-704',
    name: 'DATA CENTER OPERATIONS AND INFRASTRUCTURE',
    short: 'Data Center Ops',
    facultyId: 'FAC-4',
    facultyName: 'Prof. K. Srinivas',
    defaultRoom: 'Cloud-Lab 105',
    badgeBg: 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-500/30 dark:text-amber-300',
    pillBg: 'bg-amber-600 text-white dark:bg-amber-600',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  FREE: {
    key: 'FREE',
    code: 'SELF',
    name: 'LIBRARY / SELF-STUDY',
    short: 'Library / Mentoring',
    facultyId: null,
    facultyName: 'Self-Guided / Proctor',
    defaultRoom: 'Central Lib',
    badgeBg: 'bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-800/40 dark:border-slate-700/50 dark:text-slate-400',
    pillBg: 'bg-slate-400 text-white dark:bg-slate-700',
    dot: 'bg-slate-400 dark:bg-slate-600',
  },
};

export const FACULTY_ROSTER: FacultyProfileItem[] = [
  {
    id: 'FAC-1',
    name: 'Dr. A. Vishwanath',
    role: 'Professor & Dean (Quantum Systems)',
    courseKey: 'QC',
    cabin: 'Block-A • Cabin 304',
    email: 'vishwanath.cs@university.edu',
    officeSlots: {
      Monday: [2],
      Wednesday: [1],
      Friday: [3],
    },
  },
  {
    id: 'FAC-2',
    name: 'Prof. S. Madhavi',
    role: 'Associate Professor (Immersive Media & XR)',
    courseKey: 'AVR',
    cabin: 'XR Innovation Wing • C-108',
    email: 'madhavi.avr@university.edu',
    officeSlots: {
      Tuesday: [1],
      Thursday: [2],
      Saturday: [3],
    },
  },
  {
    id: 'FAC-3',
    name: 'Dr. R. Karthik',
    role: 'Associate Professor (Autonomous Agents & RL)',
    courseKey: 'RL',
    cabin: 'AI Research Center • R-202',
    email: 'karthik.rl@university.edu',
    officeSlots: {
      Monday: [5],
      Wednesday: [3],
      Friday: [1],
    },
  },
  {
    id: 'FAC-4',
    name: 'Prof. K. Srinivas',
    role: 'Assistant Professor (Cloud & Data Center Infra)',
    courseKey: 'DCO',
    cabin: 'Systems Block • S-112',
    email: 'srinivas.dco@university.edu',
    officeSlots: {
      Tuesday: [3],
      Thursday: [5],
      Saturday: [2],
    },
  },
];

export const INITIAL_TIMETABLE_SCHEDULE: WeeklySchedule = {
  Monday: [
    { course: 'QC', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'RL', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'AVR', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'DCO', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'QC', type: 'Lab', room: 'Quantum-Lab 1', section: 'CSE VII-A' },
    { course: 'QC', type: 'Lab', room: 'Quantum-Lab 1', section: 'CSE VII-A' },
    { course: 'FREE', type: 'Seminar', room: 'Central Lib', section: 'CSE VII-A' },
  ],
  Tuesday: [
    { course: 'RL', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'DCO', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'QC', type: 'Tutorial', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'AVR', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'AVR', type: 'Lab', room: 'XR-Studio 1', section: 'CSE VII-A' },
    { course: 'AVR', type: 'Lab', room: 'XR-Studio 1', section: 'CSE VII-A' },
    { course: 'FREE', type: 'Seminar', room: 'Auditorium', section: 'CSE VII-A' },
  ],
  Wednesday: [
    { course: 'AVR', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'QC', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'DCO', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'RL', type: 'Tutorial', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'RL', type: 'Lab', room: 'AI-Lab 204', section: 'CSE VII-A' },
    { course: 'RL', type: 'Lab', room: 'AI-Lab 204', section: 'CSE VII-A' },
    { course: 'QC', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
  ],
  Thursday: [
    { course: 'DCO', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'RL', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'QC', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'AVR', type: 'Tutorial', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'DCO', type: 'Lab', room: 'Cloud-Lab 105', section: 'CSE VII-A' },
    { course: 'DCO', type: 'Lab', room: 'Cloud-Lab 105', section: 'CSE VII-A' },
    { course: 'RL', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
  ],
  Friday: [
    { course: 'QC', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'AVR', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'RL', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'DCO', type: 'Tutorial', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'RL', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'QC', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'FREE', type: 'Seminar', room: 'Sports / Club', section: 'CSE VII-A' },
  ],
  Saturday: [
    { course: 'AVR', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'DCO', type: 'Lecture', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'QC', type: 'Tutorial', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'RL', type: 'Tutorial', room: 'LH-302', section: 'CSE VII-A' },
    { course: 'FREE', type: 'Seminar', room: 'Project Wing', section: 'CSE VII-A' },
    { course: 'FREE', type: 'Seminar', room: 'Project Wing', section: 'CSE VII-A' },
    { course: 'FREE', type: 'Seminar', room: 'Self-Study', section: 'CSE VII-A' },
  ],
};

const STORAGE_KEY = 'smart_campus_master_timetable_v2';
const STORAGE_META_KEY = 'smart_campus_timetable_meta_v2';

export const timetableService = {
  // Load Schedule (from API if available, with localStorage and Initial fallback)
  async getSchedule(): Promise<{ schedule: WeeklySchedule; metadata: TimetableMetadata }> {
    try {
      const res = await api.timetable.getMaster();
      if (res.data?.schedule) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(res.data.schedule));
        if (res.data.metadata) {
          localStorage.setItem(STORAGE_META_KEY, JSON.stringify(res.data.metadata));
        }
        return {
          schedule: res.data.schedule as WeeklySchedule,
          metadata: (res.data.metadata || {
            academicYear: '2025-2026',
            semester: 'Semester VII (B.Tech CSE)',
            section: 'Section A',
            program: 'Computer Science and Engineering',
            isPublished: true,
            lastUpdated: new Date().toISOString(),
            updatedBy: 'Academic Registrar',
          }) as TimetableMetadata,
        };
      }
    } catch {
      // Offline or network error
    }

    // Try localStorage
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      const meta = localStorage.getItem(STORAGE_META_KEY);
      if (cached) {
        return {
          schedule: JSON.parse(cached),
          metadata: meta
            ? JSON.parse(meta)
            : {
                academicYear: '2025-2026',
                semester: 'Semester VII (B.Tech CSE)',
                section: 'Section A',
                program: 'Computer Science and Engineering',
                isPublished: true,
                lastUpdated: new Date().toISOString(),
                updatedBy: 'Academic Registrar',
              },
        };
      }
    } catch {
      // Ignore
    }

    return {
      schedule: JSON.parse(JSON.stringify(INITIAL_TIMETABLE_SCHEDULE)),
      metadata: {
        academicYear: '2025-2026',
        semester: 'Semester VII (B.Tech CSE)',
        section: 'Section A',
        program: 'Computer Science and Engineering',
        isPublished: true,
        lastUpdated: new Date().toISOString(),
        updatedBy: 'Academic Registrar',
      },
    };
  },

  // Save / Update Slot
  async updateSlot(
    schedule: WeeklySchedule,
    day: DayOfWeek,
    periodIndex: number,
    slot: { course: string; type: SessionType; room: string }
  ): Promise<{ success: boolean; error?: string; schedule: WeeklySchedule }> {
    // 1. Conflict Check
    const conflict = this.checkConflict(schedule, day, periodIndex, slot.course, slot.room);
    if (conflict && conflict.severity === 'error') {
      return { success: false, error: conflict.message, schedule };
    }

    // 2. Local mutation
    const updated = JSON.parse(JSON.stringify(schedule)) as WeeklySchedule;
    if (!updated[day]) return { success: false, error: `Invalid day ${day}`, schedule };

    updated[day][periodIndex] = {
      course: slot.course,
      type: slot.type,
      room: slot.room,
      section: 'CSE VII-A',
      facultyName: COURSES_CATALOG[slot.course]?.facultyName,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    // 3. API sync attempt
    try {
      await api.timetable.updateSlot({
        day,
        periodIndex,
        course: slot.course,
        type: slot.type,
        room: slot.room,
      });
    } catch {
      // Server offline; local sync preserved
    }

    return { success: true, schedule: updated };
  },

  // Check Conflict algorithm
  checkConflict(
    schedule: WeeklySchedule,
    day: DayOfWeek,
    periodIndex: number,
    courseKey: string,
    room: string
  ): TimetableConflict | null {
    if (courseKey === 'FREE') return null;

    // Faculty office hours clash
    const fac = FACULTY_ROSTER.find((f) => f.courseKey === courseKey);
    if (fac) {
      const officePeriods = fac.officeSlots[day] || [];
      if (officePeriods.includes(periodIndex)) {
        return {
          type: 'faculty_double_booked',
          severity: 'error',
          day,
          periodIndex,
          conflictingFaculty: fac.name,
          message: `Scheduling Conflict: ${fac.name} is reserved for Student Consultation & Office Hours during Period ${periodIndex + 1} (${TIMETABLE_PERIODS[periodIndex].displayTime}) on ${day}.`,
        };
      }
    }

    // Room double-booking across other periods in this slot
    const currentDaySlots = schedule[day] || [];
    for (let p = 0; p < currentDaySlots.length; p++) {
      if (p !== periodIndex && currentDaySlots[p].room === room && currentDaySlots[p].course !== 'FREE') {
        // Different period, acceptable
      }
    }

    return null;
  },

  // Calculate stats for student schedule
  calculateStudentStats(schedule: WeeklySchedule) {
    let lectures = 0;
    let tutorials = 0;
    let labs = 0;
    let activeClasses = 0;

    DAYS_LIST.forEach((day) => {
      (schedule[day] || []).forEach((slot) => {
        if (slot.course !== 'FREE') {
          activeClasses += 1;
          if (slot.type === 'Lecture') lectures += 1;
          else if (slot.type === 'Tutorial') tutorials += 1;
          else if (slot.type === 'Lab') labs += 1;
        }
      });
    });

    return {
      activeClasses,
      lectures,
      tutorials,
      labs,
      breakdownText: `${lectures}L • ${tutorials}T • ${labs}P`,
    };
  },

  // Calculate faculty workloads
  calculateFacultyWorkload(schedule: WeeklySchedule): FacultyWorkloadStats[] {
    return FACULTY_ROSTER.map((fac) => {
      const course = COURSES_CATALOG[fac.courseKey] || COURSES_CATALOG.FREE;
      let lectures = 0;
      let tutorials = 0;
      let labs = 0;

      DAYS_LIST.forEach((d) => {
        (schedule[d] || []).forEach((s) => {
          if (s.course === fac.courseKey) {
            if (s.type === 'Lecture') lectures++;
            else if (s.type === 'Tutorial') tutorials++;
            else if (s.type === 'Lab') labs++;
          }
        });
      });

      return {
        facultyId: fac.id,
        facultyName: fac.name,
        courseCode: course.code,
        courseName: course.name,
        cabin: fac.cabin,
        lectures,
        tutorials,
        labs,
        totalTeaching: lectures + tutorials + labs,
        officeHours: 3,
      };
    });
  },

  // Reset to default
  async resetSchedule(): Promise<WeeklySchedule> {
    const fresh = JSON.parse(JSON.stringify(INITIAL_TIMETABLE_SCHEDULE));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    try {
      await api.timetable.reset();
    } catch {
      // Server offline; local fallback
    }
    return fresh;
  },

  // Toggle publish status
  async togglePublish(currentStatus: boolean): Promise<boolean> {
    const next = !currentStatus;
    try {
      await api.timetable.publish(next);
    } catch {
      // Local fallback
    }
    return next;
  },

  // Export to CSV
  exportCsv(schedule: WeeklySchedule) {
    const periodHeaders = TIMETABLE_PERIODS.map((p) => `"Period ${p.periodNumber} (${p.displayTime})"`).join(',');
    const lines = [
      'SMART CAMPUS ERP — ACADEMIC MASTER TIMETABLE',
      'Program: B.Tech Computer Science & Engineering | Semester VII | Section A',
      `Exported: ${new Date().toLocaleString()}`,
      '',
      `Day,${periodHeaders}`,
    ];

    DAYS_LIST.forEach((day) => {
      const row = (schedule[day] || []).map((s) => {
        const c = COURSES_CATALOG[s.course] || COURSES_CATALOG.FREE;
        return `"${c.short} [${s.type}] (${s.room} - ${c.facultyName})"`;
      });
      lines.push(`${day},${row.join(',')}`);
    });

    lines.push('');
    lines.push('FACULTY TEACHING & CONSULTATION ROSTER');
    lines.push('Faculty Name,Role / Designation,Assigned Course,Room / Cabin,Office Hours');
    FACULTY_ROSTER.forEach((f) => {
      const c = COURSES_CATALOG[f.courseKey];
      lines.push(`"${f.name}","${f.role}","${c.code} - ${c.name}","${f.cabin}","3 hrs / week"`);
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Academic_Timetable_CSE_Sem7_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  // Subscribe to real-time changes
  subscribeToChanges(callback: (payload: any) => void) {
    try {
      const channel = supabase
        .channel('timetable_entries_changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'timetable_entries' },
          (payload) => callback(payload)
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch {
      return () => {};
    }
  },
};
