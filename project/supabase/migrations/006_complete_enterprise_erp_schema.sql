-- ============================================================================
-- Migration 006: Complete Enterprise ERP Schema & Security Hardening
-- ============================================================================

-- 1. Security: Prevent unauthorized role escalation on profiles
CREATE OR REPLACE FUNCTION protect_profile_role()
RETURNS trigger AS $$
BEGIN
  IF NEW.role <> OLD.role AND (get_user_role() IS DISTINCT FROM 'admin') THEN
    RAISE EXCEPTION 'Only administrators can modify user roles';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_protect_profile_role ON profiles;
CREATE TRIGGER trg_protect_profile_role
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION protect_profile_role();

-- 2. Storage Buckets: Resumes, Documents & Materials
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('resumes', 'resumes', false),
  ('documents', 'documents', false),
  ('study-materials', 'study-materials', false)
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;

-- Secure policies for resumes bucket
DROP POLICY IF EXISTS "Students manage own resumes" ON storage.objects;
CREATE POLICY "Students manage own resumes" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'resumes' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id = 'resumes' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Faculty and admin view resumes" ON storage.objects;
CREATE POLICY "Faculty and admin view resumes" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'resumes' AND get_user_role() IN ('faculty', 'admin'));

-- Secure policies for documents bucket
DROP POLICY IF EXISTS "Users manage own documents" ON storage.objects;
CREATE POLICY "Users manage own documents" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'documents' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id = 'documents' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Admin view all documents" ON storage.objects;
CREATE POLICY "Admin view all documents" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'documents' AND get_user_role() = 'admin');

-- 3. Departments & Academic Programs
CREATE TABLE IF NOT EXISTS departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name text NOT NULL,
  head_of_department text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Read departments" ON departments;
CREATE POLICY "Read departments" ON departments FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Admin manage departments" ON departments;
CREATE POLICY "Admin manage departments" ON departments FOR ALL TO authenticated USING (get_user_role() = 'admin');

CREATE TABLE IF NOT EXISTS programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  department_id uuid REFERENCES departments(id) ON DELETE CASCADE,
  code text UNIQUE NOT NULL,
  name text NOT NULL,
  degree text NOT NULL DEFAULT 'B.Tech',
  duration_years int NOT NULL DEFAULT 4,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Read programs" ON programs;
CREATE POLICY "Read programs" ON programs FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Admin manage programs" ON programs;
CREATE POLICY "Admin manage programs" ON programs FOR ALL TO authenticated USING (get_user_role() = 'admin');

-- 4. Sections & Enrollments
CREATE TABLE IF NOT EXISTS sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid REFERENCES programs(id) ON DELETE CASCADE,
  code text NOT NULL, -- e.g. CSE-6A
  name text NOT NULL, -- B.Tech CSE - Section A
  semester int NOT NULL DEFAULT 6,
  academic_year text NOT NULL DEFAULT '2025-2026',
  venue text DEFAULT 'LH-201',
  coordinator_id uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Read sections" ON sections;
CREATE POLICY "Read sections" ON sections FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Admin manage sections" ON sections;
CREATE POLICY "Admin manage sections" ON sections FOR ALL TO authenticated USING (get_user_role() = 'admin');

CREATE TABLE IF NOT EXISTS enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  section_id uuid REFERENCES sections(id) ON DELETE CASCADE,
  roll_number text NOT NULL,
  academic_year text NOT NULL DEFAULT '2025-2026',
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Suspended', 'Completed', 'Dropped')),
  enrolled_at timestamptz DEFAULT now(),
  UNIQUE(student_id, section_id)
);
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Students read own enrollment" ON enrollments;
CREATE POLICY "Students read own enrollment" ON enrollments FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR get_user_role() IN ('faculty', 'admin'));
DROP POLICY IF EXISTS "Admin manage enrollments" ON enrollments;
CREATE POLICY "Admin manage enrollments" ON enrollments FOR ALL TO authenticated USING (get_user_role() = 'admin');

