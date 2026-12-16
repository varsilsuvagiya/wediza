import "server-only";
import { sql } from "@/lib/db/sql";
import { listObjects, listObjectsDetailed, removeObjects } from "@/lib/storage";

/**
 * Retention of customer originals: kept while the project is active and for 12 months after the wedding date. After that they
 * are LISTED for an admin, who approves each deletion; nothing is ever deleted on a timer. A verified customer request can
 * delete earlier. Deleting removes the private originals (photos, music, video); published display copies are a separate
 * switch (unpublish) and the generated PDFs are kept.
 */
export const RETENTION_MONTHS = 12;

export type RetentionRow = { id: string; code: string; groom: string | null; bride: string | null; weddingDate: string | null; dueSince: string; files: number; bytes: number };

/** Projects past the retention period that still hold originals. */
export async function retentionQueue(now = new Date()): Promise<RetentionRow[]> {
  const rows = await sql<{ id: string; code: string; groom_name: string | null; bride_name: string | null; wedding_date: string | null; due: string; files: number; bytes: string }[]>`
    select w.id, w.code, w.groom_name, w.bride_name, w.wedding_date::text as wedding_date,
      (coalesce(w.wedding_date, w.created_at::date) + make_interval(months => ${RETENTION_MONTHS}))::text as due,
      count(u.id)::int as files, coalesce(sum(u.bytes), 0)::text as bytes
    from weddings w
    join uploads u on u.bucket = 'customer-private'
      and (u.wedding_id = w.id or u.inquiry_form_id in (select f.id from inquiry_forms f where f.wedding_id = w.id))
    where coalesce(w.wedding_date, w.created_at::date) + make_interval(months => ${RETENTION_MONTHS}) < ${now.toISOString().slice(0, 10)}::date
    group by w.id
    order by 6`;
  return rows.map((r) => ({ id: r.id, code: r.code, groom: r.groom_name, bride: r.bride_name, weddingDate: r.wedding_date, dueSince: r.due, files: r.files, bytes: Number(r.bytes) }));
}

export type DeleteResult = { files: number; bytes: number };

/**
 * Delete a project's private originals: the files of its uploads, plus its music and video. Objects first, rows second: if
 * storage fails nothing is changed and the error is thrown; a leftover row without an object is harmless, an object without a
 * row would be a hidden copy of customer data.
 */
export async function deleteCustomerMedia(weddingId: string): Promise<DeleteResult> {
  const ups = await sql<{ id: string; path: string; bytes: number }[]>`
    select id, path, bytes from uploads
    where bucket = 'customer-private' and (wedding_id = ${weddingId} or inquiry_form_id in (select f.id from inquiry_forms f where f.wedding_id = ${weddingId}))`;
  const paths = new Set(ups.map((u) => u.path));
  for (const p of await listObjects("customer-private", `w/${weddingId}/`)) paths.add(p); // music
  for (const p of await listObjects("customer-private", `media/${weddingId}/`)) paths.add(p); // video
  await removeObjects("customer-private", [...paths]);
  if (ups.length) await sql`delete from uploads where id = any(${ups.map((u) => u.id)}::uuid[])`;
  return { files: paths.size, bytes: ups.reduce((n, u) => n + Number(u.bytes), 0) };
}

/** Uploads that were started and never completed leave a staging object; remove those older than a day (the bucket also has a lifecycle rule). */
export async function purgeStaging(now = new Date(), maxAgeMs = 24 * 3600_000): Promise<number> {
  const old = (await listObjectsDetailed("staging", "")).filter((o) => now.getTime() - o.lastModified.getTime() > maxAgeMs).map((o) => o.path);
  await removeObjects("staging", old);
  return old.length;
}
