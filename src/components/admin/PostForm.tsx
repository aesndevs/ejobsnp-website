"use client";

import Link from "next/link";
import { useState } from "react";
import { savePost } from "@/app/admin/actions";
import { slugify } from "@/lib/html";
import type { PostRow } from "@/lib/supabase/types";
import { ImageField } from "./ImageField";
import { RichEditor } from "./RichEditor";
import { Card, Field, Notice, buttonClass, inputClass } from "./ui";
import { useAdminForm } from "./useAdminForm";

function todayInNepal() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date());
}

export function PostForm({ post, categories }: { post: PostRow | null; categories: string[] }) {
  const { state, pending, onSubmit, fieldProps, error } = useAdminForm(savePost);
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(post));
  const [date, setDate] = useState(post ? post.path.split("/").slice(1, 4).join("-") : todayInNepal());
  const [status, setStatus] = useState(post?.status ?? "draft");
  const [seoDescription, setSeoDescription] = useState(post?.seo_description ?? "");

  const path = `/${date.replaceAll("-", "/")}/${slug || "…"}/`;
  const addressChanged = post?.status === "published" && post.path !== path;

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      {post && <input type="hidden" name="id" value={post.id} />}

      <div className="min-w-0 space-y-6">
        {state.error && <Notice tone="error">{state.error}</Notice>}
        <Card className="space-y-5">
          <Field label="Title" name="title" error={error("title")}>
            <input
              {...fieldProps("title")}
              required
              maxLength={300}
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
                The post will be at <span className="font-mono text-ink">{path}</span>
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
          {addressChanged && (
            <Notice tone="error">
              This changes the address of a published post. Links to the old address will stop working.
            </Notice>
          )}
          <Field label="Summary" name="excerpt" hint="Shown on the blog cards. Leave empty to use the start of the article.">
            <textarea {...fieldProps("excerpt")} defaultValue={post?.excerpt ?? ""} rows={3} maxLength={1000} className={inputClass} />
          </Field>
        </Card>

        <div>
          <p className="mb-1.5 text-sm font-medium text-ink">Article</p>
          <RichEditor name="content_html" label="Article" initialHtml={post?.content_html ?? ""} invalid={Boolean(error("content_html"))} />
          {error("content_html") && <p className="mt-1.5 text-xs font-medium text-red-700">{error("content_html")}</p>}
        </div>
      </div>

      <div className="space-y-6">
        <Card className="space-y-5">
          <Field label="Status" name="status">
            <select {...fieldProps("status")} value={status} onChange={(event) => setStatus(event.target.value)} className={inputClass}>
              <option value="draft">Draft (hidden from the website)</option>
              <option value="published">Published</option>
            </select>
          </Field>
          <Field
            label="Publish date"
            name="date"
            error={error("date")}
            hint="Part of the web address. A future date schedules the post; it appears within about an hour of that date."
          >
            <input {...fieldProps("date")} type="date" value={date} onChange={(event) => setDate(event.target.value)} className={inputClass} />
          </Field>
          <Field label="Category" name="category" hint="Shown as a filter on the blog page.">
            <input {...fieldProps("category")} list="post-categories" defaultValue={post?.category ?? "General"} maxLength={60} className={inputClass} />
            <datalist id="post-categories">
              {categories.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
          </Field>
          <div className="flex flex-wrap gap-3 border-t border-line pt-5">
            <button type="submit" disabled={pending} className={buttonClass.primary}>
              {pending ? "Saving…" : status === "published" ? (post?.status === "published" ? "Update post" : "Publish") : "Save draft"}
            </button>
            {post?.status === "published" && (
              <Link href={post.path} target="_blank" className={buttonClass.secondary}>
                View on site ↗
              </Link>
            )}
          </div>
        </Card>

        <Card className="space-y-4">
          <p className="text-sm font-medium text-ink">Cover image</p>
          <ImageField name="cover_image_url" initialUrl={post?.cover_image_url ?? ""} invalid={Boolean(error("cover_image_url"))} />
          {error("cover_image_url") && <p className="text-xs font-medium text-red-700">{error("cover_image_url")}</p>}
          <Field label="Image description (alt text)" name="cover_image_alt" hint="Describes the image for people using screen readers.">
            <input {...fieldProps("cover_image_alt")} defaultValue={post?.cover_image_alt ?? ""} maxLength={300} className={inputClass} />
          </Field>
        </Card>

        <Card className="space-y-5">
          <p className="text-sm font-medium text-ink">Search engines</p>
          <Field label="SEO title" name="seo_title" hint="Optional. Up to 70 characters; defaults to the post title.">
            <input {...fieldProps("seo_title")} defaultValue={post?.seo_title ?? ""} maxLength={70} className={inputClass} />
          </Field>
          <Field label="SEO description" name="seo_description" hint={`Optional. ${seoDescription.length}/170 characters; defaults to the summary.`}>
            <textarea
              {...fieldProps("seo_description")}
              value={seoDescription}
              onChange={(event) => setSeoDescription(event.target.value)}
              rows={3}
              maxLength={170}
              className={inputClass}
            />
          </Field>
        </Card>
      </div>
    </form>
  );
}
