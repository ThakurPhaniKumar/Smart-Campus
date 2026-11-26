-- Student assignment submission uploads
-- Lets students upload solution files to a private bucket and lets faculty/admin or owner download them.

insert into storage.buckets (id, name, public)
values ('submissions', 'submissions', false)
on conflict (id) do update set public = false;

drop policy if exists "Students upload own submission files" on storage.objects;
create policy "Students upload own submission files" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Students update own submission files" on storage.objects;
create policy "Students update own submission files" on storage.objects
  for update to authenticated
  using (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Authenticated read submission files" on storage.objects;
drop policy if exists "Authorized read submission files" on storage.objects;
create policy "Authorized read submission files" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'submissions' and (
      (storage.foldername(name))[1] = auth.uid()::text or
      get_user_role() in ('faculty', 'admin')
    )
  );
