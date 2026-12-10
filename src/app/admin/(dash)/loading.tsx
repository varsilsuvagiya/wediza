import { DashboardSkeleton } from "@/components/admin/skeletons";

/** Overview and fallback for any admin page without its own loading.tsx. */
export default function Loading() {
  return <DashboardSkeleton />;
}
