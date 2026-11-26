-- Feature #1 / Security: Row-Level Security for all core tables
-- Run in Supabase SQL Editor or apply via: supabase db push

-- Enable RLS
alter table profiles enable row level security;
alter table subjects enable row level security;
alter table study_materials enable row level security;
alter table assignments enable row level security;
alter table submissions enable row level security;
alter table placement_drives enable row level security;
alter table applications enable row level security;
alter table mentorship_logs enable row level security;

-- Helper: get the current user's role
create or replace function get_user_role()
returns text as $$
  select role from profiles where id = auth.uid()
$$ language sql stable security definer;

-- ====== profiles ======
drop policy if exists "Users read own profile" on profiles;
create policy "Users read own profile" on profiles
  for select using (id = auth.uid());

drop policy if exists "Admin reads all profiles" on profiles;
create policy "Admin reads all profiles" on profiles
  for select using (get_user_role() = 'admin');

drop policy if exists "Faculty reads student profiles" on profiles;
create policy "Faculty reads student profiles" on profiles
  for select using (get_user_role() = 'faculty' and role = 'student');

drop policy if exists "Users update own profile" on profiles;
create policy "Users update own profile" on profiles
  for update using (id = auth.uid());

-- ====== subjects ======
drop policy if exists "All authenticated read subjects" on subjects;
create policy "All authenticated read subjects" on subjects
  for select using (auth.uid() is not null);

drop policy if exists "Admin/faculty manage subjects" on subjects;
create policy "Admin/faculty manage subjects" on subjects
  for all using (get_user_role() in ('admin', 'faculty'));

-- ====== study_materials ======
drop policy if exists "Authenticated read materials" on study_materials;
create policy "Authenticated read materials" on study_materials
  for select using (auth.uid() is not null);

drop policy if exists "Faculty/admin manage materials" on study_materials;
create policy "Faculty/admin manage materials" on study_materials
  for all using (get_user_role() in ('admin', 'faculty'));

-- ====== assignments ======
drop policy if exists "Authenticated read assignments" on assignments;
create policy "Authenticated read assignments" on assignments
  for select using (auth.uid() is not null);

drop policy if exists "Faculty/admin manage assignments" on assignments;
create policy "Faculty/admin manage assignments" on assignments
  for all using (get_user_role() in ('admin', 'faculty'));

-- ====== submissions ======
drop policy if exists "Students read own submissions" on submissions;
create policy "Students read own submissions" on submissions
  for select using (student_id = auth.uid());

drop policy if exists "Faculty/admin read all submissions" on submissions;
create policy "Faculty/admin read all submissions" on submissions
  for select using (get_user_role() in ('admin', 'faculty'));

drop policy if exists "Students insert own submissions" on submissions;
create policy "Students insert own submissions" on submissions
  for insert with check (student_id = auth.uid());

drop policy if exists "Faculty update submissions (grading)" on submissions;
create policy "Faculty update submissions (grading)" on submissions
  for update using (get_user_role() in ('admin', 'faculty'));

-- ====== placement_drives ======
drop policy if exists "Authenticated read drives" on placement_drives;
create policy "Authenticated read drives" on placement_drives
  for select using (auth.uid() is not null);

drop policy if exists "Admin manage drives" on placement_drives;
create policy "Admin manage drives" on placement_drives
  for all using (get_user_role() = 'admin');

-- ====== applications ======
drop policy if exists "Students read own applications" on applications;
create policy "Students read own applications" on applications
  for select using (student_id = auth.uid());

drop policy if exists "Admin read all applications" on applications;
create policy "Admin read all applications" on applications
  for select using (get_user_role() = 'admin');

drop policy if exists "Students apply" on applications;
create policy "Students apply" on applications
  for insert with check (student_id = auth.uid());

-- ====== mentorship_logs ======
drop policy if exists "Faculty/admin read mentorship logs" on mentorship_logs;
create policy "Faculty/admin read mentorship logs" on mentorship_logs
  for select using (get_user_role() in ('admin', 'faculty') or student_id = auth.uid());

drop policy if exists "Faculty insert mentorship logs" on mentorship_logs;
create policy "Faculty insert mentorship logs" on mentorship_logs
  for insert with check (get_user_role() = 'faculty' and mentor_id = auth.uid());
