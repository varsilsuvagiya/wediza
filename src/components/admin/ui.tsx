import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { AlertTriangle, ChevronLeft, ChevronRight, CheckCircle2, Info, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * Studio primitives. Every colour is a design token from globals.css (canvas, surface, fg, line,
 * primary, success, warning, danger, info); nothing here uses raw palette colours.
 */

/** Page wrapper: consistent width and padding. `reveal` fades the page in (off for skeletons). */
export function AdminPage({ children, className, reveal = true, wide = false }: { children: ReactNode; className?: string; reveal?: boolean; wide?: boolean }) {
  return (
    <main className={cn("mx-auto w-full px-4 py-6 sm:px-6 lg:px-8 lg:py-8", wide ? "max-w-[1920px]" : "max-w-[1600px]", reveal && "wz-fade-in", className)}>
      {children}
    </main>
  );
}

export function PageTitle({ title, description, actions, back }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; back?: { href?: string; label: string } }) {
  return (
    <header className="mb-6">
      {back &&
        (back.href ? (
          <Link href={back.href} className="-ml-1 inline-flex items-center gap-0.5 rounded text-[0.82rem] text-fg-subtle transition-colors hover:text-fg">
            <ChevronLeft className="size-3.5" aria-hidden />
            {back.label}
          </Link>
        ) : (
          // Skeletons: same line, not yet a link (the target needs data that is still loading).
          <span className="-ml-1 inline-flex items-center gap-0.5 text-[0.82rem] text-fg-subtle">
            <ChevronLeft className="size-3.5" aria-hidden />
            {back.label}
          </span>
        ))}
      <div className={cn("flex flex-wrap items-end justify-between gap-x-4 gap-y-3", back && "mt-1.5")}>
        <div className="min-w-0">
          <h1 className="text-[1.375rem] leading-tight font-semibold tracking-[-0.015em] text-fg">{title}</h1>
          {description && <p className="mt-1 text-sm text-fg-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}

/** Small section heading above a group of cards. */
export function SectionHeading({ children, id, actions, className }: { children: ReactNode; id?: string; actions?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-3 flex items-center justify-between gap-3", className)}>
      <h2 id={id} className="text-[0.82rem] font-medium text-fg-muted">
        {children}
      </h2>
      {actions}
    </div>
  );
}

export function Card({ title, icon, actions, children, className, id }: { title?: ReactNode; icon?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn("rounded-xl border border-line bg-surface", className)}>
      {title && (
        <div className="flex min-h-12 items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h2 className="flex items-center gap-2 text-[0.9rem] font-semibold text-fg">
            {icon && <span className="text-fg-subtle [&_svg]:size-4" aria-hidden>{icon}</span>}
            {title}
          </h2>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

/* ── Form controls ─────────────────────────────────────────── */

export const inputClass =
  "h-9 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-fg outline-none transition-[border-color,box-shadow] placeholder:text-fg-subtle hover:border-fg-subtle/50 focus:border-primary focus:ring-3 focus:ring-primary/12 disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-fg-subtle aria-[invalid=true]:border-danger aria-[invalid=true]:focus:ring-danger/12";
export const textareaClass = cn(inputClass, "h-auto min-h-24 py-2 leading-relaxed");
export const selectClass = cn(inputClass, "appearance-none bg-[length:16px] bg-[right_0.6rem_center] bg-no-repeat pr-8 [background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23746b66' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")]");
export const labelClass = "text-[0.82rem] font-medium text-fg";

export function Field({ label, name, error, hint, children, className }: { label: string; name: string; error?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${name}-error`} className="mt-1 text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-fg-subtle">{hint}</p>
      ) : null}
    </div>
  );
}

/* ── Buttons ───────────────────────────────────────────────── */

type Variant = "primary" | "secondary" | "danger" | "ghost" | "dark";
type Size = "sm" | "md" | "icon" | "icon-sm";
const variants: Record<Variant, string> = {
  primary: "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.12)] hover:bg-primary-hover",
  secondary: "border border-line-strong bg-surface text-fg hover:bg-surface-2 hover:border-fg-subtle/40",
  danger: "border border-danger/25 bg-surface text-danger hover:bg-danger-soft",
  ghost: "text-fg-muted hover:bg-surface-3/70 hover:text-fg",
  dark: "bg-fg text-surface hover:bg-fg/90",
};
const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[0.82rem]",
  md: "h-9 px-3.5 text-sm",
  icon: "size-9",
  "icon-sm": "size-8",
};
export const buttonBase =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

export function buttonClass({ variant = "primary", size = "md", className }: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(buttonBase, variants[variant], sizes[size], className);
}

/** `pending` disables the button and shows a spinner (for server actions / transitions). */
export function Button({ variant = "primary", size = "md", className, pending = false, disabled, children, ...props }: ComponentProps<"button"> & { variant?: Variant; size?: Size; pending?: boolean }) {
  return (
    <button className={buttonClass({ variant, size, className })} disabled={disabled || pending} aria-busy={pending || undefined} {...props}>
      {pending && <Loader2 className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function LinkButton({ variant = "primary", size = "md", className, ...props }: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass({ variant, size, className })} {...props} />;
}

/* ── Badges ────────────────────────────────────────────────── */

export type Tone = "neutral" | "primary" | "success" | "warning" | "danger" | "info" | "muted";
const tones: Record<Tone, string> = {
  neutral: "bg-surface-3 text-fg-muted",
  primary: "bg-primary-soft text-primary",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  muted: "bg-surface-2 text-fg-subtle",
};
const dots: Record<Tone, string> = {
  neutral: "bg-fg-subtle",
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
  muted: "bg-fg-subtle/60",
};

/** Status pill. Always carries a text label, so colour is never the only signal. */
export function Badge({ tone = "neutral", dot = false, className, children }: { tone?: Tone; dot?: boolean; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex h-5.5 items-center gap-1.5 rounded-full px-2 text-xs font-medium whitespace-nowrap", tones[tone], className)}>
      {dot && <span className={cn("size-1.5 rounded-full", dots[tone])} aria-hidden />}
      {children}
    </span>
  );
}

/* ── Tabs (link based, server-rendered) ─────────────────────── */

export function LinkTabs({ items, label, className }: { items: { href: string; label: ReactNode; active: boolean; count?: number }[]; label: string; className?: string }) {
  return (
    <nav aria-label={label} className={cn("-mx-1 flex gap-1 overflow-x-auto px-1 pb-px", className)}>
      {items.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.active ? "page" : undefined}
          className={cn(
            "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[0.85rem] transition-colors",
            t.active ? "bg-primary-soft font-medium text-primary" : "text-fg-muted hover:bg-surface-3/70 hover:text-fg",
          )}
        >
          {t.label}
          {t.count !== undefined && <span className={cn("text-xs tabular-nums", t.active ? "text-primary/75" : "text-fg-subtle")}>{t.count}</span>}
        </Link>
      ))}
    </nav>
  );
}

/* ── Tables ────────────────────────────────────────────────── */

export function Table({ children, className, minWidth = "min-w-[640px]" }: { children: ReactNode; className?: string; minWidth?: string }) {
  return (
    // relative: absolutely positioned children (sr-only labels) stay inside the scroll box instead of widening the page.
    <div className={cn("relative overflow-x-auto", className)}>
      <table className={cn("w-full text-left text-sm", minWidth)}>{children}</table>
    </div>
  );
}
export function THead({ children }: { children: ReactNode }) {
  return (
    <thead>
      <tr className="border-b border-line text-xs text-fg-subtle">{children}</tr>
    </thead>
  );
}
export function Th({ children, className, align = "left" }: { children?: ReactNode; className?: string; align?: "left" | "right" }) {
  return <th className={cn("h-10 px-4 font-medium whitespace-nowrap first:pl-5 last:pr-5", align === "right" && "text-right", className)}>{children}</th>;
}
/** Sortable header: a link that sets ?sort=key&dir=asc|desc. */
export function SortTh({ label, sortKey, current, dir, href, align = "left", className }: { label: string; sortKey: string; current?: string; dir?: "asc" | "desc"; href: (key: string, dir: "asc" | "desc") => string; align?: "left" | "right"; className?: string }) {
  const active = current === sortKey;
  const next = active && dir === "asc" ? "desc" : "asc";
  return (
    <th className={cn("h-10 px-4 font-medium whitespace-nowrap first:pl-5 last:pr-5", align === "right" && "text-right", className)} aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : undefined}>
      <Link href={href(sortKey, next)} scroll={false} className={cn("inline-flex items-center gap-1 rounded transition-colors hover:text-fg", active && "text-fg")}>
        {label}
        <span aria-hidden className={cn("text-[0.65rem]", !active && "opacity-0")}>{dir === "desc" && active ? "▼" : "▲"}</span>
      </Link>
    </th>
  );
}
export function TBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-line">{children}</tbody>;
}
export function Tr({ children, className }: { children: ReactNode; className?: string }) {
  return <tr className={cn("transition-colors hover:bg-surface-2", className)}>{children}</tr>;
}
export function Td({ children, className, align = "left" }: { children?: ReactNode; className?: string; align?: "left" | "right" }) {
  return <td className={cn("h-12 px-4 py-2.5 align-middle first:pl-5 last:pr-5", align === "right" && "text-right tabular-nums", className)}>{children}</td>;
}

/** Server-side pagination: previous / next links plus "x–y of n". */
export function Pagination({ page, pageSize, total, href, className }: { page: number; pageSize: number; total: number; href: (page: number) => string; className?: string }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const linkCls = (disabled: boolean) => buttonClass({ variant: "secondary", size: "icon-sm", className: disabled ? "pointer-events-none opacity-40" : undefined });
  return (
    <nav aria-label="Pagination" className={cn("flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-[0.82rem] text-fg-muted", className)}>
      <span className="tabular-nums">
        {from}–{to} of {total}
      </span>
      <div className="flex items-center gap-1.5">
        <Link href={href(page - 1)} className={linkCls(page <= 1)} aria-label="Previous page" aria-disabled={page <= 1} tabIndex={page <= 1 ? -1 : undefined}>
          <ChevronLeft />
        </Link>
        <span className="px-1.5 tabular-nums">
          {page} / {pages}
        </span>
        <Link href={href(page + 1)} className={linkCls(page >= pages)} aria-label="Next page" aria-disabled={page >= pages} tabIndex={page >= pages ? -1 : undefined}>
          <ChevronRight />
        </Link>
      </div>
    </nav>
  );
}

/* ── States ────────────────────────────────────────────────── */

export function EmptyState({ title, description, action, icon, compact = false }: { title: string; description?: string; action?: ReactNode; icon?: ReactNode; compact?: boolean }) {
  return (
    <div className={cn("px-6 text-center", compact ? "py-8" : "py-14")}>
      {icon && <div className="mx-auto mb-3 grid size-10 place-items-center rounded-full bg-surface-2 text-fg-subtle [&_svg]:size-5" aria-hidden>{icon}</div>}
      <p className="text-sm font-medium text-fg">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-sm text-sm text-fg-subtle">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorBox({ title = "Something went wrong", message, children }: { title?: string; message: string; children?: ReactNode }) {
  return (
    <div role="alert" className="flex gap-3 rounded-xl border border-danger/20 bg-danger-soft p-4 text-sm text-danger">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-0.5 text-danger/85">{message}</p>
        {children}
      </div>
    </div>
  );
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "success" | "error" | "warning" }) {
  const Icon = tone === "success" ? CheckCircle2 : tone === "info" ? Info : AlertTriangle;
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 rounded-lg px-3 py-2 text-sm",
        tone === "success" && "bg-success-soft text-success",
        tone === "error" && "bg-danger-soft text-danger",
        tone === "warning" && "bg-warning-soft text-warning",
        tone === "info" && "bg-surface-3/70 text-fg-muted",
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

/** Label/value pair for detail cards. */
export function Meta({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <dt className="text-xs text-fg-subtle">{label}</dt>
      <dd className="mt-0.5 text-sm text-fg">{children}</dd>
    </div>
  );
}
