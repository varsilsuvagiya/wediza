"use client";

import dynamic from "next/dynamic";
import { BrandLockup } from "@/components/brand/lotus-mark";

// WebGL background, loaded after the form is usable and only on screens wide enough to show the panel.
const SoftAurora = dynamic(() => import("@/components/reactbits/SoftAurora"), { ssr: false, loading: () => null });

/**
 * Login brand panel (desktop only). React Bits Soft Aurora in the brand colours: the aurora shader
 * needs literal colours, so these are the hex equivalents of --gold and --gold-soft from globals.css.
 */
export function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-kumkum-deep text-[oklch(0.97_0.012_80)] lg:flex lg:flex-col lg:justify-between lg:p-12">
      <div className="absolute inset-0 opacity-70" aria-hidden>
        <SoftAurora color1="#f3e3c4" color2="#b8935a" speed={0.35} brightness={0.9} opacity={0.85} enableMouseInteraction={false} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-kumkum-deep via-kumkum-deep/40 to-transparent" aria-hidden />
      <BrandLockup className="relative text-[1.7rem] [&_svg]:text-[oklch(0.97_0.012_80)]" />
      <div className="relative max-w-sm">
        <p className="font-display text-[2.6rem] leading-[1.05]">Every invitation, crafted with care.</p>
        <p className="mt-4 text-sm text-[oklch(0.97_0.012_80/0.75)]">Wediza Studio: projects, designs, Kankotri, payments and delivery in one place.</p>
      </div>
    </aside>
  );
}
