import { adminUrl, button, heading, keyValueTable, layout, note, paragraph, subheading, type BuiltEmail } from "./layout";

export type ErrorSpikeData = {
  errors: number;
  threshold: number;
  top: { event: string; n: number }[];
};

/** Admin email: too many errors were logged in the last 15 minutes. */
export function build(d: ErrorSpikeData): BuiltEmail {
  const url = adminUrl("/admin/logs?level=error");
  const subject = `Wediza: ${d.errors} errors in the last 15 minutes`;
  const line = `${d.errors} errors were logged in the last 15 minutes (threshold ${d.threshold}).`;
  const text = [line, "", "Top events:", ...d.top.map((t) => `• ${t.event} × ${t.n}`), "", `Logs: ${url}`].join("\n");
  const html = layout({
    title: subject,
    preheader: line,
    body: [
      heading("Error spike"),
      paragraph(line),
      d.top.length ? subheading("Top events") : "",
      keyValueTable(d.top.map((t) => [t.event, `× ${t.n}`])),
      button("Open error logs", url),
      note(`Or open: ${url}`),
    ],
  });
  return { subject, html, text };
}
