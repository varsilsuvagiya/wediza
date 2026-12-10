import { StackPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <StackPageSkeleton backLabel="Project" title="Design" description={"\u00a0"} cards={[12, 4]} />;
}
