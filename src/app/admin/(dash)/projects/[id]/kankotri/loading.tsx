import { StackPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <StackPageSkeleton backLabel="Project" title="Kankotri PDF" description={"\u00a0"} cards={[10, 4]} />;
}
