import { adminUrl, button, heading, keyValueTable, layout, note, paragraph, type BuiltEmail } from "./layout";

export type InquirySubmittedData = {
  formId: string;
  customerName: string;
  /** "Groom & Bride", or the customer name when neither is filled in. */
  couple: string;
  weddingDate?: string | null;
  city?: string | null;
};

/** Admin email: a customer submitted the details form. */
export function build(d: InquirySubmittedData): BuiltEmail {
  const url = adminUrl(`/admin/inquiries/${encodeURIComponent(d.formId)}`);
  const subject = `New wedding details: ${d.couple}`;
  const text = [
    `${d.customerName} submitted their wedding details.`,
    d.weddingDate ? `Wedding date: ${d.weddingDate}` : null,
    d.city ? `City: ${d.city}` : null,
    "",
    `Review: ${url}`,
  ]
    .filter((l) => l !== null)
    .join("\n");
  const html = layout({
    title: subject,
    preheader: `${d.customerName} submitted their wedding details.`,
    body: [
      heading("New wedding details"),
      paragraph(`${d.customerName} submitted their wedding details.`),
      keyValueTable([
        ["Couple", d.couple],
        ["Wedding date", d.weddingDate],
        ["City", d.city],
      ]),
      button("Review details", url),
      note(`Or open: ${url}`),
    ],
  });
  return { subject, html, text };
}
