import { siteStyle } from "../../engine/style";
import { designs } from "./designs";
import { cardFields } from "./fields";
import { cardFonts } from "./fonts";
import type { EcardKey } from "./keys";
import { sampleEngagement } from "./sample";
import { ecardStrings } from "./strings";
import { ecardThemes } from "./themes";

/** Small preview for the admin: the real card with the sample couple (cards scale with their box). */
export function EcardMock({ design }: { design: EcardKey }) {
  const Design = designs[design].Card;
  return (
    <div style={siteStyle({ ...ecardThemes[design], base: design })}>
      <div className="ec-card" data-card={design} style={cardFonts(ecardThemes[design])} inert>
        <Design f={cardFields(sampleEngagement, "en")} s={ecardStrings.en} locale="en" />
      </div>
    </div>
  );
}
