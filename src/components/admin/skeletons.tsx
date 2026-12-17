import { AdminPage, PageTitle } from "@/components/admin/ui";
import {
  LoadingLabel,
  Skeleton,
  SkeletonCard,
  SkeletonField,
  SkeletonPageTitle,
  SkeletonStatRow,
  SkeletonTable,
  SkeletonTabs,
  SkeletonText,
} from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Page-level skeletons for admin loading.tsx files, composed only from the primitives in
 * components/ui/skeleton. Static titles render as the real <PageTitle> so the page header
 * doesn't change when data arrives; data regions are skeletons with the same box sizes.
 */

type Title = { title?: string; description?: string; back?: { href?: string; label: string }; backLabel?: string; actions?: number };

function Header({ title, description, back, backLabel, actions = 0 }: Title) {
  if (backLabel) back = { label: backLabel };
  if (title) {
    return (
      <PageTitle
        title={title}
        description={description}
        back={back}
        actions={actions ? <div className="flex gap-2">{Array.from({ length: actions }).map((_, i) => <Skeleton key={i} className="h-9 w-28 rounded-lg" />)}</div> : undefined}
      />
    );
  }
  return <SkeletonPageTitle back={!!back} description={!!description} actions={actions} />;
}

/** List pages: header, optional stat row, optional tabs/search, table. */
export function ListPageSkeleton({
  stats = 0,
  tabs = 0,
  search = false,
  rows = 10,
  cols = 5,
  twoLine = true,
  ...title
}: Title & { stats?: number; tabs?: number; search?: boolean; rows?: number; cols?: number; twoLine?: boolean }) {
  return (
    <AdminPage reveal={false}>
      <LoadingLabel />
      <Header {...title} />
      {stats > 0 && <SkeletonStatRow count={stats} className="mb-6" />}
      {(tabs > 0 || search) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {tabs > 0 ? <SkeletonTabs count={tabs} /> : <span />}
          {search && <Skeleton className="h-10 w-full max-w-xs rounded-lg" />}
        </div>
      )}
      <SkeletonTable rows={rows} cols={cols} twoLine={twoLine} />
    </AdminPage>
  );
}

/** Two-column detail pages: header, main column of cards, side column of cards. */
export function DetailPageSkeleton({
  grid = "lg:grid-cols-[1fr_340px]",
  main = [3, 6],
  aside = [3, 4],
  stats = 0,
  ...title
}: Title & { grid?: string; main?: number[]; aside?: number[]; stats?: number }) {
  return (
    <AdminPage reveal={false}>
      <LoadingLabel />
      <Header {...title} />
      {stats > 0 && <SkeletonStatRow count={stats} className={cn("mb-6", stats === 5 && "sm:grid-cols-5")} />}
      <div className={cn("grid gap-6", grid)}>
        <div className="space-y-6">{main.map((lines, i) => <CardLines key={i} lines={lines} />)}</div>
        <div className="space-y-6">{aside.map((lines, i) => <CardLines key={i} lines={lines} />)}</div>
      </div>
    </AdminPage>
  );
}

/** Single-column page of cards (packages, design, kankotri, previews, template detail). */
export function StackPageSkeleton({ cards = [4, 6], ...title }: Title & { cards?: number[] }) {
  return (
    <AdminPage reveal={false}>
      <LoadingLabel />
      <Header {...title} />
      <div className="space-y-6">{cards.map((lines, i) => <CardLines key={i} lines={lines} />)}</div>
    </AdminPage>
  );
}

/** Form pages: header and a card of fields. */
export function FormPageSkeleton({ fields = 6, cards = 1, ...title }: Title & { fields?: number; cards?: number }) {
  return (
    <AdminPage reveal={false}>
      <LoadingLabel />
      <Header {...title} />
      <div className="space-y-6">
        {Array.from({ length: cards }).map((_, c) => (
          <SkeletonCard key={c} title={cards > 1}>
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              {Array.from({ length: fields }).map((_, i) => (
                <SkeletonField key={i} tall={i === fields - 1 && fields > 3} className={i === fields - 1 && fields > 3 ? "sm:col-span-2" : undefined} />
              ))}
            </div>
            <div className="flex justify-end px-5 pb-5">
              <Skeleton className="h-10 w-32 rounded-lg" />
            </div>
          </SkeletonCard>
        ))}
      </div>
    </AdminPage>
  );
}

/** Grid of preview cards (templates). */
export function CardGridSkeleton({ count = 6, ...title }: Title & { count?: number }) {
  return (
    <AdminPage reveal={false}>
      <LoadingLabel />
      <Header {...title} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} aria-hidden className="overflow-hidden rounded-xl border border-line bg-surface">
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="space-y-1 p-4">
              <SkeletonText width="w-32" size="base" />
              <SkeletonText width="w-48" size="xs" />
            </div>
          </div>
        ))}
      </div>
    </AdminPage>
  );
}

