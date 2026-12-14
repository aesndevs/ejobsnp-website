import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { insights } from "@/content/home";
import { cleanArticle, cleanText, readingMinutes, truncate, type Heading } from "./html";
import { createPublicClient } from "./supabase/public";
import type { PostRow } from "./supabase/types";

export type { Heading };

/** Cache tag for everything built from blog posts; the dashboard refreshes it after each change */
export const POSTS_TAG = "posts";

const POSTS_PER_PAGE = 3;

export type Post = {
  id: number;
  title: string;
  excerpt: string;
  /** Path on this site, e.g. /2026/10/26/slug/ (the same URLs as the WordPress site, so old links keep working) */
  href: string;
  image: string | null;
  alt: string;
  /** ISO date, when known */
  date?: string;
  category?: string;
};

export type FullPost = Post & {
  slug: string;
  date: string;
  category: string;
  html: string;
  headings: Heading[];
  readingMinutes: number;
  heroImage: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
};

export type PostsPage = {
  posts: Post[];
  totalPages: number;
  source: "live" | "fallback";
};

function toFullPost(row: PostRow): FullPost {
  const { html, headings } = cleanArticle(row.content_html);
  return {
    id: row.id,
    title: row.title,
    excerpt: truncate(row.excerpt || cleanText(html)),
    href: row.path,
    image: row.cover_image_url,
    alt: row.cover_image_alt,
    date: row.published_at ?? row.created_at,
    category: row.category,
    slug: row.slug,
    html,
    headings,
    readingMinutes: readingMinutes(html),
    heroImage: row.cover_image_url,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
  };
}

/** Every published article with its full text, newest first */
export async function getAllPosts(): Promise<FullPost[]> {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("hours");

  const { data, error } = await createPublicClient()
    .from("posts")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Could not load the blog posts:", error.message);
    return [];
  }
  return data.map(toFullPost);
}

/** Just the fields a card needs, so an article's full text isn't sent to the browser with it */
export function toCard({ id, title, excerpt, href, image, alt, date, category }: Post): Post {
  return { id, title, excerpt, href, image, alt, date, category };
}

const fallback: Post[] = insights.posts.map((post, index) => ({
  id: index,
  title: post.title,
  excerpt: post.excerpt,
  href: post.href,
  image: post.image,
  alt: post.alt,
  date: post.date,
  category: post.category,
}));

/** One page of article cards for the home page; falls back to the stored cards if the database can't be reached */
export async function getPosts(page: number): Promise<PostsPage> {
  const all = await getAllPosts();
  if (all.length === 0) {
    return page === 1 ? { posts: fallback, totalPages: 1, source: "fallback" } : { posts: [], totalPages: 1, source: "fallback" };
  }
  const start = (page - 1) * POSTS_PER_PAGE;
  return {
    posts: all.slice(start, start + POSTS_PER_PAGE).map(toCard),
    totalPages: Math.ceil(all.length / POSTS_PER_PAGE),
    source: "live",
  };
}

/** Finds an article by the date and slug in its URL */
export async function getPost(year: string, month: string, day: string, slug: string): Promise<FullPost | null> {
  return getPostByPath(`/${year}/${month}/${day}/${slug}/`);
}

/**
 * One article, cached under its own address. Looking it up separately (rather than searching the
 * cached list of all posts) means a post published after the site was built is always found,
 * including by the page's title and link-preview tags.
 */
async function getPostByPath(path: string): Promise<FullPost | null> {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("hours");

  const { data, error } = await createPublicClient()
    .from("posts")
    .select("*")
    .eq("path", path)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    console.error(`Could not load the post at ${path}:`, error.message);
    return null;
  }
  return data ? toFullPost(data) : null;
}
