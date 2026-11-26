-- Assignment prompt/question-paper uploads
alter table assignments
  add column if not exists attachment_url text,
  add column if not exists attachment_name text;

insert into storage.buckets (id, name, public)
values ('assignments', 'assignments', true)
on conflict (id) do nothing;

create policy if not exists "Faculty upload assignment files" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'assignments' and get_user_role() in ('faculty', 'admin'));

create policy if not exists "Authenticated read assignment files" on storage.objects
  for select to authenticated
  using (bucket_id = 'assignments');
