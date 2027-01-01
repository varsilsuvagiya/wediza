import type { Metadata } from "next";
import { Suspense } from "react";
import { NavProgress } from "@/components/ui/nav-progress";
import "@/fonts/app.css";
import "../globals.css";
import "@/templates/sections/babycard/babycard.css";
import "@/templates/sections/bizcard/bizcard.css";
import "@/templates/sections/birthcard/birthcard.css";


export const metadata: Metadata = {
  title: { default: "Studio · Wediza", template: "%s · Wediza Studio" },
  robots: { index: false, follow: false },
};

/**
 * Admin pages are per-request (session check + live data), so there is no useful static shell.
 * `false` at the top of the admin tree opts these routes out of instant/static-shell validation.
 */
export const instant = false;

/** Sets the sidebar width before first paint so a collapsed rail never flashes open. */
const sidebarScript = `try{document.documentElement.dataset.sidebar=localStorage.getItem("wz-sidebar")==="collapsed"?"collapsed":"expanded"}catch(e){}`;

/** Separate root layout for the admin area: English only, no marketing chrome. */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    // suppressHydrationWarning: data-sidebar is set by the inline script before React hydrates.
    <html lang="en" className="fonts-site" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: sidebarScript }} />
      </head>
      {/* suppressHydrationWarning: browser extensions inject attributes into <body> before React hydrates. */}
      <body suppressHydrationWarning className="wz-admin min-h-dvh bg-canvas text-fg antialiased">
        <Suspense fallback={null}><NavProgress /></Suspense>
        {children}
      </body>
    </html>
  );
}
