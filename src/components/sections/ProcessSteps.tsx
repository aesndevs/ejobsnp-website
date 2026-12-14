import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import type { Step } from "@/content/services";

type Props = {
  eyebrow: string;
  title: string;
  titleAccent: string;
  steps: Step[];
  tone?: "white" | "tint";
  id?: string;
};

const SIGNAL_SECONDS = 4;

/** Numbered steps joined by a line that draws itself on scroll, with signals travelling along it */
export function ProcessSteps({ eyebrow, title, titleAccent, steps, tone = "white", id }: Props) {
  return (
    <section id={id} className={`scroll-mt-28 py-20 md:py-28 ${tone === "tint" ? "bg-tint" : "bg-white"}`}>
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-accent">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold sm:text-4xl lg:text-5xl">
            {title} <span className="font-normal italic text-sky">{titleAccent}</span>
          </h2>
        </div>

        <div className="relative mt-16">
          <div
            aria-hidden="true"
            className="scroll-draw-x absolute left-[12.5%] right-[12.5%] top-7 hidden h-0.5 rounded-full bg-linear-to-r from-sky via-brand to-accent lg:block"
          >
            <span className="signal" />
            <span className="signal" style={{ animationDelay: `-${SIGNAL_SECONDS / 2}s` }} />
          </div>

          <Reveal stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={step.title} className="h-full">
                <article className="group relative h-full text-center">
                  <span className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-brand text-lg font-semibold text-white shadow-[0_8px_20px_rgba(23,85,183,0.3)] transition duration-500 group-hover:scale-110 group-hover:bg-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="mt-6 h-[calc(100%-5rem)] rounded-2xl bg-white p-6 shadow-[0_8px_24px_rgba(23,62,143,0.08)] ring-1 ring-line transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl group-hover:ring-sky/40">
                    <p className="text-xs font-semibold uppercase tracking-wide text-sky">Step {String(index + 1).padStart(2, "0")}</p>
                    <h3 className="mt-2 text-lg font-semibold text-ink">{step.title}</h3>
                    <p className="mt-3 text-sm font-light leading-relaxed">{step.text}</p>
                  </div>
                </article>
              </div>
            ))}
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
