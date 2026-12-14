import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/admin/actions";
import { AdminNav, AdminNavLinks } from "@/components/admin/AdminNav";
import { PageSkeleton } from "@/components/admin/PageSkeleton";
import { requireAdmin } from "@/lib/admin";

/** Dashboard frame: navy sidebar (a top bar on phones) beside the page */
export default function PanelLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="bg-navy-950 px-4 py-4 text-white lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:py-6">
        <div className="flex items-center justify-between gap-4 lg:block">
          <Link href="/admin/" className="flex items-center gap-3 px-2">
            <Image src="/images/logo-hd.png" alt="" width={40} height={40} className="h-10 w-10 rounded-xl bg-white p-1" />
            <span className="text-sm font-semibold leading-tight">
              E-Jobs Nepal
              <span className="block text-xs font-normal text-white/60">Dashboard</span>
            </span>
          </Link>
          <Link href="/" target="_blank" className="text-xs text-white/70 hover:text-white lg:hidden">
            View site ↗
          </Link>
        </div>
        <div className="mt-4 lg:mt-8 lg:flex-1">
          <Suspense fallback={<AdminNavLinks pathname="" />}>
            <AdminNav />
          </Suspense>
        </div>
        <div className="mt-4 hidden border-t border-white/10 pt-4 lg:block">
          <Suspense fallback={null}>
            <SignedInAs />
          </Suspense>
          <Link href="/" target="_blank" className="mt-3 block px-2 text-xs text-white/70 hover:text-white">
            View website ↗
          </Link>
          <form action={logout} className="mt-2">
            <button type="submit" className="px-2 text-xs text-white/70 hover:text-white">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main id="main" className="min-w-0 px-4 py-6 sm:px-6 md:py-8 lg:px-10">
        <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
        <form action={logout} className="mt-10 border-t border-line pt-4 lg:hidden">
          <button type="submit" className="text-sm text-body hover:text-brand">
            Sign out
          </button>
        </form>
      </main>
    </div>
  );
}

async function SignedInAs() {
  const { user } = await requireAdmin();
  return (
    <p className="truncate px-2 text-xs text-white/60" title={user.email}>
      Signed in as <span className="text-white">{user.email}</span>
    </p>
  );
}
