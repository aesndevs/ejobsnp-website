import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Sign in" };

type Props = { searchParams: Promise<{ error?: string }> };

export default function LoginPage({ searchParams }: Props) {
  return (
    <main id="main" className="flex min-h-svh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-[0_20px_60px_rgba(23,62,143,0.12)] sm:p-10">
        <Link href="/" className="inline-block">
          <Image src="/images/logo-hd.png" alt="E-Jobs Nepal" width={120} height={120} className="h-14 w-auto" priority />
        </Link>
        <h1 className="mt-6 text-2xl font-semibold text-ink">Sign in to the dashboard</h1>
        <p className="mt-1 text-sm text-body">Manage jobs, blog posts and contact messages.</p>
        <Suspense fallback={<div className="mt-8 h-64" />}>
          <LoginArea searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function LoginArea({ searchParams }: Props) {
  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { error } = await searchParams;

  if (user && error !== "not-admin") redirect("/admin/");

  return <LoginForm notice={error === "not-admin" ? "This account doesn't have access to the dashboard." : undefined} />;
}
