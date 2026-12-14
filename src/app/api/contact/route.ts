import { validateContact, type ContactInput } from "@/lib/contact";
import { createPublicClient } from "@/lib/supabase/public";

/** Contact form: checks the message, then saves it to the dashboard inbox */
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

  const { error } = await createPublicClient().from("messages").insert(message);
  if (!error) return Response.json({ ok: true });

  // The database limits how many messages can arrive from one address, and overall
  if (error.hint === "rate_limited") {
    return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }
  console.error("Could not save the contact message:", error.message);
  return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
}
