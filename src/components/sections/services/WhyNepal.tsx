import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { whyNepal } from "@/content/services";

export function WhyNepal() {
  return (
    <section className="bg-white py-20 md:py-28">
      <Container className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <p className="font-semibold text-sky">{whyNepal.eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl lg:leading-[1.2]">
            {whyNepal.title} <span className="font-normal italic text-sky">{whyNepal.titleAccent}</span>
          </h2>
          <Reveal variant="clip" className="relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-3xl lg:block">
            <Image
              src="/images/call-centre.jpg"
              alt="Customer support agent with a headset working at a computer"
              fill
              sizes="(min-width: 1024px) 460px, 100vw"
              className="object-cover"
            />
          </Reveal>
        </div>

        <Reveal stagger className="grid gap-5 sm:grid-cols-2">
          {whyNepal.points.map((point) => (
            <div key={point.title} className="h-full">
              <article className="group relative h-full overflow-hidden rounded-2xl bg-tint p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-linear-to-r from-sky via-brand to-accent transition-transform duration-500 ease-out group-hover:scale-x-100"
                />
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand transition-transform duration-700 group-hover:rotate-[360deg]">
                    <Icon name={point.icon} />
                  </span>
                  <span aria-hidden="true" className="text-2xl font-semibold text-brand/80">
                    {point.stat}
                  </span>
                </div>
                <h3 className="mt-5 font-semibold text-ink">{point.title}</h3>
                <p className="mt-3 text-sm font-light leading-relaxed">{point.text}</p>
              </article>
            </div>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
