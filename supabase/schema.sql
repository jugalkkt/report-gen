-- Enable pgvector
create extension if not exists vector;

-- ─── Profiles ───────────────────────────────────────────────────────────────
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  work_domain text check (work_domain in ('cfd', 'academic', 'consulting', 'thesis', 'other')),
  default_citation_style text default 'IEEE',
  default_tone text default 'Academic',
  onboarding_complete boolean default false,
  plan text default 'trial' check (plan in ('trial', 'pro', 'team')),
  created_at timestamptz default now()
);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, work_domain)
  values (new.id, new.raw_user_meta_data->>'work_domain');
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ─── Projects ────────────────────────────────────────────────────────────────
create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null default 'Untitled Project',
  status text default 'intake' check (status in ('intake','planning','generating','review','exported')),
  report_type text,
  target_pages int default 20,
  citation_style text default 'IEEE',
  tone text default 'Academic',
  audience text,
  template_id text,
  is_sample boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── Project Files ───────────────────────────────────────────────────────────
create table if not exists project_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  storage_path text not null,
  original_name text not null,
  file_type text check (file_type in ('reference','template','data','figure')) not null,
  extracted_title text,
  extracted_authors text,
  extracted_year int,
  -- Figure-specific
  figure_caption text,
  figure_trend text,
  figure_confidence text check (figure_confidence in ('low','medium','high')),
  ingested boolean default false,
  created_at timestamptz default now()
);

-- ─── Citation Groups ─────────────────────────────────────────────────────────
create table if not exists citation_groups (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade not null,
  section_name text not null,
  file_ids uuid[] default '{}',
  is_system_suggested boolean default true
);

-- ─── Project Sections (the plan) ─────────────────────────────────────────────
create table if not exists project_sections (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade not null,
  order_index int not null,
  title text not null,
  objective text,
  brief text,
  target_pages float default 2,
  assigned_file_ids uuid[] default '{}',
  assigned_figure_ids uuid[] default '{}',
  status text default 'pending' check (status in ('pending','generating','complete'))
);

-- ─── Document Chunks (RAG) ───────────────────────────────────────────────────
create table if not exists document_chunks (
  id uuid primary key default gen_random_uuid(),
  file_id uuid references project_files(id) on delete cascade not null,
  project_id uuid references projects(id) on delete cascade not null,
  chunk_index int not null,
  content text not null,
  embedding vector(1536),
  page_number int
);

create index if not exists document_chunks_embedding_idx
  on document_chunks using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- ─── Claims (evidence-locked writing) ───────────────────────────────────────
create table if not exists claims (
  id uuid primary key default gen_random_uuid(),
  section_id uuid references project_sections(id) on delete cascade not null,
  sentence text not null,
  source_chunk_id uuid references document_chunks(id),
  is_sourced boolean default false,
  is_manually_verified boolean default false
);

-- ─── Row Level Security ──────────────────────────────────────────────────────
alter table profiles enable row level security;
alter table projects enable row level security;
alter table project_files enable row level security;
alter table citation_groups enable row level security;
alter table project_sections enable row level security;
alter table document_chunks enable row level security;
alter table claims enable row level security;

-- Users can only see/edit their own data
create policy "own profile" on profiles for all using (auth.uid() = id);
create policy "own projects" on projects for all using (auth.uid() = user_id);
create policy "own files" on project_files for all using (auth.uid() = user_id);
create policy "own citation groups" on citation_groups for all
  using (project_id in (select id from projects where user_id = auth.uid()));
create policy "own sections" on project_sections for all
  using (project_id in (select id from projects where user_id = auth.uid()));
create policy "own chunks" on document_chunks for all
  using (project_id in (select id from projects where user_id = auth.uid()));
create policy "own claims" on claims for all
  using (section_id in (
    select id from project_sections where project_id in (
      select id from projects where user_id = auth.uid()
    )
  ));
