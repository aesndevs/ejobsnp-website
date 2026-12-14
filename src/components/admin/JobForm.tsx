"use client";

import Link from "next/link";
import { useState } from "react";
import { saveJob } from "@/app/admin/actions";
import { slugify } from "@/lib/html";
import type { JobRow } from "@/lib/supabase/types";
import { RichEditor } from "./RichEditor";
import { Card, Field, Notice, buttonClass, inputClass } from "./ui";
import { useAdminForm } from "./useAdminForm";

const SECTORS = ["Accounting & Finance", "IT & Software", "BPO & Customer Support", "Banking", "Hospitality", "Construction & Engineering", "Healthcare", "Education", "Sales & Marketing", "Administration"];

export function JobForm({ job }: { job: JobRow | null }) {
  const { state, pending, onSubmit, fieldProps, error } = useAdminForm(saveJob);
  const [title, setTitle] = useState(job?.title ?? "");
  const [slug, setSlug] = useState(job?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(job));
  const [status, setStatus] = useState(job?.status ?? "draft");

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      {job && <input type="hidden" name="id" value={job.id} />}

      <div className="min-w-0 space-y-6">
        {state.error && <Notice tone="error">{state.error}</Notice>}
        <Card className="space-y-5">
          <Field label="Job title" name="title" error={error("title")}>
            <input
              {...fieldProps("title")}
              required
              maxLength={200}
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (!slugEdited) setSlug(slugify(event.target.value, 80));
              }}
              className={`${inputClass} text-base font-medium`}
            />
          </Field>
          <Field
            label="Web address (slug)"
            name="slug"
            error={error("slug")}
            hint={
              <>
                The job will be at <span className="font-mono text-ink">/job-list/{slug || "…"}/</span>
              </>
            }
          >
            <input
              {...fieldProps("slug")}
              value={slug}
              maxLength={200}
              onChange={(event) => {
                setSlugEdited(true);
                setSlug(event.target.value.toLowerCase().replace(/\s+/g, "-"));
              }}
              className={`${inputClass} font-mono`}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Company" name="company" hint="Optional. Leave empty to keep the employer confidential.">
              <input {...fieldProps("company")} defaultValue={job?.company ?? ""} maxLength={200} className={inputClass} />
            </Field>
            <Field label="Location" name="location">
              <input {...fieldProps("location")} defaultValue={job?.location ?? "Kathmandu, Nepal"} maxLength={200} className={inputClass} />
            </Field>
            <Field label="Job type" name="employment_type" error={error("employment_type")}>
              <select {...fieldProps("employment_type")} defaultValue={job?.employment_type ?? "Full-time"} className={inputClass}>
                {["Full-time", "Part-time", "Contract", "Temporary", "Internship"].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </Field>
            <Field label="Work mode" name="work_mode" error={error("work_mode")}>
              <select {...fieldProps("work_mode")} defaultValue={job?.work_mode ?? "On-site"} className={inputClass}>
                {["On-site", "Remote", "Hybrid"].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </Field>
            <Field label="Sector" name="sector">
              <input {...fieldProps("sector")} list="job-sectors" defaultValue={job?.sector ?? ""} maxLength={100} className={inputClass} />
              <datalist id="job-sectors">
                {SECTORS.map((sector) => (
                  <option key={sector} value={sector} />
                ))}
              </datalist>
            </Field>
            <Field label="Salary" name="salary" hint="Optional, e.g. NPR 60,000–80,000 / month">
              <input {...fieldProps("salary")} defaultValue={job?.salary ?? ""} maxLength={100} className={inputClass} />
            </Field>
          </div>
          <Field label="Short summary" name="summary" hint="One or two sentences, shown on the job list.">
            <textarea {...fieldProps("summary")} defaultValue={job?.summary ?? ""} rows={2} maxLength={500} className={inputClass} />
          </Field>
        </Card>

        <div>
          <p className="mb-1.5 text-sm font-medium text-ink">Full description</p>
          <p className="mb-2 text-xs text-body">Responsibilities, requirements and benefits. Use headings and lists to keep it easy to scan.</p>
          <RichEditor name="description_html" label="Job description" initialHtml={job?.description_html ?? ""} />
        </div>
      </div>

      <div className="space-y-6">
        <Card className="space-y-5">
          <Field label="Status" name="status">
            <select {...fieldProps("status")} value={status} onChange={(event) => setStatus(event.target.value)} className={inputClass}>
              <option value="draft">Draft (hidden from the website)</option>
              <option value="open">Open (listed on the website)</option>
              <option value="closed">Closed (hidden, kept for records)</option>
            </select>
          </Field>
          <Field label="Closing date" name="closes_on" error={error("closes_on")} hint="Optional. The job leaves the website after this date.">
            <input {...fieldProps("closes_on")} type="date" defaultValue={job?.closes_on ?? ""} className={inputClass} />
          </Field>
          <Field
            label="Application link"
            name="apply_url"
            error={error("apply_url")}
            hint="Optional. Where the Apply button goes; defaults to the general application form."
          >
            <input {...fieldProps("apply_url")} defaultValue={job?.apply_url ?? ""} placeholder="https://… or mailto:…" className={inputClass} />
          </Field>
          <div className="flex flex-wrap gap-3 border-t border-line pt-5">
            <button type="submit" disabled={pending} className={buttonClass.primary}>
              {pending ? "Saving…" : status === "open" ? (job?.status === "open" ? "Update job" : "Publish job") : "Save"}
            </button>
            {job?.status === "open" && (
              <Link href={`/job-list/${job.slug}/`} target="_blank" className={buttonClass.secondary}>
                View on site ↗
              </Link>
            )}
          </div>
        </Card>
      </div>
    </form>
  );
}
