import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";

type Crumb = { label: string; href?: string };

type Props = {
  eyebrow: string;
  title: string;
  titleAccent?: string;
  text?: string;
  /** Optional illustration shown to the right of the text on large screens */
  visual?: ReactNode;
  /** Buttons or other calls to action shown under the text */
  actions?: ReactNode;
  /** Breadcrumb trail shown above the eyebrow; the current page is added automatically */
  breadcrumbs?: Crumb[];
  /** Label for the current page in the breadcrumb trail; defaults to the eyebrow */
  currentLabel?: string;
  /** Fills most of the screen, like the homepage hero. Otherwise a shorter band for inner pages. */
  tall?: boolean;
};

export function PageHero({
  eyebrow,
  title,
  titleAccent,
  text,
  visual,
  actions,
  breadcrumbs,
  currentLabel,
  tall = false,
}: Props) {
  // Both sizes are pulled up behind the floating header, so the gradient runs edge to edge from the top
  const sizing = tall
    ? "-mt-24 flex min-h-[85svh] items-center pb-20 pt-36"
    : "-mt-24 pb-16 pt-40 md:pb-20 md:pt-44";

  return (
    <section className={`bg-brand-gradient relative overflow-hidden ${sizing}`}>
      {/* Soft lights drifting behind the text */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/15 blur-3xl animate-[float_10s_ease-in-out_infinite] motion-reduce:animate-none" />
        <div className="absolute -bottom-32 left-1/4 h-80 w-80 rounded-full bg-accent/20 blur-3xl animate-[float_12s_ease-in-out_infinite] [animation-delay:-4s] motion-reduce:animate-none" />
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      </div>

      <Container className={`relative ${visual ? "grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.2fr_1fr]" : ""}`}>
        <div className="animate-fade-up max-w-2xl">
          {breadcrumbs && (
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex flex-wrap items-center gap-2 text-sm text-white/75">
                {breadcrumbs.map((crumb) => (
                  <li key={crumb.label} className="flex items-center gap-2">
                    {crumb.href ? (
                      <Link href={crumb.href} className="transition-colors hover:text-white">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span>{crumb.label}</span>
                    )}
                    <span aria-hidden="true">/</span>
                  </li>
                ))}
                <li aria-current="page" className="line-clamp-1 text-white">
                  {currentLabel ?? eyebrow}
                </li>
              </ol>
            </nav>
          )}
          <p className="font-semibold text-accent">{eyebrow}</p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight text-white md:text-5xl md:leading-[1.2]">
            {title}
            {titleAccent && (
              <>
                {" "}
                <span className="font-normal italic text-accent">{titleAccent}</span>
              </>
            )}
          </h1>
          {text && <p className="mt-6 max-w-xl font-light leading-relaxed text-white">{text}</p>}
          {actions && <div className="mt-8 flex flex-wrap gap-4">{actions}</div>}
        </div>

        {visual && <div className="animate-fade-up [animation-delay:200ms]">{visual}</div>}
      </Container>
    </section>
  );
}
