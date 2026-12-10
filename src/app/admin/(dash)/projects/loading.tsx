import { ListPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <ListPageSkeleton title="Projects" description={"\u00a0"} actions={1} tabs={3} search cols={6} />;
}
