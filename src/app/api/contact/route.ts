import { LIVE_SITE } from "@/content/site";
import { validateContact, type ContactInput } from "@/lib/contact";
import { createPublicClient } from "@/lib/supabase/public";

/** The Contact Form 7 form on the WordPress site: a copy still goes there while the old inbox is in use */
const CF7_FORM_ID = 1005;
const CF7_ENDPOINT = `${LIVE_SITE}/wp-json/contact-form-7/v1/contact-forms/${CF7_FORM_ID}/feedback`;

type Cf7Response = { status?: string; message?: string };

export async function POST(request: Request) {
  let body: Partial<ContactInput> & { website?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: people never see this field, bots often fill it in
  if (body.website) return Response.json({ ok: true });

  const input: ContactInput = {
    name: String(body.name ?? ""),
    email: String(body.email ?? ""),
    subject: String(body.subject ?? ""),
    message: String(body.message ?? ""),
  };

  const errors = validateContact(input);
  if (Object.keys(errors).length > 0) {
    return Response.json({ ok: false, errors }, { status: 422 });
  }

  const message = {
    name: input.name.trim(),
    email: input.email.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
  };

  // Both run at once: the dashboard inbox is the main copy, WordPress the backup
  const [saved, forwarded] = await Promise.all([saveToDashboard(message), forwardToWordPress(message)]);
  if (saved || forwarded) return Response.json({ ok: true });

  return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
}

async function saveToDashboard(message: ContactInput): Promise<boolean> {
  const { error } = await createPublicClient().from("messages").insert(message);
  if (error) console.error("Could not save the message to the dashboard:", error.message);
  return !error;
}

async function forwardToWordPress(message: ContactInput): Promise<boolean> {
  const form = new FormData();
  form.set("_wpcf7", String(CF7_FORM_ID));
  form.set("_wpcf7_unit_tag", `wpcf7-f${CF7_FORM_ID}-o1`);
  form.set("your-name", message.name);
  form.set("your-email", message.email);
  form.set("your-subject", message.subject || "Website enquiry");
  form.set("your-message", message.message);

  try {
    const response = await fetch(CF7_ENDPOINT, { method: "POST", body: form, signal: AbortSignal.timeout(10_000) });
    const data = (await response.json()) as Cf7Response;
    if (response.ok && data.status === "mail_sent") return true;
    console.error("Contact form was not accepted by WordPress:", data.status, data.message);
  } catch (error) {
    console.error("Could not reach the WordPress contact form:", error);
  }
  return false;
}
