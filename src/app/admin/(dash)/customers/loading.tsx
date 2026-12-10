import { ListPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <ListPageSkeleton title="Customers" description={"\u00a0"} actions={1} search cols={4} />;
}
