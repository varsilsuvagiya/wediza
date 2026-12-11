import { Link } from "@/i18n/navigation";
import { BrandLogo } from "@/components/brand/lotus-mark";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={className} aria-label="Wediza Digital Solutions, home">
      <BrandLogo className="text-[1.75rem]" />
    </Link>
  );
}
