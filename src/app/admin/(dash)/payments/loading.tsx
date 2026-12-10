import { ListPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <ListPageSkeleton title="Payments" stats={4} tabs={4} cols={6} />;
}
