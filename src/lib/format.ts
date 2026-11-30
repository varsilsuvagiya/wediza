const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** 349900 → "₹3,499" */
export function formatPaise(paise: number): string {
  return inr.format(Math.round(paise / 100));
}

/** "2027-02-12" → "12 Feb 2027" (date-only strings are treated as calendar dates, no timezone shift). */
export function formatDate(value: string | Date): string {
  const d = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : new Date(value);
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(d);
}

/** Whole days from `today` (YYYY-MM-DD, UTC) until `date`. Negative if past. */
export function daysUntil(date: string, today: string): number {
  return Math.round((Date.parse(`${date.slice(0, 10)}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
}
