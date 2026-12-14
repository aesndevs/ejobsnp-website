import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SpotlightGrid } from "@/components/ui/SpotlightGrid";
import { bpo } from "@/content/services";

export function BpoServices() {
  return (
    <section id="bpo" className="relative scroll-mt-28 overflow-hidden bg-navy-950 py-20 md:py-28">
      <Image src="/images/why-build-bg.jpg" alt="" fill sizes="100vw" className="object-cover opacity-20" />
      <Container className="relative">
        <div className="max-w-3xl">
          <p className="font-semibold text-accent">{bpo.eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl lg:text-5xl">
            {bpo.title}
            <span className="block font-normal italic text-[#e8e9e9]">{bpo.titleAccent}</span>
          </h2>
          <p className="mt-6 font-light leading-relaxed text-white/80">{bpo.text}</p>
        </div>

        <SpotlightGrid className="mt-14">
          <Reveal stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {bpo.services.map((service) => (
              <article
                key={service.title}
                data-spotlight
                className="spotlight-card group h-full rounded-2xl border border-white/15 bg-[rgba(7,24,60,0.85)] p-6 transition duration-300 hover:-translate-y-1"
              >
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-sky/15 text-sky transition duration-500 group-hover:bg-sky group-hover:text-white">
                  <Icon name={service.icon} size={28} className="icon-draw" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-white">{service.title}</h3>
                <p className="mt-3 text-sm font-light leading-relaxed text-white/75">{service.text}</p>
              </article>
            ))}
          </Reveal>
        </SpotlightGrid>
      </Container>
    </section>
  );
}
