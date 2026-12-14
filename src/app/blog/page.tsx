import type { Metadata } from "next";
import { BlogIndex } from "@/components/sections/blog/BlogIndex";
import { PageHero } from "@/components/sections/PageHero";
import { Container } from "@/components/ui/Container";
import { blogHero } from "@/content/blog";
import { getAllPosts, getPosts, toCard } from "@/lib/wordpress";

export const metadata: Metadata = {
  title: "Blog",
  description: blogHero.text,
};

export default async function BlogPage() {
  const all = await getAllPosts();
  // If WordPress can't be reached, show the locally stored articles instead of an empty page
  // Only the card fields go to the browser, not each article's full text
  const posts = all.length > 0 ? all.map(toCard) : (await getPosts(1)).posts;

  return (
    <>
      <PageHero {...blogHero} breadcrumbs={[{ label: "Home", href: "/" }]} />
      <section className="relative overflow-hidden bg-tint py-16 md:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -left-32 top-40 h-96 w-96 rounded-full bg-sky/20 blur-3xl animate-[float_12s_ease-in-out_infinite] motion-reduce:animate-none" />
          <div className="absolute -right-24 bottom-20 h-[28rem] w-[28rem] rounded-full bg-accent/15 blur-3xl animate-[float_14s_ease-in-out_infinite] [animation-delay:-5s] motion-reduce:animate-none" />
        </div>
        <Container className="relative">
          <BlogIndex posts={posts} />
        </Container>
      </section>
    </>
  );
}
