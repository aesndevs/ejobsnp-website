"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/Icon";

const items: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin/", label: "Overview", icon: "home" },
  { href: "/admin/messages/", label: "Messages", icon: "mail" },
  { href: "/admin/jobs/", label: "Jobs", icon: "briefcase" },
  { href: "/admin/posts/", label: "Blog posts", icon: "file" },
];

export function AdminNav() {
  return <AdminNavLinks pathname={usePathname()} />;
}

/** Without a path (while the page streams in), no link is marked as current */
export function AdminNavLinks({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Dashboard">
      <ul className="flex gap-1 overflow-x-auto lg:flex-col">
        {items.map((item) => {
          const active = !pathname ? false : item.href === "/admin/" ? pathname === "/admin" || pathname === "/admin/" : pathname.startsWith(item.href.slice(0, -1));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  active ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon name={item.icon} size={18} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
