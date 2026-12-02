import type { Viewport } from "next";
import { templateFontVariables } from "@/templates/engine/fonts";
import { ContentGuard } from "@/components/content-guard";
import "../globals.css";

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

/** Root layout for rendered wedding sites (demos, previews, and published sites in Phase 7). */
export default function SitesLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={templateFontVariables}>
      <body>
        <ContentGuard />
        {children}
      </body>
    </html>
  );
}
