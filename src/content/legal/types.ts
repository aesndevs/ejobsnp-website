export type LegalBlock =
  | { type: "paragraph"; text: string }
  | { type: "subheading"; text: string }
  | { type: "list"; items: string[] }
  /** Where the original showed the company's address, phone and email */
  | { type: "contact" };

export type LegalSection = { heading: string; blocks: LegalBlock[] };

export type LegalDocument = {
  title: string;
  eyebrow: string;
  summary: string;
  intro: LegalBlock[];
  sections: LegalSection[];
};
