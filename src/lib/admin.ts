import "server-only";
import { redirect } from "next/navigation";
import { createSessionClient } from "./supabase/server";

export const LOGIN_PATH = "/admin/login/";

/**
 * Every dashboard page and action starts here: it confirms the visitor is signed in as an admin
 * and returns a database client acting as them, so the database's own rules apply as well.
 */
export async function requireAdmin() {
  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(LOGIN_PATH);

  const { data: admin } = await supabase.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!admin) redirect(`${LOGIN_PATH}?error=not-admin`);

  return { supabase, user: { id: user.id, email: user.email ?? "" } };
}
