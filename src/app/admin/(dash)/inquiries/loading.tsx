import { ListPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <ListPageSkeleton title="Inquiries" description="Details forms sent to customers" actions={1} tabs={4} cols={5} />;
}
