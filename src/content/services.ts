import type { IconName } from "@/components/ui/Icon";
import { APPLY_URL } from "./site";

/* Copy from https://ejobsnp.com/our-services/ */

export const servicesHero = {
  eyebrow: "Our Services",
  title: "Everything Your Business Needs to",
  titleAccent: "Hire and Scale",
  text: "From sourcing your next key hire to managing entire business functions, Ejobs Nepal delivers recruitment and outsourcing services built for businesses in Nepal, the UK, and Europe.",
  primary: { label: "Apply Job Now", href: APPLY_URL }, // original linked to "#"
  secondary: { label: "Post a Job", href: "/contact/" }, // original linked to "#"
  image: {
    src: "/images/services-hero.png",
    alt: "Three colleagues reviewing work on a laptop, surrounded by cards for top talent, recruitment experts, cost savings and 24/7 support",
  },
};

export const whatWeOffer = {
  eyebrow: "What We Offer",
  title: "Two Core Services.",
  titleAccent: "One Reliable Partner.",
  text: "At Ejobs Nepal, we operate across two distinct but connected service lines: Recruitment and Business Process Outsourcing. Whether you need to build a team or streamline your operations, we provide the people, the process, and the support to make it happen.",
  lines: [
    { label: "Recruitment", href: "#recruitment" },
    { label: "BPO Services", href: "#bpo" },
  ],
};

export const recruitment = {
  eyebrow: "Recruitment",
  title: "Connecting the Right People with the",
  titleAccent: "Right Roles",
  paragraphs: [
    "Recruitment is at the heart of what we do. We work directly with employers to understand their hiring requirements and then source, screen, and present only the most suitable candidates, saving you time, money, and the cost of a bad hire.",
    "Our network spans professionals across Nepal's most active employment sectors, and our process is structured to deliver results at every stage of the hiring journey.",
  ],
  cta: { label: "Talk to Our Recruitment Team", href: "/contact/" }, // original linked to "#"
};

export type Step = { title: string; text: string };

export const recruitmentProcess = {
  eyebrow: "How it works",
  title: "Our Recruitment",
  titleAccent: "Process",
  steps: [
    {
      title: "Brief & Understand",
      text: "We take time to understand your role requirements, company culture, and the specific skills you are looking for.",
    },
    {
      title: "Source & Screen",
      text: "We identify candidates from our talent network and carry out structured screening, reviewing CVs, conducting initial interviews, and verifying credentials.",
    },
    {
      title: "Present & Select",
      text: "We present a shortlist of qualified, vetted candidates for your review. You choose who to interview.",
    },
    {
      title: "Place & Support",
      text: "Once a placement is confirmed, we support the onboarding process and remain available for any post-placement queries.",
    },
  ] satisfies Step[],
};

type BpoService = { icon: IconName; title: string; text: string };

export const bpo = {
  eyebrow: "BPO Services",
  title: "Cut Costs. Keep Standards.",
  titleAccent: "Scale With Confidence.",
  text: "Business Process Outsourcing to Nepal gives your organisation access to a skilled, English-proficient, and highly motivated workforce at a fraction of the cost of hiring locally in the UK, Europe, or elsewhere. Ejobs Nepal manages the team, the process, and the output so you do not have to.",
  services: [
    {
      icon: "database",
      title: "Data Entry & Processing",
      text: "High-volume, high-accuracy data handling for businesses that cannot afford errors. Our teams are trained in data entry, digitisation, database management, and document processing.",
    },
    {
      icon: "headset",
      title: "Customer Support & Call Centre",
      text: "Professional, brand-trained agents managing your inbound and outbound customer interactions. Available across time zones with neutral-accented, English-fluent communication.",
    },
    {
      icon: "users",
      title: "HR & Payroll Outsourcing",
      text: "End-to-end HR administration including employee onboarding, contract management, leave tracking, payroll processing, and compliance reporting.",
    },
    {
      icon: "folder",
      title: "Back-Office Operations",
      text: "Document management, scheduling, reporting, data formatting, admin support, and internal coordination handled by our dedicated back-office teams with full confidentiality.",
    },
    {
      icon: "laptop",
      title: "IT Support & Tech BPO",
      text: "Remote technical support, helpdesk services, software testing, and IT operations delivered by qualified Nepali tech professionals to your customers or internal teams.",
    },
    {
      icon: "calculator",
      title: "Finance & Accounting BPO",
      text: "Bookkeeping, accounts payable and receivable, bank reconciliations, financial reporting, and month-end close support managed by trained finance professionals.",
    },
  ] satisfies BpoService[],
};

type WhyNepalPoint = { icon: IconName; stat: string; title: string; text: string };

export const whyNepal = {
  eyebrow: "Why Nepal",
  title: "Why Smart Businesses Are",
  titleAccent: "Outsourcing to Nepal",
  points: [
    {
      icon: "users",
      stat: "60%+",
      title: "A Vibrant, Young Workforce",
      text: "Over 60% of Nepal's population is under 30, bringing energy, adaptability, and a strong work ethic to every team we build for our clients.",
    },
    {
      icon: "globe",
      stat: "EN",
      title: "High English Fluency",
      text: "Nepali professionals are educated in English-medium systems, ensuring clear, confident, and professional communication with your customers and stakeholders.",
    },
    {
      icon: "dollar",
      stat: "50–60%",
      title: "Cost Efficiency That Is Real",
      text: "Businesses outsourcing to Nepal achieve 50–60% savings on operational and labour costs compared to onshore hiring without compromising on quality or accountability.",
    },
    {
      icon: "clock",
      stat: "24/7",
      title: "Flexible Time Zone Coverage",
      text: "Nepal's time zone allows for overlapping hours with the UK, Europe, and beyond. With shift rotations, your operations can run 24 hours a day, 7 days a week.",
    },
  ] satisfies WhyNepalPoint[],
};

export const engagementProcess = {
  eyebrow: "The Process",
  title: "Simple to Start.",
  titleAccent: "Structured to Deliver.",
  steps: [
    {
      title: "Tell Us What You Need",
      text: "Reach out and share your requirements, whether it is a job brief, an outsourcing scope, or a general enquiry. We will respond within one business day.",
    },
    {
      title: "We Build Your Solution",
      text: "Our team designs a tailored recruitment plan or BPO setup based on your exact needs, timelines, and budget.",
    },
    {
      // The original repeats this heading twice
      title: "We Deliver and Manage",
      text: "We source the talent, set up the team, and manage the day-to-day operations. You stay in control without carrying the operational burden.",
    },
    {
      title: "Ongoing Support",
      text: "We remain your dedicated partner, providing performance oversight, team management, and responsive support at every stage.",
    },
  ] satisfies Step[],
};

export const servicesCta = {
  title: "Ready to Hire, Outsource,",
  titleAccent: "or Scale?",
  text: "Talk to our team today and find out exactly how Ejobs Nepal can support your business.",
  primary: { label: "Post a Job", href: "/contact/" }, // the original's three buttons all linked to "#"
  secondary: { label: "Find a Job", href: "/job-list/" },
};
