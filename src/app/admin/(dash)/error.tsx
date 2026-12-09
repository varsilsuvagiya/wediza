"use client";

import { ErrorView } from "@/components/error-report";

export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorView error={error} retry={retry} boundary="admin" />;
}
