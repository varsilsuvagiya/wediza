import type { Metadata } from "next";
import { Suspense } from "react";
import { NavProgress } from "@/components/ui/nav-progress";
import "@/fonts/app.css";
import "../globals.css";


export const metadata: Metadata = {
  title: { default: "Studio · Wediza", template: "%s · Wediza Studio" },
  robots: { index: false, follow: false },
};

/**
 * Admin pages are per-request (session check + live data), so there is no useful static shell.
 * `false` at the top of the admin tree opts these routes out of instant/static-shell validation.
 */
export const instant = false;

/** Separate root layout for the admin area: English only, no marketing chrome. */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" className="fonts-site">
      {/* suppressHydrationWarning: browser extensions inject attributes into <body> before React hydrates. */}
      <body suppressHydrationWarning className="min-h-dvh bg-[#f6f4f0] text-ink">
        <Suspense fallback={null}><NavProgress /></Suspense>
        {children}
      </body>
    </html>
  );
}
