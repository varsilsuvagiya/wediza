import { ProjectEditorSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return <ProjectEditorSkeleton active="design" cards={[5, 4, 6, 8]} />;
}
