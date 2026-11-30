import { cn } from "@/lib/utils";

const styles: Record<string, [string, string]> = {
  sent: ["Sent", "bg-black/[0.05] text-black/60"],
  opened: ["Opened", "bg-sky-50 text-sky-800"],
  draft: ["In progress", "bg-amber-50 text-amber-800"],
  submitted: ["Submitted", "bg-emerald-50 text-emerald-800"],
  locked: ["Converted", "bg-black/[0.05] text-black/60"],
};

export function FormStatusBadge({ status, revoked, expired }: { status: string; revoked?: boolean; expired?: boolean }) {
  const [label, cls] = revoked ? ["Revoked", "bg-red-50 text-red-700"] : expired ? ["Expired", "bg-black/[0.05] text-black/45"] : (styles[status] ?? [status, "bg-black/[0.05]"]);
  return <span className={cn("inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-medium", cls)}>{label}</span>;
}
