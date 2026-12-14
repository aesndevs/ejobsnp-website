import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { recruitment } from "@/content/services";
import { SectorPanel } from "../SectorPanel";

export function Recruitment() {
  return (
    <section id="recruitment" className="scroll-mt-28 bg-tint py-20 md:py-28">
      <Container className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="border-l-2 border-[#e8bf96] pl-3 text-sm text-ink">{recruitment.eyebrow}</p>
          <h2 className="mt-4 text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl lg:leading-[1.2]">
            {recruitment.title} <span className="font-normal italic text-sky">{recruitment.titleAccent}</span>
          </h2>
          <div className="mt-6 space-y-4 font-light leading-relaxed">
            {recruitment.paragraphs.map((text) => (
              <p key={text.slice(0, 20)}>{text}</p>
            ))}
          </div>
          <Button href={recruitment.cta.href} variant="brand" arrow className="mt-8">
            {recruitment.cta.label}
          </Button>
        </div>

        <SectorPanel />
      </Container>
    </section>
  );
}
