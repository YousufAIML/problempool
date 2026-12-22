-- ============================================================
-- Security fix: lock down public.relatables (RLS audit follow-up)
-- ============================================================
-- Audit finding: anonymous and authenticated clients could SELECT every row
-- in public.relatables, exposing user_id values for every "I face this too"
-- entry. Users should only read/write their own rows; public counts are
-- exposed through the aggregate SECURITY DEFINER RPC get_relatable_counts().
--
-- Apply in Supabase Dashboard → SQL Editor (or `supabase db push`).
-- Safe to run more than once.

alter table public.relatables enable row level security;

-- Remove all pre-existing policies on public.relatables so old permissive
-- policies cannot keep exposing rows.
do $$
declare
  pol record;
begin
  for pol in
    select policyname
    from pg_policies
    where schemaname = 'public' and tablename = 'relatables'
  loop
    execute format('drop policy if exists %I on public.relatables', pol.policyname);
  end loop;
end $$;

create policy "relatables_select_own"
  on public.relatables
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "relatables_insert_own"
  on public.relatables
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "relatables_delete_own"
  on public.relatables
  for delete
  to authenticated
  using (auth.uid() = user_id);

create index if not exists relatables_problem_id_idx
  on public.relatables (problem_id);

-- Public aggregate counts (no user ids exposed).
create or replace function public.get_relatable_counts(p_problem_ids uuid[] default null)
returns table (problem_id uuid, relatable_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select r.problem_id, count(*)::bigint as relatable_count
  from public.relatables r
  where p_problem_ids is null or r.problem_id = any(p_problem_ids)
  group by r.problem_id;
$$;

revoke all on function public.get_relatable_counts(uuid[]) from public;
grant execute on function public.get_relatable_counts(uuid[]) to anon, authenticated;
