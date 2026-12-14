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
 * Makes article HTML safe and tidy to render here, whether it came from WordPress or the dashboard
 * editor: drops scripts, inline styles, event handlers and editor attributes, removes empty
 * paragraphs, keeps one <h1> per page, wraps tables so they scroll on phones, gives every heading
 * an id for the table of contents, and points links to the old site at this one.
 */
export function cleanArticle(html: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  const used = new Set<string>();

  let out = html
    .replace(/<(script|style|iframe|object|embed|form)[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|iframe|object|embed)\b[^>]*\/?>/gi, "")
    .replace(/\s(?:on\w+|style|class|data-[\w-]+)=("[^"]*"|'[^']*')/gi, "")
    .replace(/\s(?:colspan|rowspan)="1"/gi, "")
    .replace(/<p>(\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "")
    .replace(/<(\/?)h1(\s|>)/gi, "<$1h2$2")
    .replace(/<colgroup>[\s\S]*?<\/colgroup>/gi, "")
    .replace(/<table/gi, '<div class="table-scroll"><table')
    .replace(/<\/table>/gi, "</table></div>")
    .replace(/href="https?:\/\/(www\.)?ejobsnp\.com(\/[^"]*)?"/gi, (_, __, path?: string) => `href="${path || "/"}"`)
    .replace(/(href|src)="\s*(javascript|vbscript|data):[^"]*"/gi, '$1="#"');

  out = out.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (_, level: string, attrs: string, inner: string) => {
    const text = cleanText(inner);
    if (!text) return "";
    const base = /id="([^"]+)"/.exec(attrs)?.[1] ?? (slugify(text) || "section");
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
