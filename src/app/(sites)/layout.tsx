import type { Viewport } from "next";
import { ContentGuard } from "@/components/content-guard";
import "@/fonts/app.css";
import "@/fonts/templates.css";
import "../globals.css";

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

/** Root layout for rendered wedding sites (demos, previews, and published sites in Phase 7). */
export default function SitesLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="fonts-site">
      <body>
        <ContentGuard />
        {children}
      </body>
    </html>
  );
}
