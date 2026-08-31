-- create __CUSTOMER_SCHEMA__ schema for the __BUSINESS_NAME__ website
-- it shares auth.users with the rest of the flowstate-automate project
-- and is isolated so it can be split to a separate project later

create schema if not exists __CUSTOMER_SCHEMA__;

grant usage on schema __CUSTOMER_SCHEMA__ to anon, authenticated, service_role;
alter default privileges in schema __CUSTOMER_SCHEMA__ grant all on tables to anon, authenticated, service_role;
alter default privileges in schema __CUSTOMER_SCHEMA__ grant all on sequences to anon, authenticated, service_role;

-- expose the __CUSTOMER_SCHEMA__ schema on the data API so the website can read and write
alter role authenticator set pgrst.db_schemas = 'public, __CUSTOMER_SCHEMA__';

-- one row per auth user, website-specific data
create table if not exists __CUSTOMER_SCHEMA__.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  role text default 'user' check (role in ('user', 'admin')),
  preferences jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- contact form / application submissions
create table if not exists __CUSTOMER_SCHEMA__.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  email text not null,
  phone text,
  interest text,
  message text,
  status text default 'new' check (status in ('new', 'contacted', 'qualified', 'closed')),
  source text default 'website',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- blog / insights
create table if not exists __CUSTOMER_SCHEMA__.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references auth.users(id) on delete set null,
  slug text not null unique,
  title text not null,
  excerpt text,
  content text,
  featured_image_url text,
  published_at timestamptz,
  status text default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table __CUSTOMER_SCHEMA__.profiles enable row level security;
alter table __CUSTOMER_SCHEMA__.leads enable row level security;
alter table __CUSTOMER_SCHEMA__.posts enable row level security;

grant all on all tables in schema __CUSTOMER_SCHEMA__ to anon, authenticated, service_role;
grant all on all sequences in schema __CUSTOMER_SCHEMA__ to anon, authenticated, service_role;

-- backfill existing auth users
insert into __CUSTOMER_SCHEMA__.profiles (id, full_name, email, phone, role)
select
  au.id,
  au.raw_user_meta_data->>'full_name',
  au.email,
  au.raw_user_meta_data->>'phone',
  'user'
from auth.users au
on conflict (id) do nothing;

-- auth hooks
create or replace function __CUSTOMER_SCHEMA__.handle_new_user()
returns trigger as $$
begin
  insert into __CUSTOMER_SCHEMA__.profiles (id, full_name, email, phone)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email,
    new.raw_user_meta_data->>'phone'
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace function __CUSTOMER_SCHEMA__.handle_user_update()
returns trigger as $$
begin
  update __CUSTOMER_SCHEMA__.profiles
  set full_name = new.raw_user_meta_data->>'full_name',
      email = new.email,
      phone = new.raw_user_meta_data->>'phone',
      updated_at = now()
  where id = new.id;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg___CUSTOMER_SCHEMA___user_created on auth.users;
drop trigger if exists trg___CUSTOMER_SCHEMA___user_updated on auth.users;

create trigger trg___CUSTOMER_SCHEMA___user_created
after insert on auth.users
for each row execute function __CUSTOMER_SCHEMA__.handle_new_user();

create trigger trg___CUSTOMER_SCHEMA___user_updated
after update on auth.users
for each row execute function __CUSTOMER_SCHEMA__.handle_user_update();

-- RLS policies
-- profiles

drop policy if exists profiles_select_own on __CUSTOMER_SCHEMA__.profiles;
drop policy if exists profiles_select_admin on __CUSTOMER_SCHEMA__.profiles;
drop policy if exists profiles_update_own on __CUSTOMER_SCHEMA__.profiles;
drop policy if exists profiles_insert_self on __CUSTOMER_SCHEMA__.profiles;

create policy profiles_select_own on __CUSTOMER_SCHEMA__.profiles for select using (auth.uid() = id);
create policy profiles_select_admin on __CUSTOMER_SCHEMA__.profiles for select using (exists (select 1 from __CUSTOMER_SCHEMA__.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy profiles_update_own on __CUSTOMER_SCHEMA__.profiles for update using (auth.uid() = id);
create policy profiles_insert_self on __CUSTOMER_SCHEMA__.profiles for insert with check (auth.uid() = id);

-- leads

drop policy if exists leads_insert_public on __CUSTOMER_SCHEMA__.leads;
drop policy if exists leads_select_own on __CUSTOMER_SCHEMA__.leads;
drop policy if exists leads_select_admin on __CUSTOMER_SCHEMA__.leads;
drop policy if exists leads_update_admin on __CUSTOMER_SCHEMA__.leads;

create policy leads_insert_public on __CUSTOMER_SCHEMA__.leads for insert with check (true);
create policy leads_select_own on __CUSTOMER_SCHEMA__.leads for select using (user_id = auth.uid());
create policy leads_select_admin on __CUSTOMER_SCHEMA__.leads for select using (exists (select 1 from __CUSTOMER_SCHEMA__.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy leads_update_admin on __CUSTOMER_SCHEMA__.leads for update using (exists (select 1 from __CUSTOMER_SCHEMA__.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- posts

drop policy if exists posts_select_public on __CUSTOMER_SCHEMA__.posts;
drop policy if exists posts_select_admin on __CUSTOMER_SCHEMA__.posts;
drop policy if exists posts_manage_admin on __CUSTOMER_SCHEMA__.posts;

create policy posts_select_public on __CUSTOMER_SCHEMA__.posts for select using (status = 'published' and published_at <= now());
create policy posts_select_admin on __CUSTOMER_SCHEMA__.posts for select using (exists (select 1 from __CUSTOMER_SCHEMA__.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy posts_manage_admin on __CUSTOMER_SCHEMA__.posts for all using (exists (select 1 from __CUSTOMER_SCHEMA__.profiles p where p.id = auth.uid() and p.role = 'admin')) with check (exists (select 1 from __CUSTOMER_SCHEMA__.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- reload the PostgREST schema cache so the new schema and tables are available
notify pgrst, 'reload schema';
