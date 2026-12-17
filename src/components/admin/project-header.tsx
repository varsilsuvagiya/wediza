import type { ReactNode } from "react";
import type { WeddingStatus } from "@/lib/workflow";
import { daysUntil, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/admin/status-badge";
import { LinkTabs, PageTitle } from "@/components/admin/ui";

export type ProjectTab = "overview" | "design" | "previews" | "kankotri" | "site" | "billing";

const tabs: { key: ProjectTab; label: string; path: string }[] = [
  { key: "overview", label: "Overview", path: "" },
  { key: "design", label: "Design", path: "/design" },
  { key: "previews", label: "Previews", path: "/previews" },
  { key: "kankotri", label: "Kankotri", path: "/kankotri" },
  { key: "site", label: "Website", path: "/site" },
  { key: "billing", label: "Billing", path: "/billing" },
];

type HeaderProject = { id: string; code: string; status: WeddingStatus; groom_name: string | null; bride_name: string | null; wedding_date: string | null; customer?: { full_name: string } | null };

/** Shared header for a project and its tabs: couple, code, status, date and the tab bar, identical on every tab. */
export function ProjectHeader({ project, active, note, actions }: { project: HeaderProject; active: ProjectTab; note?: ReactNode; actions?: ReactNode }) {
  const title = project.groom_name && project.bride_name ? `${project.groom_name} & ${project.bride_name}` : project.groom_name || project.bride_name || project.customer?.full_name || project.code;
  const today = new Date().toISOString().slice(0, 10);
  const days = project.wedding_date ? daysUntil(project.wedding_date, today) : null;
  return (
    <div className="mb-6">
      <PageTitle
        title={title}
        back={{ href: "/admin/projects", label: "Projects" }}
        actions={actions}
        description={
          <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-mono text-[0.8rem]">{project.code}</span>
            <StatusBadge status={project.status} />
            {project.wedding_date && (
              <span className="tabular-nums">
                {formatDate(project.wedding_date)}
                {days !== null && days >= 0 && <span className={days <= 7 ? "font-medium text-primary" : undefined}> · {days === 0 ? "today" : `in ${days} day${days === 1 ? "" : "s"}`}</span>}
              </span>
            )}
            {note && <span className="text-fg-subtle">· {note}</span>}
          </span>
        }
      />
      <div className="-mt-2 border-b border-line pb-2">
        <LinkTabs label="Project sections" items={tabs.map((t) => ({ href: `/admin/projects/${project.id}${t.path}`, label: t.label, active: t.key === active }))} />
      </div>
    </div>
  );
}
