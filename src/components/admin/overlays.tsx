"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactElement, type ReactNode } from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog } from "@base-ui/react/dialog";
import { Toast } from "@base-ui/react/toast";
import { Tooltip } from "@base-ui/react/tooltip";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { Button, inputClass } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

/* ── Toasts ────────────────────────────────────────────────── */

const toastManager = Toast.createToastManager();

type ToastType = "success" | "error" | "info";
/** Show a short confirmation. Callable from any client code (event handlers, after a server action). */
export function toast(title: string, opts: { type?: ToastType; description?: string } = {}) {
  toastManager.add({ title, description: opts.description, type: opts.type ?? "success", priority: opts.type === "error" ? "high" : "low" });
}

function ToastList() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((t) => {
    const Icon = t.type === "error" ? AlertTriangle : t.type === "info" ? Info : CheckCircle2;
    return (
      <Toast.Root
        key={t.id}
        toast={t}
        className={cn(
          "absolute right-0 bottom-0 w-full origin-bottom rounded-xl border border-line bg-surface shadow-[0_8px_24px_-8px_rgb(40_20_10/0.18),0_2px_6px_-2px_rgb(40_20_10/0.08)]",
          "[--gap:0.6rem] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1))]",
          "z-[calc(1000-var(--toast-index))] [transform:translateY(calc(var(--toast-index)*-0.5rem))_scale(calc(1-var(--toast-index)*0.04))]",
          "data-expanded:[transform:translateY(var(--offset-y))] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          "data-starting-style:[transform:translateY(120%)] data-ending-style:opacity-0 data-limited:opacity-0",
        )}
      >
        <Toast.Content className="flex items-start gap-3 p-3.5 pr-10 data-behind:opacity-0 data-expanded:opacity-100 transition-opacity">
          <Icon className={cn("mt-0.5 size-4 shrink-0", t.type === "error" ? "text-danger" : t.type === "info" ? "text-info" : "text-success")} aria-hidden />
          <div className="min-w-0">
            <Toast.Title className="text-sm font-medium text-fg" />
            <Toast.Description className="mt-0.5 text-[0.82rem] text-fg-muted" />
          </div>
          <Toast.Close className="absolute top-2.5 right-2.5 grid size-6 place-items-center rounded-md text-fg-subtle hover:bg-surface-2 hover:text-fg" aria-label="Dismiss">
            <X className="size-3.5" />
          </Toast.Close>
        </Toast.Content>
      </Toast.Root>
    );
  });
}

/* ── Confirm dialog (replaces window.confirm) ───────────────── */

type ConfirmOptions = {
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  /** Ask the admin to type this exact text before the confirm button enables (for irreversible actions). */
  requireText?: string;
};
type Pending = ConfirmOptions & { resolve: (ok: boolean) => void };

const ConfirmContext = createContext<((o: ConfirmOptions) => Promise<boolean>) | null>(null);

/** `const confirm = useConfirm(); if (!(await confirm({ title: "Delete?" }))) return;` */
export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useConfirm must be used inside <AdminOverlays>");
  return ctx;
}

