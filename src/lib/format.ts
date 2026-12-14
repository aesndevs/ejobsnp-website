const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "26 October 2026". UTC, so the server and browser always agree. */
export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso.endsWith("Z") ? iso : `${iso}Z`));
}
