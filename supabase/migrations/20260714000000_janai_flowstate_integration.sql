-- __BUSINESS_NAME__ + Flowstate integration schema

create schema if not exists __CUSTOMER_SCHEMA__;

grant usage on schema __CUSTOMER_SCHEMA__ to anon, authenticated, service_role;
alter default privileges in schema __CUSTOMER_SCHEMA__ grant all on tables to anon, authenticated, service_role;
alter default privileges in schema __CUSTOMER_SCHEMA__ grant all on sequences to anon, authenticated, service_role;

-- link public.clients back to auth.users for portal self-service
alter table public.clients
  add column if not exists user_id uuid references auth.users(id) on delete set null;

-- __CUSTOMER_SCHEMA__.settings: shared constants the website can read (e.g., Flowstate org id)
create table if not exists __CUSTOMER_SCHEMA__.settings (
  key text primary key,
  value text not null,
  updated_at timestamptz default now(),
  updated_by uuid references auth.users(id) on delete set null
);

alter table __CUSTOMER_SCHEMA__.settings enable row level security;
grant all on all tables in schema __CUSTOMER_SCHEMA__ to anon, authenticated, service_role;
grant all on all sequences in schema __CUSTOMER_SCHEMA__ to anon, authenticated, service_role;

drop policy if exists settings_select_authenticated on __CUSTOMER_SCHEMA__.settings;
create policy settings_select_authenticated on __CUSTOMER_SCHEMA__.settings for select using (auth.role() = 'authenticated');

-- update the __BUSINESS_NAME__ auth triggers so every new user also gets a Flowstate public.profile
-- and a base user role, plus a personal workspace.

-- backfill existing __CUSTOMER_SCHEMA__ users into public.profiles and public.user_roles
insert into public.profiles (id, full_name, email, username, created_at, updated_at)
select
  jp.id,
  coalesce(jp.full_name, split_part(jp.email, '@', 1), ''),
  jp.email,
  null,
  now(),
  now()
from __CUSTOMER_SCHEMA__.profiles jp
left join public.profiles p on p.id = jp.id
where p.id is null
on conflict (id) do nothing;

insert into public.user_roles (user_id, role, created_at, updated_at)
select
  p.id,
  'user',
  now(),
  now()
from public.profiles p
left join public.user_roles ur on ur.user_id = p.id and ur.role = 'user'
where ur.id is null
on conflict (user_id, role) do nothing;

-- create personal workspaces for existing __CUSTOMER_SCHEMA__ profiles
select public.ensure_user_has_org(id) from __CUSTOMER_SCHEMA__.profiles;

-- replace the __BUSINESS_NAME__ new-user trigger to create public.profile and role

create or replace function __CUSTOMER_SCHEMA__.handle_new_user()
returns trigger as $$
begin
  -- __BUSINESS_NAME__ website profile
  insert into __CUSTOMER_SCHEMA__.profiles (id, full_name, email, phone)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email,
    new.raw_user_meta_data->>'phone'
  )
  on conflict (id) do nothing;

  -- Flowstate public profile
  insert into public.profiles (id, username, full_name, email, company_name, created_at, updated_at)
  values (
    new.id,
    null,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    new.raw_user_meta_data->>'company_name',
    now(),
    now()
  )
  on conflict (id) do nothing;

  -- Base Flowstate role
  insert into public.user_roles (user_id, role, created_at, updated_at)
  values (new.id, 'user', now(), now())
  on conflict (user_id, role) do nothing;

  -- Personal workspace
  perform public.ensure_user_has_org(new.id);

  return new;
exception when others then
  raise warning '__CUSTOMER_SCHEMA__.handle_new_user failed for user %: %', new.id, sqlerrm;
  return new;
end;
$$ language plpgsql security definer;

-- replace the __BUSINESS_NAME__ update-user trigger to keep public.profile in sync

create or replace function __CUSTOMER_SCHEMA__.handle_user_update()
returns trigger as $$
begin
  update __CUSTOMER_SCHEMA__.profiles
  set full_name = new.raw_user_meta_data->>'full_name',
      email = new.email,
      phone = new.raw_user_meta_data->>'phone',
      updated_at = now()
  where id = new.id;

  update public.profiles
  set full_name = coalesce(new.raw_user_meta_data->>'full_name', public.profiles.full_name),
      email = new.email,
      company_name = coalesce(new.raw_user_meta_data->>'company_name', public.profiles.company_name),
      updated_at = now()
  where id = new.id;

  return new;
exception when others then
  raise warning '__CUSTOMER_SCHEMA__.handle_user_update failed for user %: %', new.id, sqlerrm;
  return new;
end;
$$ language plpgsql security definer;

-- re-create triggers to ensure they point to the latest functions

drop trigger if exists trg___CUSTOMER_SCHEMA___user_created on auth.users;
create trigger trg___CUSTOMER_SCHEMA___user_created
after insert on auth.users
for each row execute function __CUSTOMER_SCHEMA__.handle_new_user();

drop trigger if exists trg___CUSTOMER_SCHEMA___user_updated on auth.users;
create trigger trg___CUSTOMER_SCHEMA___user_updated
after update on auth.users
for each row execute function __CUSTOMER_SCHEMA__.handle_user_update();

notify pgrst, 'reload schema';
