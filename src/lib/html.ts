import sanitizeHtml from "sanitize-html";

const ENTITIES: Record<string, string> = {
  amp: "&",
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
  nbsp: " ",
  hellip: "…",
};

export type Heading = { id: string; text: string; level: 2 | 3 };

/** Strips tags and decodes entities like &#8217;, for plain-text titles and excerpts */
export function cleanText(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/&(\w+);/g, (match, name: string) => ENTITIES[name] ?? match)
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:!?])/g, "$1")
    .trim();
}

/** Cuts text at a word boundary */
export function truncate(text: string, max = 180): string {
  if (text.length <= max) return text;
  const cut = text.lastIndexOf(" ", max);
  return `${text.slice(0, cut > 0 ? cut : max)}…`;
}

export function slugify(text: string, max = 60): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/g, "");
}

/**
 * What article HTML may contain. Anything else (scripts, event handlers, forms, frames, styles,
 * meta or base tags, javascript: links) is removed by an allowlist sanitizer, so even HTML pasted
 * into the dashboard's HTML view can't run code on the public site.
 */
const SANITIZE: sanitizeHtml.IOptions = {
  allowedTags: [
    "h1", "h2", "h3", "h4", "h5", "h6", "p", "br", "hr", "blockquote", "pre", "code",
    "strong", "b", "em", "i", "u", "s", "sub", "sup", "mark", "small", "span",
    "ul", "ol", "li", "a", "img", "figure", "figcaption",
    "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption",
  ],
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "title", "width", "height"],
    th: ["colspan", "rowspan", "scope"],
    td: ["colspan", "rowspan"],
    h2: ["id"],
    h3: ["id"],
    h4: ["id"],
    "*": ["dir"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https"] },
  allowProtocolRelative: false,
  // Content of these is dropped along with the tag, not shown as text
  nonTextTags: ["script", "style", "textarea", "noscript", "iframe", "object", "embed", "svg", "math", "template", "form", "select"],
  transformTags: {
    // Links that open a new tab can't reach back into this page
    a: (tagName, attribs) =>
      attribs.target === "_blank" ? { tagName, attribs: { ...attribs, rel: "noopener noreferrer" } } : { tagName, attribs },
  },
};

/**
 * Makes article HTML safe and tidy to render here, whether it came from WordPress or the dashboard
 * editor: sanitizes it against an allowlist, removes empty paragraphs, keeps one <h1> per page,
 * wraps tables so they scroll on phones, gives every heading an id for the table of contents, and
 * points links to the old site at this one.
 */
export function cleanArticle(html: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  const used = new Set<string>();

  let out = sanitizeHtml(html, SANITIZE)
    .replace(/\s(?:colspan|rowspan)="1"/gi, "")
    .replace(/<p>(\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "")
    .replace(/<(\/?)h1(\s|>)/gi, "<$1h2$2")
    .replace(/<table/gi, '<div class="table-scroll"><table')
    .replace(/<\/table>/gi, "</table></div>")
    .replace(/href="https?:\/\/(www\.)?ejobsnp\.com(\/[^"]*)?"/gi, (_, __, path?: string) => `href="${path || "/"}"`);

  out = out.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (_, level: string, attrs: string, inner: string) => {
    const text = cleanText(inner);
    if (!text) return "";
    // Ids are rebuilt from safe characters only, since they also become #links in the contents
    const given = /id="([^"]+)"/.exec(attrs)?.[1];
    const base = (given && /^[A-Za-z][\w-]*$/.test(given) ? given : slugify(given ?? "")) || slugify(text) || "section";
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    headings.push({ id, text, level: Number(level) as 2 | 3 });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });

  return { html: out.trim(), headings };
}

export function readingMinutes(html: string): number {
  return Math.max(1, Math.round(cleanText(html).split(" ").length / 220));
}
