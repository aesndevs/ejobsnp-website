import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { mapEmbedUrl, recruitingCta } from "@/content/contact";
import { contact } from "@/content/site";
import { ContactForm } from "./ContactForm";

export function ContactMain() {
  return (
    <section className="bg-white py-16 md:py-20">
      <Container className="grid grid-cols-1 gap-8 lg:grid-cols-[1.4fr_1fr]">
        <ContactForm />

        <div className="flex flex-col gap-6">
          <div className="relative min-h-72 flex-1 overflow-hidden rounded-3xl bg-tint shadow-[0_8px_24px_rgba(23,62,143,0.08)]">
            <iframe
              title={`Map showing ${contact.address}`}
              src={mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full border-0"
            />
          </div>

          <div className="bg-brand-gradient relative overflow-hidden rounded-3xl bg-[length:200%_200%] p-8 text-white animate-[gradient-shift_10s_ease-in-out_infinite] motion-reduce:animate-none">
            <span
              aria-hidden="true"
              className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/20 blur-2xl animate-[float_7s_ease-in-out_infinite] motion-reduce:animate-none"
            />
            <div className="relative">
              <h2 className="text-2xl font-semibold text-white">{recruitingCta.title}</h2>
              <p className="mt-3 text-sm font-light leading-relaxed text-white/90">{recruitingCta.text}</p>
              <Button href={recruitingCta.cta.href} arrow className="mt-6">
                {recruitingCta.cta.label}
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
