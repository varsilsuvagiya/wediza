import { Link } from "@/i18n/navigation";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={className} aria-label="Wediza home">
      <span className="font-display flex items-baseline gap-1.5 text-[1.6rem] leading-none text-ink">
        <svg viewBox="0 0 20 20" className="size-[0.7em] translate-y-[-0.05em] text-kumkum" aria-hidden>
          <path
            d="M10 1c2.6 3.2 2.6 6.4 0 9.6C7.4 7.4 7.4 4.2 10 1zM10 19c-2.6-3.2-2.6-6.4 0-9.6 2.6 3.2 2.6 6.4 0 9.6zM1 10c3.2-2.6 6.4-2.6 9.6 0-3.2 2.6-6.4 2.6-9.6 0zM19 10c-3.2 2.6-6.4 2.6-9.6 0 3.2-2.6 6.4-2.6 9.6 0z"
            fill="currentColor"
          />
        </svg>
        Wediza
      </span>
    </Link>
  );
}
