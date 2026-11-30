create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 120),
  created_at timestamptz not null default now()
);

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 160),
  created_at timestamptz not null default now()
);

create table if not exists public.memberships (
  user_id uuid not null references auth.users (id) on delete cascade,
  company_id uuid not null references public.companies (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  primary key (user_id, company_id)
);

create index if not exists memberships_company_id_idx
  on public.memberships (company_id);

alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.memberships enable row level security;

drop policy if exists profiles_select_self on public.profiles;
create policy profiles_select_self
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists companies_select_member on public.companies;
create policy companies_select_member
  on public.companies for select to authenticated
  using (
    exists (
      select 1
      from public.memberships as membership
      where membership.company_id = companies.id
        and membership.user_id = (select auth.uid())
    )
  );

drop policy if exists memberships_select_self on public.memberships;
create policy memberships_select_self
  on public.memberships for select to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.profiles, public.companies, public.memberships from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant select on public.companies, public.memberships to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile_name text := nullif(btrim(new.raw_user_meta_data ->> 'full_name'), '');
  company_name text := nullif(btrim(new.raw_user_meta_data ->> 'company_name'), '');
  new_company_id uuid;
begin
  if profile_name is null or char_length(profile_name) > 120 then
    raise exception 'Nome inválido para criação do perfil';
  end if;

  if company_name is null or char_length(company_name) > 160 then
    raise exception 'Nome inválido para criação da empresa';
  end if;

  insert into public.profiles (id, full_name)
  values (new.id, profile_name);

  insert into public.companies (name)
  values (company_name)
  returning id into new_company_id;

  insert into public.memberships (user_id, company_id, role)
  values (new.id, new_company_id, 'owner');

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
