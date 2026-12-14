import { Container } from "@/components/ui/Container";
import { whatWeOffer } from "@/content/services";

export function WhatWeOffer() {
  return (
    <section className="bg-white py-20 md:py-28">
      <Container className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent">{whatWeOffer.eyebrow}</p>
        <h2 className="mt-3 text-3xl font-semibold sm:text-4xl lg:text-5xl">
          {whatWeOffer.title}
          <span className="text-shimmer block font-normal italic">{whatWeOffer.titleAccent}</span>
        </h2>
        <p className="mt-6 font-light leading-relaxed">{whatWeOffer.text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {whatWeOffer.lines.map((line) => (
            <a
              key={line.href}
              href={line.href}
              className="rounded-full border border-brand/30 bg-tint px-5 py-2 text-sm font-medium text-brand transition duration-300 hover:-translate-y-0.5 hover:border-brand hover:bg-brand hover:text-white"
            >
              {line.label} <span aria-hidden="true">↓</span>
            </a>
          ))}
        </div>
      </Container>
    </section>
  );
}
