import { FormPageSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <FormPageSkeleton title="New customer" back={{ href: "/admin/customers", label: "Customers" }} fields={7} />;
}
