import { meta as ShutterMeta, theme as ShutterTheme } from "./designs/go-shutter/theme";
import { meta as ShubhLabhMeta, theme as ShubhLabhTheme } from "./designs/go-shubh-labh/theme";
import { meta as JhalarMeta, theme as JhalarTheme } from "./designs/go-jhalar/theme";
import { meta as AnavaranMeta, theme as AnavaranTheme } from "./designs/go-anavaran/theme";
import { meta as NagadaMeta, theme as NagadaTheme } from "./designs/go-nagada/theme";
import { meta as JajamMeta, theme as JajamTheme } from "./designs/go-jajam/theme";
import { meta as AtishbajiMeta, theme as AtishbajiTheme } from "./designs/go-atishbaji/theme";
import { meta as PagdiMeta, theme as PagdiTheme } from "./designs/go-pagdi/theme";
import { meta as SikkoMeta, theme as SikkoTheme } from "./designs/go-sikko/theme";
import { meta as GendaMeta, theme as GendaTheme } from "./designs/go-genda/theme";
import { meta as AddoMeta, theme as AddoTheme } from "./designs/go-addo/theme";
import { meta as KaatarMeta, theme as KaatarTheme } from "./designs/go-kaatar/theme";
import { meta as RajnigandhaMeta, theme as RajnigandhaTheme } from "./designs/go-rajnigandha/theme";
import { meta as AainoMeta, theme as AainoTheme } from "./designs/go-aaino/theme";
import { meta as HansdiMeta, theme as HansdiTheme } from "./designs/go-hansdi/theme";
import { meta as DukaanMeta, theme as DukaanTheme } from "./designs/go-dukaan/theme";
import { meta as SarnamuMeta, theme as SarnamuTheme } from "./designs/go-sarnamu/theme";
import { meta as ThaliMeta, theme as ThaliTheme } from "./designs/go-thali/theme";
import { meta as TambaMeta, theme as TambaTheme } from "./designs/go-tamba/theme";
import { meta as BhattiMeta, theme as BhattiTheme } from "./designs/go-bhatti/theme";
import { meta as SmitMeta, theme as SmitTheme } from "./designs/go-smit/theme";
import { meta as SafarMeta, theme as SafarTheme } from "./designs/go-safar/theme";
import { meta as VijliMeta, theme as VijliTheme } from "./designs/go-vijli/theme";
import { meta as AarogyaMeta, theme as AarogyaTheme } from "./designs/go-aarogya/theme";
import { meta as ThaanMeta, theme as ThaanTheme } from "./designs/go-thaan/theme";
import { meta as NajarMeta, theme as NajarTheme } from "./designs/go-najar/theme";
import { meta as MithaiMeta, theme as MithaiTheme } from "./designs/go-mithai/theme";
import { meta as GhauMeta, theme as GhauTheme } from "./designs/go-ghau/theme";
import { meta as NankhataiMeta, theme as NankhataiTheme } from "./designs/go-nankhatai/theme";
import { meta as BandhejMeta, theme as BandhejTheme } from "./designs/go-bandhej/theme";
import { meta as DavaMeta, theme as DavaTheme } from "./designs/go-dava/theme";
import { meta as DhingliMeta, theme as DhingliTheme } from "./designs/go-dhingli/theme";
import { meta as ChashmaMeta, theme as ChashmaTheme } from "./designs/go-chashma/theme";
import type { TemplateConfig } from "../../engine/types";
import type { BizcardKey } from "./keys";

const themes: Record<BizcardKey, TemplateConfig> = {
  "go-shutter": ShutterTheme,
  "go-shubh-labh": ShubhLabhTheme,
  "go-jhalar": JhalarTheme,
  "go-anavaran": AnavaranTheme,
  "go-nagada": NagadaTheme,
  "go-jajam": JajamTheme,
  "go-atishbaji": AtishbajiTheme,
  "go-pagdi": PagdiTheme,
  "go-sikko": SikkoTheme,
  "go-genda": GendaTheme,
  "go-addo": AddoTheme,
  "go-kaatar": KaatarTheme,
  "go-rajnigandha": RajnigandhaTheme,
  "go-aaino": AainoTheme,
  "go-hansdi": HansdiTheme,
  "go-dukaan": DukaanTheme,
  "go-sarnamu": SarnamuTheme,
  "go-thali": ThaliTheme,
  "go-tamba": TambaTheme,
  "go-bhatti": BhattiTheme,
  "go-smit": SmitTheme,
  "go-safar": SafarTheme,
  "go-vijli": VijliTheme,
  "go-aarogya": AarogyaTheme,
  "go-thaan": ThaanTheme,
  "go-najar": NajarTheme,
  "go-mithai": MithaiTheme,
  "go-ghau": GhauTheme,
  "go-nankhatai": NankhataiTheme,
  "go-bandhej": BandhejTheme,
  "go-dava": DavaTheme,
  "go-dhingli": DhingliTheme,
  "go-chashma": ChashmaTheme,
};

/** The designs use the engagement card's config helper, so the card section is switched to this module here. */
export const bizcardThemes = Object.fromEntries(
  Object.entries(themes).map(([key, t]) => [key, { ...t, sections: t.sections.map((x) => (x.key === "hero" ? { ...x, variant: "bizcard" as const } : x)) }]),
) as Record<BizcardKey, TemplateConfig>;

export const bizcardMeta: Record<BizcardKey, { name: string; style: string }> = {
  "go-shutter": ShutterMeta,
  "go-shubh-labh": ShubhLabhMeta,
  "go-jhalar": JhalarMeta,
  "go-anavaran": AnavaranMeta,
  "go-nagada": NagadaMeta,
  "go-jajam": JajamMeta,
  "go-atishbaji": AtishbajiMeta,
  "go-pagdi": PagdiMeta,
  "go-sikko": SikkoMeta,
  "go-genda": GendaMeta,
  "go-addo": AddoMeta,
  "go-kaatar": KaatarMeta,
  "go-rajnigandha": RajnigandhaMeta,
  "go-aaino": AainoMeta,
  "go-hansdi": HansdiMeta,
  "go-dukaan": DukaanMeta,
  "go-sarnamu": SarnamuMeta,
  "go-thali": ThaliMeta,
  "go-tamba": TambaMeta,
  "go-bhatti": BhattiMeta,
  "go-smit": SmitMeta,
  "go-safar": SafarMeta,
  "go-vijli": VijliMeta,
  "go-aarogya": AarogyaMeta,
  "go-thaan": ThaanMeta,
  "go-najar": NajarMeta,
  "go-mithai": MithaiMeta,
  "go-ghau": GhauMeta,
  "go-nankhatai": NankhataiMeta,
  "go-bandhej": BandhejMeta,
  "go-dava": DavaMeta,
  "go-dhingli": DhingliMeta,
  "go-chashma": ChashmaMeta,
};
