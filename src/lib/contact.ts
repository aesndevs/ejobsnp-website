export type ContactInput = { name: string; email: string; subject: string; message: string };

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

// Letters, digits and the usual punctuation only: no spaces, quotes, angle brackets or "?" and "&",
// so an address can't smuggle extra fields into the dashboard's Reply link
const EMAIL = /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

/** Shared by the form (instant feedback) and the API route (the real check) */
export function validateContact(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  if (!input.name.trim()) errors.name = "Please enter your name.";
  else if (input.name.length > 100) errors.name = "Please use 100 characters or fewer.";
  if (!EMAIL.test(input.email.trim())) errors.email = "Please enter a valid email address.";
  if (input.subject.length > 200) errors.subject = "Please use 200 characters or fewer.";
  if (input.message.trim().length < 10) errors.message = "Please write a message of at least 10 characters.";
  else if (input.message.length > 5000) errors.message = "Please use 5,000 characters or fewer.";
  return errors;
}
