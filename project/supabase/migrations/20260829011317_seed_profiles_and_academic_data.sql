-- Create profiles for demo users with all their academic/personal data
INSERT INTO profiles (id, role, full_name, institution_id, email, department, phone, student_data, faculty_data) VALUES
(
  'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead',
  'student',
  'Ginne Saiteja',
  '2303A51526',
  'saiteja@smartcampus.edu',
  'Computer Science & Engineering',
  '+91 98765 43210',
  '{
    "program": "B.Tech CSE",
    "batch": "2023 - 2027",
    "semester": "6th Semester",
    "section": "Section C",
    "emergencyContact": "+91 98480 11223 (Father - G. Ramaiah)",
    "bloodGroup": "O+ Positive",
    "address": "H.No 4-12/A, Ananthasagar, Telangana",
    "cgpa": 8.84,
    "totalCredits": "124 / 160",
    "mentorId": "cca512c3-53a1-4187-9f51-5366599d591c",
    "mentorName": "Dr. K. V. Rao",
    "mentorEmail": "rao.kv@smartcampus.edu",
    "mentorCabin": "Tech Block 3, Room 312",
    "resumeUrl": "Saiteja_CSE_Placement_Resume_2026.pdf",
    "resumeAtsScore": 94,
    "skills": ["React.js", "Node.js", "Python", "High-Performance Computing", "OpenMP", "C++", "SQL"],
    "semesters": [
      {"sem": "Sem 1", "sgpa": 8.50, "credits": 20},
      {"sem": "Sem 2", "sgpa": 8.65, "credits": 20},
      {"sem": "Sem 3", "sgpa": 8.80, "credits": 22},
      {"sem": "Sem 4", "sgpa": 8.95, "credits": 22},
      {"sem": "Sem 5", "sgpa": 9.10, "credits": 20},
      {"sem": "Sem 6", "sgpa": 8.84, "credits": 20}
    ],
    "subjectAttendance": [
      {"code": "CS301", "attended": 28, "total": 32, "mid1Marks": 27, "mid2Marks": 29, "internalTotal": 48},
      {"code": "CS302", "attended": 27, "total": 30, "mid1Marks": 25, "mid2Marks": 26, "internalTotal": 45},
      {"code": "CS304", "attended": 19, "total": 28, "mid1Marks": 21, "mid2Marks": 23, "internalTotal": 38},
      {"code": "CE310", "attended": 24, "total": 26, "mid1Marks": 28, "mid2Marks": 29, "internalTotal": 49}
    ]
  }'::jsonb,
  NULL
),
(
  'cca512c3-53a1-4187-9f51-5366599d591c',
  'faculty',
  'Dr. K. V. Rao',
  'FAC-CSE-108',
  'rao.kv@smartcampus.edu',
  'Computer Science & Engineering',
  '+91 94401 23456',
  NULL,
  '{
    "designation": "Associate Professor & Academic Mentor",
    "handledSubjects": ["CS301 — High-Performance Computing", "CS304 — Distributed Cloud Systems"],
    "cabin": "Tech Block 3, Room 312",
    "officeHours": "Monday & Thursday: 03:00 PM - 05:00 PM",
    "specialization": "Parallel Architectures, High-Performance Computing, Distributed Systems",
    "qualification": "Ph.D. in Computer Science (IIT Madras), M.Tech (CSE)",
    "experience": "14+ Years Academic & Research Experience",
    "totalMentees": 18,
    "facultyAttendance": [
      {"date": "2026-08-27", "inTime": "08:42 AM", "outTime": "04:45 PM", "status": "Present", "mode": "Biometric RFID + Geofence"},
      {"date": "2026-08-26", "inTime": "08:50 AM", "outTime": "05:00 PM", "status": "Present", "mode": "Biometric RFID"},
      {"date": "2026-08-25", "inTime": "08:35 AM", "outTime": "04:30 PM", "status": "Present", "mode": "Biometric RFID"},
      {"date": "2026-08-24", "inTime": "—", "outTime": "—", "status": "On-Duty (Symposium)", "mode": "Faculty OD Approved"}
    ],
    "monthlyRate": 96.2,
    "casualLeave": 8.5,
    "odDays": 12,
    "mentees": [
      {"roll": "2303A51526", "name": "Ginne Saiteja", "cgpa": 8.84, "attendance": 81.7, "status": "Good Standing", "remarks": "Consistent performer"},
      {"roll": "2303A51527", "name": "M. Rahul Sharma", "cgpa": 7.42, "attendance": 71.0, "status": "Attendance Shortage Alert", "remarks": "Needs attendance counseling"},
      {"roll": "2303A51528", "name": "P. Ananya Reddy", "cgpa": 9.15, "attendance": 94.2, "status": "Deans Honor List", "remarks": "Outstanding research paper submitted"}
    ],
    "studentDirectory": [
      {"roll": "2303A51526", "name": "Ginne Saiteja", "dept": "CSE", "section": "C", "cgpa": 8.84, "attendance": 81.7, "cs301Attendance": "28/32 (88%)", "cs304Attendance": "19/28 (68%)", "asgSubmitted": "3/4", "internalScore": "48/50"},
      {"roll": "2303A51527", "name": "M. Rahul Sharma", "dept": "CSE", "section": "C", "cgpa": 7.42, "attendance": 71.0, "cs301Attendance": "22/32 (69%)", "cs304Attendance": "18/28 (64%)", "asgSubmitted": "2/4", "internalScore": "38/50"},
      {"roll": "2303A51528", "name": "P. Ananya Reddy", "dept": "CSE", "section": "C", "cgpa": 9.15, "attendance": 94.2, "cs301Attendance": "31/32 (97%)", "cs304Attendance": "27/28 (96%)", "asgSubmitted": "4/4", "internalScore": "49/50"}
    ]
  }'::jsonb
),
(
  'e0000000-0000-0000-0000-000000000001',
  'admin',
  'Dr. K. S. Venkatesh',
  'ADM-001',
  'admin@smartcampus.edu',
  'Campus Administration',
  '+91 94400 11111',
  NULL,
  NULL
)
ON CONFLICT (id) DO UPDATE SET
  role = EXCLUDED.role,
  full_name = EXCLUDED.full_name,
  institution_id = EXCLUDED.institution_id,
  email = EXCLUDED.email;

