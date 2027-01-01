import { meta as NeelambarMeta, theme as NeelambarTheme } from "./designs/bb-neelambar/theme";
import { meta as RuiMeta, theme as RuiTheme } from "./designs/bb-rui/theme";
import { meta as YuvrajMeta, theme as YuvrajTheme } from "./designs/bb-yuvraj/theme";
import { meta as JhumarMeta, theme as JhumarTheme } from "./designs/bb-jhumar/theme";
import { meta as SavaariMeta, theme as SavaariTheme } from "./designs/bb-savaari/theme";
import { meta as GubbaroMeta, theme as GubbaroTheme } from "./designs/bb-gubbaro/theme";
import { meta as KurinjiMeta, theme as KurinjiTheme } from "./designs/bb-kurinji/theme";
import { meta as DoriMeta, theme as DoriTheme } from "./designs/bb-dori/theme";
import { meta as OradoMeta, theme as OradoTheme } from "./designs/bb-orado/theme";
import { meta as JhabluMeta, theme as JhabluTheme } from "./designs/bb-jhablu/theme";
import { meta as MeghdhanushMeta, theme as MeghdhanushTheme } from "./designs/bb-meghdhanush/theme";
import { meta as NakshatraMeta, theme as NakshatraTheme } from "./designs/bb-nakshatra/theme";
import { meta as TimiMeta, theme as TimiTheme } from "./designs/bb-timi/theme";
import { meta as UdaanMeta, theme as UdaanTheme } from "./designs/bb-udaan/theme";
import { meta as VartaMeta, theme as VartaTheme } from "./designs/bb-varta/theme";
import { meta as AksharMeta, theme as AksharTheme } from "./designs/bb-akshar/theme";
import { meta as PaglaMeta, theme as PaglaTheme } from "./designs/bb-pagla/theme";
import { meta as ChokdiMeta, theme as ChokdiTheme } from "./designs/bb-chokdi/theme";
import { meta as LimdoMeta, theme as LimdoTheme } from "./designs/bb-limdo/theme";
import { meta as PehloAnkMeta, theme as PehloAnkTheme } from "./designs/bb-pehlo-ank/theme";
import { meta as BoganvelMeta, theme as BoganvelTheme } from "./designs/bb-boganvel/theme";
import { meta as RajkumariMeta, theme as RajkumariTheme } from "./designs/bb-rajkumari/theme";
import { meta as PhuggaMeta, theme as PhuggaTheme } from "./designs/bb-phugga/theme";
import { meta as PatangiyuMeta, theme as PatangiyuTheme } from "./designs/bb-patangiyu/theme";
import { meta as ChandrikaMeta, theme as ChandrikaTheme } from "./designs/bb-chandrika/theme";
import { meta as SatrangiMeta, theme as SatrangiTheme } from "./designs/bb-satrangi/theme";
import { meta as HansiniMeta, theme as HansiniTheme } from "./designs/bb-hansini/theme";
import { meta as SasliMeta, theme as SasliTheme } from "./designs/bb-sasli/theme";
import { meta as KusumMeta, theme as KusumTheme } from "./designs/bb-kusum/theme";
import { meta as SwapnaMeta, theme as SwapnaTheme } from "./designs/bb-swapna/theme";
import { meta as KomalMeta, theme as KomalTheme } from "./designs/bb-komal/theme";
import { meta as RamtuGharMeta, theme as RamtuGharTheme } from "./designs/bb-ramtu-ghar/theme";
import { meta as ViharMeta, theme as ViharTheme } from "./designs/bb-vihar/theme";
import { meta as KumkumMeta, theme as KumkumTheme } from "./designs/bb-kumkum/theme";
import { meta as PadmakMeta, theme as PadmakTheme } from "./designs/bb-padmak/theme";
import { meta as ParikathaMeta, theme as ParikathaTheme } from "./designs/bb-parikatha/theme";
import { meta as GulistanMeta, theme as GulistanTheme } from "./designs/bb-gulistan/theme";
import { meta as NamasteMeta, theme as NamasteTheme } from "./designs/bb-namaste/theme";
import { meta as AkashgangaMeta, theme as AkashgangaTheme } from "./designs/bb-akashganga/theme";
import { meta as ChhabiMeta, theme as ChhabiTheme } from "./designs/bb-chhabi/theme";
import type { TemplateConfig } from "../../engine/types";
import type { BirthcardKey } from "./keys";

