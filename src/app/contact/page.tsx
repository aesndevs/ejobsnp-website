import type { Metadata } from "next";
import { ContactCards } from "@/components/sections/contact/ContactCards";
import { ContactMain } from "@/components/sections/contact/ContactMain";
import { PageHero } from "@/components/sections/PageHero";
import { contactHero } from "@/content/contact";

export const metadata: Metadata = {
  title: "Contact",
  description: contactHero.text,
};

export default function ContactPage() {
  return (
    <>
      <PageHero {...contactHero} breadcrumbs={[{ label: "Home", href: "/" }]} />
      <ContactCards />
      <ContactMain />
    </>
  );
}
