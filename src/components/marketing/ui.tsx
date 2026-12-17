import type { ComponentProps, ReactNode } from "react";
import { Check } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", className)} {...props} />;
}

export function Section({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("py-20 sm:py-28", className)} {...props} />;
}

export function SectionHeading({
  eyebrow,
  title,
  lede,
  align = "left",
  as: Tag = "h2",
  className,
}: {
  eyebrow?: string;
  title: string;
  lede?: string;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <Tag
        className={cn(
          "font-display mt-3 text-balance text-ink",
          Tag === "h1" ? "text-[2.75rem] leading-[1.02] sm:text-6xl" : "text-[2.15rem] leading-[1.08] sm:text-5xl",
        )}
      >
        {title}
      </Tag>
      {lede && <p className="mt-5 text-pretty text-[1.05rem] leading-relaxed text-muted-foreground">{lede}</p>}
    </div>
  );
}

/** Analytics data attributes read by components/analytics/ga.tsx: data-track="<event>", data-track-<param>="<value>". */
export type Track = { event?: string; params?: Record<string, string> };
export function trackAttrs(track?: Track): Record<string, string> {
  if (!track) return {};
  const attrs: Record<string, string> = track.event ? { "data-track": track.event } : {};
  for (const [k, v] of Object.entries(track.params ?? {})) attrs[`data-track-${k.replace(/_/g, "-")}`] = v;
  return attrs;
}

type ButtonVariant = "primary" | "secondary" | "ghost";
const buttonStyles: Record<ButtonVariant, string> = {
  primary: "bg-kumkum text-primary-foreground hover:bg-kumkum-deep shadow-[0_1px_0_rgba(255,255,255,0.15)_inset,0_8px_20px_-10px_var(--kumkum)]",
  secondary: "border border-ink/15 bg-paper text-ink hover:border-ink/30",
  ghost: "text-ink underline-offset-4 hover:underline",
};
const buttonBase =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[0.95rem] font-medium transition-[background-color,border-color,transform] duration-200 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export function ButtonLink({
  href,
  variant = "primary",
  className,
  children,
  track,
}: {
  href: ComponentProps<typeof Link>["href"];
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
  track?: Track;
}) {
  return (
    <Link href={href} className={cn(buttonBase, buttonStyles[variant], className)} {...trackAttrs(track)}>
      {children}
    </Link>
  );
}

export function ExternalButton({
  href,
  variant = "primary",
  className,
  children,
  track,
}: {
  href: string;
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
  track?: Track;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn(buttonBase, buttonStyles[variant], className)} {...trackAttrs(track)}>
      {children}
    </a>
  );
}

export function CheckList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("space-y-3", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-[0.98rem] leading-snug">
          <Check className="mt-0.5 size-4 shrink-0 text-kumkum" strokeWidth={2.25} aria-hidden />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Phone-shaped frame for invitation previews. */
/**
 * iPhone 18 Pro Max style device: 6.9" 1320×2868 screen (≈9:19.5), thin even bezels, titanium rim,
 * Dynamic Island, action/volume buttons on the left, power and Camera Control on the right.
 * All sizes are relative, so it scales with whatever width the caller gives it.
 * The child fills the screen (any aspect ratio it sets is overridden).
 */
export function PhoneFrame({ children, className, screenClassName }: { children: ReactNode; className?: string; screenClassName?: string }) {
  const button = "absolute w-[1.1%] rounded-[2px] bg-gradient-to-b from-[#4a4540] via-[#2a2623] to-[#4a4540]";
  return (
    <div className={cn("relative", className)}>
      {/* Side buttons sit just outside the rim. */}
      <span className={cn(button, "top-[15%] -left-[0.9%] h-[3.6%]")} aria-hidden />
      <span className={cn(button, "top-[22%] -left-[0.9%] h-[6.5%]")} aria-hidden />
      <span className={cn(button, "top-[30%] -left-[0.9%] h-[6.5%]")} aria-hidden />
      <span className={cn(button, "top-[23%] -right-[0.9%] h-[10%]")} aria-hidden />
      <span className={cn(button, "top-[58%] -right-[0.9%] h-[6%]")} aria-hidden />
      {/* Titanium rim → black bezel → screen. */}
      <div className="relative rounded-[15%/7%] bg-gradient-to-br from-[#5b5650] via-[#2b2724] to-[#5b5650] p-[1%] shadow-[0_30px_60px_-25px_rgba(60,30,20,0.45),0_0_0_1px_rgba(0,0,0,0.06)]">
        <div className="rounded-[14.2%/6.6%] bg-black p-[3%]">
          <div className={cn("relative aspect-[1320/2868] overflow-hidden rounded-[11.5%/5.3%] bg-black [&>*]:!aspect-auto [&>*]:h-full [&>*]:w-full", screenClassName)}>
            {children}
          </div>
        </div>
        <div className="absolute top-[2.6%] left-1/2 aspect-[126/37] w-[29%] -translate-x-1/2 rounded-full bg-black" aria-hidden />
      </div>
    </div>
  );
}
