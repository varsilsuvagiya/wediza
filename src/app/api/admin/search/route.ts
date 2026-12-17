import { NextResponse, type NextRequest } from "next/server";
import { getAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

/**
 * Quick-find for the Studio command palette (Ctrl/⌘ K): projects and customers matching ?q=.
 * A GET route rather than a server action so typing doesn't write a log entry per keystroke.
 */
export async function GET(request: NextRequest) {
  if (!(await getAdmin())) return json({ error: "unauthorized" }, 401);
  const term = (request.nextUrl.searchParams.get("q") ?? "").replace(/[%_\\]/g, " ").trim().slice(0, 60);
  if (term.length < 2) return json({ projects: [], customers: [] });
  const like = `%${term}%`;
  const [projects, customers] = await Promise.all([
    sql<{ id: string; code: string; groom_name: string | null; bride_name: string | null; status: string; wedding_date: string | null }[]>`
      select id, code, groom_name, bride_name, status::text as status, wedding_date
        from weddings
       where deleted_at is null
         and (code ilike ${like} or bride_name ilike ${like} or groom_name ilike ${like} or city ilike ${like})
       order by wedding_date desc nulls last
       limit 6`,
    sql<{ id: string; full_name: string; phone: string | null; city: string | null }[]>`
      select id, full_name, phone, city
        from customers
       where deleted_at is null and (full_name ilike ${like} or phone ilike ${like} or email ilike ${like})
       order by created_at desc
       limit 6`,
  ]);
  return json({ projects, customers });
}
