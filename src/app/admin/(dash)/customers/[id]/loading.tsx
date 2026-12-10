import { DetailPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <DetailPageSkeleton description={"\u00a0"} back={{ href: "/admin/customers", label: "Customers" }} grid="lg:grid-cols-[1fr_1.1fr]" main={[4, 3, 3]} aside={[10]} />;
}
