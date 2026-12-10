import { StackPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <StackPageSkeleton backLabel="Project" title="Customer previews" description={"\u00a0"} cards={[5, 4]} />;
}
