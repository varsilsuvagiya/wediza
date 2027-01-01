import { siteStyle } from "../../engine/style";
import { cardFonts } from "../ecard/fonts";
import { designs } from "./designs";
import { babycardFields } from "./fields";
import type { BabycardKey } from "./keys";
import { sampleBabyShower } from "./sample";
import { babycardStrings } from "./strings";
import { babycardThemes } from "./themes";

/** Small preview for the admin: the real card with the sample family (cards scale with their box). */
export function BabycardMock({ design }: { design: BabycardKey }) {
  const Design = designs[design];
  return (
    <div style={siteStyle({ ...babycardThemes[design], base: design })}>
      <div className="ec-card" data-card={design} style={cardFonts(babycardThemes[design])} inert>
        <Design f={babycardFields(sampleBabyShower, "en", design)} s={babycardStrings.en} locale="en" />
      </div>
    </div>
  );
}
