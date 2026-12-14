import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cleanArticle, type Heading } from "./html";
import { createPublicClient } from "./supabase/public";
import type { JobRow } from "./supabase/types";

/** Cache tag for everything built from job listings; the dashboard refreshes it after each change */
export const JOBS_TAG = "jobs";

export type Job = {
  id: number;
  slug: string;
  title: string;
  company: string | null;
  location: string;
  employmentType: string;
  workMode: string;
  sector: string | null;
  salary: string | null;
  summary: string;
  html: string;
  headings: Heading[];
  applyUrl: string | null;
  closesOn: string | null;
  date: string;
  href: string;
};

function toJob(row: JobRow): Job {
  const { html, headings } = cleanArticle(row.description_html);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    company: row.company,
    location: row.location,
    employmentType: row.employment_type,
    workMode: row.work_mode,
    sector: row.sector,
    salary: row.salary,
    summary: row.summary,
    html,
    headings,
    applyUrl: row.apply_url,
    closesOn: row.closes_on,
    date: row.published_at ?? row.created_at,
    href: `/job-list/${row.slug}/`,
  };
}

/** Open roles, newest first. Roles past their closing date drop off automatically. */
export async function getJobs(): Promise<Job[]> {
  "use cache";
  cacheTag(JOBS_TAG);
  cacheLife("hours");

  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await createPublicClient()
    .from("jobs")
    .select("*")
    .eq("status", "open")
    .or(`closes_on.is.null,closes_on.gte.${today}`)
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Could not load job listings:", error.message);
    return [];
  }
  return data.map(toJob);
}

/** One open role, cached under its own slug so roles added after the site was built are always found */
export async function getJob(slug: string): Promise<Job | null> {
  "use cache";
  cacheTag(JOBS_TAG);
  cacheLife("hours");

  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await createPublicClient()
    .from("jobs")
    .select("*")
    .eq("slug", slug)
    .eq("status", "open")
    .or(`closes_on.is.null,closes_on.gte.${today}`)
    .maybeSingle();

  if (error) {
    console.error(`Could not load the job ${slug}:`, error.message);
    return null;
  }
  return data ? toJob(data) : null;
}
