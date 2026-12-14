import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deletePost } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { PostForm } from "@/components/admin/PostForm";
import { Notice, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import { getCategories } from "../categories";

export const metadata: Metadata = { title: "Edit blog post" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function EditPostPage({ params, searchParams }: Props) {
  const { supabase } = await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  // Both lookups at once
  const [{ data: post }, categories] = await Promise.all([
    supabase.from("posts").select("*").eq("id", id).maybeSingle(),
    getCategories(supabase),
  ]);
  if (!post) notFound();
  const { saved } = await searchParams;
  const scheduled = post.status === "published" && post.published_at && post.published_at > new Date().toISOString();

  return (
    <>
      <Link href="/admin/posts/" className="text-sm text-body hover:text-brand">← All posts</Link>
      <div className="mt-2">
        <PageHeader
          title={post.title}
          actions={<DeleteButton action={deletePost.bind(null, post.id)} confirmText={`Delete "${post.title}"? This can't be undone. To hide it but keep it, set it to Draft instead.`} />}
        />
      </div>
      {saved && (
        <div className="mt-6">
          <Notice>
            {post.status === "draft"
              ? "Draft saved. It's hidden from the website until you publish it."
              : scheduled
                ? "Saved. The post is scheduled and will appear on its publish date."
                : "Saved. The post is live on the website."}
          </Notice>
        </div>
      )}
      <PostForm key={post.updated_at} post={post} categories={categories} />
    </>
  );
}