const themes: Record<BirthcardKey, TemplateConfig> = {
  "bb-neelambar": NeelambarTheme,
  "bb-rui": RuiTheme,
  "bb-yuvraj": YuvrajTheme,
  "bb-jhumar": JhumarTheme,
  "bb-savaari": SavaariTheme,
  "bb-gubbaro": GubbaroTheme,
  "bb-kurinji": KurinjiTheme,
  "bb-dori": DoriTheme,
  "bb-orado": OradoTheme,
  "bb-jhablu": JhabluTheme,
  "bb-meghdhanush": MeghdhanushTheme,
  "bb-nakshatra": NakshatraTheme,
  "bb-timi": TimiTheme,
  "bb-udaan": UdaanTheme,
  "bb-varta": VartaTheme,
  "bb-akshar": AksharTheme,
  "bb-pagla": PaglaTheme,
  "bb-chokdi": ChokdiTheme,
  "bb-limdo": LimdoTheme,
  "bb-pehlo-ank": PehloAnkTheme,
  "bb-boganvel": BoganvelTheme,
  "bb-rajkumari": RajkumariTheme,
  "bb-phugga": PhuggaTheme,
  "bb-patangiyu": PatangiyuTheme,
  "bb-chandrika": ChandrikaTheme,
  "bb-satrangi": SatrangiTheme,
  "bb-hansini": HansiniTheme,
  "bb-sasli": SasliTheme,
  "bb-kusum": KusumTheme,
  "bb-swapna": SwapnaTheme,
  "bb-komal": KomalTheme,
  "bb-ramtu-ghar": RamtuGharTheme,
  "bb-vihar": ViharTheme,
  "bb-kumkum": KumkumTheme,
  "bb-padmak": PadmakTheme,
  "bb-parikatha": ParikathaTheme,
  "bb-gulistan": GulistanTheme,
  "bb-namaste": NamasteTheme,
  "bb-akashganga": AkashgangaTheme,
  "bb-chhabi": ChhabiTheme,
};

/** Configs and names of all cards (no components, so the admin editor can import it cheaply). Same config shape as the engagement cards; the hero is drawn by the birth card section. */
export const birthcardThemes = Object.fromEntries(
  Object.entries(themes).map(([key, t]) => [key, { ...t, sections: t.sections.map((x) => (x.key === "hero" ? { ...x, variant: "birthcard" as const } : x)) }]),
) as Record<BirthcardKey, TemplateConfig>;

export const birthcardMeta: Record<BirthcardKey, { name: string; style: string }> = {
  "bb-neelambar": NeelambarMeta,
  "bb-rui": RuiMeta,
  "bb-yuvraj": YuvrajMeta,
  "bb-jhumar": JhumarMeta,
  "bb-savaari": SavaariMeta,
  "bb-gubbaro": GubbaroMeta,
  "bb-kurinji": KurinjiMeta,
  "bb-dori": DoriMeta,
  "bb-orado": OradoMeta,
  "bb-jhablu": JhabluMeta,
  "bb-meghdhanush": MeghdhanushMeta,
  "bb-nakshatra": NakshatraMeta,
  "bb-timi": TimiMeta,
  "bb-udaan": UdaanMeta,
  "bb-varta": VartaMeta,
  "bb-akshar": AksharMeta,
  "bb-pagla": PaglaMeta,
  "bb-chokdi": ChokdiMeta,
  "bb-limdo": LimdoMeta,
  "bb-pehlo-ank": PehloAnkMeta,
  "bb-boganvel": BoganvelMeta,
  "bb-rajkumari": RajkumariMeta,
  "bb-phugga": PhuggaMeta,
  "bb-patangiyu": PatangiyuMeta,
  "bb-chandrika": ChandrikaMeta,
  "bb-satrangi": SatrangiMeta,
  "bb-hansini": HansiniMeta,
  "bb-sasli": SasliMeta,
  "bb-kusum": KusumMeta,
  "bb-swapna": SwapnaMeta,
  "bb-komal": KomalMeta,
  "bb-ramtu-ghar": RamtuGharMeta,
  "bb-vihar": ViharMeta,
  "bb-kumkum": KumkumMeta,
  "bb-padmak": PadmakMeta,
  "bb-parikatha": ParikathaMeta,
  "bb-gulistan": GulistanMeta,
  "bb-namaste": NamasteMeta,
  "bb-akashganga": AkashgangaMeta,
  "bb-chhabi": ChhabiMeta,
};
