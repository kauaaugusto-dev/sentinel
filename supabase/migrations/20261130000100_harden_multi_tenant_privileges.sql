revoke all on public.profiles, public.companies, public.memberships
  from PUBLIC, anon, authenticated;

grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant select on public.companies, public.memberships to authenticated;
