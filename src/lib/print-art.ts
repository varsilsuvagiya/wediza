import "server-only";
import path from "node:path";
import { sign, verify } from "@/lib/tokens";

/**
 * Print-grade Kankotri artwork lives outside public/ (private-assets/kankotri/<design>/<file>.webp) and is
 * served only by /api/art to a signed-in admin or to the PDF renderer, which presents a short-lived signed
 * token in a request header. The old URLs (/templates/<design>/kankotri/<file>) are rewritten to that route,
 * so no template code changed.
 */
export const ART_ROOT = path.join(process.cwd(), "private-assets", "kankotri");
export const ART_HEADER = "x-wediza-print";

const DESIGN = /^[a-z]{2,30}$/;
const FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/;

/** Absolute path of an art file, or null for anything that is not a plain design/file name (no traversal). */
export function resolveArtPath(design: string, file: string, root: string = ART_ROOT): string | null {
  if (!DESIGN.test(design) || !FILE.test(file)) return null;
  const full = path.join(root, design, file);
  return full.startsWith(root + path.sep) ? full : null;
}

const SUBJECT = "kankotri-art";
/** Token the PDF renderer sends with each art request. Valid for 10 minutes. */
export const artToken = () => sign(SUBJECT, process.env.TOKEN_SECRET!, 600);
export function validArtToken(value: string | null | undefined, now = Date.now()): boolean {
  const secret = process.env.TOKEN_SECRET;
  return !!value && !!secret && verify(value, secret, now) === SUBJECT;
}

/** Local development and e2e only (KANKOTRI_DEMO_OPEN=1): the sample print page and its art are open. Never set in production. */
export const demoOpen = () => process.env.KANKOTRI_DEMO_OPEN === "1";
