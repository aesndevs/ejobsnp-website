import type { Metadata } from "next";
import Image from "next/image";
import { ClientLogos } from "@/components/sections/ClientLogos";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { ProcessSteps } from "@/components/sections/ProcessSteps";
import { BpoServices } from "@/components/sections/services/BpoServices";
import { Recruitment } from "@/components/sections/services/Recruitment";
import { WhatWeOffer } from "@/components/sections/services/WhatWeOffer";
import { WhyNepal } from "@/components/sections/services/WhyNepal";
import { Button } from "@/components/ui/Button";
import { engagementProcess, recruitmentProcess, servicesCta, servicesHero } from "@/content/services";

export const metadata: Metadata = {
  title: "Our Services",
  description: servicesHero.text,
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        {...servicesHero}
        tall
        actions={
          <>
            <Button href={servicesHero.primary.href} external arrow>
              {servicesHero.primary.label}
            </Button>
            <Button href={servicesHero.secondary.href} variant="glass">
              {servicesHero.secondary.label}
            </Button>
          </>
        }
        visual={
          <div className="relative mx-auto aspect-[3/2] w-full max-w-xl animate-[float_7s_ease-in-out_infinite] motion-reduce:animate-none">
            <div aria-hidden="true" className="absolute inset-[8%] rounded-full bg-white/25 blur-3xl" />
            <Image
              src={servicesHero.image.src}
              alt={servicesHero.image.alt}
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-contain drop-shadow-[0_20px_40px_rgba(4,25,73,0.35)]"
            />
          </div>
        }
      />
      <WhatWeOffer />
      <Recruitment />
      <ProcessSteps {...recruitmentProcess} />
      <BpoServices />
      <WhyNepal />
      <ClientLogos />
      <ProcessSteps {...engagementProcess} />
      <CtaBand cta={servicesCta} last />
    </>
  );
}
