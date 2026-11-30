import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { logout } from "@/features/auth/actions";
import { Sidebar } from "@/components/admin/sidebar";

/**
 * Admin shell. requireAdmin() runs on every request (server-side session check with Supabase),
 * independent of the proxy's optimistic redirect. Pages must still call requireAdmin() themselves
 * because layouts don't re-run on client navigation between sibling pages.
 */
export default function DashLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-dvh">
      <Suspense fallback={<aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-black/[0.06] bg-[#fbfaf8] lg:block" />}>
        <Sidebar
          footer={
            <Suspense fallback={<div className="h-[69px] border-t border-black/[0.06]" />}>
              <AccountFooter />
            </Suspense>
          }
        />
      </Suspense>
      <div className="lg:pl-60">
        <Suspense fallback={<PageSkeleton />}>
          <Gate>{children}</Gate>
        </Suspense>
      </div>
    </div>
  );
}

async function Gate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

async function AccountFooter() {
  const admin = await requireAdmin();
  return (
    <div className="flex items-center gap-3 border-t border-black/[0.06] px-4 py-3">
      <div className="grid size-8 shrink-0 place-items-center rounded-full bg-kumkum/10 text-sm font-medium text-kumkum">
        {admin.displayName.slice(0, 1).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{admin.displayName}</p>
        <p className="truncate text-xs text-black/45">{admin.email}</p>
      </div>
      <form action={logout}>
        <button type="submit" className="grid size-8 place-items-center rounded-lg text-black/50 hover:bg-black/[0.05] hover:text-ink" aria-label="Sign out" title="Sign out">
          <LogOut className="size-4" />
        </button>
      </form>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-5 py-8 sm:px-8">
      <div className="h-8 w-48 rounded bg-black/[0.06]" />
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-black/[0.04]" />
        ))}
      </div>
    </div>
  );
}
