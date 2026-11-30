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
}: {
  href: ComponentProps<typeof Link>["href"];
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={cn(buttonBase, buttonStyles[variant], className)}>
      {children}
    </Link>
  );
}

export function ExternalButton({
  href,
  variant = "primary",
  className,
  children,
}: {
  href: string;
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn(buttonBase, buttonStyles[variant], className)}>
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
export function PhoneFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative rounded-[2.2rem] bg-[#1b1714] p-[7px] shadow-[0_30px_60px_-25px_rgba(60,30,20,0.45),0_0_0_1px_rgba(0,0,0,0.04)]",
        className,
      )}
    >
      <div className="relative overflow-hidden rounded-[1.75rem]">{children}</div>
      <div className="absolute top-[13px] left-1/2 h-[14px] w-[30%] -translate-x-1/2 rounded-full bg-[#1b1714]" aria-hidden />
    </div>
  );
}
