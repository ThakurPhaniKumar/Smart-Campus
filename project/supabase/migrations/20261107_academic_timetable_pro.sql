-- =====================================================================
-- SMART CAMPUS ERP — ACADEMIC TIMETABLE PRO DATABASE SCHEMA & RLS
-- Migration: 20261107_academic_timetable_pro.sql
-- =====================================================================

-- 1. Academic Years
CREATE TABLE IF NOT EXISTS public.academic_years (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  year_name VARCHAR(50) NOT NULL UNIQUE, -- e.g. "2025-2026"
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Semesters
CREATE TABLE IF NOT EXISTS public.semesters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year_id UUID REFERENCES public.academic_years(id) ON DELETE CASCADE,
  semester_number INT NOT NULL CHECK (semester_number BETWEEN 1 AND 8),
  semester_code VARCHAR(20) NOT NULL, -- e.g. "SEM-7"
  term_type VARCHAR(20) DEFAULT 'Odd' CHECK (term_type IN ('Odd', 'Even', 'Summer')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (academic_year_id, semester_number)
);

-- 3. Sections
CREATE TABLE IF NOT EXISTS public.sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  semester_id UUID REFERENCES public.semesters(id) ON DELETE CASCADE,
  department VARCHAR(100) NOT NULL DEFAULT 'Computer Science & Engineering',
  section_name VARCHAR(10) NOT NULL, -- e.g. "A", "B", "C"
  batch_year VARCHAR(20) NOT NULL DEFAULT '2022-2026',
  max_capacity INT DEFAULT 65,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (semester_id, department, section_name)
);

-- 4. Subjects
CREATE TABLE IF NOT EXISTS public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_code VARCHAR(30) NOT NULL UNIQUE, -- e.g. "CS-701"
  subject_name VARCHAR(200) NOT NULL,
  short_code VARCHAR(20) NOT NULL, -- e.g. "QC"
  department VARCHAR(100) NOT NULL DEFAULT 'Computer Science & Engineering',
  credits INT NOT NULL DEFAULT 4,
  lecture_hours INT DEFAULT 3,
  tutorial_hours INT DEFAULT 1,
  practical_hours INT DEFAULT 2,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Timetable Periods
CREATE TABLE IF NOT EXISTS public.timetable_periods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_number INT NOT NULL CHECK (period_number BETWEEN 1 AND 7),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  label VARCHAR(50) NOT NULL, -- e.g. "Period 1 (09:00 - 09:55)"
  is_break BOOLEAN DEFAULT false,
  display_order INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (period_number)
);

-- 6. Faculty Assignments
CREATE TABLE IF NOT EXISTS public.faculty_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  faculty_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  faculty_name VARCHAR(150) NOT NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
  section_id UUID REFERENCES public.sections(id) ON DELETE CASCADE,
  academic_year_id UUID REFERENCES public.academic_years(id) ON DELETE CASCADE,
  designation VARCHAR(150),
  cabin VARCHAR(100),
  workload_target_hrs INT DEFAULT 18,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (faculty_id, subject_id, section_id, academic_year_id)
);

