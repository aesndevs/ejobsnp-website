"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { LOGIN_PATH, requireAdmin } from "@/lib/admin";
import { slugify } from "@/lib/html";
import { JOBS_TAG } from "@/lib/jobs";
import { POSTS_TAG } from "@/lib/posts";
import { createSessionClient } from "@/lib/supabase/server";

export type FormState = { error?: string; fields?: Record<string, string> };

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function text(formData: FormData, name: string, max = 10_000): string {
  return String(formData.get(name) ?? "").trim().slice(0, max);
}

function optional(formData: FormData, name: string, max?: number): string | null {
  return text(formData, name, max) || null;
}

function isUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/** Today's date in Nepal, where the site's editors work */
function todayInNepal(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date());
}

/* ---------- Sign in and out ---------- */

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const email = text(formData, "email", 254);
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "That email and password don't match an account." };

  const { data: admin } = await supabase.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!admin) {
    await supabase.auth.signOut();
    return { error: "This account doesn't have access to the dashboard." };
  }

  redirect("/admin/");
}

export async function logout() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect(LOGIN_PATH);
}

/* ---------- Blog posts ---------- */

export async function savePost(_: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();

  const id = Number(formData.get("id")) || null;
  const title = text(formData, "title", 300);
  const slug = text(formData, "slug", 200) || slugify(title, 80);
  const status = formData.get("status") === "published" ? "published" : "draft";
  const date = text(formData, "date") || todayInNepal();
  const content = String(formData.get("content_html") ?? "");
  const coverUrl = optional(formData, "cover_image_url", 2000);

  const fields: Record<string, string> = {};
  if (!title) fields.title = "Add a title.";
  if ((title || slug) && !SLUG.test(slug)) fields.slug = "Use lowercase letters, numbers and single hyphens, e.g. my-first-post.";
  if (!DATE.test(date)) fields.date = "Pick a date.";
  if (coverUrl && !isUrl(coverUrl)) fields.cover_image_url = "Upload an image or paste a full https:// link.";
  if (status === "published" && content.replace(/<[^>]*>/g, "").trim().length === 0) fields.content_html = "Write the article before publishing.";
  if (Object.keys(fields).length > 0) return { error: "Please fix the highlighted fields.", fields };

  const existing = id
    ? (await supabase.from("posts").select("path, published_at").eq("id", id).maybeSingle()).data
    : null;
  if (id && !existing) return { error: "This post no longer exists." };

  // The web address keeps the WordPress shape, /YYYY/MM/DD/slug/
  const path = `/${date.replaceAll("-", "/")}/${slug}/`;
  const existingDate = existing?.path.split("/").slice(1, 4).join("-");

  // Publishing today leaves the time empty, and the database fills in its own "now"
  let publishedAt: string | null = existing?.published_at ?? null;
  if (status === "published" && !(publishedAt && existingDate === date)) {
    publishedAt = date === todayInNepal() ? null : `${date}T06:00:00Z`;
  }

  const row = {
    title,
    slug,
    path,
    status,
    published_at: publishedAt,
    excerpt: text(formData, "excerpt", 1000),
    content_html: content,
    cover_image_url: coverUrl,
    cover_image_alt: text(formData, "cover_image_alt", 300),
    category: text(formData, "category", 60) || "Uncategorized",
    seo_title: optional(formData, "seo_title", 70),
    seo_description: optional(formData, "seo_description", 170),
  };

  const result = id
    ? await supabase.from("posts").update(row).eq("id", id).select("id").single()
    : await supabase.from("posts").insert(row).select("id").single();

  if (result.error) {
    if (result.error.code === "23505") {
      return { error: "Another post already uses this web address. Change the slug or the date.", fields: { slug: "Already in use for this date." } };
    }
    console.error("Could not save post:", result.error.message);
    return { error: "The post couldn't be saved. Please try again." };
  }

  updateTag(POSTS_TAG);
  redirect(`/admin/posts/${result.data.id}/?saved=1`);
}

export async function deletePost(id: number) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) throw new Error("The post couldn't be deleted.");
  updateTag(POSTS_TAG);
  redirect("/admin/posts/?deleted=1");
}

/* ---------- Jobs ---------- */

const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Temporary", "Internship"];
const WORK_MODES = ["On-site", "Remote", "Hybrid"];

export async function saveJob(_: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();

  const id = Number(formData.get("id")) || null;
  const title = text(formData, "title", 200);
  const slug = text(formData, "slug", 200) || slugify(title, 80);
  const statusValue = String(formData.get("status"));
  const status = ["draft", "open", "closed"].includes(statusValue) ? statusValue : "draft";
  const employmentType = String(formData.get("employment_type"));
  const workMode = String(formData.get("work_mode"));
  const closesOn = optional(formData, "closes_on");
  const applyUrl = optional(formData, "apply_url", 2000);

  const fields: Record<string, string> = {};
  if (!title) fields.title = "Add a job title.";
  if ((title || slug) && !SLUG.test(slug)) fields.slug = "Use lowercase letters, numbers and single hyphens, e.g. senior-accountant.";
  if (!EMPLOYMENT_TYPES.includes(employmentType)) fields.employment_type = "Pick a job type.";
  if (!WORK_MODES.includes(workMode)) fields.work_mode = "Pick a work mode.";
  if (closesOn && !DATE.test(closesOn)) fields.closes_on = "Pick a valid date.";
  if (applyUrl && !isUrl(applyUrl) && !/^mailto:\S+@\S+$/.test(applyUrl)) fields.apply_url = "Use a full https:// link or mailto:name@example.com.";
  if (Object.keys(fields).length > 0) return { error: "Please fix the highlighted fields.", fields };

  const existing = id ? (await supabase.from("jobs").select("published_at").eq("id", id).maybeSingle()).data : null;
  if (id && !existing) return { error: "This job no longer exists." };

  const row = {
    title,
    slug,
    status,
    company: optional(formData, "company", 200),
    location: text(formData, "location", 200) || "Kathmandu, Nepal",
    employment_type: employmentType,
    work_mode: workMode,
    sector: optional(formData, "sector", 100),
    salary: optional(formData, "salary", 100),
    summary: text(formData, "summary", 500),
    description_html: String(formData.get("description_html") ?? ""),
    apply_url: applyUrl,
    closes_on: closesOn,
    // First time a job is opened sets its "posted" date
    published_at: existing?.published_at ?? (status === "open" ? new Date().toISOString() : null),
  };

  const result = id
    ? await supabase.from("jobs").update(row).eq("id", id).select("id").single()
    : await supabase.from("jobs").insert(row).select("id").single();

  if (result.error) {
    if (result.error.code === "23505") {
      return { error: "Another job already uses this web address. Change the slug.", fields: { slug: "Already in use." } };
    }
    console.error("Could not save job:", result.error.message);
    return { error: "The job couldn't be saved. Please try again." };
  }

  updateTag(JOBS_TAG);
  redirect(`/admin/jobs/${result.data.id}/?saved=1`);
}

export async function deleteJob(id: number) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("jobs").delete().eq("id", id);
  if (error) throw new Error("The job couldn't be deleted.");
  updateTag(JOBS_TAG);
  redirect("/admin/jobs/?deleted=1");
}

/* ---------- Messages ---------- */

export async function setMessageStatus(id: number, status: "new" | "read" | "archived") {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("messages").update({ status }).eq("id", id);
  if (error) throw new Error("The message couldn't be updated.");
  refresh();
}

export async function deleteMessage(id: number) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("messages").delete().eq("id", id);
  if (error) throw new Error("The message couldn't be deleted.");
  refresh();
}
