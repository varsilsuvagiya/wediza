import type { Viewport } from "next";
import { ContentGuard } from "@/components/content-guard";
import { Suspense } from "react";
import { NavProgress } from "@/components/ui/nav-progress";
import "@/fonts/app.css";
import "@/fonts/templates.css";
import "../globals.css";
import "@/templates/sections/babycard/babycard.css";
import "@/templates/sections/bizcard/bizcard.css";
import "@/templates/sections/birthcard/birthcard.css";

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

/** Root layout for rendered wedding sites (demos, previews, and published sites in Phase 7). */
export default function SitesLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="fonts-site">
      <body>
        <Suspense fallback={null}><NavProgress /></Suspense>
        <ContentGuard />
        {children}
      </body>
    </html>
  );
}
