import { StackPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <StackPageSkeleton title="Customer previews" description={"\u00a0"} cards={[5, 4]} />;
}
