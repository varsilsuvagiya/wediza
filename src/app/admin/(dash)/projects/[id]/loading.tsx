import { DetailPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <DetailPageSkeleton description={"\u00a0"} back={{ href: "/admin/projects", label: "Projects" }} actions={5} main={[4, 6, 8]} aside={[4, 4, 6]} />;
}
