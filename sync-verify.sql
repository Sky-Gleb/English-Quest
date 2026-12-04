-- READ-ONLY security audit for English Quest. Run after sync-setup.sql.
-- Expected: RLS = true; no anonymous SELECT/INSERT/UPDATE/DELETE/EXECUTE;
-- authenticated access is scoped to the owner by the policy printed below.
-- This is a configuration check, not a penetration test. No student data is read.
select c.relrowsecurity as rls_enabled,
       has_table_privilege('anon', c.oid, 'SELECT') as anon_select,
       has_table_privilege('anon', c.oid, 'INSERT') as anon_insert,
       has_table_privilege('anon', c.oid, 'UPDATE') as anon_update,
       has_table_privilege('anon', c.oid, 'DELETE') as anon_delete,
       has_table_privilege('authenticated', c.oid, 'SELECT') as authenticated_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname='quest_reports';

-- Expected: only quest_own_reports (ALL, authenticated), using owner = auth.uid()
-- for both reading and writing. Extra permissive policies require review.
select policyname, permissive, roles, cmd, qual, with_check
from pg_policies where schemaname='public' and tablename='quest_reports';

-- Expected: security_definer = false, anon_execute = false,
-- authenticated_execute = true.
select p.prosecdef as security_definer,
       has_function_privilege('anon',p.oid,'EXECUTE') as anon_execute,
       has_function_privilege('authenticated',p.oid,'EXECUTE') as authenticated_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname='quest_merge_reports';
