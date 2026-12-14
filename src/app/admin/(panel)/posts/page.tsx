import type { Metadata } from "next";
import Link from "next/link";
import { Card, Notice, PageHeader, StatusBadge, buttonClass } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Blog posts" };

type Props = { searchParams: Promise<{ status?: string; deleted?: string }> };

export default async function PostsPage({ searchParams }: Props) {
  const { supabase } = await requireAdmin();
  const { status, deleted } = await searchParams;
  const filter = status === "draft" || status === "published" ? status : null;

  let query = supabase
    .from("posts")
    .select("id, title, path, category, status, published_at, updated_at, cover_image_url")
    .order("published_at", { ascending: false, nullsFirst: true });
  if (filter) query = query.eq("status", filter);
  const { data: posts } = await query;
  const now = new Date().toISOString();

  return (
    <>
      <PageHeader
        title="Blog posts"
        text="Published posts appear on the Blog page and the home page, using the site's article design."
        actions={<Link href="/admin/posts/new/" className={buttonClass.primary}>+ New blog post</Link>}
      />
      {deleted && <div className="mt-6"><Notice>The post was deleted.</Notice></div>}

      <nav aria-label="Filter posts" className="mt-6 flex gap-2">
        {[
          { value: null, label: "All" },
          { value: "published", label: "Published" },
          { value: "draft", label: "Drafts" },
        ].map((item) => (
          <Link
            key={item.label}
            href={item.value ? `/admin/posts/?status=${item.value}` : "/admin/posts/"}
            aria-current={filter === item.value ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              filter === item.value ? "bg-navy-950 text-white" : "bg-white text-body hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <Card className="mt-6 overflow-x-auto p-0 md:p-0">
        {posts && posts.length > 0 ? (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-body">
              <tr>
                <th scope="col" className="px-6 py-3 font-medium">Post</th>
                <th scope="col" className="px-6 py-3 font-medium">Status</th>
                <th scope="col" className="px-6 py-3 font-medium">Category</th>
                <th scope="col" className="px-6 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {posts.map((post) => {
                const scheduled = post.status === "published" && post.published_at && post.published_at > now;
                return (
                  <tr key={post.id} className="hover:bg-tint/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <span className="h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-tint">
                          {post.cover_image_url && (
                            // eslint-disable-next-line @next/next/no-img-element -- small thumbnail
                            <img src={post.cover_image_url} alt="" className="h-full w-full object-cover" loading="lazy" />
                          )}
                        </span>
                        <Link href={`/admin/posts/${post.id}/`} className="line-clamp-2 font-medium text-ink hover:text-brand">{post.title}</Link>
                      </div>
                    </td>
                    <td className="px-6 py-4"><StatusBadge status={scheduled ? "scheduled" : post.status} /></td>
                    <td className="px-6 py-4 text-body">{post.category}</td>
                    <td className="px-6 py-4 text-body">{post.published_at ? formatDate(post.published_at) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="px-6 py-14 text-center">
            <p className="text-sm text-body">No posts here yet.</p>
            <Link href="/admin/posts/new/" className={`${buttonClass.primary} mt-5`}>+ New blog post</Link>
          </div>
        )}
      </Card>
    </>
  );
}
