import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleToc } from "@/components/sections/blog/ArticleToc";
import { PostCard } from "@/components/sections/PostsGrid";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { blogCta } from "@/content/blog";
import { APPLY_URL } from "@/content/site";
import { formatDate } from "@/lib/format";
import { getAllPosts, getPost, toCard } from "@/lib/posts";

type Params = { year: string; month: string; day: string; slug: string };
type Props = { params: Promise<Params> };

/** Articles keep the original WordPress URLs, /YYYY/MM/DD/slug/, so existing links and search results still work */
export async function generateStaticParams(): Promise<Params[]> {
  const posts = await getAllPosts();
  const params = posts.map((post) => {
    const [, year, month, day, slug] = post.href.split("/");
    return { year, month, day, slug };
  });
  // Cache Components needs at least one entry; a placeholder simply 404s
  return params.length > 0 ? params : [{ year: "0000", month: "00", day: "00", slug: "placeholder" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { year, month, day, slug } = await params;
  const post = await getPost(year, month, day, slug);
  if (!post) return {};
  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    openGraph: {
      type: "article",
      publishedTime: post.date,
      images: post.heroImage ? [{ url: post.heroImage, alt: post.alt }] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { year, month, day, slug } = await params;
  const post = await getPost(year, month, day, slug);
  if (!post) notFound();

  const all = await getAllPosts();
  const index = all.findIndex((item) => item.id === post.id);
  const newer = index > 0 ? all[index - 1] : null;
  const older = index < all.length - 1 ? all[index + 1] : null;
  const related = all.filter((item) => item.id !== post.id && item.title !== post.title).slice(0, 3);

  return (
    <>
      <section className="bg-brand-gradient relative -mt-24 overflow-hidden pb-40 pt-40 md:pb-48 md:pt-44">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/15 blur-3xl animate-[float_10s_ease-in-out_infinite] motion-reduce:animate-none" />
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        </div>
        <div className="animate-fade-up relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center justify-center gap-2 text-sm text-white/75">
              <li>
                <Link href="/" className="hover:text-white">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/blog/" className="hover:text-white">Blog</Link>
              </li>
            </ol>
          </nav>
          <h1 className="mx-auto mt-6 max-w-4xl text-3xl font-semibold leading-tight text-white md:text-5xl md:leading-[1.2]">
            {post.title}
          </h1>
          <p className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/90">
            <span className="flex items-center gap-2">
              <Icon name="calendar" size={16} className="text-accent" />
              <time dateTime={post.date}>{formatDate(post.date)}</time>
            </span>
            <span className="flex items-center gap-2">
              <Icon name="clock" size={16} className="text-accent" />
              {post.readingMinutes} min read
            </span>
            {post.category !== "Uncategorized" && (
              <span className="flex items-center gap-2">
                <Icon name="tag" size={16} className="text-accent" />
                {post.category}
              </span>
            )}
          </p>
        </div>
      </section>

      <section className="bg-white pb-20 md:pb-28">
        <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6">
          {post.heroImage && (
            <div className="animate-fade-up relative z-10 mx-auto -mt-28 aspect-video max-w-4xl overflow-hidden rounded-3xl bg-tint shadow-[0_30px_60px_rgba(4,25,73,0.25)] [animation-delay:150ms] md:-mt-36">
              <Image
                src={post.heroImage}
                alt={post.alt}
                fill
                priority
                unoptimized
                sizes="(min-width: 1024px) 896px, 100vw"
                className="object-cover"
              />
            </div>
          )}

          <div className="mx-auto mt-14 grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,1fr)_280px]">
            <article className="article-body min-w-0" dangerouslySetInnerHTML={{ __html: post.html }} />

            <aside className="space-y-8 lg:sticky lg:top-32 lg:self-start">
              {post.headings.length > 2 && (
                <div className="hidden lg:block">
                  <ArticleToc headings={post.headings} />
                </div>
              )}
              <div className="bg-brand-gradient relative overflow-hidden rounded-3xl p-6 text-white">
                <span aria-hidden="true" className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/20 blur-2xl" />
                <p className="relative text-xl font-semibold text-white">
                  {blogCta.title} <span className="font-normal italic text-accent">{blogCta.titleAccent}</span>
                </p>
                <p className="relative mt-3 text-sm font-light leading-relaxed text-white/90">{blogCta.text}</p>
                <div className="relative mt-5 flex flex-wrap gap-3">
                  <Button href="/job-list/" className="px-5 py-2.5">Browse Jobs</Button>
                  <Button href={APPLY_URL} external variant="glass" className="px-5 py-2.5">Apply Now</Button>
                </div>
              </div>
            </aside>
          </div>

          {(newer || older) && (
            <nav aria-label="More articles" className="mx-auto mt-16 grid max-w-6xl gap-4 border-t border-line pt-10 sm:grid-cols-2">
              {older ? (
                <Link href={older.href} className="group rounded-2xl bg-tint p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
                  <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-sky">
                    <Icon name="arrowLeft" size={14} /> Previous article
                  </span>
                  <span className="mt-2 line-clamp-2 block font-medium text-ink group-hover:text-brand">{older.title}</span>
                </Link>
              ) : (
                <span />
              )}
              {newer && (
                <Link href={newer.href} className="group rounded-2xl bg-tint p-5 text-right transition hover:-translate-y-0.5 hover:shadow-lg">
                  <span className="flex items-center justify-end gap-2 text-xs font-semibold uppercase tracking-wide text-sky">
                    Next article <Icon name="arrowLeft" size={14} className="rotate-180" />
                  </span>
                  <span className="mt-2 line-clamp-2 block font-medium text-ink group-hover:text-brand">{newer.title}</span>
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-tint py-20 md:py-24">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-3xl font-semibold sm:text-4xl">
                More <span className="font-normal italic text-sky">Insights</span>
              </h2>
              <Button href="/blog/" variant="outline" arrow>All articles</Button>
            </div>
            <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <PostCard key={item.id} post={toCard(item)} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
