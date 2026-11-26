-- Feature #9: File Versioning for study materials
-- Adds 'archived' and 'version' columns to study_materials
-- and creates a history view.

alter table study_materials
  add column if not exists archived boolean not null default false,
  add column if not exists version integer not null default 1;

-- Index for fast archive queries
create index if not exists idx_study_materials_archived
  on study_materials (subject_code, unit, archived);

-- View: latest active version per subject+unit
create or replace view study_materials_latest as
select distinct on (subject_code, unit)
  *
from study_materials
where archived = false
order by subject_code, unit, created_at desc;

-- View: full version history per subject+unit
create or replace view study_materials_history as
select
  id, subject_code, unit, title,
  uploader_name, file_url, file_size, format,
  created_at, archived, version
from study_materials
order by subject_code, unit, created_at desc;

-- Function: auto-increment version on insert for same subject+unit
create or replace function increment_material_version()
returns trigger as $$
declare
  max_ver integer;
begin
  select coalesce(max(version), 0) into max_ver
  from study_materials
  where subject_code = NEW.subject_code
    and unit = NEW.unit;
  NEW.version := max_ver + 1;
  return NEW;
end;
$$ language plpgsql;

drop trigger if exists trg_material_version on study_materials;
create trigger trg_material_version
  before insert on study_materials
  for each row execute function increment_material_version();
