import { cn } from "@/lib/utils";
import { initial } from "./strings";

/**
 * Gold wax seal pressed with the couple's initials. The artwork is a blank seal; the monogram is live
 * text, so every couple gets their own letters in their own script.
 */
export function Seal({ groom, bride, className }: { groom: string; bride: string; className?: string }) {
  return (
    <span className={cn("wzc-seal", className)} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src="/templates/cathedral/seal.webp" width={420} height={419} alt="" decoding="async" fetchPriority="high" className="wzc-seal-img" />
      <span className="wzc-seal-mark">
        <span>{initial(groom)}</span>
        <span>{initial(bride)}</span>
      </span>
    </span>
  );
}
