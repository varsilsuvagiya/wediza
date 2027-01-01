import { meta as HatheliMeta, theme as HatheliTheme } from "./designs/bs-hatheli/theme";
import { meta as ChampMeta, theme as ChampTheme } from "./designs/bs-champ/theme";
import { meta as GirMeta, theme as GirTheme } from "./designs/bs-gir/theme";
import { meta as GhughroMeta, theme as GhughroTheme } from "./designs/bs-ghughro/theme";
import { meta as MagarMeta, theme as MagarTheme } from "./designs/bs-magar/theme";
import { meta as PariMeta, theme as PariTheme } from "./designs/bs-pari/theme";
import { meta as ShingMeta, theme as ShingTheme } from "./designs/bs-shing/theme";
import { meta as ChunriMeta, theme as ChunriTheme } from "./designs/bs-chunri/theme";
import { meta as PallavMeta, theme as PallavTheme } from "./designs/bs-pallav/theme";
import { meta as ChhatriMeta, theme as ChhatriTheme } from "./designs/bs-chhatri/theme";
import { meta as KamaliniMeta, theme as KamaliniTheme } from "./designs/bs-kamalini/theme";
import { meta as SurajmukhiMeta, theme as SurajmukhiTheme } from "./designs/bs-surajmukhi/theme";
import { meta as JamunMeta, theme as JamunTheme } from "./designs/bs-jamun/theme";
import { meta as GulkandMeta, theme as GulkandTheme } from "./designs/bs-gulkand/theme";
import { meta as SevantiMeta, theme as SevantiTheme } from "./designs/bs-sevanti/theme";
import { meta as MadhumaltiMeta, theme as MadhumaltiTheme } from "./designs/bs-madhumalti/theme";
import { meta as BhaluMeta, theme as BhaluTheme } from "./designs/bs-bhalu/theme";
import { meta as AngithiMeta, theme as AngithiTheme } from "./designs/bs-angithi/theme";
import { meta as DhabaMeta, theme as DhabaTheme } from "./designs/bs-dhaba/theme";
import { meta as AchaarMeta, theme as AchaarTheme } from "./designs/bs-achaar/theme";
import { meta as ChataiMeta, theme as ChataiTheme } from "./designs/bs-chatai/theme";
import { meta as ValaiyalMeta, theme as ValaiyalTheme } from "./designs/bs-valaiyal/theme";
import { meta as PotliMeta, theme as PotliTheme } from "./designs/bs-potli/theme";
import { meta as KadaliMeta, theme as KadaliTheme } from "./designs/bs-kadali/theme";
import { meta as PanchangMeta, theme as PanchangTheme } from "./designs/bs-panchang/theme";
import { meta as YaadeinMeta, theme as YaadeinTheme } from "./designs/bs-yaadein/theme";
import { meta as ChandamamaMeta, theme as ChandamamaTheme } from "./designs/bs-chandamama/theme";
import { meta as KaathiMeta, theme as KaathiTheme } from "./designs/bs-kaathi/theme";
import { meta as SoharMeta, theme as SoharTheme } from "./designs/bs-sohar/theme";
import { meta as BasantMeta, theme as BasantTheme } from "./designs/bs-basant/theme";
import { meta as TokriMeta, theme as TokriTheme } from "./designs/bs-tokri/theme";
import { meta as HawaMeta, theme as HawaTheme } from "./designs/bs-hawa/theme";
import { meta as JodiMeta, theme as JodiTheme } from "./designs/bs-jodi/theme";
import { meta as OtiMeta, theme as OtiTheme } from "./designs/bs-oti/theme";
import { meta as GhodiyuMeta, theme as GhodiyuTheme } from "./designs/bs-ghodiyu/theme";
import { meta as AntarikshMeta, theme as AntarikshTheme } from "./designs/bs-antariksh/theme";
import { meta as TeenCupMeta, theme as TeenCupTheme } from "./designs/bs-teen-cup/theme";
import { meta as JasudMeta, theme as JasudTheme } from "./designs/bs-jasud/theme";
import { meta as YashodaMeta, theme as YashodaTheme } from "./designs/bs-yashoda/theme";
import type { TemplateConfig } from "../../engine/types";
import type { BabycardKey } from "./keys";

