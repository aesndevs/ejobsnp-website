import { PageHero } from "@/components/sections/PageHero";
import { ArticleToc } from "@/components/sections/blog/ArticleToc";
import { Icon } from "@/components/ui/Icon";
import type { LegalBlock, LegalDocument } from "@/content/legal/types";
import { contact } from "@/content/site";

function sectionId(heading: string) {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function Block({ block }: { block: LegalBlock }) {
  switch (block.type) {
    case "paragraph":
      return <p>{block.text}</p>;
    case "subheading":
      return <h4>{block.text}</h4>;
    case "list":
      return (
        <ul>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "contact":
      return (
        <div className="not-article grid gap-3 rounded-2xl bg-tint p-6 text-[0.9375rem] sm:grid-cols-3">
          <p className="font-semibold text-heading sm:col-span-3">E-Jobs Nepal</p>
          <a href={contact.mapUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-ink no-underline hover:text-brand">
            <Icon name="pin" size={18} className="shrink-0 text-brand" /> {contact.address}
          </a>
          <a href={contact.phoneHref} className="flex items-center gap-2 text-ink no-underline hover:text-brand">
            <Icon name="phone" size={18} className="shrink-0 text-brand" /> {contact.phone}
          </a>
          <a href={`mailto:${contact.email}`} className="flex items-center gap-2 text-ink no-underline hover:text-brand">
            <Icon name="mail" size={18} className="shrink-0 text-brand" /> {contact.email}
          </a>
        </div>
      );
  }
}

export function LegalPage({ doc }: { doc: LegalDocument }) {
  const sections = doc.sections.map((section) => ({ ...section, id: sectionId(section.heading) }));
  const headings = sections.map((section) => ({ id: section.id, text: section.heading, level: 2 as const }));

  return (
    <>
      <PageHero eyebrow={doc.eyebrow} currentLabel={doc.title} title={doc.title} text={doc.summary} breadcrumbs={[{ label: "Home", href: "/" }]} />

      <section className="bg-white py-16 md:py-24">
        <div className="mx-auto grid w-full max-w-[1320px] gap-12 px-4 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-32 max-h-[calc(100vh-10rem)] overflow-y-auto pr-2">
              <ArticleToc headings={headings} />
            </div>
          </aside>

          <div className="legal-body article-body max-w-3xl">
            {doc.intro.length > 0 && (
              <div className="rounded-2xl border-l-4 border-sky bg-tint p-6 md:p-8 [&>*+*]:mt-4">
                {doc.intro.map((block, index) => (
                  <Block key={index} block={block} />
                ))}
              </div>
            )}
            {sections.map((section) => (
              <section key={section.id} aria-labelledby={section.id}>
                <h2 id={section.id}>{section.heading}</h2>
                <div className="mt-4 [&>*+*]:mt-4">
                  {section.blocks.map((block, index) => (
                    <Block key={index} block={block} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
