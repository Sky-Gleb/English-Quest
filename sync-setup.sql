-- Run once in YOUR Supabase SQL Editor. No data or credentials in GitHub.
-- Each authenticated parent can access only their own rows. No anonymous access.
create table if not exists public.quest_reports (
    owner uuid not null references auth.users(id) on delete cascade,
    session_id text not null,
    revision integer not null check (revision >= 0),
    updated_at timestamptz not null,
    report jsonb not null,
    primary key(owner, session_id)
);
alter table public.quest_reports enable row level security;
revoke all on public.quest_reports from public, anon, authenticated;
grant select, insert, update, delete on public.quest_reports to authenticated;
drop policy if exists quest_own_reports on public.quest_reports;
create policy quest_own_reports on public.quest_reports for all to authenticated
using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);

-- Invoker security deliberately preserves RLS. Recalculate revision server-side;
-- never accept an owner ID or revision number from the client.
create or replace function public.quest_merge_reports(reports jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
declare r jsonb; rev integer; uid uuid := auth.uid();
begin
    if uid is null then raise exception 'Sign-in required'; end if;
    if jsonb_typeof(reports) <> 'array' or jsonb_array_length(reports)>10 then
        raise exception 'Invalid batch'; end if;
    for r in select value from jsonb_array_elements(reports) loop
        if (r->>'schema') is distinct from '1' or coalesce(r->>'id','') !~ '^[a-zA-Z0-9_-]{1,100}$'
            or jsonb_typeof(r->'questions') is distinct from 'array' or octet_length(r::text)>1000000 then
            raise exception 'Invalid session'; end if;
        select coalesce(sum(1 + jsonb_array_length(q->'attempts') + (q->>'hints')::integer +
            case when q->>'outcome' <> 'unfinished' then 1 else 0 end),0)::integer
            + case when r->>'finishedAt' is not null then 1 else 0 end
        into rev from jsonb_array_elements(r->'questions') q;
        insert into public.quest_reports(owner,session_id,revision,updated_at,report)
        values(uid,r->>'id',rev,(r->>'updatedAt')::timestamptz,r)
        on conflict(owner,session_id) do update set revision=excluded.revision,updated_at=excluded.updated_at,report=excluded.report
        where (quest_reports.revision,quest_reports.updated_at)<(excluded.revision,excluded.updated_at);
    end loop;
end; $$;
revoke all on function public.quest_merge_reports(jsonb) from public, anon;
grant execute on function public.quest_merge_reports(jsonb) to authenticated;
