import { LIVE_SITE } from "@/content/site";
import { validateContact, type ContactInput } from "@/lib/contact";

/** The Contact Form 7 form on the WordPress site, so messages keep arriving in the same inbox */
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

  const form = new FormData();
  form.set("_wpcf7", String(CF7_FORM_ID));
  form.set("_wpcf7_unit_tag", `wpcf7-f${CF7_FORM_ID}-o1`);
  form.set("your-name", input.name.trim());
  form.set("your-email", input.email.trim());
  form.set("your-subject", input.subject.trim() || "Website enquiry");
  form.set("your-message", input.message.trim());

  try {
    const response = await fetch(CF7_ENDPOINT, { method: "POST", body: form, signal: AbortSignal.timeout(10_000) });
    const data = (await response.json()) as Cf7Response;
    if (response.ok && data.status === "mail_sent") return Response.json({ ok: true });

    console.error("Contact form was not accepted by WordPress:", data.status, data.message);
  } catch (error) {
    console.error("Could not reach the WordPress contact form:", error);
  }

  return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
}
