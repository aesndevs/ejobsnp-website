"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { TiltCard } from "@/components/ui/TiltCard";
import { formatDate } from "@/lib/format";
import type { Post } from "@/lib/wordpress";

const PER_PAGE = 6;
const ALL = "All";

type Props = { posts: Post[] };

export function BlogIndex({ posts }: Props) {
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);

  const categories = useMemo(() => [ALL, ...new Set(posts.map((post) => post.category ?? "Uncategorized"))], [posts]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return posts.filter(
      (post) =>
        (category === ALL || post.category === category) &&
        (!needle || `${post.title} ${post.excerpt}`.toLowerCase().includes(needle)),
    );
  }, [posts, category, query]);

  const newestId = posts[0]?.id;
  const list = filtered;
  const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const visible = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  function changePage(next: number) {
    setPage(next);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div ref={topRef} className="scroll-mt-32">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {categories.map((name) => {
            const active = name === category;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setCategory(name);
                  setPage(1);
                }}
                className={`rounded-full px-5 py-2 text-sm font-medium transition duration-300 ${
                  active
                    ? "bg-navy-900 text-white shadow-[0_6px_16px_rgba(1,29,77,0.3)]"
                    : "bg-white text-ink ring-1 ring-line hover:-translate-y-0.5 hover:text-brand hover:ring-sky/40"
                }`}
              >
                {name === "Uncategorized" ? "General" : name}
              </button>
            );
          })}
        </div>

        <label className="relative block md:w-72">
          <span className="sr-only">Search articles</span>
          <Icon name="search" size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-body" />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search articles"
            className="w-full rounded-full border border-line bg-white py-2.5 pl-11 pr-4 text-sm text-ink outline-none transition focus:border-sky focus:shadow-[0_0_0_4px_rgba(1,164,235,0.12)]"
          />
        </label>
      </div>

      <p aria-live="polite" className="sr-only">
        {filtered.length} {filtered.length === 1 ? "article" : "articles"} found
      </p>

      {visible.length > 0 ? (
        <div key={`${category}-${query}-${page}`} className="mt-10 grid gap-8">
          {visible.map((post, index) => (
            <div
              key={post.id}
              className="animate-[card-flip-in_0.8s_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
              style={{ animationDelay: `${index * 120}ms` }}
            >
              <TiltCard maxTilt={3}>
                <WidePostCard post={post} latest={post.id === newestId} priority={index === 0} />
              </TiltCard>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-3xl bg-white p-12 text-center shadow-[0_8px_24px_rgba(23,62,143,0.08)]">
          <p className="text-lg text-ink">No articles match your search.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory(ALL);
            }}
            className="mt-4 text-sm font-semibold text-brand underline-offset-4 hover:underline"
          >
            Show all articles
          </button>
        </div>
      )}

      {totalPages > 1 && (
        <nav aria-label="Article pages" className="mt-12 flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
            <button
              key={number}
              type="button"
              onClick={() => changePage(number)}
              aria-current={number === page ? "page" : undefined}
              aria-label={`Page ${number}`}
              className={`flex h-9 w-9 items-center justify-center rounded-full text-sm transition duration-300 ${
                number === page ? "bg-navy-900 text-white shadow-[0_6px_16px_rgba(1,29,77,0.35)]" : "text-ink hover:bg-white"
              }`}
            >
              {number}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

/** Image on the left, text on the right; same hover effects as the small article cards */
function WidePostCard({ post, latest, priority }: { post: Post; latest: boolean; priority: boolean }) {
  return (
    <article className="group grid overflow-hidden rounded-[20px] bg-white shadow-[0_8px_24px_rgba(23,62,143,0.08)] ring-1 ring-transparent transition-shadow duration-300 hover:shadow-[0_0_0_4px_rgba(1,164,235,0.08),0_20px_40px_rgba(23,62,143,0.15)] hover:ring-sky/40 md:grid-cols-[1.1fr_1fr] lg:grid-cols-[1.25fr_1fr]">
      <Link href={post.href} tabIndex={-1} aria-hidden="true" className="relative block aspect-video overflow-hidden bg-tint md:aspect-auto md:min-h-64">
        {post.image ? (
          <Image
            src={post.image}
            alt=""
            fill
            priority={priority}
            unoptimized={post.image.startsWith("http")}
            sizes="(min-width: 1024px) 620px, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          // Some WordPress posts have no public featured image
          <div className="bg-brand-gradient flex h-full min-h-48 items-center justify-center transition-transform duration-700 group-hover:scale-110">
            <Image src="/images/logo-hd.png" alt="" width={120} height={120} className="h-24 w-auto rounded-2xl bg-white/90 p-2" />
          </div>
        )}
        {/* Gradient and label that rise into view on hover */}
        <div className="absolute inset-0 flex items-end bg-linear-to-t from-navy-950/75 via-navy-950/10 to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="translate-y-2 text-sm font-medium text-white transition-transform duration-300 group-hover:translate-y-0">
            Read article →
          </span>
        </div>
        {latest && <span className="absolute left-4 top-4 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white">Latest</span>}
      </Link>
      <div className="flex flex-col justify-center p-6 sm:px-10 sm:py-8">
        <p className="flex items-center gap-2 text-sm text-body">
          <Icon name="calendar" size={16} className="text-sky" />
          {post.date && <time dateTime={post.date}>{formatDate(post.date)}</time>}
          {post.category && post.category !== "Uncategorized" && (
            <>
              <span aria-hidden="true">|</span>
              {post.category}
            </>
          )}
        </p>
        <h2 className="mt-3 line-clamp-3 text-xl font-semibold leading-snug text-ink sm:text-2xl">
          <Link href={post.href} className="transition-colors hover:text-brand">
            {post.title}
          </Link>
        </h2>
        <p className="mt-3 line-clamp-2 font-light leading-relaxed">{post.excerpt}</p>
        <Link
          href={post.href}
          aria-label={`Read ${post.title}`}
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-brand transition-all hover:gap-3"
        >
          Read article <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
