-- ============================================================================
-- Migration 007: Seed Verified Relational Data for Complete Campus ERP
-- ============================================================================

-- 1. Departments
INSERT INTO departments (id, code, name, head_of_department) VALUES
  ('d1000000-0000-0000-0000-000000000001', 'CSE', 'Computer Science & Engineering', 'Dr. Arvind Swaminathan'),
  ('d1000000-0000-0000-0000-000000000002', 'ECE', 'Electronics & Communication Engineering', 'Dr. Radhika Sen'),
  ('d1000000-0000-0000-0000-000000000003', 'MECH', 'Mechanical Engineering', 'Dr. Anand Joshi')
ON CONFLICT (code) DO NOTHING;

-- 2. Programs
INSERT INTO programs (id, department_id, code, name, degree, duration_years) VALUES
  ('p1000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', 'BTECH-CSE', 'B.Tech Computer Science & Engineering', 'B.Tech', 4),
  ('p1000000-0000-0000-0000-000000000002', 'd1000000-0000-0000-0000-000000000001', 'MTECH-AI', 'M.Tech Artificial Intelligence & Systems', 'M.Tech', 2)
ON CONFLICT (code) DO NOTHING;

-- 3. Sections
INSERT INTO sections (id, program_id, code, name, semester, academic_year, venue, coordinator_id) VALUES
  ('s1000000-0000-0000-0000-000000000001', 'p1000000-0000-0000-0000-000000000001', 'CSE-6A', 'B.Tech CSE - Section A', 6, '2025-2026', 'LH-201', 'cca512c3-53a1-4187-9f51-5366599d591c'),
  ('s1000000-0000-0000-0000-000000000002', 'p1000000-0000-0000-0000-000000000001', 'CSE-6B', 'B.Tech CSE - Section B', 6, '2025-2026', 'LH-202', 'cca512c3-53a1-4187-9f51-5366599d591c')
ON CONFLICT (id) DO NOTHING;

-- 4. Enroll Saiteja Ginne in CSE-6A
INSERT INTO enrollments (id, student_id, section_id, roll_number, academic_year, status) VALUES
  ('e1000000-0000-0000-0000-000000000001', 'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead', 's1000000-0000-0000-0000-000000000001', '2303A51526', '2025-2026', 'Active')
ON CONFLICT (student_id, section_id) DO NOTHING;

-- 5. Timetable Slots for Section CSE-6A
INSERT INTO timetable_slots (section_id, subject_code, subject_name, day_of_week, start_time, end_time, slot_label, venue, slot_type, faculty_id, faculty_name) VALUES
  ('s1000000-0000-0000-0000-000000000001', 'CS601', 'Distributed & Cloud Computing', 'Monday', '09:00 AM', '10:00 AM', 'Period 1', 'LH-201', 'Lecture', 'cca512c3-53a1-4187-9f51-5366599d591c', 'Dr. Arvind Swaminathan'),
  ('s1000000-0000-0000-0000-000000000001', 'CS602', 'Transformer Neural Networks', 'Monday', '10:00 AM', '11:00 AM', 'Period 2', 'LH-201', 'Lecture', 'cca512c3-53a1-4187-9f51-5366599d591c', 'Prof. Meenakshi Sundaram'),
  ('s1000000-0000-0000-0000-000000000001', 'CS605L', 'DevOps & Cloud Clusters Lab', 'Monday', '11:15 AM', '01:15 PM', 'Block Lab', 'Systems Lab 3', 'Practical', 'cca512c3-53a1-4187-9f51-5366599d591c', 'Prof. Vikram Das'),
  ('s1000000-0000-0000-0000-000000000001', 'CS604', 'Compiler Design & Vectorization', 'Monday', '02:00 PM', '03:00 PM', 'Period 4', 'LH-201', 'Lecture', 'cca512c3-53a1-4187-9f51-5366599d591c', 'Dr. Shailaja Kulkarni'),
  ('s1000000-0000-0000-0000-000000000001', 'CS603', 'High-Performance Computing (SIMD)', 'Monday', '03:00 PM', '04:00 PM', 'Period 5', 'LH-201', 'Lecture', 'cca512c3-53a1-4187-9f51-5366599d591c', 'Dr. Mahesh Natarajan'),
  -- Tuesday
  ('s1000000-0000-0000-0000-000000000001', 'CS603', 'High-Performance Computing', 'Tuesday', '09:00 AM', '10:00 AM', 'Period 1', 'LH-201', 'Lecture', 'cca512c3-53a1-4187-9f51-5366599d591c', 'Dr. Mahesh Natarajan'),
  ('s1000000-0000-0000-0000-000000000001', 'CS601', 'Distributed & Cloud Computing', 'Tuesday', '10:00 AM', '11:00 AM', 'Period 2', 'LH-201', 'Lecture', 'cca512c3-53a1-4187-9f51-5366599d591c', 'Dr. Arvind Swaminathan'),
  ('s1000000-0000-0000-0000-000000000001', 'CS602', 'Transformer Neural Networks', 'Tuesday', '11:15 AM', '12:15 PM', 'Period 3', 'LH-201', 'Lecture', 'cca512c3-53a1-4187-9f51-5366599d591c', 'Prof. Meenakshi Sundaram'),
  ('s1000000-0000-0000-0000-000000000001', 'CS604', 'Compiler Design', 'Tuesday', '02:00 PM', '03:00 PM', 'Period 4', 'LH-201', 'Lecture', 'cca512c3-53a1-4187-9f51-5366599d591c', 'Dr. Shailaja Kulkarni')
ON CONFLICT (id) DO NOTHING;