-- 5. Timetable Slots
CREATE TABLE IF NOT EXISTS timetable_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id uuid REFERENCES sections(id) ON DELETE CASCADE,
  subject_code text NOT NULL,
  subject_name text NOT NULL,
  day_of_week text NOT NULL CHECK (day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday')),
  start_time text NOT NULL,
  end_time text NOT NULL,
  slot_label text NOT NULL, -- e.g. Period 1, Block Lab
  venue text NOT NULL,
  slot_type text NOT NULL DEFAULT 'Lecture' CHECK (slot_type IN ('Lecture', 'Practical', 'Tutorial', 'Seminar', 'Office Hours', 'Mentorship')),
  faculty_id uuid REFERENCES auth.users(id),
  faculty_name text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE timetable_slots ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Read timetable slots" ON timetable_slots;
CREATE POLICY "Read timetable slots" ON timetable_slots FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Faculty/Admin manage timetable slots" ON timetable_slots;
CREATE POLICY "Faculty/Admin manage timetable slots" ON timetable_slots FOR ALL TO authenticated
  USING (get_user_role() IN ('faculty', 'admin'));

-- 6. Attendance Sessions & Per-Student Records
CREATE TABLE IF NOT EXISTS attendance_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id uuid REFERENCES sections(id) ON DELETE CASCADE,
  subject_code text NOT NULL,
  faculty_id uuid REFERENCES auth.users(id),
  session_date date NOT NULL DEFAULT CURRENT_DATE,
  slot_label text NOT NULL,
  status text NOT NULL DEFAULT 'Locked' CHECK (status IN ('Draft', 'Locked', 'Reopened')),
  created_at timestamptz DEFAULT now(),
  UNIQUE (section_id, subject_code, session_date, slot_label)
);
ALTER TABLE attendance_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Read attendance sessions" ON attendance_sessions;
CREATE POLICY "Read attendance sessions" ON attendance_sessions FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Faculty create attendance sessions" ON attendance_sessions;
CREATE POLICY "Faculty create attendance sessions" ON attendance_sessions FOR INSERT TO authenticated
  WITH CHECK (get_user_role() IN ('faculty', 'admin'));
DROP POLICY IF EXISTS "Faculty update attendance sessions" ON attendance_sessions;
CREATE POLICY "Faculty update attendance sessions" ON attendance_sessions FOR UPDATE TO authenticated
  USING (get_user_role() IN ('faculty', 'admin'));

CREATE TABLE IF NOT EXISTS attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES attendance_sessions(id) ON DELETE CASCADE,
  student_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('P', 'A', 'L', 'OD')),
  remarks text,
  created_at timestamptz DEFAULT now(),
  UNIQUE (session_id, student_id)
);
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Students read own attendance records" ON attendance_records;
CREATE POLICY "Students read own attendance records" ON attendance_records FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR get_user_role() IN ('faculty', 'admin'));
DROP POLICY IF EXISTS "Faculty manage attendance records" ON attendance_records;
CREATE POLICY "Faculty manage attendance records" ON attendance_records FOR ALL TO authenticated
  USING (get_user_role() IN ('faculty', 'admin'));

-- 7. Notifications & Announcements
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'system',
  title text NOT NULL,
  body text NOT NULL,
  link text,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users read own notifications" ON notifications;
CREATE POLICY "Users read own notifications" ON notifications FOR SELECT TO authenticated
  USING (user_id = auth.uid());
DROP POLICY IF EXISTS "Users update own notifications" ON notifications;
CREATE POLICY "Users update own notifications" ON notifications FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "System insert notifications" ON notifications;
CREATE POLICY "System insert notifications" ON notifications FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL DEFAULT 'General',
  content text NOT NULL,
  published_by uuid REFERENCES auth.users(id),
  author_name text,
  target_audience text NOT NULL DEFAULT 'all' CHECK (target_audience IN ('all', 'students', 'faculty')),
  is_pinned boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated read announcements" ON announcements;
CREATE POLICY "Authenticated read announcements" ON announcements FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Admin/faculty manage announcements" ON announcements;
CREATE POLICY "Admin/faculty manage announcements" ON announcements FOR ALL TO authenticated
  USING (get_user_role() IN ('admin', 'faculty'));

-- 8. Library: Books, Loans, Reservations
CREATE TABLE IF NOT EXISTS library_books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  isbn text UNIQUE,
  title text NOT NULL,
  author text NOT NULL,
  category text NOT NULL DEFAULT 'Computer Science',
  total_copies int NOT NULL DEFAULT 5,
  available_copies int NOT NULL DEFAULT 5,
  location text DEFAULT 'Floor 2, Shelf CS-14',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE library_books ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated read books" ON library_books;
CREATE POLICY "Authenticated read books" ON library_books FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Staff manage books" ON library_books;
CREATE POLICY "Staff manage books" ON library_books FOR ALL TO authenticated
  USING (get_user_role() IN ('admin', 'faculty'));

