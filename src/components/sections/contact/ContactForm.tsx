"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { contactForm } from "@/content/contact";
import { contact } from "@/content/site";
import { validateContact, type ContactErrors, type ContactInput } from "@/lib/contact";

type Status = "idle" | "sending" | "sent" | "failed" | "limited";

const fieldClass =
  "mt-2 w-full rounded-xl border border-line bg-canvas px-4 py-3 text-ink placeholder:text-body/60 outline-none transition duration-300 focus:border-sky focus:bg-white focus:shadow-[0_0_0_4px_rgba(1,164,235,0.12)] aria-[invalid=true]:border-red-400";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<ContactErrors>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const data = new FormData(formElement);
    const input: ContactInput = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      subject: String(data.get("subject") ?? ""),
      message: String(data.get("message") ?? ""),
    };

    const found = validateContact(input);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const first = Object.keys(found)[0];
      formElement.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/contact/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, website: data.get("website") }),
      });
      const result: { ok: boolean; errors?: ContactErrors; error?: string } = await response.json();
      if (result.ok) {
        setStatus("sent");
        formElement.reset();
        return;
      }
      if (result.errors) setErrors(result.errors);
      setStatus(result.error === "rate_limited" ? "limited" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  const { fields } = contactForm;

  return (
    <form noValidate onSubmit={handleSubmit} className="rounded-3xl bg-white p-6 shadow-[0_20px_50px_rgba(23,62,143,0.12)] sm:p-10">
      <h2 className="text-2xl font-semibold sm:text-3xl">{contactForm.title}</h2>
      <p className="mt-2 font-light">{contactForm.text}</p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <Field name="name" label={fields.name.label} error={errors.name}>
          <input id="name" name="name" type="text" autoComplete="name" placeholder={fields.name.placeholder} required aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} className={fieldClass} />
        </Field>
        <Field name="email" label={fields.email.label} error={errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" placeholder={fields.email.placeholder} required aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} className={fieldClass} />
        </Field>
        <Field name="subject" label={fields.subject.label} error={errors.subject} className="sm:col-span-2">
          <input id="subject" name="subject" type="text" placeholder={fields.subject.placeholder} aria-invalid={!!errors.subject} aria-describedby={errors.subject ? "subject-error" : undefined} className={fieldClass} />
        </Field>
        <Field name="message" label={fields.message.label} error={errors.message} className="sm:col-span-2">
          <textarea id="message" name="message" rows={6} placeholder={fields.message.placeholder} required aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined} className={`${fieldClass} resize-y`} />
        </Field>
      </div>

      {/* Honeypot, hidden from people and screen readers */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="group inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-medium text-white transition duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.03] hover:bg-[#e07d08] hover:shadow-[0_8px_20px_rgba(245,140,15,0.35)] active:scale-[0.97] disabled:cursor-wait disabled:opacity-70 motion-reduce:transform-none"
        >
          {status === "sending" ? "Sending…" : contactForm.submit}
          <Icon name="send" size={16} className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5" />
        </button>

        <p aria-live="polite" className="text-sm">
          {status === "sent" && (
            <span className="inline-flex items-center gap-2 font-medium text-emerald-700">
              <Icon name="check" size={16} /> {contactForm.success}
            </span>
          )}
          {status === "limited" && (
            <span role="alert" className="text-red-700">
              We&apos;ve received several messages from you recently. Please try again in an hour, or email us at{" "}
              <a href={`mailto:${contact.email}`} className="font-medium underline">
                {contact.email}
              </a>
              .
            </span>
          )}
          {status === "failed" && Object.keys(errors).length === 0 && (
            <span role="alert" className="text-red-700">
              {contactForm.failure}{" "}
              <a href={`mailto:${contact.email}`} className="font-medium underline">
                {contact.email}
              </a>
              .
            </span>
          )}
        </p>
      </div>
    </form>
  );
}

type FieldProps = { name: string; label: string; error?: string; className?: string; children: React.ReactNode };

function Field({ name, label, error, className = "", children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={name} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${name}-error`} className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
