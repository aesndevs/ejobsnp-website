"use client";

import { useTransition } from "react";
import { buttonClass } from "./ui";

/** Asks before deleting, since deletes can't be undone */
export function DeleteButton({
  action,
  label = "Delete",
  confirmText,
  className = buttonClass.danger,
}: {
  action: () => Promise<void>;
  label?: string;
  confirmText: string;
  className?: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      className={className}
      onClick={() => {
        if (window.confirm(confirmText)) startTransition(() => action());
      }}
    >
      {pending ? "Deleting…" : label}
    </button>
  );
}
