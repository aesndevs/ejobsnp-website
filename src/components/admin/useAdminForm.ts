"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import type { FormState } from "@/app/admin/actions";

/**
 * Runs a server action from a form without React's automatic reset, so nothing the editor
 * typed is lost when the server sends back a validation error.
 */
export function useAdminForm(action: (state: FormState, formData: FormData) => Promise<FormState>) {
  const [state, formAction, pending] = useActionState(action, {});

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
    startTransition(() => formAction(formData));
  }

  const fieldProps = (name: string) => ({
    id: name,
    name,
    "aria-invalid": state.fields?.[name] ? true : undefined,
    "aria-describedby": state.fields?.[name] ? `${name}-error` : undefined,
  });

  return { state, pending, onSubmit, fieldProps, error: (name: string) => state.fields?.[name] };
}