const themes: Record<BabycardKey, TemplateConfig> = {
  "bs-hatheli": HatheliTheme,
  "bs-champ": ChampTheme,
  "bs-gir": GirTheme,
  "bs-ghughro": GhughroTheme,
  "bs-magar": MagarTheme,
  "bs-pari": PariTheme,
  "bs-shing": ShingTheme,
  "bs-chunri": ChunriTheme,
  "bs-pallav": PallavTheme,
  "bs-chhatri": ChhatriTheme,
  "bs-kamalini": KamaliniTheme,
  "bs-surajmukhi": SurajmukhiTheme,
  "bs-jamun": JamunTheme,
  "bs-gulkand": GulkandTheme,
  "bs-sevanti": SevantiTheme,
  "bs-madhumalti": MadhumaltiTheme,
  "bs-bhalu": BhaluTheme,
  "bs-angithi": AngithiTheme,
  "bs-dhaba": DhabaTheme,
  "bs-achaar": AchaarTheme,
  "bs-chatai": ChataiTheme,
  "bs-valaiyal": ValaiyalTheme,
  "bs-potli": PotliTheme,
  "bs-kadali": KadaliTheme,
  "bs-panchang": PanchangTheme,
  "bs-yaadein": YaadeinTheme,
  "bs-chandamama": ChandamamaTheme,
  "bs-kaathi": KaathiTheme,
  "bs-sohar": SoharTheme,
  "bs-basant": BasantTheme,
  "bs-tokri": TokriTheme,
  "bs-hawa": HawaTheme,
  "bs-jodi": JodiTheme,
  "bs-oti": OtiTheme,
  "bs-ghodiyu": GhodiyuTheme,
  "bs-antariksh": AntarikshTheme,
  "bs-teen-cup": TeenCupTheme,
  "bs-jasud": JasudTheme,
  "bs-yashoda": YashodaTheme,
};

/** Configs and names of all cards (no components, so the admin editor can import it cheaply). Cards share the engagement cards' config shape; their hero is drawn by the baby card section, not the engagement one. */
export const babycardThemes = Object.fromEntries(
  Object.entries(themes).map(([key, t]) => [key, { ...t, sections: t.sections.map((x) => (x.key === "hero" ? { ...x, variant: "babycard" as const } : x)) }]),
) as Record<BabycardKey, TemplateConfig>;

export const babycardMeta: Record<BabycardKey, { name: string; style: string }> = {
  "bs-hatheli": HatheliMeta,
  "bs-champ": ChampMeta,
  "bs-gir": GirMeta,
  "bs-ghughro": GhughroMeta,
  "bs-magar": MagarMeta,
  "bs-pari": PariMeta,
  "bs-shing": ShingMeta,
  "bs-chunri": ChunriMeta,
  "bs-pallav": PallavMeta,
  "bs-chhatri": ChhatriMeta,
  "bs-kamalini": KamaliniMeta,
  "bs-surajmukhi": SurajmukhiMeta,
  "bs-jamun": JamunMeta,
  "bs-gulkand": GulkandMeta,
  "bs-sevanti": SevantiMeta,
  "bs-madhumalti": MadhumaltiMeta,
  "bs-bhalu": BhaluMeta,
  "bs-angithi": AngithiMeta,
  "bs-dhaba": DhabaMeta,
  "bs-achaar": AchaarMeta,
  "bs-chatai": ChataiMeta,
  "bs-valaiyal": ValaiyalMeta,
  "bs-potli": PotliMeta,
  "bs-kadali": KadaliMeta,
  "bs-panchang": PanchangMeta,
  "bs-yaadein": YaadeinMeta,
  "bs-chandamama": ChandamamaMeta,
  "bs-kaathi": KaathiMeta,
  "bs-sohar": SoharMeta,
  "bs-basant": BasantMeta,
  "bs-tokri": TokriMeta,
  "bs-hawa": HawaMeta,
  "bs-jodi": JodiMeta,
  "bs-oti": OtiMeta,
  "bs-ghodiyu": GhodiyuMeta,
  "bs-antariksh": AntarikshMeta,
  "bs-teen-cup": TeenCupMeta,
  "bs-jasud": JasudMeta,
  "bs-yashoda": YashodaMeta,
};
