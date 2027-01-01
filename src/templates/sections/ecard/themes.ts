import { meta as NeelamMeta, theme as NeelamTheme } from "./designs/ec-neelam-ring/theme";
import { meta as JaaliNoorMeta, theme as JaaliNoorTheme } from "./designs/ec-jaali-noor/theme";
import { meta as MonsoonLeafMeta, theme as MonsoonLeafTheme } from "./designs/ec-monsoon-leaf/theme";
import { meta as PoonamMeta, theme as PoonamTheme } from "./designs/ec-poonam/theme";
import { meta as RajatMandalaMeta, theme as RajatMandalaTheme } from "./designs/ec-mandala/theme";
import { meta as PhulwariMeta, theme as PhulwariTheme } from "./designs/ec-phulwari/theme";
import { meta as SonalMeta, theme as SonalTheme } from "./designs/ec-sonal/theme";
import { meta as LocketMeta, theme as LocketTheme } from "./designs/ec-locket/theme";
import { meta as AlbumMeta, theme as AlbumTheme } from "./designs/ec-album/theme";
import { meta as GulmoharMeta, theme as GulmoharTheme } from "./designs/ec-gulmohar/theme";
import { meta as MeadowMeta, theme as MeadowTheme } from "./designs/ec-meadow/theme";
import { meta as NeelKamalMeta, theme as NeelKamalTheme } from "./designs/ec-neel-kamal/theme";
import { meta as NavratnaMeta, theme as NavratnaTheme } from "./designs/ec-navratna/theme";
import { meta as TitliMeta, theme as TitliTheme } from "./designs/ec-titli/theme";
import { meta as GulabiMeta, theme as GulabiTheme } from "./designs/ec-gulabi/theme";
import { meta as TeenPalMeta, theme as TeenPalTheme } from "./designs/ec-teen-pal/theme";
import { meta as GulabBaghMeta, theme as GulabBaghTheme } from "./designs/ec-gulab-bagh/theme";
import { meta as KurmaiMeta, theme as KurmaiTheme } from "./designs/ec-kurmai/theme";
import { meta as JugnuMeta, theme as JugnuTheme } from "./designs/ec-jugnu/theme";
import { meta as ReshamMeta, theme as ReshamTheme } from "./designs/ec-resham/theme";
import { meta as AamneSaamneMeta, theme as AamneSaamneTheme } from "./designs/ec-aamne-saamne/theme";
import { meta as DilMeta, theme as DilTheme } from "./designs/ec-dil/theme";
import { meta as JharokhaMeta, theme as JharokhaTheme } from "./designs/ec-jharokha/theme";
import { meta as PopatMeta, theme as PopatTheme } from "./designs/ec-popat/theme";
import { meta as KalamMeta, theme as KalamTheme } from "./designs/ec-kalam/theme";
import { meta as SarusMeta, theme as SarusTheme } from "./designs/ec-sarus/theme";
import { meta as DariyaMeta, theme as DariyaTheme } from "./designs/ec-dariya/theme";
import { meta as SolitaireMeta, theme as SolitaireTheme } from "./designs/ec-solitaire/theme";
import { meta as HaanMeta, theme as HaanTheme } from "./designs/ec-haan/theme";
import { meta as KundanMeta, theme as KundanTheme } from "./designs/ec-kundan/theme";
import { meta as ChameliMeta, theme as ChameliTheme } from "./designs/ec-chameli/theme";
import { meta as ShikaraMeta, theme as ShikaraTheme } from "./designs/ec-shikara/theme";
import { meta as GulabGoldMeta, theme as GulabGoldTheme } from "./designs/ec-gulab-gold/theme";
import { meta as KaagazMeta, theme as KaagazTheme } from "./designs/ec-kaagaz/theme";
import { meta as RaatRaniMeta, theme as RaatRaniTheme } from "./designs/ec-raat-rani/theme";
import { meta as MayurMeta, theme as MayurTheme } from "./designs/ec-mayur/theme";
import { meta as GhantiMeta, theme as GhantiTheme } from "./designs/ec-ghanti/theme";
import { meta as AlponaMeta, theme as AlponaTheme } from "./designs/ec-alpona/theme";
import { meta as AnaarMeta, theme as AnaarTheme } from "./designs/ec-anaar/theme";
import { meta as MastiMeta, theme as MastiTheme } from "./designs/ec-masti/theme";
import { meta as ChitrakathiMeta, theme as ChitrakathiTheme } from "./designs/ec-chitrakathi/theme";
import { meta as KesudoMeta, theme as KesudoTheme } from "./designs/ec-kesudo/theme";
import { meta as SheeshamMeta, theme as SheeshamTheme } from "./designs/ec-sheesham/theme";
import { meta as TulsiMeta, theme as TulsiTheme } from "./designs/ec-tulsi/theme";
import { meta as PadmaMeta, theme as PadmaTheme } from "./designs/ec-padma/theme";
import { meta as AasmaniMeta, theme as AasmaniTheme } from "./designs/ec-aasmani/theme";
import { meta as AparajitaMeta, theme as AparajitaTheme } from "./designs/ec-aparajita/theme";
import { meta as LalIshqMeta, theme as LalIshqTheme } from "./designs/ec-lal-ishq/theme";
import { meta as GintiMeta, theme as GintiTheme } from "./designs/ec-ginti/theme";
import { meta as ChandniMeta, theme as ChandniTheme } from "./designs/ec-chandni/theme";
import { meta as SutarMeta, theme as SutarTheme } from "./designs/ec-sutar/theme";
import { meta as JheelMeta, theme as JheelTheme } from "./designs/ec-jheel/theme";
import { meta as MehfilMeta, theme as MehfilTheme } from "./designs/ec-mehfil/theme";
import { meta as ShagunMeta, theme as ShagunTheme } from "./designs/ec-shagun/theme";
import type { EcardKey } from "./keys";
import type { TemplateConfig } from "../../engine/types";

