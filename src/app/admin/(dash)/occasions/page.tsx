import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { listOccasions, occasionsReady } from "@/features/occasions/queries";
import type { OccasionStatus } from "@/lib/occasions";
import { themeKeys } from "@/templates/engine/types";
import { AdminPage, Badge, Card, LinkButton, PageTitle, Table, TBody, Td, Th, THead, Tr, type Tone } from "@/components/admin/ui";
import { MigrationNotice } from "./shared";

export const metadata: Metadata = { title: "Occasions" };

/** Blocking on purpose: fresh admin data per request, no route skeleton (see (dash)/layout.tsx). */
export const instant = false;

const tones: Record<OccasionStatus, Tone> = { draft: "warning", active: "success", archived: "muted" };
const description = "What an invitation is for. Each occasion has its own wording, customer form, designs and packages.";

export default async function OccasionsPage() {
  await requireAdmin();
  if (!(await occasionsReady()))
    return (
      <AdminPage>
        <PageTitle title="Occasions" description={description} />
        <MigrationNotice />
      </AdminPage>
    );

  const [occasions, counts] = await Promise.all([
    listOccasions(),
    sql<{ slug: string; designs: number; packages: number; projects: number }[]>`
      select o.slug,
        (select count(*)::int from templates t where o.slug = any(t.occasions) and t.key = any(${[...themeKeys]}::text[]) and t.deleted_at is null) as designs,
        (select count(*)::int from packages p where o.slug = any(p.occasions) and p.deleted_at is null) as packages,
        (select count(*)::int from weddings w where w.occasion = o.slug and w.deleted_at is null) as projects
      from occasions o`,
  ]);
  const bySlug = new Map(counts.map((c) => [c.slug, c]));

  return (
    <AdminPage>
      <PageTitle
        title="Occasions"
        description={description}
        actions={
          <LinkButton href="/admin/occasions/new">
            <Plus aria-hidden /> New occasion
          </LinkButton>
        }
      />
      <Card>
        <Table>
          <THead>
            <Th>Name</Th>
            <Th>Status</Th>
            <Th align="right">Designs</Th>
            <Th align="right">Packages</Th>
            <Th align="right">Projects</Th>
            <Th />
          </THead>
          <TBody>
            {occasions.map((o) => {
              const c = bySlug.get(o.slug);
              const href = `/admin/occasions/${o.slug}`;
              return (
                <Tr key={o.slug}>
                  <Td>
                    <Link href={href} className="font-medium hover:underline">
                      {o.name.en}
                    </Link>
                    <p className="text-xs text-fg-subtle">{o.slug}</p>
                  </Td>
                  <Td>
                    <Badge tone={tones[o.status]} dot className="capitalize">
                      {o.status}
                    </Badge>
                  </Td>
                  <Td align="right">{c?.designs ?? 0}</Td>
                  <Td align="right">{c?.packages ?? 0}</Td>
                  <Td align="right">{c?.projects ?? 0}</Td>
                  <Td align="right">
                    <LinkButton href={href} variant="secondary" size="sm" aria-label={`Edit ${o.name.en}`}>
                      Edit
                    </LinkButton>
                  </Td>
                </Tr>
              );
            })}
          </TBody>
        </Table>
      </Card>
    </AdminPage>
  );
}
