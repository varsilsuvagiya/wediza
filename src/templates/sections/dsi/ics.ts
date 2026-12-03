const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** Builds an .ics file for one event and downloads it. `start` / `end` are ISO timestamps with an offset; no end means three hours. */
export function downloadIcs(e: { title: string; start: string; end?: string | null; location?: string; description?: string }) {
  const s = new Date(e.start);
  if (Number.isNaN(s.getTime())) return false;
  const end = e.end ? new Date(e.end) : new Date(s.getTime() + 3 * 36e5);
  const clean = (v: string) => v.replace(/\r?\n/g, "\\n").replace(/[,;]/g, (c) => "\\" + c);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wediza//Invitation//EN",
    "BEGIN:VEVENT",
    `UID:${stamp(s)}-${Math.random().toString(36).slice(2)}@wediza`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(s)}`,
    `DTEND:${stamp(Number.isNaN(end.getTime()) ? new Date(s.getTime() + 3 * 36e5) : end)}`,
    `SUMMARY:${clean(e.title)}`,
    `LOCATION:${clean(e.location ?? "")}`,
    `DESCRIPTION:${clean(e.description ?? "")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  const url = URL.createObjectURL(new Blob([lines], { type: "text/calendar" }));
  a.href = url;
  a.download = e.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