-- 7. Timetable Entries
CREATE TABLE IF NOT EXISTS public.timetable_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year_id UUID REFERENCES public.academic_years(id) ON DELETE CASCADE,
  semester_id UUID REFERENCES public.semesters(id) ON DELETE CASCADE,
  section_id UUID REFERENCES public.sections(id) ON DELETE CASCADE,
  day_of_week VARCHAR(15) NOT NULL CHECK (day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday')),
  period_number INT NOT NULL CHECK (period_number BETWEEN 1 AND 7),
  period_id UUID REFERENCES public.timetable_periods(id) ON DELETE SET NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
  faculty_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  faculty_name VARCHAR(150),
  room_id VARCHAR(50) NOT NULL, -- e.g. "LH-302", "Quantum-Lab 1"
  session_type VARCHAR(20) NOT NULL CHECK (session_type IN ('Lecture', 'Lab', 'Tutorial', 'Seminar')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  publication_status VARCHAR(20) DEFAULT 'published' CHECK (publication_status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  -- Constraint: A section cannot have two classes simultaneously
  CONSTRAINT uq_section_day_period UNIQUE (section_id, day_of_week, period_number),
  -- Constraint: A classroom cannot host two classes simultaneously
  CONSTRAINT uq_room_day_period UNIQUE (room_id, day_of_week, period_number)
);

-- 8. Faculty Availability & Office Hours
CREATE TABLE IF NOT EXISTS public.faculty_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  faculty_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  day_of_week VARCHAR(15) NOT NULL CHECK (day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday')),
  period_number INT NOT NULL CHECK (period_number BETWEEN 1 AND 7),
  availability_type VARCHAR(30) NOT NULL DEFAULT 'office_hour' CHECK (availability_type IN ('office_hour', 'research', 'department_meeting', 'unavailable')),
  note VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (faculty_id, day_of_week, period_number)
);

-- 9. Academic Holidays
CREATE TABLE IF NOT EXISTS public.academic_holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  holiday_date DATE NOT NULL UNIQUE,
  holiday_name VARCHAR(150) NOT NULL,
  holiday_type VARCHAR(50) DEFAULT 'Public Holiday',
  applies_to_department VARCHAR(100) DEFAULT 'ALL',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Timetable Notifications
CREATE TABLE IF NOT EXISTS public.timetable_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_role VARCHAR(20) NOT NULL CHECK (recipient_role IN ('all', 'student', 'faculty', 'admin')),
  section_id UUID REFERENCES public.sections(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  action_type VARCHAR(50) DEFAULT 'schedule_update',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create Indexes for performance
CREATE INDEX IF NOT EXISTS idx_timetable_section_day ON public.timetable_entries(section_id, day_of_week);
CREATE INDEX IF NOT EXISTS idx_timetable_faculty_day ON public.timetable_entries(faculty_id, day_of_week);
CREATE INDEX IF NOT EXISTS idx_timetable_room_day ON public.timetable_entries(room_id, day_of_week);
CREATE INDEX IF NOT EXISTS idx_timetable_pub_status ON public.timetable_entries(publication_status);

-- Enable Row Level Security (RLS)
ALTER TABLE public.academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetable_periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetable_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_holidays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetable_notifications ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES

-- Read policies for public/all authenticated users
CREATE POLICY "Public read academic_years" ON public.academic_years FOR SELECT TO authenticated USING (true);
CREATE POLICY "Public read semesters" ON public.semesters FOR SELECT TO authenticated USING (true);
CREATE POLICY "Public read sections" ON public.sections FOR SELECT TO authenticated USING (true);
CREATE POLICY "Public read subjects" ON public.subjects FOR SELECT TO authenticated USING (true);
CREATE POLICY "Public read timetable_periods" ON public.timetable_periods FOR SELECT TO authenticated USING (true);
CREATE POLICY "Public read academic_holidays" ON public.academic_holidays FOR SELECT TO authenticated USING (true);

-- Student: Read only their assigned timetable (or published section timetables)
CREATE POLICY "Student read published section timetable"
  ON public.timetable_entries
  FOR SELECT
  TO authenticated
  USING (
    publication_status = 'published'
  );

-- Faculty: Read their own timetable and authorized student schedules
CREATE POLICY "Faculty read own and assigned timetable"
  ON public.timetable_entries
  FOR SELECT
  TO authenticated
  USING (
    faculty_id = auth.uid() OR publication_status = 'published'
  );

-- Admin: Full manage permissions on timetable_entries
CREATE POLICY "Admin manage all timetable entries"
  ON public.timetable_entries
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Faculty Availability RLS
CREATE POLICY "Faculty read own availability"
  ON public.faculty_availability FOR SELECT TO authenticated USING (true);

CREATE POLICY "Faculty manage own availability"
  ON public.faculty_availability FOR ALL TO authenticated
  USING (faculty_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Enable Supabase Realtime
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'timetable_entries'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.timetable_entries;
  END IF;
END $$;
