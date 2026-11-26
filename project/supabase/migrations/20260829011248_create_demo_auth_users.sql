-- Create demo users directly in auth.users so they can sign in via Supabase Auth.
-- GoTrue stores bcrypt hashes in encrypted_password. We use crypt() from pgcrypto
-- with bf (bcrypt) to generate a compatible hash for "password123".

INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data
) VALUES
(
  '00000000-0000-0000-0000-000000000000',
  'a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead',
  'authenticated',
  'authenticated',
  'saiteja@smartcampus.edu',
  crypt('password123', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"role":"student","full_name":"Ginne Saiteja","institution_id":"2303A51526"}'::jsonb
),
(
  '00000000-0000-0000-0000-000000000000',
  'cca512c3-53a1-4187-9f51-5366599d591c',
  'authenticated',
  'authenticated',
  'rao.kv@smartcampus.edu',
  crypt('password123', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"role":"faculty","full_name":"Dr. K. V. Rao","institution_id":"FAC-CSE-108"}'::jsonb
),
(
  '00000000-0000-0000-0000-000000000000',
  'e0000000-0000-0000-0000-000000000001',
  'authenticated',
  'authenticated',
  'admin@smartcampus.edu',
  crypt('password123', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"role":"admin","full_name":"Dr. K. S. Venkatesh","institution_id":"ADM-001"}'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  encrypted_password = EXCLUDED.encrypted_password,
  raw_user_meta_data = EXCLUDED.raw_user_meta_data;
