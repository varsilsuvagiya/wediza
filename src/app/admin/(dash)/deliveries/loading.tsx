import { ListPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <ListPageSkeleton title="Deliveries" description="Deliverables per project from its package. Mark items delivered once sent to the family." cols={5} />;
}
