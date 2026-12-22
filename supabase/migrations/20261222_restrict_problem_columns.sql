-- ============================================================
-- Security fix: stop exposing public.problems.embedding to browsers
-- ============================================================
-- Audit finding: anon/authenticated clients could SELECT every column of
-- public.problems, including the internal `embedding` column used for
-- duplicate/semantic matching. Browser code only needs the public metadata
-- columns; RLS still controls which rows are visible.
--
-- Apply in Supabase Dashboard -> SQL Editor (or `supabase db push`) AFTER
-- deploying the frontend queries that no longer use `select('*')` on problems.
-- Safe to run more than once.

revoke select on table public.problems from public, anon, authenticated;

grant select (
  id,
  title,
  description,
  domain_id,
  difficulty,
  feasibility,
  who_faces_it,
  ai_score,
  submitted_by,
  is_approved,
  created_at,
  source_type,
  source_url,
  source_label
) on table public.problems to anon, authenticated;
