import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteJob } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { JobForm } from "@/components/admin/JobForm";
import { Notice, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Edit job" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function EditJobPage({ params, searchParams }: Props) {
  const { supabase } = await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const { data: job } = await supabase.from("jobs").select("*").eq("id", id).maybeSingle();
  if (!job) notFound();
  const { saved } = await searchParams;

  return (
    <>
      <Link href="/admin/jobs/" className="text-sm text-body hover:text-brand">← All jobs</Link>
      <div className="mt-2">
        <PageHeader
          title={job.title}
          actions={<DeleteButton action={deleteJob.bind(null, job.id)} confirmText={`Delete "${job.title}"? This can't be undone. To hide it but keep it, set it to Closed instead.`} />}
        />
      </div>
      {saved && (
        <div className="mt-6">
          <Notice>{job.status === "open" ? "Saved. The job is live on the website." : "Saved."}</Notice>
        </div>
      )}
      <JobForm key={job.updated_at} job={job} />
    </>
  );
}
