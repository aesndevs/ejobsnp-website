const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "26 October 2026". UTC, so the server and browser always agree. */
export function formatDate(iso: string): string {
  // Dates without a time zone (WordPress style, or a plain YYYY-MM-DD) are read as UTC
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/.test(iso) || /^\d{4}-\d{2}-\d{2}$/.test(iso);
  return dateFormat.format(new Date(hasZone ? iso : `${iso}Z`));
}
