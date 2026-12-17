import { cn } from "@/lib/utils";

const styles: Record<string, [string, string]> = {
  sent: ["Sent", "bg-surface-3 text-fg-muted"],
  opened: ["Opened", "bg-info-soft text-info"],
  draft: ["In progress", "bg-warning-soft text-warning"],
  submitted: ["Submitted", "bg-success-soft text-success"],
  locked: ["Converted", "bg-surface-3 text-fg-muted"],
};

export function FormStatusBadge({ status, revoked, expired }: { status: string; revoked?: boolean; expired?: boolean }) {
  const [label, cls] = revoked ? ["Revoked", "bg-danger-soft text-danger"] : expired ? ["Expired", "bg-surface-3 text-fg-subtle"] : (styles[status] ?? [status, "bg-surface-3"]);
  return <span className={cn("inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-medium", cls)}>{label}</span>;
}
