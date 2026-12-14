import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

/** Categories already in use, offered as suggestions so the blog filter stays tidy */
export async function getCategories(supabase: SupabaseClient<Database>): Promise<string[]> {
  const { data } = await supabase.from("posts").select("category");
  const used = new Set((data ?? []).map((row) => row.category).filter((category) => category !== "Uncategorized"));
  return [...new Set(["General", "Information", ...used])].sort();
}
