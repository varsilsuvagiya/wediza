import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { signedUrls } from "@/lib/storage";

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const uuid = z.string().uuid();

/**
 * Fresh short-lived links for the customer photos (and music) shown on an admin page that stays open.
 *   ?wedding=<id>  everything of a project, including its inquiry forms' photos
 *   ?form=<id>     the photos of one inquiry form
 */
export async function GET(request: NextRequest) {
  if (!(await getAdmin())) return json({ error: "unauthorized" }, 401);
  const wedding = request.nextUrl.searchParams.get("wedding");
  const form = request.nextUrl.searchParams.get("form");
  let paths: string[];
  if (wedding && uuid.safeParse(wedding).success) {
    const rows = await sql<{ path: string }[]>`
      select path from uploads
      where bucket = 'customer-private' and (wedding_id = ${wedding} or inquiry_form_id in (select id from inquiry_forms where wedding_id = ${wedding}))`;
    const [w] = await sql<{ music: string | null }[]>`select content #>> '{site,music_path}' as music from weddings where id = ${wedding}`;
    paths = [...rows.map((r) => r.path), ...(w?.music ? [w.music] : [])];
  } else if (form && uuid.safeParse(form).success) {
    paths = (await sql<{ path: string }[]>`select path from uploads where bucket = 'customer-private' and inquiry_form_id = ${form}`).map((r) => r.path);
  } else {
    return json({ error: "bad_request" }, 400);
  }
  const urls = await signedUrls("customer-private", [...new Set(paths)].slice(0, 400), 300);
  return json({ urls: [...urls.values()] });
}
