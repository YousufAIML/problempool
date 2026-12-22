import { supabase } from './supabase'

/**
 * Fetch aggregate "I face this too" counts through the SECURITY DEFINER RPC
 * `get_relatable_counts`, so the `relatables` table stays locked down to each
 * user's own rows under RLS.
 */
export async function fetchRelatableCounts(ids: string[]): Promise<Record<string, number>> {
  if (!ids.length) return {}
  try {
    const { data, error } = await supabase.rpc('get_relatable_counts', {
      p_problem_ids: ids,
    })
    if (!error && Array.isArray(data)) {
      const counts: Record<string, number> = {}
      for (const row of data as { problem_id: string; relatable_count: number }[]) {
        counts[row.problem_id] = Number(row.relatable_count) || 0
      }
      return counts
    }

    // Graceful fallback until 20261222_fix_relatables_rls.sql is applied.
    const { data: rows } = await supabase
      .from('relatables')
      .select('problem_id')
      .in('problem_id', ids)
    const fallback: Record<string, number> = {}
    for (const row of (rows ?? []) as { problem_id: string }[]) {
      fallback[row.problem_id] = (fallback[row.problem_id] ?? 0) + 1
    }
    return fallback
  } catch {
    return {}
  }
}
