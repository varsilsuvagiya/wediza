import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { entityHistory } from "@/features/logs/queries";
import { changePair, logsHref } from "@/features/logs/filters";
import { Card } from "@/components/admin/ui";

const fmt = (v: unknown) => (v == null || v === "" ? "—" : typeof v === "string" ? v : JSON.stringify(v));

/** "Who changed what, when" for one or more records (server component; requireAdmin() is inside the query). */
export async function EntityHistory({ title = "Change history", targets }: { title?: string; targets: { type: string; ids: string[] }[] }) {
  // A logging problem (table missing, DB hiccup) must never break the record page itself.
  const rows = await entityHistory(targets).catch((e: unknown) => {
    unstable_rethrow(e); // keep requireAdmin()'s redirect working
    return null;
  });
  const first = targets.find((t) => t.ids.length);
  return (
    <Card title={title} actions={first ? <Link href={logsHref({ entityType: first.type, entityId: first.ids[0] })} className="text-sm text-kumkum hover:underline">All logs</Link> : undefined}>
      {rows === null ? (
        <p className="p-5 text-sm text-black/50">History is unavailable right now.</p>
      ) : rows.length === 0 ? (
        <p className="p-5 text-sm text-black/50">No changes recorded yet.</p>
      ) : (
        <ol className="max-h-[32rem] divide-y divide-black/[0.05] overflow-y-auto text-sm">
          {rows.map((r) => {
            const changes = r.meta && typeof r.meta.changes === "object" && r.meta.changes ? (r.meta.changes as Record<string, [unknown, unknown]>) : null;
            return (
              <li key={`${r.source}-${r.id}`} className="px-5 py-2.5">
                <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                  {r.source === "log" ? (
                    <Link href={logsHref({ log: r.id })} className="font-mono text-[0.8rem] hover:underline">{r.event}</Link>
                  ) : (
                    <span className="font-mono text-[0.8rem]">{r.event}</span>
                  )}
                  <span className="text-xs text-black/45">{new Date(r.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}</span>
                </p>
                <p className="text-xs text-black/55">by {r.actor_name ?? r.actor_type}</p>
                {changes && Object.keys(changes).length > 0 && (
                  <ul className="mt-1 space-y-0.5 text-xs">
                    {Object.entries(changes).map(([k, v]) => { const [b, a] = changePair(v); return (
                      <li key={k} className="break-all"><span className="font-mono text-black/60">{k}</span>: <span className="text-red-700/80 line-through decoration-red-300">{fmt(b)}</span> → <span className="text-emerald-800">{fmt(a)}</span></li>
                    ); })}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );
}
