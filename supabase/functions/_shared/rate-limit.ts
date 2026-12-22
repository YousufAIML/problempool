// DB-backed fixed-window rate limiting shared by AI edge functions.
// Calls the `check_ai_rate_limit` RPC created in
// supabase/migrations/20261222_ai_rate_limits.sql.
// Fails open (and logs) if the migration has not been applied yet, so AI
// endpoints keep working during rollout. Once the migration is applied,
// limits are enforced atomically per user + action.

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  retryAfterSeconds: number
  skipped?: boolean
}

interface RpcCapableClient {
  rpc: (
    fn: string,
    args: Record<string, unknown>,
  ) => PromiseLike<{ data: unknown; error: { message?: string } | null }>
}

export async function checkRateLimit(
  supabase: RpcCapableClient,
  userId: string,
  action: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  try {
    const { data, error } = await supabase.rpc('check_ai_rate_limit', {
      p_user_id: userId,
      p_action: action,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    })
    if (error) {
      console.error(`Rate limit check failed open (${action}):`, error.message ?? error)
      return { allowed: true, remaining: limit, retryAfterSeconds: 0, skipped: true }
    }
    const parsed = (typeof data === 'string' ? JSON.parse(data) : data) as Record<string, unknown> | null
    if (!parsed || typeof parsed !== 'object') {
      console.error(`Rate limit RPC returned unexpected payload (${action})`)
      return { allowed: true, remaining: limit, retryAfterSeconds: 0, skipped: true }
    }
    return {
      allowed: parsed.allowed !== false,
      remaining: Number(parsed.remaining ?? 0),
      retryAfterSeconds: Number(parsed.retry_after_seconds ?? 0),
    }
  } catch (err) {
    console.error(`Rate limit check threw (${action}):`, err)
    return { allowed: true, remaining: limit, retryAfterSeconds: 0, skipped: true }
  }
}
