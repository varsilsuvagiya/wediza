import "server-only";
import QRCode from "qrcode";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { sign, verify } from "@/lib/tokens";
import { demoOpen } from "@/lib/print-art";
import { site } from "@/lib/site";
import { getProject } from "@/features/projects/queries";
import { getCustomization, resolveCustomization } from "@/features/templates/server";
import { themeLookup } from "@/templates/registry.server";
import { resolveConfig } from "@/templates/engine/resolve";
import { previewWeddingData } from "@/templates/data.server";
import { builtInThemes } from "@/templates/themes";
import { sampleForTheme } from "@/templates/sample";
import { siteLocales, themeKeys, type ResolvedConfig, type SiteLocale, type ThemeKey, type WeddingData } from "@/templates/engine/types";
import { kankotriFormats, kankotriSizes, type KankotriFormat, type KankotriSize } from "@/templates/kankotri/strings";
import { sampleKankotri, sampleSajode } from "@/templates/kankotri/traditional/sample";
import { venueMapUrl } from "@/templates/kankotri/traditional/resolve";
import { withFaithOpening } from "@/templates/kankotri/traditional/faith";

const MUSLIM_DESIGNS = new Set<ThemeKey>(["andaaz", "jannatbagh"] as ThemeKey[]);

export type KankotriOptions = { format: KankotriFormat; size: KankotriSize; locale: SiteLocale };

export const optionsSchema = z.object({
  // An older or unknown format in a request becomes the traditional one.
  format: z.enum(kankotriFormats).catch("traditional"),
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
  /** Demo only: print the sample as a sajode card (two couples). */
  sajode = false,
): Promise<{ config: ResolvedConfig; data: WeddingData; qrSvg: string | null; mapQrSvg: string | null } | null> {
  if (id === "demo") {
    // The sample page renders the same print-grade art, so it needs the same access as a real project.
    if (!demoOpen() && !(await canPrint("demo", token))) return null;
    const key = (themeKeys as readonly string[]).includes(theme ?? "") ? (theme as ThemeKey) : "rajwada";
    const sample = sampleForTheme(key);
    // Hindu traditional-card texts for the demo; the Muslim designs keep the generated (data-only) texts.
    const data = sample.kankotri || MUSLIM_DESIGNS.has(key) ? sample : { ...sample, kankotri: sajode ? { ...sampleKankotri, sajode: sampleSajode } : sampleKankotri };
    return { config: resolveConfig(key, {}, (k) => builtInThemes[k]), data, qrSvg: await qr(`${site.url}/demo/${key}`), mapQrSvg: await mapQr(data) };
  }
  if (!z.string().uuid().safeParse(id).success || !(await canPrint(id, token))) return null;

  // Access was checked above; reads are scoped to this one project.
  const project = await getProject(id);
  if (!project) return null;
  const [custom, lookup] = await Promise.all([getCustomization(id), themeLookup()]);
  const config = custom ? resolveCustomization(custom, lookup) : resolveConfig("rajwada", {}, lookup);
  const data = withFaithOpening(config.base, await previewWeddingData(project));
  return { config, data, qrSvg: project.slug ? await qr(`${site.url}/w/${project.slug}`) : null, mapQrSvg: await mapQr(data) };
}

/** QR code of the venue's map link (https only), for the "full" Kankotri's venue page. */
/** QR code of the venue's location: the kankotri's link override, the project's map link, or a Maps search for the venue. */
async function mapQr(data: WeddingData): Promise<string | null> {
  if (data.kankotri && !data.kankotri.maps.venue_qr) return null;
  const url = venueMapUrl(data);
  return url ? linked(await qr(url), url) : null;
}

/** The QR code wrapped in an SVG link, so the code itself is clickable wherever a design prints it (and in the PDF). */
function linked(svg: string, url: string): string {
  const href = url.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  return svg.replace(/(<svg\b[^>]*>)([\s\S]*)(<\/svg>\s*)$/, `$1<a href="${href}" target="_blank" rel="noopener noreferrer">$2</a>$3`);
}

function qr(url: string) {
  return QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#1a1a1a", light: "#ffffff" } });
}
