import { adminUrl, button, heading, keyValueTable, layout, note, paragraph, type BuiltEmail } from "./layout";

export type PaymentReceivedData = {
  /** Already formatted, e.g. "₹12,500". */
  amount: string;
  /** Payment purpose, e.g. "advance". */
  purpose: string;
  /** When known, the button opens the project's billing tab; otherwise the payments list. */
  weddingId?: string | null;
};

/** Admin email: Razorpay captured a payment (sent from the webhook). */
export function build(d: PaymentReceivedData): BuiltEmail {
  const url = d.weddingId ? adminUrl(`/admin/projects/${encodeURIComponent(d.weddingId)}/billing`) : adminUrl("/admin/payments");
  const subject = `Payment received: ${d.amount}`;
  const line = `A ${d.purpose} payment of ${d.amount} was received via Razorpay.`;
  const text = [line, "", `Open: ${url}`].join("\n");
  const html = layout({
    title: subject,
    preheader: line,
    body: [
      heading("Payment received"),
      paragraph(line),
      keyValueTable([
        ["Amount", d.amount],
        ["Purpose", d.purpose],
        ["Via", "Razorpay"],
      ]),
      button(d.weddingId ? "Open billing" : "Open payments", url),
      note(`Or open: ${url}`),
    ],
  });
  return { subject, html, text };
}
