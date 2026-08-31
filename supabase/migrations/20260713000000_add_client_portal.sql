-- __BUSINESS_NAME__ client portal: extended profiles, applications, documents, and storage bucket

create schema if not exists __CUSTOMER_SCHEMA__;

grant usage on schema __CUSTOMER_SCHEMA__ to anon, authenticated, service_role;
alter default privileges in schema __CUSTOMER_SCHEMA__ grant all on tables to anon, authenticated, service_role;
alter default privileges in schema __CUSTOMER_SCHEMA__ grant all on sequences to anon, authenticated, service_role;

-- extend profiles with client details
alter table __CUSTOMER_SCHEMA__.profiles
  add column if not exists address text,
  add column if not exists date_of_birth date,
  add column if not exists abn text,
  add column if not exists company_name text,
  add column if not exists employment_status text check (employment_status in ('sole_trader', 'company', 'partnership', 'contractor', 'trust', 'other'));

-- loan applications

create table if not exists __CUSTOMER_SCHEMA__.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  loan_type text not null check (loan_type in ('refinance', 'new_mortgage', 'investment', 'bad_credit', 'other')),
  loan_amount numeric(12, 2),
  property_value numeric(12, 2),
  property_address text,
  property_purpose text check (property_purpose in ('owner_occupied', 'investment', 'commercial', 'other')),
  current_lender text,
  employment_type text,
  annual_income numeric(12, 2),
  status text default 'draft' check (status in ('draft', 'submitted', 'in_review', 'approved', 'declined', 'closed')),
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table __CUSTOMER_SCHEMA__.applications enable row level security;

-- uploaded documents

create table if not exists __CUSTOMER_SCHEMA__.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid references __CUSTOMER_SCHEMA__.applications(id) on delete set null,
  name text not null,
  storage_path text not null,
  mime_type text,
  size bigint,
  status text default 'active' check (status in ('active', 'replaced', 'deleted')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table __CUSTOMER_SCHEMA__.documents enable row level security;

grant all on all tables in schema __CUSTOMER_SCHEMA__ to anon, authenticated, service_role;
grant all on all sequences in schema __CUSTOMER_SCHEMA__ to anon, authenticated, service_role;

-- RLS policies

drop policy if exists applications_select_own on __CUSTOMER_SCHEMA__.applications;
drop policy if exists applications_insert_own on __CUSTOMER_SCHEMA__.applications;
drop policy if exists applications_update_own on __CUSTOMER_SCHEMA__.applications;
drop policy if exists applications_select_admin on __CUSTOMER_SCHEMA__.applications;

create policy applications_select_own on __CUSTOMER_SCHEMA__.applications for select using (auth.uid() = user_id);
create policy applications_insert_own on __CUSTOMER_SCHEMA__.applications for insert with check (auth.uid() = user_id);
create policy applications_update_own on __CUSTOMER_SCHEMA__.applications for update using (auth.uid() = user_id);
create policy applications_select_admin on __CUSTOMER_SCHEMA__.applications for select using (exists (select 1 from __CUSTOMER_SCHEMA__.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists documents_select_own on __CUSTOMER_SCHEMA__.documents;
drop policy if exists documents_insert_own on __CUSTOMER_SCHEMA__.documents;
drop policy if exists documents_update_own on __CUSTOMER_SCHEMA__.documents;
drop policy if exists documents_delete_own on __CUSTOMER_SCHEMA__.documents;
drop policy if exists documents_select_admin on __CUSTOMER_SCHEMA__.documents;

create policy documents_select_own on __CUSTOMER_SCHEMA__.documents for select using (auth.uid() = user_id);
create policy documents_insert_own on __CUSTOMER_SCHEMA__.documents for insert with check (auth.uid() = user_id);
create policy documents_update_own on __CUSTOMER_SCHEMA__.documents for update using (auth.uid() = user_id);
create policy documents_delete_own on __CUSTOMER_SCHEMA__.documents for delete using (auth.uid() = user_id);
create policy documents_select_admin on __CUSTOMER_SCHEMA__.documents for select using (exists (select 1 from __CUSTOMER_SCHEMA__.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- storage bucket for client documents

insert into storage.buckets (id, name, public, type, file_size_limit, allowed_mime_types)
values (
  '__CUSTOMER_SCHEMA__-documents',
  '__CUSTOMER_SCHEMA__-documents',
  false,
  'STANDARD',
  10485760,
  array['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- storage policies: authenticated users can read/write/delete their own documents under their user id folder

drop policy if exists __CUSTOMER_SCHEMA___documents_select_own on storage.objects;
drop policy if exists __CUSTOMER_SCHEMA___documents_insert_own on storage.objects;
drop policy if exists __CUSTOMER_SCHEMA___documents_delete_own on storage.objects;

create policy __CUSTOMER_SCHEMA___documents_select_own on storage.objects for select
  using (bucket_id = '__CUSTOMER_SCHEMA__-documents' and (storage.foldername(name))[1] = (auth.uid())::text);

create policy __CUSTOMER_SCHEMA___documents_insert_own on storage.objects for insert
  with check (bucket_id = '__CUSTOMER_SCHEMA__-documents' and (storage.foldername(name))[1] = (auth.uid())::text);

create policy __CUSTOMER_SCHEMA___documents_delete_own on storage.objects for delete
  using (bucket_id = '__CUSTOMER_SCHEMA__-documents' and (storage.foldername(name))[1] = (auth.uid())::text);

notify pgrst, 'reload schema';
