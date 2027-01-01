import { siteStyle } from "../../engine/style";
import { cardFonts } from "../ecard/fonts";
import { designs } from "./designs";
import { birthcardFields } from "./fields";
import type { BirthcardKey } from "./keys";
import { sampleBirthFor } from "./sample";
import { birthcardStrings } from "./strings";
import { birthcardThemes } from "./themes";

/** Small preview for the admin: the real card with its sample family (cards scale with their box). */
export function BirthcardMock({ design }: { design: BirthcardKey }) {
  const Design = designs[design];
  return (
    <div style={siteStyle({ ...birthcardThemes[design], base: design })}>
      <div className="ec-card" data-card={design} style={cardFonts(birthcardThemes[design])} inert>
        <Design f={birthcardFields(sampleBirthFor(design), "en", design)} s={birthcardStrings.en} locale="en" />
      </div>
    </div>
  );
}
