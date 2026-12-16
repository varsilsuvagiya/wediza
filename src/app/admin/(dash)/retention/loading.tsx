import { ListPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <ListPageSkeleton title="Retention" description="Customer originals are kept while a project is active and for 12 months after the wedding date." rows={4} cols={3} twoLine />;
}
