import type { TraditionalPageKind } from "../../kankotri/traditional/skin";
import { Pic, RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";
import { MOGRA_ART } from "./art";

/**
 * Mogra skin of the traditional kankotri: a jasmine night. The cover writes on the full moon inside a mogra wreath, under
 * jasmine swags and strands, above the bush; the inner pages keep the night around a moonlit ivory panel dressed in jasmine.
 */

const img = (name: string) => `${MOGRA_ART}/${name}.webp`;
const SHADOW = `drop-shadow(0 ${u(3)} ${u(5)} rgb(0 15 18 / 0.45))`;

/** A string of jasmine with its tassel, hanging from the top. */
function Strand({ side, at, len }: { side: "left" | "right"; at: number; len: number }) {
  return (
    <i aria-hidden style={{ position: "absolute", [side]: u(at), top: u(12), width: u(32), height: u(len), background: `url(${img("strand")}) 0 0 / ${u(32)} ${u(240)} repeat-y`, filter: SHADOW }}>
      <Pic src={img("tassel")} style={{ left: u(-6), top: u(len - 8), width: u(44) }} />
    </i>
  );
}

const Swag = () => <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, height: u(108), background: `url(${img("swag-1170")}) 50% 0 / ${u(468)} ${u(108)} repeat-x` }} />;

/** The jasmine bush along the foot, `h` high. */
const Bush = ({ h }: { h: number }) => <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(h), background: `url(${img("foot-1170")}) 50% 100% / ${u((h * 390) / 170)} ${u(h)} repeat-x` }} />;

const bloom = (side: "left" | "right", x: number, y: number, w: number, rot = 0) => <Pic src={img("bloom")} style={{ [side]: u(x), bottom: u(y), width: u(w), transform: `rotate(${rot}deg)`, filter: SHADOW }} />;

function front(kind: TraditionalPageKind, index: number) {
  if (kind === "cover") {
    return (
      <>
        {/* The moon's disc is 0.76 of its picture; the wreath rings it. */}
        <Pic src={img("moon-1170")} style={{ left: u(279.5 - 290), top: u(345 - 290), width: u(580) }} />
        <Pic src={img("wreath-900")} style={{ left: u(279.5 - 274), top: u(345 - 274), width: u(548), filter: SHADOW }} />
        <Strand side="left" at={2} len={470} />
        <Strand side="left" at={34} len={96} />
        <Strand side="right" at={34} len={130} />
        <Strand side="right" at={2} len={440} />
        <Swag />
        <Bush h={236} />
        {bloom("left", -16, 176, 96, -20)}
        {bloom("right", -16, 196, 88, 22)}
      </>
    );
  }
  const variant = (kind === "invitation" ? 0 : kind === "events" ? index + 1 : kind === "family" ? index + 2 : index) % 3;
  return (
    <>
      <Strand side="left" at={2} len={variant === 1 ? 250 : variant === 2 ? 520 : 420} />
      <Strand side="right" at={2} len={variant === 1 ? 520 : variant === 2 ? 250 : 420} />
      <Bush h={kind === "invitation" ? 188 : 160} />
      <Swag />
      {kind === "invitation" ? (
        <Pic src={img("sprig")} style={{ left: "50%", marginLeft: u(-95), top: u(104), width: u(190) }} />
      ) : (
        <Pic src={img("bloom")} style={{ left: "50%", marginLeft: u(-36), top: u(60), width: u(72), filter: SHADOW }} />
      )}
      {bloom("left", -14, variant === 2 ? 210 : 140, 84, -18)}
      {bloom("right", -14, variant === 1 ? 230 : 130, 78, 20)}
    </>
  );
}

const NIGHT = `url(${img("sky")}) 50% 0 / ${u(420)} ${u(420)} repeat, #0c2b31`;

export const mograTraditional = sceneSkin({
  id: "mgr",
  scene: () => ({ background: NIGHT }),
  // The cover has no panel of its own: the moon is it.
  panel: (kind) => (kind === "cover" ? { top: 791, left: 279, right: 279, bottom: -10 } : { top: 82, left: 40, right: 40, bottom: 44 }),
  panelStyle: {
    path: "M0 140V30C0 13 22 0 50 0C78 0 100 13 100 30V140Z",
    fill: ["#fdfef8", "#e9efe4"],
    border: ["#f0e2b4", "#b49a55", "#f3e8c0", "#9c8344"],
    borderWidth: 5,
    keylines: [["#c9ae69", 1], ["#2f6b4f", 0.8, "1 4"]],
    shadow: "rgb(190 225 220 / 0.3)",
  },
  front,
  inset: (kind) =>
    kind === "cover"
      ? { top: -791 + 190, side: -279 + 112, bottom: 0, fromPageBottom: 791 - 505 }
      : { top: kind === "invitation" ? 66 : 56, side: 26, bottom: 0, fromPageBottom: kind === "invitation" ? 180 : 150 },
  tokens: { title: "#0f3d44", text: "#123a38", name: "#6d531a", label: "#0f3d44", labelInk: "#f4e7bd", rule: "#a88c45", fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" },
  Ornament: () => <RuleOrnament color="#a88c45" mark={<Pic src={img("bloom")} style={{ position: "static", width: u(20) }} />} />,
});
