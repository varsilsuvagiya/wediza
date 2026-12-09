"use client";

import { ErrorView } from "@/components/error-report";

export default function MarketingError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorView error={error} retry={retry} boundary="marketing" />;
}