/** Configs and names of all cards (no components, so the admin editor can import it cheaply). */
export const ecardThemes: Record<EcardKey, TemplateConfig> = {
  "ec-neelam-ring": NeelamTheme,
  "ec-jaali-noor": JaaliNoorTheme,
  "ec-monsoon-leaf": MonsoonLeafTheme,
  "ec-poonam": PoonamTheme,
  "ec-mandala": RajatMandalaTheme,
  "ec-phulwari": PhulwariTheme,
  "ec-sonal": SonalTheme,
  "ec-locket": LocketTheme,
  "ec-album": AlbumTheme,
  "ec-gulmohar": GulmoharTheme,
  "ec-meadow": MeadowTheme,
  "ec-neel-kamal": NeelKamalTheme,
  "ec-navratna": NavratnaTheme,
  "ec-titli": TitliTheme,
  "ec-gulabi": GulabiTheme,
  "ec-teen-pal": TeenPalTheme,
  "ec-gulab-bagh": GulabBaghTheme,
  "ec-kurmai": KurmaiTheme,
  "ec-jugnu": JugnuTheme,
  "ec-resham": ReshamTheme,
  "ec-aamne-saamne": AamneSaamneTheme,
  "ec-dil": DilTheme,
  "ec-jharokha": JharokhaTheme,
  "ec-popat": PopatTheme,
  "ec-kalam": KalamTheme,
  "ec-sarus": SarusTheme,
  "ec-dariya": DariyaTheme,
  "ec-solitaire": SolitaireTheme,
  "ec-haan": HaanTheme,
  "ec-kundan": KundanTheme,
  "ec-chameli": ChameliTheme,
  "ec-shikara": ShikaraTheme,
  "ec-gulab-gold": GulabGoldTheme,
  "ec-kaagaz": KaagazTheme,
  "ec-raat-rani": RaatRaniTheme,
  "ec-mayur": MayurTheme,
  "ec-ghanti": GhantiTheme,
  "ec-alpona": AlponaTheme,
  "ec-anaar": AnaarTheme,
  "ec-masti": MastiTheme,
  "ec-chitrakathi": ChitrakathiTheme,
  "ec-kesudo": KesudoTheme,
  "ec-sheesham": SheeshamTheme,
  "ec-tulsi": TulsiTheme,
  "ec-padma": PadmaTheme,
  "ec-aasmani": AasmaniTheme,
  "ec-aparajita": AparajitaTheme,
  "ec-lal-ishq": LalIshqTheme,
  "ec-ginti": GintiTheme,
  "ec-chandni": ChandniTheme,
  "ec-sutar": SutarTheme,
  "ec-jheel": JheelTheme,
  "ec-mehfil": MehfilTheme,
  "ec-shagun": ShagunTheme,
};

export const ecardMeta: Record<EcardKey, { name: string; style: string }> = {
  "ec-neelam-ring": NeelamMeta,
  "ec-jaali-noor": JaaliNoorMeta,
  "ec-monsoon-leaf": MonsoonLeafMeta,
  "ec-poonam": PoonamMeta,
  "ec-mandala": RajatMandalaMeta,
  "ec-phulwari": PhulwariMeta,
  "ec-sonal": SonalMeta,
  "ec-locket": LocketMeta,
  "ec-album": AlbumMeta,
  "ec-gulmohar": GulmoharMeta,
  "ec-meadow": MeadowMeta,
  "ec-neel-kamal": NeelKamalMeta,
  "ec-navratna": NavratnaMeta,
  "ec-titli": TitliMeta,
  "ec-gulabi": GulabiMeta,
  "ec-teen-pal": TeenPalMeta,
  "ec-gulab-bagh": GulabBaghMeta,
  "ec-kurmai": KurmaiMeta,
  "ec-jugnu": JugnuMeta,
  "ec-resham": ReshamMeta,
  "ec-aamne-saamne": AamneSaamneMeta,
  "ec-dil": DilMeta,
  "ec-jharokha": JharokhaMeta,
  "ec-popat": PopatMeta,
  "ec-kalam": KalamMeta,
  "ec-sarus": SarusMeta,
  "ec-dariya": DariyaMeta,
  "ec-solitaire": SolitaireMeta,
  "ec-haan": HaanMeta,
  "ec-kundan": KundanMeta,
  "ec-chameli": ChameliMeta,
  "ec-shikara": ShikaraMeta,
  "ec-gulab-gold": GulabGoldMeta,
  "ec-kaagaz": KaagazMeta,
  "ec-raat-rani": RaatRaniMeta,
  "ec-mayur": MayurMeta,
  "ec-ghanti": GhantiMeta,
  "ec-alpona": AlponaMeta,
  "ec-anaar": AnaarMeta,
  "ec-masti": MastiMeta,
  "ec-chitrakathi": ChitrakathiMeta,
  "ec-kesudo": KesudoMeta,
  "ec-sheesham": SheeshamMeta,
  "ec-tulsi": TulsiMeta,
  "ec-padma": PadmaMeta,
  "ec-aasmani": AasmaniMeta,
  "ec-aparajita": AparajitaMeta,
  "ec-lal-ishq": LalIshqMeta,
  "ec-ginti": GintiMeta,
  "ec-chandni": ChandniMeta,
  "ec-sutar": SutarMeta,
  "ec-jheel": JheelMeta,
  "ec-mehfil": MehfilMeta,
  "ec-shagun": ShagunMeta,
};