-- Create assignments
INSERT INTO assignments (subject_code, title, description, due_date, max_marks, created_by) VALUES
('CS301', 'OpenMP Parallel Matrix Multiplication Benchmark', 'Implement C/C++ program using OpenMP parallel for directives for matrix multiplication. Benchmark speedup across 1 to 16 threads against Amdahl limits.', '2026-08-30', 50, 'cca512c3-53a1-4187-9f51-5366599d591c'),
('CS304', 'Containerized Microservices Cluster on Docker & K8s', 'Construct a multi-tier student registration microservice system using Docker Compose. Deploy on local Minikube cluster with ReplicaSets.', '2026-09-05', 50, 'cca512c3-53a1-4187-9f51-5366599d591c');

-- Create study materials
INSERT INTO study_materials (subject_code, unit, title, uploader_id, uploader_name, file_size, format, ref_link) VALUES
('CS301', 'Unit I & II', 'Complete HPC Notes: Amdahl''s Law, Flynn''s Taxonomy & Cache Coherence', 'cca512c3-53a1-4187-9f51-5366599d591c', 'Dr. K. V. Rao', '4.8 MB', 'PDF', 'https://openmp.org/specifications/'),
('CS301', 'Unit III', 'OpenMP Practical Guide & Code Templates for Multithreading', 'cca512c3-53a1-4187-9f51-5366599d591c', 'Dr. K. V. Rao', '2.1 MB', 'ZIP (C++ / Makefiles)', 'https://github.com/hpc-openmp-samples'),
('CS304', 'Unit I & II', 'Cloud Architectures & Consensus Protocols Handout (Raft & Paxos)', 'cca512c3-53a1-4187-9f51-5366599d591c', 'Prof. Anil Mehta', '5.6 MB', 'PDF', 'https://raft.github.io/'),
('CE310', 'Unit I & II', 'Air & Water Pollution Control Mechanisms (ESP & ASP Technical Notes)', 'cca512c3-53a1-4187-9f51-5366599d591c', 'Dr. P. Sharmila', '6.2 MB', 'PDF', 'https://cpcb.nic.in');

-- Create a submission for the first assignment (graded)
INSERT INTO submissions (assignment_id, student_id, file_url, marks_obtained, feedback)
SELECT a.id, 'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead', '2303A51526_OpenMP_Matrix.zip', 48, 'Excellent speedup analysis and cache optimization using block tiling.'
FROM assignments a
WHERE a.subject_code = 'CS301' AND a.title LIKE 'OpenMP%';

-- Create mentorship log
INSERT INTO mentorship_logs (mentor_id, student_id, meeting_date, topic, remarks, action_items) VALUES
('cca512c3-53a1-4187-9f51-5366599d591c', 'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead', '2026-08-18', 'Semester 6 Progress & Placement Strategy', 'High technical aptitude; target top tier product roles.', '["Complete CS304 make-up tutorial", "Update resume with OpenMP benchmark figures", "Schedule mock technical interview"]'::jsonb);

-- Create application for Google drive
INSERT INTO applications (drive_id, student_id, resume_url, status)
SELECT d.id, 'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead', 'Saiteja_CSE_Placement_Resume_2026.pdf', 'Applied'
FROM placement_drives d
WHERE d.company LIKE 'Google%';
