import { Router, Request, Response } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';

const router = Router();

export interface CourseDef {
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

export interface FacultyDef {
  id: string;
  name: string;
  role: string;
  courseKey: string;
  cabin: string;
  email: string;
  officeSlots: Record<string, number[]>;
}

export interface SlotDef {
  course: string;
  type: 'Lecture' | 'Lab' | 'Tutorial' | 'Seminar';
  room: string;
  section?: string;
  facultyId?: string;
  facultyName?: string;
  note?: string;
}

export const COURSES: Record<string, CourseDef> = {
  QC: {
    key: 'QC',
    code: 'CS-701',
    name: 'QUANTUM COMPUTING',
    short: 'Quantum Computing',
    facultyId: 'FAC-1',
    facultyName: 'Dr. A. Vishwanath',
    defaultRoom: 'LH-302',
    badgeBg: 'bg-indigo-50 border-indigo-200 text-indigo-900',
    pillBg: 'bg-indigo-600 text-white',
    dot: 'bg-indigo-500',
  },
  AVR: {
    key: 'AVR',
    code: 'CS-702',
    name: 'AUGMENTED AND VIRTUAL REALITY',
    short: 'Augmented & VR',
    facultyId: 'FAC-2',
    facultyName: 'Prof. S. Madhavi',
    defaultRoom: 'XR-Studio 1',
    badgeBg: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    pillBg: 'bg-emerald-600 text-white',
    dot: 'bg-emerald-500',
  },
  RL: {
    key: 'RL',
    code: 'CS-703',
    name: 'REINFORCEMENT LEARNING',
    short: 'Reinforcement Learning',
    facultyId: 'FAC-3',
    facultyName: 'Dr. R. Karthik',
    defaultRoom: 'AI-Lab 204',
    badgeBg: 'bg-purple-50 border-purple-200 text-purple-900',
    pillBg: 'bg-purple-600 text-white',
    dot: 'bg-purple-500',
  },
  DCO: {
    key: 'DCO',
    code: 'CS-704',
    name: 'DATA CENTER OPERATIONS AND INFRASTRUCTURE',
    short: 'Data Center Ops',
    facultyId: 'FAC-4',
    facultyName: 'Prof. K. Srinivas',
    defaultRoom: 'Cloud-Lab 105',
    badgeBg: 'bg-amber-50 border-amber-200 text-amber-900',
    pillBg: 'bg-amber-600 text-white',
    dot: 'bg-amber-500',
  },
  FREE: {
    key: 'FREE',
    code: 'SELF',
    name: 'LIBRARY / SELF-STUDY',
    short: 'Library / Mentoring',
    facultyId: null,
    facultyName: 'Self-Guided / Proctor',
    defaultRoom: 'Central Lib',
    badgeBg: 'bg-slate-50 border-slate-200 text-slate-500',
    pillBg: 'bg-slate-400 text-white',
    dot: 'bg-slate-400',
  },
};

export const FACULTY_LIST: FacultyDef[] = [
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

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

export const PERIOD_TIMES = [
  '09:00 – 09:55',
  '09:55 – 10:50',
  '11:05 – 12:00',
  '12:00 – 12:55',
  '01:45 – 02:40',
  '02:40 – 03:35',
  '03:35 – 04:30',
];

const INITIAL_SCHEDULE: Record<string, SlotDef[]> = {
  Monday: [
    { course: 'QC', type: 'Lecture', room: 'LH-302' },
    { course: 'RL', type: 'Lecture', room: 'LH-302' },
    { course: 'AVR', type: 'Lecture', room: 'LH-302' },
    { course: 'DCO', type: 'Lecture', room: 'LH-302' },
    { course: 'QC', type: 'Lab', room: 'Quantum-Lab 1' },
    { course: 'QC', type: 'Lab', room: 'Quantum-Lab 1' },
    { course: 'FREE', type: 'Seminar', room: 'Central Lib' },
  ],
  Tuesday: [
    { course: 'RL', type: 'Lecture', room: 'LH-302' },
    { course: 'DCO', type: 'Lecture', room: 'LH-302' },
    { course: 'QC', type: 'Tutorial', room: 'LH-302' },
    { course: 'AVR', type: 'Lecture', room: 'LH-302' },
    { course: 'AVR', type: 'Lab', room: 'XR-Studio 1' },
    { course: 'AVR', type: 'Lab', room: 'XR-Studio 1' },
    { course: 'FREE', type: 'Seminar', room: 'Auditorium' },
  ],
  Wednesday: [
    { course: 'AVR', type: 'Lecture', room: 'LH-302' },
    { course: 'QC', type: 'Lecture', room: 'LH-302' },
    { course: 'DCO', type: 'Lecture', room: 'LH-302' },
    { course: 'RL', type: 'Tutorial', room: 'LH-302' },
    { course: 'RL', type: 'Lab', room: 'AI-Lab 204' },
    { course: 'RL', type: 'Lab', room: 'AI-Lab 204' },
    { course: 'QC', type: 'Lecture', room: 'LH-302' },
  ],
  Thursday: [
    { course: 'DCO', type: 'Lecture', room: 'LH-302' },
    { course: 'RL', type: 'Lecture', room: 'LH-302' },
    { course: 'QC', type: 'Lecture', room: 'LH-302' },
    { course: 'AVR', type: 'Tutorial', room: 'LH-302' },
    { course: 'DCO', type: 'Lab', room: 'Cloud-Lab 105' },
    { course: 'DCO', type: 'Lab', room: 'Cloud-Lab 105' },
    { course: 'RL', type: 'Lecture', room: 'LH-302' },
  ],
  Friday: [
    { course: 'QC', type: 'Lecture', room: 'LH-302' },
    { course: 'AVR', type: 'Lecture', room: 'LH-302' },
    { course: 'RL', type: 'Lecture', room: 'LH-302' },
    { course: 'DCO', type: 'Tutorial', room: 'LH-302' },
    { course: 'RL', type: 'Lecture', room: 'LH-302' },
    { course: 'QC', type: 'Lecture', room: 'LH-302' },
    { course: 'FREE', type: 'Seminar', room: 'Sports / Club' },
  ],
  Saturday: [
    { course: 'AVR', type: 'Lecture', room: 'LH-302' },
    { course: 'DCO', type: 'Lecture', room: 'LH-302' },
    { course: 'QC', type: 'Tutorial', room: 'LH-302' },
    { course: 'RL', type: 'Tutorial', room: 'LH-302' },
    { course: 'FREE', type: 'Seminar', room: 'Project Wing' },
    { course: 'FREE', type: 'Seminar', room: 'Project Wing' },
    { course: 'FREE', type: 'Seminar', room: 'Self-Study' },
  ],
};

// In-memory master schedule store with reset capability
let currentSchedule: Record<string, SlotDef[]> = JSON.parse(JSON.stringify(INITIAL_SCHEDULE));
let isPublished = true;
let lastUpdated = new Date().toISOString();

// Helper: Conflict Validation Engine
function validateSlotConflict(
  day: string,
  periodIdx: number,
  courseKey: string,
  room: string,
  ignoreSameSlot: boolean = true
): { valid: boolean; message?: string } {
  if (!DAYS.includes(day as any)) {
    return { valid: false, message: `Invalid day of week: ${day}` };
  }
  if (periodIdx < 0 || periodIdx > 6) {
    return { valid: false, message: `Period index out of bounds (0-6 allowed)` };
  }

  const targetCourse = COURSES[courseKey];
  if (!targetCourse) {
    return { valid: false, message: `Unknown course key: ${courseKey}` };
  }

  // If FREE slot, allow without conflict
  if (courseKey === 'FREE') {
    return { valid: true };
  }

  // Check 1: Faculty overlap (If faculty is scheduled in another section or concurrent commitment)
  // For the current section, check if faculty is already assigned in another room or course
  const existingSlot = currentSchedule[day]?.[periodIdx];
  if (existingSlot && !ignoreSameSlot && existingSlot.course !== 'FREE') {
    if (existingSlot.room === room && existingSlot.course !== courseKey) {
      return {
        valid: false,
        message: `Room conflict: ${room} is already booked for ${existingSlot.course} at ${PERIOD_TIMES[periodIdx]} on ${day}.`,
      };
    }
  }

  // Check Faculty office hour clash
  const facObj = FACULTY_LIST.find((f) => f.courseKey === courseKey);
  if (facObj) {
    const officePeriods = facObj.officeSlots[day] || [];
    if (officePeriods.includes(periodIdx)) {
      return {
        valid: false,
        message: `Faculty scheduling conflict: ${facObj.name} has scheduled Student Consultation / Office Hours during ${PERIOD_TIMES[periodIdx]} on ${day}.`,
      };
    }
  }

  return { valid: true };
}

// 1. Get Master Timetable
router.get('/master', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      schedule: currentSchedule,
      courses: COURSES,
      facultyList: FACULTY_LIST,
      days: DAYS,
      periodTimes: PERIOD_TIMES,
      metadata: {
        academicYear: '2025-2026',
        semester: 'Semester VII (B.Tech CSE)',
        section: 'Section A',
        isPublished,
        lastUpdated,
      },
    },
  });
});

