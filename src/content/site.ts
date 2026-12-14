/** The WordPress site, which still hosts the blog posts and job listings served through its API */
export const LIVE_SITE = "https://ejobsnp.com";
export const APPLY_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSf2-EZfdlEOvDC9noUJ96wmXf7Of4WBNsQG_7YI_GjKhvh1jQ/viewform";

export type NavItem = {
  label: string;
  href: string;
  external?: boolean;
  /** Other path prefixes that should also mark this item as the current page */
  match?: string[];
  /** Short line shown under the label in dropdown menus */
  description?: string;
};

/** A top-level nav entry: a single link, or a group that opens a dropdown */
export type NavEntry = NavItem | { label: string; children: NavItem[] };

export const isNavGroup = (entry: NavEntry): entry is { label: string; children: NavItem[] } => "children" in entry;

export const mainNav: NavEntry[] = [
  { label: "Home", href: "/" },
  {
    label: "About Us",
    children: [
      { label: "About Us", href: "/about-us/", description: "Our story, mission and values" },
      { label: "Privacy Policy", href: "/privacy-policy/", description: "How we handle your personal data" },
      { label: "Terms & Conditions", href: "/termsconditions/", description: "The terms for using our site and services" },
    ],
  },
  {
    label: "Our Services",
    children: [
      { label: "Our Services", href: "/our-services/", description: "Recruitment and business process outsourcing" },
      { label: "Job List", href: "/job-list/", description: "Current openings with our clients" },
    ],
  },
  { label: "Blog", href: "/blog/", match: ["/20"] }, // articles live at /YYYY/MM/DD/slug/, as on the original
  { label: "Contact", href: "/contact/" },
];

export const contact = {
  phone: "+977-14533922",
  phoneHref: "tel:+97714533922",
  email: "info@ejobsnp.com",
  address: "Putalisadak, Kathmandu, Nepal",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Putalisadak%2C%20Kathmandu",
};

export const footerTagline = "Nepal's trusted recruitment & BPO partner — helping businesses hire smarter and operate leaner.";

export const footerGroups: { title: string; links: NavItem[] }[] = [
  {
    title: "Pages",
    links: [
      { label: "About Us", href: "/about-us/" },
      { label: "Our Services", href: "/our-services/" },
      { label: "Job List", href: "/job-list/" },
      { label: "Contact", href: "/contact/" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy-policy/" },
      { label: "Terms & Conditions", href: "/termsconditions/" },
    ],
  },
];