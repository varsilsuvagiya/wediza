import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { attentionGroups } from "@/lib/workflow";
import { ShellProvider, Sidebar } from "@/components/admin/sidebar";
import { Topbar } from "@/components/admin/topbar";
import { AdminOverlays } from "@/components/admin/overlays";

/**
 * Admin shell: sidebar and top bar persist across navigations; only the page below re-renders.
 *
 * requireAdmin() runs on every request (server-side session check), independent of the proxy's
 * optimistic redirect. Pages must still call requireAdmin() themselves because layouts don't
 * re-run on client navigation between sibling pages.
 *
 * Pages have no route-level loading.tsx on purpose: React holds a Suspense fallback on screen for at
 * least 300ms, so a skeleton made every page take ~350ms even when the server answered in ~100ms.
 * Without one, the current page stays visible (top progress bar + spinner on the clicked link)
 * and the next page appears complete as soon as it's ready. Only heavy editors keep a skeleton.
 */
export default function DashLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AdminOverlays>
      <ShellProvider>
        <Suspense fallback={<SidebarPlaceholder />}>
          <Sidebar />
        </Suspense>
        <div className="flex min-h-dvh flex-col transition-[padding] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] lg:pl-[var(--sb-w)]">
          <Suspense fallback={<TopbarPlaceholder />}>
            <TopbarData />
          </Suspense>
          <Suspense fallback={null}>
            <Gate>{children}</Gate>
          </Suspense>
        </div>
      </ShellProvider>
    </AdminOverlays>
  );
}

async function Gate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

const yourStatuses = attentionGroups.filter((g) => g.owner === "you").flatMap((g) => g.statuses as string[]);

async function TopbarData() {
  const admin = await requireAdmin();
  let attention = 0;
  try {
    [{ n: attention }] = await sql<{ n: number }[]>`
      select count(*)::int as n from weddings where deleted_at is null and status::text = any(${yourStatuses})`;
  } catch {
    // The bell is a convenience; a failed count must not break the shell.
  }
  return <Topbar admin={{ displayName: admin.displayName, email: admin.email }} attention={attention} />;
}

function SidebarPlaceholder() {
  return <aside className="fixed inset-y-0 left-0 hidden w-[var(--sb-w)] border-r border-line bg-surface-2 lg:block" />;
}

function TopbarPlaceholder() {
  return <div className="sticky top-0 z-20 h-14 border-b border-line bg-canvas/85" />;
}
