import { DetailPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <DetailPageSkeleton backLabel="Project" title="Billing" description={"\u00a0"} stats={5} grid="lg:grid-cols-[1.2fr_1fr]" main={[8]} aside={[6]} />;
}
