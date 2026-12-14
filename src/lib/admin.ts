import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createSessionClient } from "./supabase/server";

export const LOGIN_PATH = "/admin/login/";

/**
 * Every dashboard page and action starts here: it confirms the visitor is signed in as an admin
 * and returns a database client acting as them, so the database's own rules apply as well.
 *
 * It runs once per request (the sidebar and the page share the result), and the sign-in token is
 * verified on the server against the project's public signing key, so the only trip to the
 * database is the admin check itself.
 */
export const requireAdmin = cache(async () => {
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect(LOGIN_PATH);

  const { data: admin } = await supabase.from("admins").select("user_id").eq("user_id", claims.sub).maybeSingle();
  if (!admin) redirect(`${LOGIN_PATH}?error=not-admin`);

  return { supabase, user: { id: claims.sub, email: claims.email ?? "" } };
});
