"use client";

import { useEffect } from "react";

export type Boundary = "admin" | "marketing" | "sites" | "form" | "global";

const sent = new Set<string>();

/** Send one client error to /api/log/client. Deduplicated per page load; never throws. */
export function reportClientError(error: unknown, boundary: Boundary) {
  try {
    const e = error instanceof Error ? error : new Error(String(error));
    const digest = "digest" in e && e.digest != null ? String(e.digest) : undefined;
    const key = `${boundary}:${digest ?? e.message}`;
    if (sent.has(key) || sent.size > 20) return;
    sent.add(key);
    const body = JSON.stringify({
      message: e.message.slice(0, 2000),
      stack: e.stack?.slice(0, 6000),
      digest,
      boundary,
      path: window.location.pathname.slice(0, 500), // no query string; tokens are redacted server-side
    });
    void fetch("/api/log/client", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
  } catch {}
}

/** Fallback UI for error.tsx boundaries; reports the error once. */
export function ErrorView({ error, retry, boundary, title = "Something went wrong", body = "Please try again. If it keeps happening, let us know." }: { error: unknown; retry?: () => void; boundary: Boundary; title?: string; body?: string }) {
  useEffect(() => reportClientError(error, boundary), [error, boundary]);
  const digest = error && typeof error === "object" && "digest" in error ? String((error as { digest: unknown }).digest) : null;
  return (
    <div role="alert" className="mx-auto grid min-h-[50dvh] max-w-md place-items-center px-6 py-16 text-center">
      <div>
        <h2 className="text-xl font-medium">{title}</h2>
        <p className="mt-2 text-sm text-black/60">{body}</p>
        {retry && (
          <button type="button" onClick={() => retry()} className="mt-6 rounded-lg bg-black px-4 py-2 text-sm text-white hover:bg-black/80">
            Try again
          </button>
        )}
        {digest && <p className="mt-6 font-mono text-xs text-black/35">Ref: {digest}</p>}
      </div>
    </div>
  );
}
