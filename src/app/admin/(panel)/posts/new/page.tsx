import type { Metadata } from "next";
import Link from "next/link";
import { PostForm } from "@/components/admin/PostForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import { getCategories } from "../categories";

export const metadata: Metadata = { title: "New blog post" };

export default async function NewPostPage() {
  const { supabase } = await requireAdmin();
  return (
    <>
      <Link href="/admin/posts/" className="text-sm text-body hover:text-brand">← All posts</Link>
      <div className="mt-2">
        <PageHeader title="New blog post" />
      </div>
      <PostForm post={null} categories={await getCategories(supabase)} />
    </>
  );
}
