/** Minimal iCalendar (RFC 5545) for one event, so a guest can add it to their calendar. */

const esc = (v: string) => v.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

export type IcsEvent = {
  uid: string;
  title: string;
  /** ISO timestamp. */
  start: string;
  /** ISO timestamp; defaults to three hours after the start. */
  end?: string | null;
  location?: string | null;
  description?: string | null;
};

/** Returns CRLF-separated iCalendar text, or null when the start time is not a valid date. */
export function buildIcs(e: IcsEvent, now: Date = new Date()): string | null {
  const start = new Date(e.start);
  if (Number.isNaN(start.getTime())) return null;
  const parsedEnd = e.end ? new Date(e.end) : null;
  const end = parsedEnd && !Number.isNaN(parsedEnd.getTime()) && parsedEnd > start ? parsedEnd : new Date(start.getTime() + 3 * 3600_000);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wediza//Wedding invitation//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${esc(e.uid)}`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(e.title)}`,
    ...(e.location ? [`LOCATION:${esc(e.location)}`] : []),
    ...(e.description ? [`DESCRIPTION:${esc(e.description)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}
