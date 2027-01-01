import { adminUrl, button, heading, keyValueTable, layout, note, paragraph, type BuiltEmail } from "./layout";

export type InquirySubmittedData = {
  formId: string;
  customerName: string;
  /** "Groom & Bride", or the customer name when neither is filled in. */
  couple: string;
  /** Lowercase English occasion name ("baby shower"). Default: wedding. */
  occasion?: string;
  weddingDate?: string | null;
  city?: string | null;
};

/** Admin email: a customer submitted the details form. */
export function build(d: InquirySubmittedData): BuiltEmail {
  const occasion = d.occasion ?? "wedding";
  const wedding = occasion === "wedding";
  const dateLabel = wedding ? "Wedding date" : "Date";
  const url = adminUrl(`/admin/inquiries/${encodeURIComponent(d.formId)}`);
  const subject = `New ${occasion} details: ${d.couple}`;
  const text = [
    `${d.customerName} submitted their ${occasion} details.`,
    d.weddingDate ? `${dateLabel}: ${d.weddingDate}` : null,
    d.city ? `City: ${d.city}` : null,
    "",
    `Review: ${url}`,
  ]
    .filter((l) => l !== null)
    .join("\n");
  const html = layout({
    title: subject,
    preheader: `${d.customerName} submitted their ${occasion} details.`,
    body: [
      heading(`New ${occasion} details`),
      paragraph(`${d.customerName} submitted their ${occasion} details.`),
      keyValueTable([
        [wedding ? "Couple" : "For", d.couple],
        [dateLabel, d.weddingDate],
        ["City", d.city],
      ]),
      button("Review details", url),
      note(`Or open: ${url}`),
    ],
  });
  return { subject, html, text };
}