// 2. Validate Slot Conflict Check
router.post('/check-conflict', (req: Request, res: Response) => {
  const { day, periodIndex, course, room } = req.body;
  const result = validateSlotConflict(day, Number(periodIndex), course, room || 'LH-302', false);
  res.json({
    success: true,
    data: {
      valid: result.valid,
      message: result.message || 'No scheduling conflicts detected. Slot is clear for assignment.',
    },
  });
});

// 3. Update or Assign Slot
router.post('/slot', (req: Request, res: Response) => {
  const { day, periodIndex, course, type, room, force } = req.body;

  if (!day || periodIndex === undefined || !course) {
    res.status(400).json({ success: false, error: 'Missing required fields: day, periodIndex, course' });
    return;
  }

  const pIdx = Number(periodIndex);
  const conflict = validateSlotConflict(day, pIdx, course, room || 'LH-302', true);

  if (!conflict.valid && !force) {
    res.status(409).json({
      success: false,
      error: conflict.message,
      conflictDetected: true,
    });
    return;
  }

  if (!currentSchedule[day]) {
    res.status(400).json({ success: false, error: `Invalid day: ${day}` });
    return;
  }

  currentSchedule[day][pIdx] = {
    course,
    type: type || 'Lecture',
    room: room?.trim() || COURSES[course]?.defaultRoom || 'LH-302',
  };

  lastUpdated = new Date().toISOString();

  res.json({
    success: true,
    data: {
      message: `Successfully scheduled ${course} on ${day} Period ${pIdx + 1}`,
      updatedSlot: currentSchedule[day][pIdx],
      schedule: currentSchedule,
    },
  });
});

