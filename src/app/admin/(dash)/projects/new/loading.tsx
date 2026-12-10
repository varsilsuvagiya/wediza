import { FormPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <FormPageSkeleton title="New project" description={"\u00a0"} back={{ href: "/admin/projects", label: "Projects" }} fields={10} />;
}