-- 6. Announcements
INSERT INTO announcements (id, title, category, content, author_name, target_audience, is_pinned) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Annual Smart Campus Innovation Showcase & Hackathon 2026', 'Academics & Events', 'Registrations are now open for the 48-hour Smart Campus Hackathon. Top projects will be incubated at the campus research park with seed funding.', 'Campus Dean Office', 'all', true),
  ('a1000000-0000-0000-0000-000000000002', 'Mid-Semester Continuous Internal Evaluation (CIE-2) Schedule Published', 'Examinations', 'CIE-2 examinations for B.Tech Semester VI will commence from October 26, 2026. Hall tickets and seating allotments are accessible via the examinations tab.', 'Controller of Examinations', 'students', true),
  ('a1000000-0000-0000-0000-000000000003', 'Campus Placement Drive: Google India & Microsoft Hiring Windows Open', 'Career & Placements', 'Eligible Semester VI students with CGPA >= 8.0 and zero active backlogs must verify their master resumes before the application deadline.', 'Placement Cell', 'students', false)
ON CONFLICT (id) DO NOTHING;

-- 7. Notifications for Saiteja Ginne
INSERT INTO notifications (id, user_id, type, title, body, link, read) VALUES
  ('n1000000-0000-0000-0000-000000000001', 'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead', 'academic', 'Mid-semester CIE Marks Uploaded', 'Dr. Arvind Swaminathan published internal marks for CS601 Distributed Systems (25/25 Mid-1).', 'grades_performance', false),
  ('n1000000-0000-0000-0000-000000000002', 'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead', 'placement', 'New Placement Drive: Google India R&D', 'Software Engineer Systems role (₹32 LPA CTC) is now accepting applications. Check your ATS score.', 'placements', false),
  ('n1000000-0000-0000-0000-000000000003', 'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead', 'library', 'Book Return Reminder: High Performance Computing', 'Book #CS-1082 is due in 3 days. Renew online to avoid overdue fines.', 'library', true)
ON CONFLICT (id) DO NOTHING;

-- 8. Library Books
INSERT INTO library_books (id, isbn, title, author, category, total_copies, available_copies, location) VALUES
  ('b1000000-0000-0000-0000-000000000001', '978-0134494166', 'Clean Architecture: A Craftsman''s Guide', 'Robert C. Martin', 'Software Engineering', 5, 3, 'Floor 2, Shelf SE-01'),
  ('b1000000-0000-0000-0000-000000000002', '978-0262033848', 'Introduction to Algorithms (CLRS)', 'Cormen, Leiserson, Rivest, Stein', 'Algorithms', 8, 4, 'Floor 1, Shelf AL-04'),
  ('b1000000-0000-0000-0000-000000000003', '978-1491950357', 'Designing Data-Intensive Applications', 'Martin Kleppmann', 'Distributed Systems', 6, 2, 'Floor 2, Shelf DS-12'),
  ('b1000000-0000-0000-0000-000000000004', '978-0131103627', 'The C Programming Language (2nd Edition)', 'Brian W. Kernighan, Dennis M. Ritchie', 'Programming', 10, 7, 'Floor 1, Shelf PR-03')
ON CONFLICT (id) DO NOTHING;

-- Library Loans for Saiteja Ginne
INSERT INTO library_loans (id, book_id, user_id, issued_at, due_date, status, renewal_count) VALUES
  ('l1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000003', 'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead', now() - interval '10 days', (CURRENT_DATE + interval '4 days')::date, 'Active', 1),
  ('l1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000001', 'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead', now() - interval '18 days', (CURRENT_DATE + interval '12 days')::date, 'Active', 0)
ON CONFLICT (id) DO NOTHING;

-- 9. Fee Invoices for Saiteja Ginne
INSERT INTO fee_invoices (id, student_id, title, semester, amount_cents, amount_formatted, due_date, status) VALUES
  ('f1000000-0000-0000-0000-000000000001', 'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead', 'Semester 6 Tuition & Academic Services Fee', 'Semester 6', 4250000, '₹42,500', '2026-11-25', 'Due'),
  ('f1000000-0000-0000-0000-000000000002', 'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead', 'Examination & Advanced Cloud Lab Fee', 'Semester 6', 350000, '₹3,500', '2026-11-30', 'Due'),
  ('f1000000-0000-0000-0000-000000000003', 'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead', 'Digital Library & Research Journal Consortium', 'Semester 6', 100000, '₹1,000', '2026-12-05', 'Due'),
  ('f1000000-0000-0000-0000-000000000004', 'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead', 'Hostel Residency & Campus Amenities (Annual)', 'Semester 5-6', 1800000, '₹18,000', '2026-08-04', 'Paid')
ON CONFLICT (id) DO NOTHING;

-- Fee Payment for the paid invoice
INSERT INTO fee_payments (id, invoice_id, student_id, amount_cents, method, transaction_id, receipt_id, status, paid_at) VALUES
  ('fp100000-0000-0000-0000-000000000001', 'f1000000-0000-0000-0000-000000000004', 'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead', 1800000, 'UPI', 'TXN-9847102941', 'UP-REC-260804', 'Completed', now() - interval '80 days')
ON CONFLICT (id) DO NOTHING;

-- 10. Audit Log Initial Entry
INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details) VALUES
  ('e0000000-0000-0000-0000-000000000001', 'SYSTEM_INITIALIZATION', 'SYSTEM', 'ERP-V7', '{"event":"Enterprise ERP schema loaded","version":"7.0"}'::jsonb)
ON CONFLICT (id) DO NOTHING;
