import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL } from "./env";
import type { Database } from "./types";

/** A client acting as the signed-in admin, using the session cookie */
export async function createSessionClient() {
  // Session checks compare token expiry with the current time, so they must run per request,
  // never while Next.js prerenders or prefetches a page ahead of time
  await connection();
  const cookieStore = await cookies();

  return createServerClient<Database>(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components can't set cookies; the proxy refreshes the session instead
        }
      },
    },
  });
}
