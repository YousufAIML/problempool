-- ============================================================
-- Add DB-backed rate limiting for AI edge functions
-- ============================================================
-- validate-problem and unlock-problem call check_ai_rate_limit() through a
-- service-role client. The table is inaccessible to anon/authenticated and
-- the function is executable only by service_role.
--
-- Apply in Supabase Dashboard → SQL Editor (or `supabase db push`).
-- Safe to run more than once.

create table if not exists public.ai_rate_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  window_start timestamptz not null,
  request_count integer not null default 0,
  primary key (user_id, action, window_start)
);

alter table public.ai_rate_limits enable row level security;
revoke all on table public.ai_rate_limits from anon, authenticated;

create or replace function public.check_ai_rate_limit(
  p_user_id uuid,
  p_action text,
  p_limit integer,
  p_window_seconds integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_window_start timestamptz;
  v_count integer;
  v_retry_after integer;
begin
  if p_user_id is null or p_action is null or btrim(p_action) = '' then
    raise exception 'invalid rate limit arguments';
  end if;
  if p_limit is null or p_limit <= 0 or p_window_seconds is null or p_window_seconds <= 0 then
    raise exception 'invalid rate limit arguments';
  end if;

  v_window_start := to_timestamp(
    (floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds)::double precision
  );

  insert into public.ai_rate_limits (user_id, action, window_start, request_count)
  values (p_user_id, p_action, v_window_start, 1)
  on conflict (user_id, action, window_start)
  do update set request_count = public.ai_rate_limits.request_count + 1
  returning request_count into v_count;

  -- Opportunistic cleanup of old fixed windows for this user/action.
  delete from public.ai_rate_limits
  where user_id = p_user_id
    and action = p_action
    and window_start < now() - interval '1 day';

  if v_count > p_limit then
    v_retry_after := greatest(
      1,
      ceil(extract(epoch from (v_window_start + make_interval(secs => p_window_seconds) - now())))::integer
    );
    return jsonb_build_object(
      'allowed', false,
      'remaining', 0,
      'retry_after_seconds', v_retry_after
    );
  end if;

  return jsonb_build_object(
    'allowed', true,
    'remaining', greatest(0, p_limit - v_count),
    'retry_after_seconds', 0
  );
end;
$$;

revoke all on function public.check_ai_rate_limit(uuid, text, integer, integer) from public;
revoke all on function public.check_ai_rate_limit(uuid, text, integer, integer) from anon, authenticated;
grant execute on function public.check_ai_rate_limit(uuid, text, integer, integer) to service_role;
