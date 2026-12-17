import type { Metadata } from "next";
import { Ban, ShieldAlert, ShieldCheck, ShieldOff, UserCheck } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getSecurityOverview, type Severity } from "@/features/security/queries";
import { AdminPage, Badge, Card, EmptyState, ErrorBox, LinkTabs, Notice, PageTitle, Pagination, Table, TBody, Td, Th, THead, Tr, type Tone } from "@/components/admin/ui";
import { AllowIpForm, BlockIpForm, GuardSettingsForm, RemoveAllowButton, ReviewButtons, UnblockButton } from "./security-forms";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Security" };

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;

const PAGE = 50;
const sevTone: Record<Severity, Tone> = { high: "danger", medium: "warning", low: "info", info: "muted" };
const filterLabels = { threats: "Medium + high", all: "All", high: "High", medium: "Medium", low: "Low", info: "Info" } as const;
type Filter = keyof typeof filterLabels;

const ist = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default async function SecurityPage({ searchParams }: PageProps<"/admin/security">) {
  const admin = await requireAdmin();
  const canEdit = admin.role === "owner";
  const sp = await searchParams;
  const f = String(sp.sev ?? "threats");
  const filter: Filter = f in filterLabels ? (f as Filter) : "threats";
  const page = Math.max(1, Number(sp.page) || 1);
  const result = await getSecurityOverview({ severity: filter === "all" ? undefined : (filter as Severity | "threats"), page, pageSize: PAGE });
  const qs = (o: { sev?: Filter; page?: number }) => {
    const p = new URLSearchParams();
    const sev = o.sev ?? filter;
    if (sev !== "threats") p.set("sev", sev);
    if (o.page && o.page > 1) p.set("page", String(o.page));
    const s = p.toString();
    return `/admin/security${s ? `?${s}` : ""}`;
  };

  if (!result.ok) {
    return (
      <AdminPage>
        <PageTitle title="Security" />
        {result.missing ? (
          <Card>
            <EmptyState
              icon={<ShieldOff />}
              title="Protection tables are not installed on this database"
              description="Apply migration 20261211000001_security_step3.sql (staging first) to turn on scraper protection and this page."
            />
          </Card>
        ) : (
          <ErrorBox title="Couldn't load security data" message={result.error} />
        )}
      </AdminPage>
    );
  }

  const { settings, counts, blocks, allow, events, eventsTotal } = result.data;
  const on = settings?.guard_enabled ?? false;

  return (
    <AdminPage>
      <PageTitle title="Security" description="Scraper protection for designs, wedding sites and previews. Changes are owner-only and recorded in the logs." />

      {!canEdit && (
        <div className="mb-5">
          <Notice>You can view this page. Only the owner can block addresses or change settings.</Notice>
        </div>
      )}

      {/* Status strip */}
      <section aria-label="Status" className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-4">
        <div className="bg-surface px-5 py-4">
          <p className="flex items-center gap-2 text-[0.82rem] text-fg-subtle">
            {on ? <ShieldCheck className="size-4 text-success" aria-hidden /> : <ShieldOff className="size-4 text-danger" aria-hidden />}
            Protection
          </p>
          <p className={cn("mt-1 text-xl font-semibold tracking-tight", on ? "text-success" : "text-danger")}>{on ? "On" : "Off"}</p>
        </div>
        <div className="bg-surface px-5 py-4">
          <p className="flex items-center gap-2 text-[0.82rem] text-fg-subtle">
            <ShieldAlert className="size-4" aria-hidden />
            Detections, 24 h
          </p>
          <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums">{counts.high + counts.medium + counts.low}</p>
          <p className="mt-0.5 text-xs text-fg-subtle">
            {counts.high} high · {counts.medium} medium · {counts.low} low
          </p>
        </div>
        <div className="bg-surface px-5 py-4">
          <p className="flex items-center gap-2 text-[0.82rem] text-fg-subtle">
            <Ban className="size-4" aria-hidden />
            Active blocks
          </p>
          <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums">{blocks.length}</p>
          <p className="mt-0.5 text-xs text-fg-subtle">{counts.blocks_today} new in 24 h</p>
        </div>
        <div className="bg-surface px-5 py-4">
          <p className="flex items-center gap-2 text-[0.82rem] text-fg-subtle">
            <UserCheck className="size-4" aria-hidden />
            Allow list
          </p>
          <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums">{allow.length}</p>
          <p className="mt-0.5 text-xs text-fg-subtle">Never throttled or blocked</p>
        </div>
      </section>

      <div className="space-y-6">
        {/* Events */}
        <Card title="Recent events" icon={<ShieldAlert />}>
          <div className="border-b border-line px-5 py-2.5">
            <LinkTabs label="Filter events by severity" items={(Object.keys(filterLabels) as Filter[]).map((k) => ({ href: qs({ sev: k }), label: filterLabels[k], active: k === filter }))} />
          </div>
          {events.length === 0 ? (
            <EmptyState compact icon={<ShieldCheck />} title="No events" description={filter === "threats" ? "No medium or high detections on record." : "Nothing matches this filter."} />
          ) : (
            <>
              <Table minWidth="min-w-[900px]">
                <THead>
                  <Th>Time (IST)</Th>
                  <Th>Severity</Th>
                  <Th>Event</Th>
                  <Th>Address</Th>
                  <Th>Where</Th>
                  <Th align="right">Score</Th>
                  {canEdit && <Th align="right"><span className="sr-only">Review</span></Th>}
                </THead>
                <TBody>
                  {events.map((e) => (
                    <Tr key={e.id} className={cn(e.false_positive && "opacity-60")}>
                      <Td className="whitespace-nowrap text-fg-muted tabular-nums">{ist(e.created_at)}</Td>
                      <Td>
                        <Badge tone={sevTone[e.severity]} dot className="capitalize">
                          {e.severity}
                        </Badge>
                      </Td>
                      <Td className="max-w-80">
                        <p className="truncate font-medium">{e.type.replace(/_/g, " ")}</p>
                        {(e.reason || e.action) && (
                          <p className="truncate text-xs text-fg-subtle">
                            {[e.reason, e.action].filter(Boolean).join(" · ")}
                            {e.false_positive && " · false positive"}
                          </p>
                        )}
                      </Td>
                      <Td className="font-mono text-[0.8rem] text-fg-muted">{e.ip ?? "—"}</Td>
                      <Td className="max-w-56 truncate text-fg-muted">{e.design_key ?? e.endpoint ?? "—"}</Td>
                      <Td align="right">{e.score ?? "—"}</Td>
                      {canEdit && (
                        <Td align="right">
                          {e.type !== "admin_action" && <ReviewButtons id={e.id} ip={e.ip} falsePositive={e.false_positive} />}
                        </Td>
                      )}
                    </Tr>
                  ))}
                </TBody>
              </Table>
              <Pagination page={page} pageSize={PAGE} total={eventsTotal} href={(n) => qs({ page: n })} />
            </>
          )}
        </Card>

        <div className="grid gap-6 xl:grid-cols-2">
          {/* Blocks */}
          <Card title="Blocked addresses" icon={<Ban />}>
            {blocks.length === 0 ? (
              <EmptyState compact title="No active blocks" />
            ) : (
              <ul className="divide-y divide-line">
                {blocks.map((b) => (
                  <li key={b.id} className="flex items-center gap-3 px-5 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2">
                        <span className="font-mono text-sm">{b.ip}</span>
                        <Badge tone={b.source === "auto" ? "warning" : "neutral"}>{b.source === "auto" ? `Auto${b.score ? ` · ${b.score}` : ""}` : "Manual"}</Badge>
                      </p>
                      <p className="mt-0.5 truncate text-xs text-fg-subtle">
                        {b.reason} · since {ist(b.created_at)} · {b.expires_at ? `until ${ist(b.expires_at)}` : "until lifted"}
                      </p>
                    </div>
                    {canEdit && <UnblockButton id={b.id} ip={b.ip} />}
                  </li>
                ))}
              </ul>
            )}
            {canEdit && (
              <div className="border-t border-line">
                <p className="px-5 pt-4 text-[0.82rem] font-medium text-fg-muted">Block an address</p>
                <BlockIpForm />
              </div>
            )}
          </Card>

          {/* Allow list */}
          <Card title="Allow list" icon={<UserCheck />}>
            {allow.length === 0 ? (
              <EmptyState compact title="No allowed addresses" description="Add your studio or home IP so you are never throttled while working." />
            ) : (
              <ul className="divide-y divide-line">
                {allow.map((a) => (
                  <li key={a.ip} className="flex items-center gap-3 px-5 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-sm">{a.ip}</p>
                      <p className="truncate text-xs text-fg-subtle">
                        {a.note ?? "No note"} · added {ist(a.created_at)}
                      </p>
                    </div>
                    {canEdit && <RemoveAllowButton ip={a.ip} />}
                  </li>
                ))}
              </ul>
            )}
            {canEdit && <AllowIpForm />}
          </Card>
        </div>

        {/* Settings */}
        {settings && (
          <Card title="Protection settings" actions={<span className="text-xs text-fg-subtle">Updated {ist(settings.updated_at)}</span>}>
            <GuardSettingsForm settings={settings} canEdit={canEdit} />
          </Card>
        )}
      </div>
    </AdminPage>
  );
}
