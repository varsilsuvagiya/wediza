import { DetailPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <DetailPageSkeleton description={"\u00a0"} back={{ href: "/admin/inquiries", label: "Inquiries" }} grid="lg:grid-cols-[1fr_320px]" main={[8, 6]} aside={[4]} />;
}
