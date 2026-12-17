import { statusMeta, type WeddingStatus } from "@/lib/workflow";
import { Badge, type Tone } from "@/components/admin/ui";

/** Workflow tone → semantic badge tone. "Your move" is brand; waiting is amber; done is green. */
const toneFor: Record<(typeof statusMeta)[WeddingStatus]["tone"], Tone> = {
  neutral: "neutral",
  waiting: "warning",
  action: "primary",
  progress: "info",
  done: "success",
  muted: "muted",
};

export function StatusBadge({ status, className }: { status: WeddingStatus; className?: string }) {
  const meta = statusMeta[status];
  return (
    <Badge tone={toneFor[meta.tone]} dot className={className}>
      {meta.label}
    </Badge>
  );
}
