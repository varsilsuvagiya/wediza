import type { Metadata, Viewport } from "next";
import "@/fonts/app.css";
import "../globals.css";


export const metadata: Metadata = {
  title: "Wedding details · Wediza",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

export const viewport: Viewport = { themeColor: "#f8f3ea" };

/** Private customer area. The page sets the content language on its own wrapper. */
export default function FormRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="fonts-form">
      <body className="min-h-dvh bg-ivory text-ink">{children}</body>
    </html>
  );
}
