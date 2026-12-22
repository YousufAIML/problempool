// Columns of public.problems readable by browser clients.
// Keep in sync with supabase/migrations/20261222_restrict_problem_columns.sql
// so the internal `embedding` column is never fetched via `select('*')`.
export const PUBLIC_PROBLEM_COLUMNS =
  'id, title, description, domain_id, difficulty, feasibility, who_faces_it, ai_score, submitted_by, is_approved, created_at'
