import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "./env";
import type { Database } from "./types";

/**
 * A client with no user session: it sees only what any visitor may see (published posts, open jobs)
 * and can send contact messages. Safe to use inside cached functions because it reads no cookies.
 */
export function createPublicClient() {
  return createClient<Database>(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
