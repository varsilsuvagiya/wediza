import { DetailPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <DetailPageSkeleton backLabel="Project" title="Website" description={"\u00a0"} grid="lg:grid-cols-[1fr_360px]" main={[4, 8, 6]} aside={[6, 3]} />;
}
