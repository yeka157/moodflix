import { createClient } from "@supabase/supabase-js";

/**
 * Sends one small read through the Supabase REST API.
 *
 * The cron's Drizzle queries go straight to Postgres via the pooler, which
 * Supabase does not count as project activity, so free-tier projects still
 * get paused after 7 idle days. A PostgREST request does count. Under RLS the
 * anon read may return zero rows; the request itself is what matters.
 */
export async function pingSupabaseApi(): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
  if (!url || !key) {
    return false;
  }

  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error } = await supabase
    .from("tmdb_media")
    .select("tmdb_id")
    .limit(1)
    .abortSignal(AbortSignal.timeout(5000));

  return !error;
}