function ConfirmHost({ pending, onDone }: { pending: Pending | null; onDone: (ok: boolean) => void }) {
  const [typed, setTyped] = useState("");
  // Keep the last options while the dialog animates out, so its content doesn't blank mid-fade.
  const [last, setLast] = useState<Pending | null>(null);
  if (pending && pending !== last) setLast(pending);
  const o = pending ?? last;
  const ok = !o?.requireText || typed.trim() === o.requireText;
  return (
    <AlertDialog.Root
      open={!!pending}
      onOpenChange={(open) => {
        if (!open) onDone(false);
      }}
      onOpenChangeComplete={(open) => {
        if (!open) setTyped("");
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="wz-fade fixed inset-0 z-50 bg-fg/25 backdrop-blur-[1px]" />
        <AlertDialog.Popup className="wz-pop fixed top-1/2 left-1/2 z-50 w-[26rem] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-line bg-surface p-5 shadow-[0_24px_48px_-12px_rgb(40_20_10/0.25)]">
          {o && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (ok) onDone(true);
              }}
            >
              <div className="flex gap-3">
                {o.tone !== "primary" && (
                  <div className="grid size-9 shrink-0 place-items-center rounded-full bg-danger-soft text-danger" aria-hidden>
                    <AlertTriangle className="size-4" />
                  </div>
                )}
                <div className="min-w-0 pt-0.5">
                  <AlertDialog.Title className="text-[0.95rem] font-semibold text-fg">{o.title}</AlertDialog.Title>
                  {o.description && <AlertDialog.Description className="mt-1.5 text-sm text-fg-muted">{o.description}</AlertDialog.Description>}
                </div>
              </div>
              {o.requireText && (
                <label className="mt-4 block text-[0.82rem] text-fg-muted">
                  Type <span className="font-mono font-medium text-fg">{o.requireText}</span> to confirm
                  <input autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} className={cn(inputClass, "mt-1.5 font-mono")} autoComplete="off" spellCheck={false} />
                </label>
              )}
              <div className="mt-5 flex justify-end gap-2">
                <AlertDialog.Close render={<Button variant="secondary" type="button" />}>{o.cancelLabel ?? "Cancel"}</AlertDialog.Close>
                <Button type="submit" variant={o.tone === "primary" ? "primary" : "danger"} disabled={!ok} className={o.tone !== "primary" ? "border-transparent bg-danger text-white hover:bg-danger/90" : undefined}>
                  {o.confirmLabel ?? "Confirm"}
                </Button>
              </div>
            </form>
          )}
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

/* ── Dialog / drawer (general purpose) ──────────────────────── */

export function Modal({ open, onOpenChange, title, description, children, side, className }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: ReactNode; children: ReactNode; side?: "right"; className?: string }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="wz-fade fixed inset-0 z-50 bg-fg/25 backdrop-blur-[1px]" />
        <Dialog.Popup
          className={cn(
            "fixed z-50 border border-line bg-surface shadow-[0_24px_48px_-12px_rgb(40_20_10/0.25)]",
            side === "right"
              ? "wz-drawer wz-drawer-right inset-y-0 right-0 flex w-[30rem] max-w-full flex-col"
              : "wz-pop top-1/2 left-1/2 w-[32rem] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl",
            className,
          )}
        >
          <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <Dialog.Title className="text-[0.95rem] font-semibold text-fg">{title}</Dialog.Title>
              {description && <Dialog.Description className="mt-1 text-sm text-fg-muted">{description}</Dialog.Description>}
            </div>
            <Dialog.Close className="-mr-1.5 grid size-8 place-items-center rounded-lg text-fg-subtle hover:bg-surface-2 hover:text-fg" aria-label="Close">
              <X className="size-4" />
            </Dialog.Close>
          </div>
          <div className={cn("p-5", side === "right" && "flex-1 overflow-y-auto")}>{children}</div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* ── Tooltip ───────────────────────────────────────────────── */

/** Hover/focus label. `children` must be a single focusable element. Not shown on touch devices. */
export function Tip({ label, children, side = "top", disabled = false }: { label: string; children: ReactElement; side?: "top" | "right" | "bottom" | "left"; disabled?: boolean }) {
  if (disabled) return children;
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={children} />
      <Tooltip.Portal>
        <Tooltip.Positioner side={side} sideOffset={8} className="z-50">
          <Tooltip.Popup className="wz-pop rounded-md bg-fg px-2 py-1 text-xs font-medium text-surface shadow-md">{label}</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

/* ── Provider: mount once in the admin layout ───────────────── */

export function AdminOverlays({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const current = useRef<Pending | null>(null);
  const confirm = useCallback(
    (o: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        current.current?.resolve(false);
        const p = { ...o, resolve };
        current.current = p;
        setPending(p);
      }),
    [],
  );
  const done = useCallback((ok: boolean) => {
    current.current?.resolve(ok);
    current.current = null;
    setPending(null);
  }, []);

  return (
    <ConfirmContext value={confirm}>
      <Tooltip.Provider delay={350} closeDelay={0}>
        <Toast.Provider toastManager={toastManager} timeout={4000} limit={3}>
          {children}
          <ConfirmHost pending={pending} onDone={done} />
          <Toast.Portal>
            <Toast.Viewport className="fixed right-4 bottom-4 z-[60] w-[calc(100vw-2rem)] sm:w-[22rem]">
              <ToastList />
            </Toast.Viewport>
          </Toast.Portal>
        </Toast.Provider>
      </Tooltip.Provider>
    </ConfirmContext>
  );
}