/** Calendar month grid. */
export function CalendarSkeleton({ title }: { title: string }) {
  return (
    <AdminPage reveal={false}>
      <LoadingLabel />
      <Header title={title} actions={2} />
      <div aria-hidden className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="grid grid-cols-7 border-b border-line">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="px-2 py-2"><SkeletonText size="xs" width="w-8" /></div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {Array.from({ length: 35 }).map((_, i) => (
            <div key={i} className="min-h-24 border-b border-r border-line p-2"><SkeletonText size="xs" width="w-4" /></div>
          ))}
        </div>
      </div>
    </AdminPage>
  );
}

/** Body of the overview page below the greeting (used as its Suspense fallback and in loading.tsx). */
export function DashboardBodySkeleton() {
  return (
    <>
      <LoadingLabel>Loading dashboard…</LoadingLabel>
      <section className="mt-8" aria-hidden>
        <h2 className="text-sm font-medium text-fg-muted">Needs attention</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-8 w-6" />
              </div>
              <SkeletonText width="w-36" className="mt-3" />
            </div>
          ))}
        </div>
      </section>
      <section className="mt-8" aria-hidden>
        <h2 className="text-sm font-medium text-fg-muted">At a glance</h2>
        <SkeletonStatRow count={8} className="mt-3 lg:grid-cols-4" />
      </section>
      <div aria-hidden className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <SkeletonCard>
          <div className="divide-y divide-line">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-3">
                <Skeleton className="h-10 w-14" />
                <div className="flex-1"><SkeletonText width="w-40" /><SkeletonText size="xs" width="w-56" /></div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        </SkeletonCard>
        <SkeletonCard />
      </div>
    </>
  );
}

export function DashboardSkeleton() {
  return (
    <main className="w-full px-5 py-8 sm:px-8 xl:px-10">
      <header aria-hidden>
        <SkeletonText width="w-28" />
        <SkeletonText size="2xl" width="w-72" className="mt-1" />
      </header>
      <DashboardBodySkeleton />
    </main>
  );
}

function CardLines({ lines }: { lines: number }) {
  return (
    <SkeletonCard>
      <div className="space-y-3 p-5">
        {Array.from({ length: lines }).map((_, i) => (
          <SkeletonText key={i} width={["w-3/4", "w-1/2", "w-2/3", "w-5/6"][i % 4]} />
        ))}
      </div>
    </SkeletonCard>
  );
}

const projectTabs = [
  { key: "overview", label: "Overview" },
  { key: "design", label: "Design" },
  { key: "previews", label: "Previews" },
  { key: "kankotri", label: "Kankotri" },
  { key: "site", label: "Website" },
  { key: "billing", label: "Billing" },
] as const;
type ProjectTabKey = (typeof projectTabs)[number]["key"];

/**
 * Stand-in for <ProjectHeader>: same back link, title height, meta line and tab bar (real labels,
 * active tab highlighted), so the header doesn't change shape when the page arrives.
 */
export function ProjectHeaderSkeleton({ active }: { active: ProjectTabKey }) {
  return (
    <div className="mb-6" aria-hidden>
      <PageTitle
        back={{ label: "Projects" }}
        title={<span className="wz-skeleton block h-7 w-64 rounded-md" />}
        description={
          <span className="inline-flex items-center gap-2 align-middle">
            <span className="wz-skeleton inline-block h-3.5 w-20 rounded" />
            <span className="wz-skeleton inline-block h-5.5 w-24 rounded-full" />
            <span className="wz-skeleton inline-block h-3.5 w-28 rounded" />
          </span>
        }
      />
      <div className="-mt-2 border-b border-line pb-2">
        <div className="-mx-1 flex gap-1 overflow-x-hidden px-1 pb-px">
          {projectTabs.map((t) => (
            <span key={t.key} className={cn("inline-flex h-8 shrink-0 items-center rounded-lg px-3 text-[0.85rem]", t.key === active ? "bg-primary-soft font-medium text-primary" : "text-fg-muted")}>
              {t.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Heavy project editors (design, kankotri, website): project header, editor cards, optional side preview. */
export function ProjectEditorSkeleton({ active, cards = [3, 4, 4], preview = true }: { active: ProjectTabKey; cards?: number[]; preview?: boolean }) {
  return (
    <AdminPage reveal={false}>
      <LoadingLabel />
      <ProjectHeaderSkeleton active={active} />
      <div className={cn("grid gap-6", preview && "lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]")}>
        <div className="space-y-5">
          <Skeleton className="h-9 w-80 rounded-lg" />
          {cards.map((lines, i) => (
            <SkeletonCard key={i}>
              <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: lines }).map((_, j) => (
                  <SkeletonField key={j} />
                ))}
              </div>
            </SkeletonCard>
          ))}
        </div>
        {preview && (
          <div className="hidden lg:block">
            <SkeletonText width="w-20" size="base" />
            <Skeleton className="mx-auto mt-4 aspect-[9/19] w-full max-w-[360px] rounded-[2rem]" />
          </div>
        )}
      </div>
    </AdminPage>
  );
}
