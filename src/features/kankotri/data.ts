import "server-only";
import QRCode from "qrcode";
import { z } from "zod";
import { createServiceClient } from "@/lib/db/service";
import { getAdmin } from "@/lib/auth";
import { sign, verify } from "@/lib/tokens";
import { site } from "@/lib/site";
import { getProject } from "@/features/projects/queries";
import { getCustomization, resolveCustomization } from "@/features/templates/server";
import { themeLookup } from "@/templates/registry.server";
import { resolveConfig } from "@/templates/engine/resolve";
import { previewWeddingData } from "@/templates/data.server";
import { builtInThemes } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";
import { siteLocales, themeKeys, type ResolvedConfig, type SiteLocale, type ThemeKey, type WeddingData } from "@/templates/engine/types";
import { kankotriFormats, kankotriSizes, type KankotriFormat, type KankotriSize } from "@/templates/kankotri/strings";

export type KankotriOptions = { format: KankotriFormat; size: KankotriSize; locale: SiteLocale };

export const optionsSchema = z.object({
  format: z.enum(kankotriFormats).catch("two"),
  size: z.enum(Object.keys(kankotriSizes) as [KankotriSize, ...KankotriSize[]]).catch("a5"),
  locale: z.enum(siteLocales).catch("gu"),
});

const PRINT_TTL = 300; // seconds: long enough for one render
export const printToken = (weddingId: string) => sign(`kankotri:${weddingId}`, process.env.TOKEN_SECRET!, PRINT_TTL);

/** Access: a valid signed print token (used by the PDF renderer) or a signed-in admin (preview). */
async function canPrint(weddingId: string, token: string | undefined): Promise<boolean> {
  const secret = process.env.TOKEN_SECRET;
  if (token && secret && verify(token, secret) === `kankotri:${weddingId}`) return true;
  return !!(await getAdmin());
}

export async function loadKankotri(
  id: string,
  token: string | undefined,
  theme?: string,
): Promise<{ config: ResolvedConfig; data: WeddingData; qrSvg: string | null } | null> {
  if (id === "demo") {
    const key = (themeKeys as readonly string[]).includes(theme ?? "") ? (theme as ThemeKey) : "kesariya";
    return { config: resolveConfig(key, {}, (k) => builtInThemes[k]), data: sampleWedding, qrSvg: await qr(`${site.url}/demo/${key}`) };
  }
  if (!z.string().uuid().safeParse(id).success || !(await canPrint(id, token))) return null;

  // Token holders have no session, so read with the service client, scoped to this one project.
  const db = createServiceClient();
  const project = await getProject(id, db);
  if (!project) return null;
  const [custom, lookup] = await Promise.all([getCustomization(db, id), themeLookup()]);
  const config = custom ? resolveCustomization(custom, lookup) : resolveConfig("kesariya", {}, lookup);
  const data = await previewWeddingData(project, (path) => db.storage.from("wedding-public").getPublicUrl(path).data.publicUrl);
  return { config, data, qrSvg: project.slug ? await qr(`${site.url}/w/${project.slug}`) : null };
}

function qr(url: string) {
  return QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#1a1a1a", light: "#ffffff" } });
}
