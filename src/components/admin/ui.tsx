import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/** Page wrapper. `reveal` fades the page in when it replaces a loading skeleton (off for skeletons themselves). */
export function AdminPage({ children, className, reveal = true }: { children: ReactNode; className?: string; reveal?: boolean }) {
  return <main className={cn("px-5 py-8 sm:px-8 xl:px-10", reveal && "wz-fade-in", className)}>{children}</main>;
}

export function PageTitle({ title, description, actions, back }: { title: string; description?: ReactNode; actions?: ReactNode; back?: { href?: string; label: string } }) {
  return (
    <header className="mb-6">
      {back &&
        (back.href ? (
          <Link href={back.href} className="text-sm text-black/50 hover:text-ink">
            ← {back.label}
          </Link>
        ) : (
          // Skeletons: same line, not yet a link (the target needs data that is still loading).
          <span className="text-sm text-black/50">← {back.label}</span>
        ))}
      <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description && <p className="mt-1 text-sm text-black/55">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

export function Card({ title, actions, children, className }: { title?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border border-black/[0.06] bg-white", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-black/[0.06] px-5 py-3.5">
          <h2 className="text-sm font-medium">{title}</h2>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export const inputClass =
  "h-10 w-full rounded-lg border border-black/10 bg-white px-3 text-[0.92rem] outline-none transition-shadow placeholder:text-black/30 focus:border-kumkum focus:ring-2 focus:ring-kumkum/15 aria-[invalid=true]:border-red-400";
export const textareaClass = cn(inputClass, "h-auto min-h-24 py-2");

export function Field({ label, name, error, hint, children }: { label: string; name: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${name}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-black/45">{hint}</p>
      ) : null}
    </div>
  );
}

type Variant = "primary" | "secondary" | "danger" | "ghost";
const variants: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-kumkum-deep",
  secondary: "border border-black/10 bg-white hover:bg-black/[0.03]",
  danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
  ghost: "text-black/60 hover:bg-black/[0.04] hover:text-ink",
};
const base = "inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50";

/** `pending` disables the button and shows a spinner (for server actions / transitions). */
export function Button({ variant = "primary", className, pending = false, disabled, children, ...props }: ComponentProps<"button"> & { variant?: Variant; pending?: boolean }) {
  return (
    <button className={cn(base, variants[variant], className)} disabled={disabled || pending} aria-busy={pending || undefined} {...props}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function LinkButton({ variant = "primary", className, ...props }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={cn(base, variants[variant], className)} {...props} />;
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="px-6 py-14 text-center">
      <p className="font-medium">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-sm text-sm text-black/50">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorBox({ title = "Something went wrong", message }: { title?: string; message: string }) {
  return (
    <div role="alert" className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
      <AlertTriangle className="size-5 shrink-0" aria-hidden />
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-0.5 text-red-700/80">{message}</p>
      </div>
    </div>
  );
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "success" | "error" }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg px-3 py-2 text-sm",
        tone === "success" && "bg-emerald-50 text-emerald-800",
        tone === "error" && "bg-red-50 text-red-700",
        tone === "info" && "bg-black/[0.04] text-black/70",
      )}
    >
      {children}
    </p>
  );
}
