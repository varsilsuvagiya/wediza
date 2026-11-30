import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Instrument_Sans, Noto_Sans_Devanagari, Noto_Sans_Gujarati } from "next/font/google";
import "../globals.css";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["500"], variable: "--font-display" });
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans" });
const gujarati = Noto_Sans_Gujarati({ subsets: ["gujarati"], variable: "--font-gujarati", preload: false });
const devanagari = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-devanagari", preload: false });

export const metadata: Metadata = {
  title: "Wedding details · Wediza",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

export const viewport: Viewport = { themeColor: "#f8f3ea" };

/** Private customer area. The page sets the content language on its own wrapper. */
export default function FormRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${gujarati.variable} ${devanagari.variable}`}>
      <body className="min-h-dvh bg-ivory text-ink">{children}</body>
    </html>
  );
}
