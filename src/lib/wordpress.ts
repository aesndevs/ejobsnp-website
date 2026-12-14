import { cacheLife } from "next/cache";
import { insights } from "@/content/home";

const WP_API = "https://ejobsnp.com/wp-json/wp/v2";
const POSTS_PER_PAGE = 3;

export type Post = {
  id: number;
  title: string;
  excerpt: string;
  /** Path on this site, e.g. /2026/10/26/slug/ (the same URLs as the original, so old links keep working) */
  href: string;
  image: string | null;
  alt: string;
  /** ISO date, when known */
  date?: string;
  category?: string;
};

export type Heading = { id: string; text: string; level: 2 | 3 };

export type FullPost = Post & {
  slug: string;
  date: string;
  category: string;
  /** Cleaned article HTML from WordPress */
  html: string;
  headings: Heading[];
  readingMinutes: number;
  /** Large version of the featured image */
  heroImage: string | null;
};

export type PostsPage = {
  posts: Post[];
  totalPages: number;
  source: "live" | "fallback";
};

type WpMedia = {
  source_url?: string;
  alt_text?: string;
  media_details?: { sizes?: Record<string, { source_url: string }> };
};

type WpTerm = { name: string; taxonomy: string };

type WpPost = {
  id: number;
  slug: string;
  date: string;
  link: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content?: { rendered: string };
  _embedded?: { "wp:featuredmedia"?: WpMedia[]; "wp:term"?: WpTerm[][] };
};

const ENTITIES: Record<string, string> = {
  amp: "&",
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
  nbsp: " ",
  hellip: "…",
};

/** WordPress returns HTML strings, so strip tags and decode entities like &#8217; */
function cleanText(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/&(\w+);/g, (match, name: string) => ENTITIES[name] ?? match)
    .replace(/\s+/g, " ")
    .trim();
}

/**  posts have no manual excerpt, so WordPress returns the full text, so cut it at a word boundary */
function truncate(text: string, max = 180): string {
  if (text.length <= max) return text;
  const cut = text.lastIndexOf(" ", max);
  return `${text.slice(0, cut > 0 ? cut : max)}…`;
}

/** Links to the WordPress site become paths on this site, which serves the same URLs */
function toLocalPath(link: string): string {
  try {
    const url = new URL(link);
    return url.hostname.endsWith("ejobsnp.com") ? url.pathname : link;
  } catch {
    return link;
  }
}

function categoryOf(wp: WpPost): string {
  const terms = wp._embedded?.["wp:term"]?.flat() ?? [];
  return terms.find((term) => term.taxonomy === "category")?.name ?? "Uncategorized";
}

function toPost(wp: WpPost): Post {
  const media = wp._embedded?.["wp:featuredmedia"]?.[0];
  return {
    id: wp.id,
    title: cleanText(wp.title.rendered),
    excerpt: truncate(cleanText(wp.excerpt.rendered)),
    href: toLocalPath(wp.link),
    image: media?.media_details?.sizes?.medium_large?.source_url ?? media?.source_url ?? null,
    alt: cleanText(media?.alt_text ?? ""),
    date: wp.date,
    category: categoryOf(wp),
  };
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

/**
 * Makes WordPress article HTML safe and tidy to render here: drops scripts, inline styles,
 * event handlers and editor attributes, removes empty paragraphs, keeps one <h1> per page,
 * wraps tables so they scroll on phones, gives every heading an id for the table of contents,
 * and points links to the old site at this one.
 */
function cleanArticle(html: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  const used = new Set<string>();

  let out = html
    .replace(/<(script|style|iframe|object|embed|form)[\s\S]*?<\/\1>/gi, "")
    .replace(/\s(?:on\w+|style|class|data-[\w-]+)="[^"]*"/gi, "")
    .replace(/\s(?:colspan|rowspan)="1"/gi, "")
    .replace(/<p>(\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "")
    .replace(/<(\/?)h1(\s|>)/gi, "<$1h2$2")
    .replace(/<colgroup>[\s\S]*?<\/colgroup>/gi, "")
    .replace(/<table/gi, '<div class="table-scroll"><table')
    .replace(/<\/table>/gi, "</table></div>")
    .replace(/href="https?:\/\/(www\.)?ejobsnp\.com(\/[^"]*)?"/gi, (_, __, path?: string) => `href="${path || "/"}"`)
    .replace(/href="javascript:[^"]*"/gi, 'href="#"');

  out = out.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (_, level: string, attrs: string, inner: string) => {
    const text = cleanText(inner);
    if (!text) return "";
    let id = /id="([^"]+)"/.exec(attrs)?.[1] ?? slugify(text);
    while (used.has(id)) id = `${id}-2`;
    used.add(id);
    headings.push({ id, text, level: Number(level) as 2 | 3 });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });

  return { html: out.trim(), headings };
}

