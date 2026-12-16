import { adminUrl, bulletList, button, heading, layout, note, paragraph, subheading, type BuiltEmail } from "./layout";

export type DailyDigestData = {
  /** IST date, YYYY-MM-DD. */
  today: string;
  /** planDigest().lines: section titles, "• item" lines and blank separators. */
  lines: string[];
};

/** Admin email: the daily digest from the cron job. */
export function build(d: DailyDigestData): BuiltEmail {
  const url = adminUrl("/admin");
  const subject = `Wediza daily: ${d.today}`;
  const text = [...d.lines, `Dashboard: ${url}`].join("\n");

  // Group the plain lines back into sections for the HTML version.
  const sections: { title: string | null; items: string[] }[] = [];
  for (const raw of d.lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("•")) {
      if (!sections.length) sections.push({ title: null, items: [] });
      sections[sections.length - 1].items.push(line.replace(/^•\s*/, ""));
    } else {
      sections.push({ title: line.replace(/:$/, ""), items: [] });
    }
  }

  const html = layout({
    title: subject,
    preheader: `Daily summary for ${d.today}`,
    body: [
      heading(`Daily summary · ${d.today}`),
      ...(sections.length ? sections.flatMap((s) => [s.title ? subheading(s.title) : "", bulletList(s.items)]) : [paragraph("Nothing needs attention today.")]),
      button("Open dashboard", url),
      note(`Or open: ${url}`),
    ],
  });
  return { subject, html, text };
}
