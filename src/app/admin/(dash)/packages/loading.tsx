import { StackPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <StackPageSkeleton title="Packages &amp; add-ons" description={"\u00a0"} cards={[6, 6, 4]} />;
}
