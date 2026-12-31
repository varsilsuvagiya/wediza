import type { CSSProperties } from "react";
import { siteStyle } from "../engine/style";
import type { ResolvedConfig, SiteLocale, WeddingData } from "../engine/types";
import type { KankotriStyle } from "../sections/extension";
import { kankotriSizes, type KankotriSize } from "./strings";
import { patolaKankotri } from "./patola";
import { emeraldKankotri } from "./emerald";
import { midnightKankotri } from "../sections/midnight/kankotri";
import { ivoryKankotri } from "../sections/ivory/kankotri";
import { velvetKankotri } from "../sections/velvet/kankotri";
import { roseKankotri } from "../sections/rose/kankotri";
import { orchidKankotri } from "../sections/orchid/kankotri";
import { peonyKankotri } from "../sections/peony/kankotri";
import { jannatKankotri } from "../sections/jannatbagh/kankotri";
import { andaazKankotri } from "../sections/andaaz/kankotri";
import { ayodhyaKankotri } from "../sections/ayodhya/kankotri";
import { bellissimoKankotri } from "../sections/bellissimo/kankotri";
import { cathedralKankotri } from "../sections/cathedral/kankotri";
import { dakshinKankotri } from "../sections/dakshin/kankotri";
import { filmyKankotri } from "../sections/filmy/kankotri";
import { garbaKankotri } from "../sections/garba/kankotri";
import { haveliKankotri } from "../sections/haveli/kankotri";
import { kesarKankotri } from "../sections/kesar/kankotri";
import { palaceKankotri } from "../sections/palace/kankotri";
import { safedrannKankotri } from "../sections/safedrann/kankotri";
import { sheeshmahalKankotri } from "../sections/sheeshmahal/kankotri";
import { timesKankotri } from "../sections/times/kankotri";
import { velvetboxKankotri } from "../sections/velvetbox/kankotri";
import { vrindavanKankotri } from "../sections/vrindavan/kankotri";
import { meenakariKankotri } from "../sections/meenakari/kankotri";
import { aarasKankotri } from "../sections/aaras/kankotri";
import { gharcholuKankotri } from "../sections/gharcholu/kankotri";
import { saptapadiKankotri } from "../sections/saptapadi/kankotri";
import { mandvoKankotri } from "../sections/mandvo/kankotri";
import { kankavatiKankotri } from "../sections/kankavati/kankotri";
import { varghodoKankotri } from "../sections/varghodo/kankotri";
import { mameruKankotri } from "../sections/mameru/kankotri";
import { mehndiKankotri } from "../sections/mehndi/kankotri";
import { pithiKankotri } from "../sections/pithi/kankotri";
import { morKankotri } from "../sections/mor/kankotri";
import { divaKankotri } from "../sections/diva/kankotri";
import { kamalKankotri } from "../sections/kamal/kankotri";
import { abhlaKankotri } from "../sections/abhla/kankotri";
import { rangoliKankotri } from "../sections/rangoli/kankotri";
import { patangKankotri } from "../sections/patang/kankotri";
import { gajaKankotri } from "../sections/gaja/kankotri";
import { mograKankotri } from "../sections/mogra/kankotri";
import { agniKankotri } from "../sections/agni/kankotri";
import { rajwadaKankotri } from "./rajwada";
import { toranKankotri } from "./toran";
import { traditionalPages } from "./traditional/pages";
import { defaultTraditionalSkin } from "./traditional/default-skin";

const extraStyles: KankotriStyle[] = [patolaKankotri, emeraldKankotri, midnightKankotri, ivoryKankotri, velvetKankotri, roseKankotri, orchidKankotri, peonyKankotri, jannatKankotri, andaazKankotri, ayodhyaKankotri, bellissimoKankotri, cathedralKankotri, dakshinKankotri, filmyKankotri, garbaKankotri, haveliKankotri, kesarKankotri, palaceKankotri, safedrannKankotri, sheeshmahalKankotri, timesKankotri, velvetboxKankotri, vrindavanKankotri, rajwadaKankotri, toranKankotri, meenakariKankotri, aarasKankotri, gharcholuKankotri, saptapadiKankotri, mandvoKankotri, kankavatiKankotri, varghodoKankotri, mameruKankotri, mehndiKankotri, pithiKankotri, morKankotri, divaKankotri, kamalKankotri, abhlaKankotri, rangoliKankotri, patangKankotri, gajaKankotri, mograKankotri, agniKankotri];
/** The template's traditional skin; a design without its own prints the default one. */
const skinFor = (c: ResolvedConfig) => extraStyles.find((s) => s.match(c))?.Traditional ?? defaultTraditionalSkin;

type Props = { config: ResolvedConfig; data: WeddingData; locale: SiteLocale; size: KankotriSize; mapQrSvg?: string | null };

/**
 * Print-ready Kankotri: the Gujarati digital kankotri in the template's skin. Real text (never images of text), sized in
 * millimetres. Gujarati/Devanagari shaping is done by Chromium (HarfBuzz) when the PDF is rendered.
 */
export function Kankotri({ config, data, locale, size, mapQrSvg }: Props) {
  const { w, h } = kankotriSizes[size];
  const pages = traditionalPages(data, locale, skinFor(config), { mapQrSvg: mapQrSvg ?? null });

  return (
    <div lang={locale} className="k-root" style={{ ...siteStyle(config), "--k-w": `${w}mm`, "--k-h": `${h}mm`, "--k-u": "calc(var(--k-w) / 559)", "--k-vw": "calc(var(--k-w) / 100)" } as CSSProperties}>
      <style>{`
        @page { size: ${w}mm ${h}mm; margin: 0; }
        html, body { margin: 0; padding: 0; }
        .k-root { font-family: var(--w-font-body); color: var(--w-text); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .k-page { position: relative; width: var(--k-w); height: var(--k-h); overflow: hidden; box-sizing: border-box; background: var(--w-bg); font-size: ${(w / 148) * 3.7}mm; break-after: page; page-break-after: always; }
        .k-page:last-child { break-after: auto; page-break-after: auto; }
        @media screen {
          body { background: #e9e5de; }
          .k-root { display: flex; flex-direction: column; align-items: center; gap: 8mm; padding: 8mm 0; }
          .k-page { box-shadow: 0 4mm 12mm rgba(0,0,0,0.18); }
        }
      `}</style>
      {pages.map((content, i) => (
        <section key={i} className="k-page">
          {content}
        </section>
      ))}
    </div>
  );
}
