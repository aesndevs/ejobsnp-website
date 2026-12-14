import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { contactCards } from "@/content/contact";

export function ContactCards() {
  return (
    <section aria-label="Contact details" className="bg-white pb-4 pt-16 md:pt-20">
      <Container>
        <Reveal stagger className="grid gap-5 md:grid-cols-3">
          {contactCards.map((card) => (
            <div key={card.title} className="h-full">
              <a
                href={card.href}
                {...(card.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex h-full items-center gap-5 rounded-2xl bg-tint p-6 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_20px_40px_rgba(23,62,143,0.15)] hover:ring-1 hover:ring-sky/30"
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-brand shadow-[0_8px_20px_rgba(23,62,143,0.1)] transition duration-500 group-hover:rotate-[360deg] group-hover:bg-brand group-hover:text-white">
                  <Icon name={card.icon} size={26} />
                </span>
                <span>
                  <span className="block text-sm text-body">{card.title}</span>
                  <span className="mt-1 block font-semibold text-ink transition-colors group-hover:text-brand">{card.value}</span>
                </span>
              </a>
            </div>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
