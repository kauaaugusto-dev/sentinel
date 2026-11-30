begin;

select plan(60);

select throws_ok(
  $$
    insert into auth.users (
      id,
      instance_id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      created_at,
      updated_at,
      raw_app_meta_data,
      raw_user_meta_data,
      is_super_admin
    )
    values (
      'c3000000-0000-4000-8000-000000000003',
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'rls-invalid-signup@example.test',
      '',
      now(),
      now(),
      now(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"Cadastro inválido"}',
      false
    )
  $$,
  'P0001',
  'Nome inválido para criação da empresa',
  'invalid signup metadata aborts the auth user insert'
);
select is(
  (select count(*) from auth.users where id = 'c3000000-0000-4000-8000-000000000003'),
  0::bigint,
  'failed signup leaves no auth user'
);
select is(
  (select count(*) from public.profiles where id = 'c3000000-0000-4000-8000-000000000003'),
  0::bigint,
  'failed signup leaves no profile'
);
select is(
  (select count(*) from public.companies where name = 'Cadastro inválido'),
  0::bigint,
  'failed signup leaves no company'
);
select is(
  (select count(*) from public.memberships where user_id = 'c3000000-0000-4000-8000-000000000003'),
  0::bigint,
  'failed signup leaves no membership'
);

insert into auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin
)
values
  (
    'a1000000-0000-4000-8000-000000000001',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'rls-user-a@example.test',
    '',
    now(),
    now(),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Usuário A","company_name":"Empresa A"}',
    false
  ),
  (
    'b2000000-0000-4000-8000-000000000002',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'rls-user-b@example.test',
    '',
    now(),
    now(),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Usuário B","company_name":"Empresa B"}',
    false
  );

select is(
  (select count(*) from public.profiles where id in (
    'a1000000-0000-4000-8000-000000000001',
    'b2000000-0000-4000-8000-000000000002'
  )),
  2::bigint,
  'signup trigger creates both profiles'
);
select is(
  (select count(*) from public.companies where name in ('Empresa A', 'Empresa B')),
  2::bigint,
  'signup trigger creates both companies'
);
select is(
  (select count(*) from public.memberships where user_id in (
    'a1000000-0000-4000-8000-000000000001',
    'b2000000-0000-4000-8000-000000000002'
  )),
  2::bigint,
  'signup trigger creates both owner memberships'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.profiles'::regclass),
  'RLS is enabled on profiles'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.companies'::regclass),
  'RLS is enabled on companies'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.memberships'::regclass),
  'RLS is enabled on memberships'
);
select ok(
  (select prosecdef from pg_proc where oid = 'public.handle_new_user()'::regprocedure),
  'signup trigger function is SECURITY DEFINER'
);
select ok(
  (select proconfig @> array['search_path=""']::text[]
   from pg_proc where oid = 'public.handle_new_user()'::regprocedure),
  'signup trigger function fixes an empty search_path'
);
select ok(
  not has_function_privilege('authenticated', 'public.handle_new_user()', 'EXECUTE'),
  'authenticated users cannot invoke the signup trigger function'
);
select ok(
  not has_function_privilege('anon', 'public.handle_new_user()', 'EXECUTE'),
  'anonymous users cannot invoke the signup trigger function'
);
select ok(
  not has_table_privilege('authenticated', 'auth.users', 'INSERT'),
  'authenticated users cannot insert auth users directly'
);
select ok(
  not has_table_privilege('authenticated', 'public.profiles', 'INSERT'),
  'authenticated users cannot insert profiles directly'
);
select ok(
  not has_table_privilege('authenticated', 'public.profiles', 'DELETE'),
  'authenticated users cannot delete profiles'
);
select ok(
  not has_table_privilege('authenticated', 'public.companies', 'INSERT'),
  'authenticated users cannot insert companies'
);
select ok(
  not has_table_privilege('authenticated', 'public.companies', 'UPDATE'),
  'authenticated users cannot update companies'
);
select ok(
  not has_table_privilege('authenticated', 'public.companies', 'DELETE'),
  'authenticated users cannot delete companies'
);
select ok(
  not has_table_privilege('authenticated', 'public.memberships', 'INSERT'),
  'authenticated users cannot insert memberships'
);
select ok(
  not has_table_privilege('authenticated', 'public.memberships', 'UPDATE'),
  'authenticated users cannot update memberships'
);
select ok(
  not has_table_privilege('authenticated', 'public.memberships', 'DELETE'),
  'authenticated users cannot delete memberships'
);

select set_config(
  'test.company_b_id',
  (select id::text from public.companies where name = 'Empresa B'),
  true
);

grant select on public.profiles, public.companies, public.memberships to anon;
grant insert, update, delete on public.companies, public.memberships to authenticated;
grant insert, delete on public.profiles to authenticated;
grant update (id, full_name) on public.profiles to authenticated;

set local role authenticated;
select set_config('request.jwt.claim.sub', 'a1000000-0000-4000-8000-000000000001', true);

