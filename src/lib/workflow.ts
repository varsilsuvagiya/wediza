/** Project workflow statuses, in order. Mirrors the `wedding_status` enum in the database. */
export const weddingStatuses = [
  "new_inquiry",
  "form_sent",
  "details_received",
  "requirements_review",
  "quotation_sent",
  "advance_payment",
  "design_in_progress",
  "preview_ready",
  "customer_feedback",
  "revision_in_progress",
  "final_approval",
  "remaining_payment",
  "pdf_generation",
  "website_published",
  "final_delivery",
  "completed",
  "cancelled",
] as const;

export type WeddingStatus = (typeof weddingStatuses)[number];

type Tone = "neutral" | "waiting" | "action" | "progress" | "done" | "muted";

export const statusMeta: Record<WeddingStatus, { label: string; tone: Tone }> = {
  new_inquiry: { label: "New inquiry", tone: "action" },
  form_sent: { label: "Form sent", tone: "waiting" },
  details_received: { label: "Details received", tone: "action" },
  requirements_review: { label: "Requirements review", tone: "action" },
  quotation_sent: { label: "Quotation sent", tone: "waiting" },
  advance_payment: { label: "Advance payment", tone: "waiting" },
  design_in_progress: { label: "Design in progress", tone: "progress" },
  preview_ready: { label: "Preview ready", tone: "action" },
  customer_feedback: { label: "Customer feedback", tone: "waiting" },
  revision_in_progress: { label: "Revision in progress", tone: "progress" },
  final_approval: { label: "Final approval", tone: "waiting" },
  remaining_payment: { label: "Remaining payment", tone: "waiting" },
  pdf_generation: { label: "PDF generation", tone: "progress" },
  website_published: { label: "Website published", tone: "progress" },
  final_delivery: { label: "Final delivery", tone: "action" },
  completed: { label: "Completed", tone: "done" },
  cancelled: { label: "Cancelled", tone: "muted" },
};

/**
 * "Needs attention" groups for the dashboard. Each answers one question the owner asks daily.
 * `owner: "you"` = the studio must act; `owner: "customer"` = waiting on the customer.
 */
export const attentionGroups: { key: string; label: string; statuses: WeddingStatus[]; owner: "you" | "customer" }[] = [
  { key: "needs_form", label: "Needs a details form", statuses: ["new_inquiry"], owner: "you" },
  { key: "awaiting_details", label: "Hasn't submitted details", statuses: ["form_sent"], owner: "customer" },
  { key: "review", label: "Details to review / quote", statuses: ["details_received", "requirements_review"], owner: "you" },
  { key: "design", label: "Design to do", statuses: ["design_in_progress", "revision_in_progress"], owner: "you" },
  { key: "send_preview", label: "Preview ready to send", statuses: ["preview_ready"], owner: "you" },
  { key: "feedback", label: "Awaiting customer feedback", statuses: ["customer_feedback"], owner: "customer" },
  { key: "approved", label: "Approved: collect balance & deliver", statuses: ["final_approval"], owner: "you" },
  { key: "payment", label: "Payment pending", statuses: ["quotation_sent", "advance_payment", "remaining_payment"], owner: "customer" },
  { key: "publish", label: "To generate / publish / deliver", statuses: ["pdf_generation", "website_published", "final_delivery"], owner: "you" },
];
