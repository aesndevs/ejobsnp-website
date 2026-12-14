import type { Metadata } from "next";
import Link from "next/link";
import { Card, Notice, PageHeader, StatusBadge, buttonClass } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Jobs" };

type Props = { searchParams: Promise<{ deleted?: string }> };

export default async function JobsPage({ searchParams }: Props) {
  const { supabase } = await requireAdmin();
  const { deleted } = await searchParams;
  const { data: jobs } = await supabase
    .from("jobs")
    .select("id, title, slug, company, location, status, closes_on, published_at, updated_at")
    .order("updated_at", { ascending: false });

  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <PageHeader
        title="Jobs"
        text="Open jobs appear on the Job List page. Drafts and closed jobs stay hidden."
        actions={<Link href="/admin/jobs/new/" className={buttonClass.primary}>+ New job</Link>}
      />
      {deleted && <div className="mt-6"><Notice>The job was deleted.</Notice></div>}

      <Card className="mt-6 overflow-x-auto p-0 md:p-0">
        {jobs && jobs.length > 0 ? (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-body">
              <tr>
                <th scope="col" className="px-6 py-3 font-medium">Job</th>
                <th scope="col" className="px-6 py-3 font-medium">Status</th>
                <th scope="col" className="px-6 py-3 font-medium">Posted</th>
                <th scope="col" className="px-6 py-3 font-medium">Closes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {jobs.map((job) => {
                const expired = job.status === "open" && job.closes_on && job.closes_on < today;
                return (
                  <tr key={job.id} className="hover:bg-tint/50">
                    <td className="px-6 py-4">
                      <Link href={`/admin/jobs/${job.id}/`} className="font-medium text-ink hover:text-brand">{job.title}</Link>
                      <span className="block text-xs text-body">{[job.company, job.location].filter(Boolean).join(" · ")}</span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={job.status} />
                      {expired && <span className="ml-2 text-xs text-amber-700">Past closing date</span>}
                    </td>
                    <td className="px-6 py-4 text-body">{job.published_at ? formatDate(job.published_at) : "—"}</td>
                    <td className="px-6 py-4 text-body">{job.closes_on ? formatDate(job.closes_on) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="px-6 py-14 text-center">
            <p className="text-sm text-body">No jobs yet. Add the first one and it will appear on the Job List page.</p>
            <Link href="/admin/jobs/new/" className={`${buttonClass.primary} mt-5`}>+ New job</Link>
          </div>
        )}
      </Card>
    </>
  );
}
