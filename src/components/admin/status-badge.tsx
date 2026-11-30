import { statusMeta, type WeddingStatus } from "@/lib/workflow";
import { cn } from "@/lib/utils";

const toneClass = {
  neutral: "bg-black/[0.05] text-black/70",
  waiting: "bg-amber-50 text-amber-800 ring-amber-600/15",
  action: "bg-kumkum/[0.08] text-kumkum ring-kumkum/15",
  progress: "bg-sky-50 text-sky-800 ring-sky-600/15",
  done: "bg-emerald-50 text-emerald-800 ring-emerald-600/15",
  muted: "bg-black/[0.04] text-black/45",
} as const;

export function StatusBadge({ status, className }: { status: WeddingStatus; className?: string }) {
  const meta = statusMeta[status];
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-transparent ring-inset", toneClass[meta.tone], className)}>
      {meta.label}
    </span>
  );
}
