import type { Metadata } from "next";
import Link from "next/link";
import { JobForm } from "@/components/admin/JobForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "New job" };

export default async function NewJobPage() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/jobs/" className="text-sm text-body hover:text-brand">← All jobs</Link>
      <div className="mt-2">
        <PageHeader title="New job" />
      </div>
      <JobForm job={null} />
    </>
  );
}
