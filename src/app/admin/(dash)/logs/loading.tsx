import { ListPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <ListPageSkeleton title="Logs" description="What happened, who did it, and what failed. Sensitive values are redacted before they are stored." rows={12} cols={7} twoLine={false} />;
}