CREATE TABLE IF NOT EXISTS library_loans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid REFERENCES library_books(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  issued_at timestamptz DEFAULT now(),
  due_date date NOT NULL,
  returned_at timestamptz,
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Returned', 'Overdue')),
  renewal_count int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE library_loans ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users read own library loans" ON library_loans;
CREATE POLICY "Users read own library loans" ON library_loans FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR get_user_role() IN ('admin', 'faculty'));
DROP POLICY IF EXISTS "Users renew own loans" ON library_loans;
CREATE POLICY "Users renew own loans" ON library_loans FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR get_user_role() IN ('admin', 'faculty'));

CREATE TABLE IF NOT EXISTS library_reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid REFERENCES library_books(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Fulfilled', 'Cancelled')),
  reserved_at timestamptz DEFAULT now()
);
ALTER TABLE library_reservations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users read own reservations" ON library_reservations;
CREATE POLICY "Users read own reservations" ON library_reservations FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR get_user_role() IN ('admin', 'faculty'));
DROP POLICY IF EXISTS "Users insert reservations" ON library_reservations;
CREATE POLICY "Users insert reservations" ON library_reservations FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- 9. Fees, Invoices & Sandbox Payments
CREATE TABLE IF NOT EXISTS fee_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  semester text NOT NULL DEFAULT 'Semester 6',
  amount_cents bigint NOT NULL, -- stored in smallest unit (e.g. 4250000 = Rs 42,500.00)
  amount_formatted text NOT NULL,
  due_date date NOT NULL,
  status text NOT NULL DEFAULT 'Due' CHECK (status IN ('Due', 'Paid', 'Overdue')),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE fee_invoices ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Students read own fee invoices" ON fee_invoices;
CREATE POLICY "Students read own fee invoices" ON fee_invoices FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR get_user_role() IN ('admin', 'faculty'));
DROP POLICY IF EXISTS "Admin manage fee invoices" ON fee_invoices;
CREATE POLICY "Admin manage fee invoices" ON fee_invoices FOR ALL TO authenticated
  USING (get_user_role() = 'admin');

CREATE TABLE IF NOT EXISTS fee_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid REFERENCES fee_invoices(id) ON DELETE CASCADE,
  student_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  amount_cents bigint NOT NULL,
  method text NOT NULL DEFAULT 'UPI', -- 'UPI', 'CARD', 'NETBANKING'
  transaction_id text UNIQUE NOT NULL,
  receipt_id text UNIQUE NOT NULL,
  status text NOT NULL DEFAULT 'Completed' CHECK (status IN ('Pending', 'Completed', 'Failed')),
  gateway_signature text,
  metadata jsonb,
  paid_at timestamptz DEFAULT now()
);
ALTER TABLE fee_payments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Students read own fee payments" ON fee_payments;
CREATE POLICY "Students read own fee payments" ON fee_payments FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR get_user_role() IN ('admin', 'faculty'));
DROP POLICY IF EXISTS "Service insert fee payments" ON fee_payments;
CREATE POLICY "Service insert fee payments" ON fee_payments FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid() OR get_user_role() = 'admin');

-- 10. Mentorship Appointments & Notes
CREATE TABLE IF NOT EXISTS mentorship_appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  student_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  scheduled_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'Requested' CHECK (status IN ('Requested', 'Approved', 'Completed', 'Cancelled')),
  notes text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE mentorship_appointments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Mentorship appointment participants read" ON mentorship_appointments;
CREATE POLICY "Mentorship appointment participants read" ON mentorship_appointments FOR SELECT TO authenticated
  USING (mentor_id = auth.uid() OR student_id = auth.uid() OR get_user_role() = 'admin');
DROP POLICY IF EXISTS "Mentorship appointment participants manage" ON mentorship_appointments;
CREATE POLICY "Mentorship appointment participants manage" ON mentorship_appointments FOR ALL TO authenticated
  USING (mentor_id = auth.uid() OR student_id = auth.uid() OR get_user_role() = 'admin');

-- 11. Security Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  details jsonb,
  ip_address text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin view audit logs" ON audit_logs;
CREATE POLICY "Admin view audit logs" ON audit_logs FOR SELECT TO authenticated
  USING (get_user_role() = 'admin');
DROP POLICY IF EXISTS "Insert audit logs" ON audit_logs;
CREATE POLICY "Insert audit logs" ON audit_logs FOR INSERT TO authenticated
  WITH CHECK (true);
