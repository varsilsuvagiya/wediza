/**
 * Wediza brand mark: five-petal lotus with a gold bindu and water line.
 * Petals use currentColor (kumkum by default); the bindu and line stay gold.
 * Source artwork and lockups: public/brand/.
 */
export function LotusMark({ className, gold = "#b8935a" }: { className?: string; gold?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden fill="currentColor">
      <circle cx="32" cy="7.5" r="3" fill={gold} />
      <path d="M32 15C38.5 25 38.5 36 32 47C25.5 36 25.5 25 32 15Z" />
      <path d="M32 47C24 43.5 17.5 35 16 25C24 27.5 30 35 32 47Z" opacity=".85" />
      <path d="M32 47C40 43.5 46.5 35 48 25C40 27.5 34 35 32 47Z" opacity=".85" />
      <path d="M32 47C22 48 11 44 6 36C15 34.5 25 38.5 32 47Z" opacity=".65" />
      <path d="M32 47C42 48 53 44 58 36C49 34.5 39 38.5 32 47Z" opacity=".65" />
      <path d="M14 54C24 51 40 51 50 54" fill="none" stroke={gold} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Full logo as on the brand sheet: lotus, "Wediza", and a gold rule + "DIGITAL SOLUTIONS" under the name.
 * Sized by the parent's font size (the size of "Wediza").
 */
export function BrandLogo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[0.32em] leading-none ${className ?? ""}`}>
      <LotusMark className="size-[1.55em] shrink-0 text-[#9b2a26]" />
      <span className="flex flex-col">
        <span className="font-display text-ink">Wediza</span>
        <span className="mt-[0.16em] flex items-center gap-[0.35em] text-[0.3em] font-medium tracking-[0.3em] text-[#9b2a26] uppercase">
          <span aria-hidden className="h-px w-[1.6em] bg-[#b8935a]" />
          Digital Solutions
        </span>
      </span>
    </span>
  );
}

/** Mark + "Wediza" wordmark, sized by the parent's font size. */
export function BrandLockup({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[0.3em] leading-none ${className ?? ""}`}>
      <LotusMark className="size-[1.15em] shrink-0 -translate-y-[0.06em] text-[#9b2a26]" />
      <span className="font-display">Wediza</span>
    </span>
  );
}
