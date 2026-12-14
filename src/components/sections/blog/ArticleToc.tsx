"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/wordpress";

/** Table of contents that highlights the section currently being read */
export function ArticleToc({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState(headings[0]?.id);

  useEffect(() => {
    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => element !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) setActive(visible[0].target.id);
      },
      { rootMargin: "-120px 0px -65% 0px" },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [headings]);

  return (
    <nav aria-label="On this page">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent">On this page</p>
      <ol className="mt-4 space-y-1 border-l border-line">
        {headings.map((heading) => {
          const isActive = heading.id === active;
          return (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`-ml-px block border-l-2 py-1.5 text-sm leading-snug transition-colors duration-300 ${
                  heading.level === 3 ? "pl-7" : "pl-4"
                } ${isActive ? "border-sky font-medium text-brand" : "border-transparent text-body hover:text-ink"}`}
              >
                {heading.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
