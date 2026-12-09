"use client";

import { useEffect } from "react";
import { reportClientError } from "@/components/error-report";

/** Replaces the root layout when it fails: own <html>/<body>, inline styles (global CSS isn't loaded). */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => reportClientError(error, "global"), [error]);
  const digest = error && typeof error === "object" && "digest" in error ? String((error as { digest: unknown }).digest) : null;
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#fbfaf8", color: "#1a1a1a" }}>
        <title>Something went wrong · Wediza</title>
        <main role="alert" style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: 24, textAlign: "center" }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 500 }}>Something went wrong</h1>
            <p style={{ color: "#666", fontSize: 14 }}>Please try again. If it keeps happening, let us know.</p>
            <button type="button" onClick={() => retry()} style={{ marginTop: 16, padding: "8px 16px", borderRadius: 8, border: 0, background: "#1a1a1a", color: "#fff", cursor: "pointer" }}>
              Try again
            </button>
            {digest && <p style={{ marginTop: 24, fontFamily: "monospace", fontSize: 12, color: "#999" }}>Ref: {digest}</p>}
          </div>
        </main>
      </body>
    </html>
  );
}
