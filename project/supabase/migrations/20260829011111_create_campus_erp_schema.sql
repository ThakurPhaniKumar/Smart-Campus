/*
# Smart Campus ERP — Core Schema

1. Purpose
   Dual-portal (Student & Faculty) academic ERP with attendance, assignments,
   syllabus materials, grades, mentorship, and placement drives.

2. New Tables
   - profiles: user role + personal details linked to auth.users
   - subjects: course catalog
   - study_materials: faculty-uploaded notes
   - assignments: faculty-created assignments
   - submissions: student assignment submissions + grades
   - placement_drives: company placement drives
   - applications: student applications to drives
   - mentorship_logs: mentor-mentee counseling records

3. Security
   RLS enabled on all tables. Owner-scoped policies using auth.uid().
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('student','faculty','admin')),
  full_name text NOT NULL,
  institution_id text NOT NULL,
  email text NOT NULL,
  department text,
  phone text,
  avatar_url text,
  student_data jsonb,
  faculty_data jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE TABLE IF NOT EXISTS subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  name text NOT NULL,
  credits int DEFAULT 3,
  faculty_name text,
  semester int,
  syllabus_units jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_subjects" ON subjects;
CREATE POLICY "read_subjects" ON subjects FOR SELECT
  TO authenticated USING (true);

CREATE TABLE IF NOT EXISTS study_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_code text NOT NULL,
  unit text,
  title text NOT NULL,
  uploader_id uuid REFERENCES auth.users(id),
  uploader_name text,
  file_url text,
  ref_link text,
  file_size text,
  format text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE study_materials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_materials" ON study_materials;
CREATE POLICY "read_materials" ON study_materials FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "insert_materials" ON study_materials;
CREATE POLICY "insert_materials" ON study_materials FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = uploader_id);

DROP POLICY IF EXISTS "delete_own_materials" ON study_materials;
CREATE POLICY "delete_own_materials" ON study_materials FOR DELETE
  TO authenticated USING (auth.uid() = uploader_id);

CREATE TABLE IF NOT EXISTS assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_code text NOT NULL,
  title text NOT NULL,
  description text,
  due_date date,
  max_marks int DEFAULT 50,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_assignments" ON assignments;
CREATE POLICY "read_assignments" ON assignments FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_assignments" ON assignments;
CREATE POLICY "insert_own_assignments" ON assignments FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = created_by);

DROP POLICY IF EXISTS "delete_own_assignments" ON assignments;
CREATE POLICY "delete_own_assignments" ON assignments FOR DELETE
  TO authenticated USING (auth.uid() = created_by);

CREATE TABLE IF NOT EXISTS submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid REFERENCES assignments(id) ON DELETE CASCADE,
  student_id uuid REFERENCES auth.users(id),
  file_url text,
  submitted_at timestamptz DEFAULT now(),
  marks_obtained int,
  feedback text
);

ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_submissions" ON submissions;
CREATE POLICY "read_submissions" ON submissions FOR SELECT
  TO authenticated USING (auth.uid() = student_id OR EXISTS (SELECT 1 FROM assignments WHERE assignments.id = submissions.assignment_id AND assignments.created_by = auth.uid()));

DROP POLICY IF EXISTS "insert_own_submissions" ON submissions;
CREATE POLICY "insert_own_submissions" ON submissions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "grade_submissions" ON submissions;
CREATE POLICY "grade_submissions" ON submissions FOR UPDATE
  TO authenticated USING (EXISTS (SELECT 1 FROM assignments WHERE assignments.id = submissions.assignment_id AND assignments.created_by = auth.uid()));

CREATE TABLE IF NOT EXISTS placement_drives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company text NOT NULL,
  role text,
  ctc text,
  location text,
  min_cgpa numeric,
  deadline date,
  description text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE placement_drives ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_drives" ON placement_drives;
CREATE POLICY "read_drives" ON placement_drives FOR SELECT
  TO authenticated USING (true);

CREATE TABLE IF NOT EXISTS applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  drive_id uuid REFERENCES placement_drives(id) ON DELETE CASCADE,
  student_id uuid REFERENCES auth.users(id),
  resume_url text,
  status text DEFAULT 'Applied',
  applied_at timestamptz DEFAULT now()
);

ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_applications" ON applications;
CREATE POLICY "read_applications" ON applications FOR SELECT
  TO authenticated USING (
    auth.uid() = student_id OR 
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('faculty', 'admin'))
  );

DROP POLICY IF EXISTS "insert_own_applications" ON applications;
CREATE POLICY "insert_own_applications" ON applications FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "update_own_applications" ON applications;
CREATE POLICY "update_own_applications" ON applications FOR UPDATE
  TO authenticated USING (auth.uid() = student_id) WITH CHECK (auth.uid() = student_id);

CREATE TABLE IF NOT EXISTS mentorship_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id uuid REFERENCES auth.users(id),
  student_id uuid REFERENCES auth.users(id),
  meeting_date date,
  topic text,
  remarks text,
  action_items jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE mentorship_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_mentorship" ON mentorship_logs;
CREATE POLICY "read_mentorship" ON mentorship_logs FOR SELECT
  TO authenticated USING (auth.uid() = mentor_id OR auth.uid() = student_id);

DROP POLICY IF EXISTS "insert_mentorship" ON mentorship_logs;
CREATE POLICY "insert_mentorship" ON mentorship_logs FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = mentor_id OR auth.uid() = student_id);

DROP POLICY IF EXISTS "update_mentorship" ON mentorship_logs;
CREATE POLICY "update_mentorship" ON mentorship_logs FOR UPDATE
  TO authenticated USING (auth.uid() = mentor_id OR auth.uid() = student_id);
