import { siteStyle } from "../../engine/style";
import { cardFonts } from "../ecard/fonts";
import { designs } from "./designs";
import { bizcardFields } from "./fields";
import type { BizcardKey } from "./keys";
import { sampleBusinessFor } from "./sample";
import { bizcardStrings } from "./strings";
import { bizcardThemes } from "./themes";

/** Small preview for the admin: the real card with its sample business (cards scale with their box). */
export function BizcardMock({ design }: { design: BizcardKey }) {
  const Design = designs[design];
  return (
    <div style={siteStyle({ ...bizcardThemes[design], base: design })}>
      <div className="ec-card" data-card={design} style={cardFonts(bizcardThemes[design])} inert>
        <Design f={bizcardFields(sampleBusinessFor(design), "en")} s={bizcardStrings.en} locale="en" />
      </div>
    </div>
  );
}
