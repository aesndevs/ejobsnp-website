import type { IconName } from "@/components/ui/Icon";
import { contact } from "./site";

/* Copy from https://ejobsnp.com/contact/ */

export const contactHero = {
  eyebrow: "Contact",
  title: "Let's Talk About Your",
  titleAccent: "Next Hire or Career Move",
  text: "Whether you are hiring, outsourcing, or looking for work, our team in Kathmandu is ready to help. We respond to every enquiry within one business day.",
};

type ContactCard = { icon: IconName; title: string; value: string; href: string; external?: boolean };

export const contactCards: ContactCard[] = [
  { icon: "pin", title: "Address", value: contact.address, href: contact.mapUrl, external: true },
  { icon: "phone", title: "Call Us", value: contact.phone, href: contact.phoneHref },
  { icon: "mail", title: "Email", value: contact.email, href: `mailto:${contact.email}` },
];

export const contactForm = {
  title: "Leave A Message",
  text: "Tell us a little about what you need and we'll get back to you.",
  fields: {
    name: { label: "Your name", placeholder: "Name" },
    email: { label: "Your email", placeholder: "Email" },
    subject: { label: "Subject", placeholder: "Subject" },
    message: { label: "Your message", placeholder: "Comment" },
  },
  submit: "Send Message",
  success: "Thank you for your message. It has been sent.",
  failure: "Your message couldn't be sent. Please try again, or email us directly at",
};

/** The original's "Recruiting?" box claimed "15.8 million CVs", copy from a job-board template; replaced with the company's own words */
export const recruitingCta = {
  title: "Recruiting?",
  text: "Share a job brief or an outsourcing scope and our team will design a tailored recruitment plan or BPO setup around your needs, timelines, and budget.",
  cta: { label: "Explore Our Services", href: "/our-services/" },
};

export const mapEmbedUrl = "https://www.google.com/maps?q=Putalisadak%2C%20Kathmandu%2C%20Nepal&z=16&output=embed";
