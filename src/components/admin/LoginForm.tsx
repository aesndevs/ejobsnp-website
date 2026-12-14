"use client";

import { login } from "@/app/admin/actions";
import { Field, Notice, buttonClass, inputClass } from "./ui";
import { useAdminForm } from "./useAdminForm";

export function LoginForm({ notice }: { notice?: string }) {
  const { state, pending, onSubmit } = useAdminForm(login);

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-5">
      {(state.error || notice) && <Notice tone="error">{state.error ?? notice}</Notice>}
      <Field label="Email" name="email">
        <input id="email" name="email" type="email" autoComplete="username" required className={inputClass} />
      </Field>
      <Field label="Password" name="password">
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </Field>
      <button type="submit" disabled={pending} className={`${buttonClass.primary} w-full py-3`}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
