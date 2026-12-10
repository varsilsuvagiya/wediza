import { StackPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <StackPageSkeleton description={"\u00a0"} back={{ href: "/admin/templates", label: "Templates" }} cards={[8, 5]} />;
}