select is(
  (select count(*) from public.companies where name = 'Empresa A'),
  1::bigint,
  'user A can read their company'
);
select is(
  (select count(*) from public.companies where name = 'Empresa B'),
  0::bigint,
  'user A cannot read user B company'
);
select is(
  (select count(*) from public.memberships where user_id = auth.uid()),
  1::bigint,
  'user A can read their own membership'
);
select is(
  (select count(*) from public.memberships where user_id = 'b2000000-0000-4000-8000-000000000002'),
  0::bigint,
  'user A cannot read user B memberships'
);
select is(
  (select count(*) from public.profiles where id = auth.uid()),
  1::bigint,
  'user A can read their own profile'
);
select is(
  (select count(*) from public.profiles where id = 'b2000000-0000-4000-8000-000000000002'),
  0::bigint,
  'user A cannot read user B profile'
);
select lives_ok(
  $$update public.profiles set full_name = 'Usuário A atualizado' where id = auth.uid()$$,
  'user A can update their own profile'
);
select is(
  (select full_name from public.profiles where id = auth.uid()),
  'Usuário A atualizado',
  'user A profile update persists'
);
select lives_ok(
  $$update public.profiles
    set full_name = 'Alteração indevida'
    where id = 'b2000000-0000-4000-8000-000000000002'$$,
  'user A cannot update user B profile'
);
select throws_ok(
  $$update public.profiles
    set id = 'b2000000-0000-4000-8000-000000000002'
    where id = auth.uid()$$,
  '42501',
  null,
  'user A cannot change their profile identity'
);
select throws_ok(
  $$insert into public.profiles (id, full_name)
    values (auth.uid(), 'Perfil arbitrário')$$,
  '42501',
  null,
  'user A cannot create a profile directly'
);
select lives_ok(
  'delete from public.profiles where id = auth.uid()',
  'user A cannot delete their profile'
);
select lives_ok(
  $$update public.memberships
    set company_id = current_setting('test.company_b_id')::uuid
    where user_id = auth.uid()$$,
  'membership reassignment attempt completes without access'
);
select lives_ok(
  $$update public.memberships
    set role = 'admin'
    where user_id = auth.uid()$$,
  'membership role escalation attempt completes without access'
);
select throws_ok(
  $$insert into public.memberships (user_id, company_id, role)
    values (
      auth.uid(),
      current_setting('test.company_b_id')::uuid,
      'member'
    )$$,
  '42501',
  null,
  'user A cannot create a membership in company B'
);
select lives_ok(
  'delete from public.memberships where user_id = auth.uid()',
  'user A cannot delete their membership'
);
select throws_ok(
  $$insert into public.companies (name) values ('Empresa arbitrária')$$,
  '42501',
  null,
  'user A cannot create a company directly'
);
select lives_ok(
  $$update public.companies set name = 'Empresa alterada' where name = 'Empresa A'$$,
  'user A cannot update company data'
);
select lives_ok(
  $$update public.companies
    set name = 'Empresa B alterada'
    where id = current_setting('test.company_b_id')::uuid$$,
  'user A cannot update another company'
);
select lives_ok(
  $$delete from public.companies where name = 'Empresa A'$$,
  'user A cannot delete a company'
);
select lives_ok(
  $$delete from public.companies
    where id = current_setting('test.company_b_id')::uuid$$,
  'user A cannot delete another company'
);
select throws_ok(
  'select public.handle_new_user()',
  '42501',
  null,
  'user A cannot invoke the signup trigger function'
);

select set_config('request.jwt.claim.sub', 'b2000000-0000-4000-8000-000000000002', true);
select is(
  (select count(*) from public.companies where name = 'Empresa B'),
  1::bigint,
  'user B can read their company'
);
select is(
  (select count(*) from public.companies where name = 'Empresa A'),
  0::bigint,
  'user B cannot read user A company'
);
select is(
  (select count(*) from public.memberships where user_id = auth.uid()),
  1::bigint,
  'user B can read their own membership'
);
select is(
  (select count(*) from public.memberships where user_id = 'a1000000-0000-4000-8000-000000000001'),
  0::bigint,
  'user B cannot read user A membership'
);

set local role anon;
select set_config('request.jwt.claim.sub', '', true);
select is(
  (select count(*) from public.companies),
  0::bigint,
  'anonymous users cannot read companies even when granted SELECT'
);
select is(
  (select count(*) from public.memberships),
  0::bigint,
  'anonymous users cannot read memberships even when granted SELECT'
);
select is(
  (select count(*) from public.profiles),
  0::bigint,
  'anonymous users cannot read profiles even when granted SELECT'
);

reset role;
select is(
  (select full_name from public.profiles where id = 'b2000000-0000-4000-8000-000000000002'),
  'Usuário B',
  'user A changes did not modify user B profile'
);
select is(
  (select full_name from public.profiles where id = 'a1000000-0000-4000-8000-000000000001'),
  'Usuário A atualizado',
  'user A profile remains and only its permitted field changed'
);
select is(
  (select company_id::text from public.memberships
   where user_id = 'a1000000-0000-4000-8000-000000000001'),
  (select id::text from public.companies where name = 'Empresa A'),
  'user A membership remains attached to company A'
);
select is(
  (select role from public.memberships
   where user_id = 'a1000000-0000-4000-8000-000000000001'),
  'owner',
  'user A cannot escalate their membership role'
);
select is(
  (select count(*) from public.memberships
   where user_id = 'a1000000-0000-4000-8000-000000000001'),
  1::bigint,
  'user A membership was not deleted'
);
select is(
  (select name from public.companies
   where id = current_setting('test.company_b_id')::uuid),
  'Empresa B',
  'user A could not modify or delete company B'
);
select is(
  (select name from public.companies
   where name = 'Empresa A'),
  'Empresa A',
  'user A could not modify or delete company A'
);
select * from finish();
rollback;
