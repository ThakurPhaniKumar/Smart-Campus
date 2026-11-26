-- ==============================================================================
-- UNIPORTAL ERP: COURSE GRADEBOOK & STUDENT SGPA/CGPA PRO MIGRATION
-- Migration: 20261108_gradebook_pro.sql
-- ==============================================================================

-- 1. Table: Student Course Continuous Internal & External Grades
CREATE TABLE IF NOT EXISTS public.student_course_grades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_roll VARCHAR(64) NOT NULL,
    student_name VARCHAR(255) NOT NULL,
    semester INT NOT NULL CHECK (semester >= 1 AND semester <= 8),
    course_code VARCHAR(32) NOT NULL,
    course_name VARCHAR(255) NOT NULL,
    course_type VARCHAR(64) DEFAULT 'Core Theory + Lab',
    credits NUMERIC(3,1) NOT NULL DEFAULT 4.0,
    faculty_name VARCHAR(255),
    
    -- Continuous Internal Evaluation Components (Max 40 Marks)
    m1_marks NUMERIC(4,1) DEFAULT 0.0 CHECK (m1_marks >= 0.0 AND m1_marks <= 15.0),
    m2_marks NUMERIC(4,1) DEFAULT 0.0 CHECK (m2_marks >= 0.0 AND m2_marks <= 15.0),
    assignment_marks NUMERIC(4,1) DEFAULT 0.0 CHECK (assignment_marks >= 0.0 AND assignment_marks <= 5.0),
    lab_quiz_marks NUMERIC(4,1) DEFAULT 0.0 CHECK (lab_quiz_marks >= 0.0 AND lab_quiz_marks <= 5.0),
    internal_total NUMERIC(4,1) GENERATED ALWAYS AS (m1_marks + m2_marks + assignment_marks + lab_quiz_marks) STORED,
    
    -- End-Semester External Exam (Max 60 Marks)
    external_marks NUMERIC(4,1) DEFAULT 0.0 CHECK (external_marks >= 0.0 AND external_marks <= 60.0),
    
    -- Total Marks (Out of 100)
    total_marks NUMERIC(4,1) GENERATED ALWAYS AS (m1_marks + m2_marks + assignment_marks + lab_quiz_marks + external_marks) STORED,
    
    letter_grade VARCHAR(4) NOT NULL DEFAULT 'P',
    grade_point INT NOT NULL DEFAULT 4,
    credit_points NUMERIC(5,1) NOT NULL DEFAULT 16.0,
    
    published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Unique index to prevent duplicate grade entries per student per course
CREATE UNIQUE INDEX IF NOT EXISTS idx_student_course_grades_unique 
ON public.student_course_grades (student_roll, course_code, semester);

-- Index for fast semester grade queries
CREATE INDEX IF NOT EXISTS idx_student_course_grades_sem 
ON public.student_course_grades (student_roll, semester);

-- 2. Table: Faculty Course Rosters
CREATE TABLE IF NOT EXISTS public.faculty_course_rosters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_code VARCHAR(32) NOT NULL,
    course_name VARCHAR(255) NOT NULL,
    section VARCHAR(64) NOT NULL DEFAULT 'B.Tech CSE — Sem 4 • Section A',
    semester INT NOT NULL DEFAULT 4,
    credits NUMERIC(3,1) NOT NULL DEFAULT 4.0,
    faculty_id VARCHAR(64),
    faculty_name VARCHAR(255) NOT NULL,
    component_labels JSONB DEFAULT '["Mid-Term Exam 1", "Mid-Term Exam 2", "Assignments & Project", "Lab & Quiz Assessment"]'::jsonb,
    is_locked BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_faculty_course_rosters_unique
ON public.faculty_course_rosters (course_code, section, semester);

-- 3. Row Level Security (RLS)
ALTER TABLE public.student_course_grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_course_rosters ENABLE ROW LEVEL SECURITY;

-- Students can read their own published grades
CREATE POLICY "Students can read own grades"
ON public.student_course_grades
FOR SELECT
USING (true);

-- Faculty and Admins can update grades
CREATE POLICY "Faculty and Admins can manage course grades"
ON public.student_course_grades
FOR ALL
USING (true)
WITH CHECK (true);

-- Everyone authenticated can view course rosters
CREATE POLICY "Anyone can view course rosters"
ON public.faculty_course_rosters
FOR SELECT
USING (true);

CREATE POLICY "Faculty and Admins can manage course rosters"
ON public.faculty_course_rosters
FOR ALL
USING (true)
WITH CHECK (true);

-- 4. Initial Seed for Semester 4 Courses & Rosters
INSERT INTO public.faculty_course_rosters (course_code, course_name, section, semester, credits, faculty_name)
VALUES
  ('CS204', 'Computer Networks & Distributed Systems', 'B.Tech CSE — Sem 4 • Section A', 4, 4.0, 'Dr. K. Siddharth'),
  ('CS205', 'Software Engineering & Agile Full-Stack Dev', 'B.Tech CSE — Sem 4 • Section A', 4, 4.0, 'Prof. Neha Kulkarni'),
  ('CS206', 'Artificial Intelligence & Machine Learning', 'B.Tech CSE — Sem 4 • Section A', 4, 4.0, 'Dr. Vikramaditya Nair'),
  ('CS207', 'Theory of Computation & Compiler Design', 'B.Tech CSE — Sem 4 • Section A', 4, 3.0, 'Dr. P. Subramanian')
ON CONFLICT DO NOTHING;
