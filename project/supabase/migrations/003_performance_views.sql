-- Feature #5 / #7: Academic trend views and performance RPCs

-- View: per-student subject performance snapshot
create or replace view student_performance_snapshot as
select
  p.id as student_id,
  p.full_name,
  p.department,
  p.student_data->>'semester' as semester,
  p.student_data->>'cgpa' as cgpa,
  p.student_data->'subjectAttendance' as attendance_json,
  p.student_data->'semesters' as semester_records
from profiles p
where p.role = 'student';

-- View: assignment completion rate per student
create or replace view assignment_completion_rates as
select
  a.subject_code,
  a.title as assignment_title,
  a.max_marks,
  count(s.id) as submissions_count,
  round(avg(s.marks_obtained), 2) as avg_marks,
  round(100.0 * count(s.id) / nullif(
    (select count(*) from profiles where role = 'student'), 0
  ), 1) as completion_pct,
  count(case when s.ai_graded = true then 1 end) as ai_graded_count
from assignments a
left join submissions s on s.assignment_id = a.id
group by a.id, a.subject_code, a.title, a.max_marks;

-- RPC: get top performing students in a department
create or replace function get_top_students(dept text, lim int default 10)
returns table (
  student_id uuid,
  full_name text,
  cgpa float,
  semester text
) as $$
  select
    p.id,
    p.full_name,
    (p.student_data->>'cgpa')::float,
    p.student_data->>'semester'
  from profiles p
  where p.role = 'student'
    and (dept = '' or p.department = dept)
    and (p.student_data->>'cgpa') is not null
  order by (p.student_data->>'cgpa')::float desc
  limit lim;
$$ language sql stable;

-- RPC: attendance deficit report
create or replace function attendance_deficit_report(threshold float default 0.75)
returns table (
  student_id uuid,
  full_name text,
  email text,
  subject_code text,
  attended int,
  total int,
  attendance_pct float
) as $$
  select
    p.id,
    p.full_name,
    p.email,
    att->>'code' as subject_code,
    (att->>'attended')::int,
    (att->>'total')::int,
    case when (att->>'total')::int > 0
      then round(100.0 * (att->>'attended')::float / (att->>'total')::float, 1)
      else 100
    end as attendance_pct
  from profiles p,
    json_array_elements(p.student_data->'subjectAttendance') att
  where p.role = 'student'
    and (att->>'total')::int > 0
    and (att->>'attended')::float / (att->>'total')::float < threshold;
$$ language sql stable;
