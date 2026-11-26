-- =====================================================================
-- SMART CAMPUS ERP — EDUASSIGN PRO ASSIGNMENT MANAGEMENT SYSTEM
-- Migration: 20261107_eduassign_pro.sql
-- =====================================================================

-- 1. Enhance Assignments Table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'assignment_type') THEN
    ALTER TABLE public.assignments ADD COLUMN assignment_type VARCHAR(50) DEFAULT 'Coding Lab';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'accepted_file_types') THEN
    ALTER TABLE public.assignments ADD COLUMN accepted_file_types TEXT DEFAULT '.pdf,.zip,.py,.ipynb,.doc,.docx';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'max_file_size') THEN
    ALTER TABLE public.assignments ADD COLUMN max_file_size INT DEFAULT 25;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'allow_late_submission') THEN
    ALTER TABLE public.assignments ADD COLUMN allow_late_submission BOOLEAN DEFAULT true;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'rubric') THEN
    ALTER TABLE public.assignments ADD COLUMN rubric TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'status') THEN
    ALTER TABLE public.assignments ADD COLUMN status VARCHAR(20) DEFAULT 'published';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'section_id') THEN
    ALTER TABLE public.assignments ADD COLUMN section_id UUID;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'updated_at') THEN
    ALTER TABLE public.assignments ADD COLUMN updated_at TIMESTAMPTZ DEFAULT now();
  END IF;
END $$;

-- 2. Enhance Submissions Table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'submissions' AND column_name = 'storage_path') THEN
    ALTER TABLE public.submissions ADD COLUMN storage_path TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'submissions' AND column_name = 'original_file_name') THEN
    ALTER TABLE public.submissions ADD COLUMN original_file_name TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'submissions' AND column_name = 'file_type') THEN
    ALTER TABLE public.submissions ADD COLUMN file_type VARCHAR(100);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'submissions' AND column_name = 'file_size') THEN
    ALTER TABLE public.submissions ADD COLUMN file_size BIGINT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'submissions' AND column_name = 'student_comments') THEN
    ALTER TABLE public.submissions ADD COLUMN student_comments TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'submissions' AND column_name = 'repository_url') THEN
    ALTER TABLE public.submissions ADD COLUMN repository_url TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'submissions' AND column_name = 'attempt_number') THEN
    ALTER TABLE public.submissions ADD COLUMN attempt_number INT DEFAULT 1;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'submissions' AND column_name = 'submission_status') THEN
    ALTER TABLE public.submissions ADD COLUMN submission_status VARCHAR(30) DEFAULT 'Submitted';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'submissions' AND column_name = 'letter_grade') THEN
    ALTER TABLE public.submissions ADD COLUMN letter_grade VARCHAR(10);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'submissions' AND column_name = 'rubric_scores') THEN
    ALTER TABLE public.submissions ADD COLUMN rubric_scores JSONB;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'submissions' AND column_name = 'is_late') THEN
    ALTER TABLE public.submissions ADD COLUMN is_late BOOLEAN DEFAULT false;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'submissions' AND column_name = 'graded_at') THEN
    ALTER TABLE public.submissions ADD COLUMN graded_at TIMESTAMPTZ;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'submissions' AND column_name = 'graded_by') THEN
    ALTER TABLE public.submissions ADD COLUMN graded_by UUID;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'submissions' AND column_name = 'updated_at') THEN
    ALTER TABLE public.submissions ADD COLUMN updated_at TIMESTAMPTZ DEFAULT now();
  END IF;
END $$;

-- 3. Create Academic To-Dos Table
CREATE TABLE IF NOT EXISTS public.academic_todos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_key VARCHAR(50) NOT NULL DEFAULT 'GEN',
  title TEXT NOT NULL,
  description TEXT,
  priority VARCHAR(20) NOT NULL DEFAULT 'Medium' CHECK (priority IN ('High', 'Medium', 'Low')),
  due_date TEXT,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_assignments_course ON public.assignments(subject_code);
CREATE INDEX IF NOT EXISTS idx_assignments_due ON public.assignments(due_date);
CREATE INDEX IF NOT EXISTS idx_submissions_student ON public.submissions(student_id);
CREATE INDEX IF NOT EXISTS idx_submissions_assign ON public.submissions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_todos_user ON public.academic_todos(user_id);
CREATE INDEX IF NOT EXISTS idx_todos_due ON public.academic_todos(due_date);

-- Enable RLS
ALTER TABLE public.academic_todos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for Academic To-Dos
DROP POLICY IF EXISTS "Users manage own todos" ON public.academic_todos;
CREATE POLICY "Users manage own todos" ON public.academic_todos
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 5. Strict Submissions RLS Policies
DROP POLICY IF EXISTS "Students select own submissions" ON public.submissions;
CREATE POLICY "Students select own submissions" ON public.submissions
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = student_id OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('faculty', 'admin'))
  );

DROP POLICY IF EXISTS "Students insert own submissions" ON public.submissions;
CREATE POLICY "Students insert own submissions" ON public.submissions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "Faculty and Admin grade submissions" ON public.submissions;
CREATE POLICY "Faculty and Admin grade submissions" ON public.submissions
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = student_id OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('faculty', 'admin'))
  );

-- 6. Storage Buckets & Policies for Real Submissions
INSERT INTO storage.buckets (id, name, public)
VALUES ('submissions', 'submissions', false)
ON CONFLICT (id) DO UPDATE SET public = false;

INSERT INTO storage.buckets (id, name, public)
VALUES ('assignments', 'assignments', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Student upload assignment solutions" ON storage.objects;
CREATE POLICY "Student upload assignment solutions" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'submissions' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Student read own submissions and faculty read all" ON storage.objects;
CREATE POLICY "Student read own submissions and faculty read all" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'submissions' AND (
      (storage.foldername(name))[1] = auth.uid()::text OR
      EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('faculty', 'admin'))
    )
  );

-- 7. Supabase Realtime Setup
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'academic_todos'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.academic_todos;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'submissions'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.submissions;
  END IF;
END $$;
