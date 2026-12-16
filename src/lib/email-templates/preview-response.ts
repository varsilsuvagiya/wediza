import { adminUrl, button, heading, keyValueTable, layout, note, paragraph, quote, type BuiltEmail } from "./layout";

export type PreviewResponseData =
  | { kind: "changes_requested"; weddingId: string; number: number; name?: string | null; section?: string | null; message: string }
  | { kind: "approved"; weddingId: string; number: number; name: string; approvedAt: string };

/** Admin email: the customer requested changes on, or approved, a preview. */
export function build(d: PreviewResponseData): BuiltEmail {
  const url = adminUrl(`/admin/projects/${encodeURIComponent(d.weddingId)}/previews`);
  let subject: string;
  let lines: string[];
  let body: string[];

  if (d.kind === "changes_requested") {
    subject = `Changes requested (preview ${d.number})`;
    lines = [d.name ? `From: ${d.name}` : "", d.section ? `Section: ${d.section}` : "", "", d.message].filter(Boolean);
    body = [
      heading(`Changes requested on preview ${d.number}`),
      keyValueTable([
        ["From", d.name],
        ["Section", d.section],
      ]),
      quote(d.message),
    ];
  } else {
    subject = `Design approved (preview ${d.number})`;
    const line = `Approved by ${d.name} on ${d.approvedAt}.`;
    lines = [line];
    body = [heading(`Design approved (preview ${d.number})`), paragraph(line)];
  }

  const text = [...lines, "", `Open: ${url}`].join("\n");
  const html = layout({
    title: subject,
    preheader: subject,
    body: [...body, button("Open previews", url), note(`Or open: ${url}`)],
  });
  return { subject, html, text };
}
