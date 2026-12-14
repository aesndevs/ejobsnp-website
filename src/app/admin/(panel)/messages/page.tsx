import type { Metadata } from "next";
import Link from "next/link";
import { MessageItem } from "@/components/admin/MessageItem";
import { Card, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Messages" };

const FILTERS = [
  { value: "inbox", label: "Inbox" },
  { value: "new", label: "Unread" },
  { value: "archived", label: "Archived" },
] as const;

type Props = { searchParams: Promise<{ view?: string }> };

export default async function MessagesPage({ searchParams }: Props) {
  const { supabase } = await requireAdmin();
  const { view: requested } = await searchParams;
  const view = FILTERS.some((filter) => filter.value === requested) ? requested! : "inbox";

  let query = supabase.from("messages").select("*").order("created_at", { ascending: false }).limit(200);
  query = view === "inbox" ? query.neq("status", "archived") : query.eq("status", view);
  const { data: messages, error } = await query;

  return (
    <>
      <PageHeader title="Messages" text="Sent through the contact form on the website. Open a message to mark it as read." />

      <nav aria-label="Filter messages" className="mt-6 flex gap-2">
        {FILTERS.map((filter) => (
          <Link
            key={filter.value}
            href={filter.value === "inbox" ? "/admin/messages/" : `/admin/messages/?view=${filter.value}`}
            aria-current={view === filter.value ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              view === filter.value ? "bg-navy-950 text-white" : "bg-white text-body hover:text-ink"
            }`}
          >
            {filter.label}
          </Link>
        ))}
      </nav>

      <div className="mt-6 space-y-3">
        {error && <Card className="text-sm text-red-700">The messages couldn&apos;t be loaded. Please refresh the page.</Card>}
        {messages?.map((message) => <MessageItem key={message.id} message={message} />)}
        {messages?.length === 0 && (
          <Card className="py-12 text-center text-sm text-body">
            {view === "archived" ? "No archived messages." : view === "new" ? "You're all caught up." : "Your inbox is empty."}
          </Card>
        )}
      </div>
    </>
  );
}
