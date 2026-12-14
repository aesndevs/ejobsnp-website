"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { NavItem } from "@/content/site";

const normalize = (path: string) => path.replace(/\/$/, "") || "/";

type Props = { label: string; items: NavItem[] };

/** Desktop dropdown: opens on hover or click, closes on Escape, outside click, focus leaving or choosing a link */
export function NavDropdown({ label, items }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pointerType = useRef("");

  const isActive = items.some((item) => normalize(pathname) === normalize(item.href));

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function show() {
    clearTimeout(closeTimer.current);
    setOpen(true);
  }

  function hideSoon() {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  }

  return (
    <div
      ref={rootRef}
      className="relative"
      onPointerEnter={(event) => event.pointerType === "mouse" && show()}
      onPointerLeave={(event) => event.pointerType === "mouse" && hideSoon()}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onPointerDown={(event) => (pointerType.current = event.pointerType)}
        onClick={() => {
          // A mouse has already opened the menu by hovering, so a click shouldn't close it again
          if (pointerType.current === "mouse") setOpen(true);
          else setOpen((previous) => !previous);
          pointerType.current = "";
        }}
        className={`relative flex items-center gap-1.5 transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:w-full after:origin-left after:rounded-full after:bg-current after:transition-transform after:duration-300 hover:text-brand hover:after:scale-x-100 ${
          isActive ? "text-nav-active after:scale-x-100" : "text-muted after:scale-x-0"
        }`}
      >
        {label}
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {/* pt-5 bridges the gap so the pointer can travel from the button into the panel */}
      <div
        id={id}
        className={`absolute left-1/2 top-full z-50 -translate-x-1/2 pt-5 transition duration-200 ease-out ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <ul className="w-72 rounded-2xl bg-white p-2 shadow-[0_20px_50px_rgba(1,29,77,0.18)] ring-1 ring-line">
          {items.map((item) => {
            const current = normalize(pathname) === normalize(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`group/item block rounded-xl px-4 py-3 transition-colors duration-200 hover:bg-tint ${current ? "bg-tint" : ""}`}
                >
                  <span className={`flex items-center justify-between text-[15px] font-medium ${current ? "text-nav-active" : "text-ink group-hover/item:text-brand"}`}>
                    {item.label}
                    <span aria-hidden="true" className="-translate-x-1 text-sky opacity-0 transition duration-200 group-hover/item:translate-x-0 group-hover/item:opacity-100">
                      →
                    </span>
                  </span>
                  {item.description && <span className="mt-0.5 block text-xs font-normal text-body">{item.description}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
