-- Migration: Add lecture_notes table for EduAssign Pro
-- File: supabase/migrations/20261108_lecture_notes.sql

create table if not exists public.lecture_notes (
  id uuid default gen_random_uuid() primary key,
  course_key text not null,
  course_code text,
  unit text not null,
  title text not null,
  lecture_date text not null,
  faculty_name text not null,
  faculty_id uuid references auth.users(id) on delete set null,
  file_name text not null,
  file_size text,
  summary text not null,
  file_url text,
  storage_path text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable RLS
alter table public.lecture_notes enable row level security;

-- Policies
create policy "Anyone authenticated can view lecture notes"
  on public.lecture_notes for select
  to authenticated
  using (true);

create policy "Faculty and Admin can insert lecture notes"
  on public.lecture_notes for insert
  to authenticated
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
      and profiles.role in ('faculty', 'admin')
    )
  );

create policy "Faculty and Admin can update lecture notes"
  on public.lecture_notes for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
      and profiles.role in ('faculty', 'admin')
    )
  );

create policy "Faculty and Admin can delete lecture notes"
  on public.lecture_notes for delete
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
      and profiles.role in ('faculty', 'admin')
    )
  );

-- Realtime
alter publication supabase_realtime add table public.lecture_notes;
