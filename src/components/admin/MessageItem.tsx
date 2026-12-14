"use client";

import { useTransition } from "react";
import { deleteMessage, setMessageStatus } from "@/app/admin/actions";
import type { MessageRow } from "@/lib/supabase/types";
import { StatusBadge, buttonClass, formatDateTime } from "./ui";

const small = "px-4 py-2 text-xs";

/** One message in the inbox. Opening a new message marks it as read. */
export function MessageItem({ message }: { message: MessageRow }) {
  const [pending, startTransition] = useTransition();
  const run = (action: () => Promise<void>) => startTransition(() => action());
  const replySubject = `Re: ${message.subject || "Your enquiry to E-Jobs Nepal"}`;

  return (
    <details
      className={`group rounded-2xl bg-white shadow-[0_4px_20px_rgba(23,62,143,0.06)] transition ${pending ? "opacity-60" : ""}`}
      onToggle={(event) => {
        if (event.currentTarget.open && message.status === "new") run(() => setMessageStatus(message.id, "read"));
      }}
    >
      <summary className="flex cursor-pointer list-none items-center gap-4 p-5 [&::-webkit-details-marker]:hidden">
        <span
          aria-hidden="true"
          className={`h-2.5 w-2.5 shrink-0 rounded-full ${message.status === "new" ? "bg-accent" : "bg-transparent"}`}
        />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className={`text-sm text-ink ${message.status === "new" ? "font-semibold" : "font-medium"}`}>{message.name}</span>
            <span className="truncate text-xs text-body">{message.email}</span>
          </span>
          <span className={`mt-0.5 block truncate text-sm ${message.status === "new" ? "font-medium text-ink" : "text-body"}`}>
            {message.subject || "(no subject)"} <span className="font-light text-body">— {message.message.slice(0, 120)}</span>
          </span>
        </span>
        <span className="hidden shrink-0 text-right text-xs text-body sm:block">
          {formatDateTime(message.created_at)}
          <span className="mt-1 block">
            <StatusBadge status={message.status} />
          </span>
        </span>
      </summary>

      <div className="border-t border-line px-5 pb-5 pt-4">
        <p className="text-xs text-body sm:hidden">{formatDateTime(message.created_at)}</p>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">{message.message}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <a
            href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(replySubject)}`}
            className={`${buttonClass.primary} ${small}`}
          >
            Reply by email
          </a>
          {message.status !== "archived" ? (
            <button type="button" disabled={pending} className={`${buttonClass.secondary} ${small}`} onClick={() => run(() => setMessageStatus(message.id, "archived"))}>
              Archive
            </button>
          ) : (
            <button type="button" disabled={pending} className={`${buttonClass.secondary} ${small}`} onClick={() => run(() => setMessageStatus(message.id, "read"))}>
              Move to inbox
            </button>
          )}
          {message.status === "read" && (
            <button type="button" disabled={pending} className={`${buttonClass.secondary} ${small}`} onClick={() => run(() => setMessageStatus(message.id, "new"))}>
              Mark as unread
            </button>
          )}
          <button
            type="button"
            disabled={pending}
            className={`${buttonClass.danger} ${small}`}
            onClick={() => {
              if (window.confirm(`Delete the message from ${message.name}? This can't be undone.`)) run(() => deleteMessage(message.id));
            }}
          >
            Delete
          </button>
        </div>
      </div>
    </details>
  );
}
