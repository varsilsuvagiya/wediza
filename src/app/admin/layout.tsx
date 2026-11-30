import type { Metadata } from "next";
import { Cormorant_Garamond, Instrument_Sans } from "next/font/google";
import "../globals.css";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-display" });
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans" });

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
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-dvh bg-[#f6f4f0] text-ink">{children}</body>
    </html>
  );
}