// 4. Get Faculty Individual Schedule & Workload
router.get('/faculty/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const faculty = FACULTY_LIST.find((f) => f.id === id);

  if (!faculty) {
    res.status(404).json({ success: false, error: `Faculty with ID ${id} not found` });
    return;
  }

  const assignedCourse = COURSES[faculty.courseKey];
  let lectures = 0;
  let labs = 0;
  let tutorials = 0;

  const facultyDaySchedule: Record<string, any[]> = {};

  DAYS.forEach((day) => {
    const slots = currentSchedule[day] || [];
    const officeHours = faculty.officeSlots[day] || [];

    facultyDaySchedule[day] = slots.map((s, idx) => {
      const isTeaching = s.course === faculty.courseKey;
      const isOffice = !isTeaching && officeHours.includes(idx);

      if (isTeaching) {
        if (s.type === 'Lecture') lectures++;
        else if (s.type === 'Lab') labs++;
        else if (s.type === 'Tutorial') tutorials++;
      }

      return {
        periodIndex: idx,
        time: PERIOD_TIMES[idx],
        isTeaching,
        isOffice,
        sessionType: isTeaching ? s.type : isOffice ? 'Office Hour' : 'Free',
        room: isTeaching ? s.room : isOffice ? faculty.cabin : 'Available',
        details: isTeaching ? `${assignedCourse.short} (CSE VII-A)` : isOffice ? 'Student Consultation' : 'Research / Open',
      };
    });
  });

  res.json({
    success: true,
    data: {
      faculty,
      course: assignedCourse,
      weeklySchedule: facultyDaySchedule,
      workload: {
        lectures,
        labs,
        tutorials,
        totalTeachingHours: lectures + labs + tutorials,
        officeHours: 3,
        totalCommittedHours: lectures + labs + tutorials + 3,
      },
    },
  });
});

// 5. Toggle Timetable Publication (Faculty & Admin only)
router.post('/publish', requireAuth, requireRole(['faculty', 'admin']), (req: Request, res: Response) => {
  const { publish } = req.body;
  if (typeof publish === 'boolean') {
    isPublished = publish;
  } else {
    isPublished = !isPublished;
  }
  lastUpdated = new Date().toISOString();

  res.json({
    success: true,
    data: {
      isPublished,
      lastUpdated,
      message: `Timetable has been marked as ${isPublished ? 'Published & Active' : 'Draft / Under Review'}`,
    },
  });
});

// 6. Reset Timetable to Institutional Approved Default (Faculty & Admin only)
router.post('/reset', requireAuth, requireRole(['faculty', 'admin']), (_req: Request, res: Response) => {
  currentSchedule = JSON.parse(JSON.stringify(INITIAL_SCHEDULE));
  lastUpdated = new Date().toISOString();
  isPublished = true;

  res.json({
    success: true,
    data: {
      message: 'Timetable has been reset to the approved institutional default schedule.',
      schedule: currentSchedule,
      lastUpdated,
      isPublished,
    },
  });
});

export default router;
