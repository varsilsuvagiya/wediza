import { MarketingSkeleton } from "@/components/ui/skeleton";

/** Marketing pages are prerendered; this only shows on a cold navigation (e.g. first visit in dev). */
export default function Loading() {
  return <MarketingSkeleton />;
}