function toFullPost(wp: WpPost): FullPost {
  const base = toPost(wp);
  const media = wp._embedded?.["wp:featuredmedia"]?.[0];
  const { html, headings } = cleanArticle(wp.content?.rendered ?? "");
  const words = cleanText(html).split(" ").length;
  return {
    ...base,
    slug: wp.slug,
    date: wp.date,
    category: base.category ?? "Uncategorized",
    html,
    headings,
    readingMinutes: Math.max(1, Math.round(words / 220)),
    heroImage: media?.media_details?.sizes?.large?.source_url ?? media?.source_url ?? base.image,
  };
}

const fallback: PostsPage = {
  posts: insights.posts.map((post, index) => ({
    id: index,
    title: post.title,
    excerpt: post.excerpt,
    href: post.href,
    image: post.image,
    alt: post.alt,
    date: post.date,
    category: post.category,
  })),
  totalPages: 1,
  source: "fallback",
};

export async function getPosts(page: number): Promise<PostsPage> {
  "use cache";
  cacheLife("hours");

  try {
    const response = await fetch(
      `${WP_API}/posts?per_page=${POSTS_PER_PAGE}&page=${page}&_embed=wp:featuredmedia`,
      { headers: { Accept: "application/json" } },
    );
    if (!response.ok) throw new Error(`WordPress API responded with ${response.status}`);

    const data = (await response.json()) as WpPost[];
    const totalPages = Number(response.headers.get("x-wp-totalpages") ?? "1");

    return { posts: data.map(toPost), totalPages, source: "live" };
  } catch (error) {
    console.error(`Could not load posts page ${page}, using fallback:`, error);
    return page === 1 ? fallback : { posts: [], totalPages: 1, source: "fallback" };
  }
}
/** Every published article with its full text, for the blog index and article pages */
export async function getAllPosts(): Promise<FullPost[]> {
  "use cache";
  cacheLife("hours");

  try {
    const response = await fetch(`${WP_API}/posts?per_page=100&_embed=wp:featuredmedia,wp:term`, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`WordPress API responded with ${response.status}`);

    const data: unknown = await response.json();
    // Some automated requests get a bot-check page instead of JSON, so check the shape
    if (!Array.isArray(data)) throw new Error("WordPress API did not return a list of posts");

    return (data as WpPost[]).map(toFullPost);
  } catch (error) {
    console.error("Could not load the blog posts:", error);
    return [];
  }
}

/** Just the fields a card needs, so an article's full text isn't sent to the browser with it */
export function toCard({ id, title, excerpt, href, image, alt, date, category }: Post): Post {
  return { id, title, excerpt, href, image, alt, date, category };
}

/** Finds an article by the date and slug in its URL */
export async function getPost(year: string, month: string, day: string, slug: string): Promise<FullPost | null> {
  const posts = await getAllPosts();
  return posts.find((post) => post.href === `/${year}/${month}/${day}/${slug}/`) ?? null;
}

export type Job = { id: number; title: string; excerpt: string; href: string; date: string };

type WpJob = { id: number; date: string; link: string; title: { rendered: string }; excerpt?: { rendered: string } };

/** Open roles from the WordPress job board (the "job_listing" post type) */
export async function getJobs(): Promise<Job[]> {
  "use cache";
  cacheLife("minutes");

  try {
    const response = await fetch(`${WP_API}/job_listing?per_page=50&_fields=id,date,link,title,excerpt`, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`WordPress API responded with ${response.status}`);

    const data: unknown = await response.json();
    if (!Array.isArray(data)) throw new Error("WordPress API did not return a list of jobs");

    return (data as WpJob[]).map((job) => ({
      id: job.id,
      title: cleanText(job.title.rendered),
      excerpt: truncate(cleanText(job.excerpt?.rendered ?? ""), 160),
      href: job.link,
      date: job.date,
    }));
  } catch (error) {
    console.error("Could not load job listings:", error);
    return [];
  }
}
