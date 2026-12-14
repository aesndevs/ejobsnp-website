import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageHeader, StatusBadge, buttonClass, formatDateTime } from "@/components/admin/ui";
import { Icon, type IconName } from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const { supabase } = await requireAdmin();

  const count = (query: PromiseLike<{ count: number | null }>) => query.then((result) => result.count ?? 0);
  const [newMessages, openJobs, published, drafts, recent] = await Promise.all([
    count(supabase.from("messages").select("id", { count: "exact", head: true }).eq("status", "new")),
    count(supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "open")),
    count(supabase.from("posts").select("id", { count: "exact", head: true }).eq("status", "published")),
    count(supabase.from("posts").select("id", { count: "exact", head: true }).eq("status", "draft")),
    supabase.from("messages").select("id, name, subject, status, created_at").neq("status", "archived").order("created_at", { ascending: false }).limit(5),
  ]);

  const stats: { label: string; value: number; href: string; icon: IconName; highlight?: boolean }[] = [
    { label: "New messages", value: newMessages, href: "/admin/messages/", icon: "mail", highlight: newMessages > 0 },
    { label: "Open jobs", value: openJobs, href: "/admin/jobs/", icon: "briefcase" },
    { label: "Published posts", value: published, href: "/admin/posts/", icon: "file" },
    { label: "Draft posts", value: drafts, href: "/admin/posts/?status=draft", icon: "folder" },
  ];

  return (
    <>
      <PageHeader
        title="Overview"
        text="What's new on the website."
        actions={
          <>
            <Link href="/admin/jobs/new/" className={buttonClass.secondary}>+ New job</Link>
            <Link href="/admin/posts/new/" className={buttonClass.primary}>+ New blog post</Link>
          </>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="group">
            <Card className="flex items-center gap-4 transition group-hover:-translate-y-0.5 group-hover:shadow-lg">
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.highlight ? "bg-accent text-white" : "bg-tint text-brand"}`}>
                <Icon name={stat.icon} size={22} />
              </span>
              <span>
                <span className="block text-2xl font-semibold text-ink">{stat.value}</span>
                <span className="text-sm text-body">{stat.label}</span>
              </span>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="mt-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-ink">Latest messages</h2>
          <Link href="/admin/messages/" className="text-sm font-medium text-brand hover:underline">Open inbox →</Link>
        </div>
        {recent.data && recent.data.length > 0 ? (
          <ul className="mt-4 divide-y divide-line">
            {recent.data.map((message) => (
              <li key={message.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span className="min-w-0">
                  <span className={`block text-sm text-ink ${message.status === "new" ? "font-semibold" : ""}`}>{message.name}</span>
                  <span className="block truncate text-xs text-body">{message.subject || "(no subject)"}</span>
                </span>
                <span className="flex items-center gap-3 text-xs text-body">
                  {formatDateTime(message.created_at)}
                  <StatusBadge status={message.status} />
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-body">No messages yet. Messages sent through the website&apos;s contact form appear here.</p>
        )}
      </Card>
    </>
  );
}
