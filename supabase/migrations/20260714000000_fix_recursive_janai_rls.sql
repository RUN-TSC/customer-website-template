-- fix recursive RLS in __CUSTOMER_SCHEMA__.profiles and simplify admin checks across __CUSTOMER_SCHEMA__ tables
-- the original profiles_select_admin policy queried __CUSTOMER_SCHEMA__.profiles from inside __CUSTOMER_SCHEMA__.profiles,
-- causing infinite recursion when the dashboard selected/updated __CUSTOMER_SCHEMA__.profiles

create or replace function __CUSTOMER_SCHEMA__.is_admin()
returns boolean
language plpgsql
security definer
set search_path to '__CUSTOMER_SCHEMA__'
as $$
begin
  return exists (
    select 1 from __CUSTOMER_SCHEMA__.profiles
    where id = auth.uid() and role = 'admin'
  );
end;
$$;

-- profiles

drop policy if exists profiles_select_admin on __CUSTOMER_SCHEMA__.profiles;

create policy profiles_select_admin on __CUSTOMER_SCHEMA__.profiles
  for select
  using (__CUSTOMER_SCHEMA__.is_admin());

-- leads

drop policy if exists leads_select_admin on __CUSTOMER_SCHEMA__.leads;
drop policy if exists leads_update_admin on __CUSTOMER_SCHEMA__.leads;

create policy leads_select_admin on __CUSTOMER_SCHEMA__.leads
  for select
  using (__CUSTOMER_SCHEMA__.is_admin());

create policy leads_update_admin on __CUSTOMER_SCHEMA__.leads
  for update
  using (__CUSTOMER_SCHEMA__.is_admin());

-- posts

drop policy if exists posts_select_admin on __CUSTOMER_SCHEMA__.posts;
drop policy if exists posts_manage_admin on __CUSTOMER_SCHEMA__.posts;

create policy posts_select_admin on __CUSTOMER_SCHEMA__.posts
  for select
  using (__CUSTOMER_SCHEMA__.is_admin());

create policy posts_manage_admin on __CUSTOMER_SCHEMA__.posts
  for all
  using (__CUSTOMER_SCHEMA__.is_admin())
  with check (__CUSTOMER_SCHEMA__.is_admin());

-- applications

drop policy if exists applications_select_admin on __CUSTOMER_SCHEMA__.applications;

create policy applications_select_admin on __CUSTOMER_SCHEMA__.applications
  for select
  using (__CUSTOMER_SCHEMA__.is_admin());

-- documents

drop policy if exists documents_select_admin on __CUSTOMER_SCHEMA__.documents;

create policy documents_select_admin on __CUSTOMER_SCHEMA__.documents
  for select
  using (__CUSTOMER_SCHEMA__.is_admin());

notify pgrst, 'reload schema';
