import { Pic, RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";
import { SHAPES } from "../../kankotri/traditional/floral";
import type { TraditionalPageKind } from "../../kankotri/traditional/skin";

/**
 * Mor skin of the traditional kankotri: the teal feather-scale silk, an ivory arch with a gilt and teal edge, the peacock
 * toran at the head and the website's peacock with its tail spread at the foot. All art is the template's own.
 */
const A = "/templates/mor";

/** A fan of single feathers turning about (cx, bottom): `len` is a feather's length. */
function Fan({ cx, bottom, len, angles }: { cx: number; bottom: number; len: number; angles: number[] }) {
  const w = (len * 100) / 420;
  return (
    <>
      {angles.map((a) => (
        <Pic key={a} src={`${A}/feather-300.webp`} style={{ left: u(cx - w / 2), bottom: u(bottom), width: u(w), transform: `rotate(${a}deg)`, transformOrigin: "50% 100%" }} />
      ))}
    </>
  );
}

const Peacock = ({ width, bottom = 0 }: { width: number; bottom?: number }) => <Pic src={`${A}/peacock-720.webp`} style={{ left: u(279.5 - width / 2), bottom: u(bottom), width: u(width) }} />;

/** Three feathers springing from each foot corner: a tall one hugging the side, two low ones leaning in under the text. */
function Corners({ tall = 236, low = 168, lean = 0 }: { tall?: number; low?: number; lean?: number }) {
  return (
    <>
      {([[3 + lean, tall], [40 + lean, low], [66 + lean, low]] as const).map(([angle, len]) => (
        <Fan key={angle} cx={12} bottom={4} len={len} angles={[angle]} />
      ))}
      {([[3 + lean, tall], [40 + lean, low], [66 + lean, low]] as const).map(([angle, len]) => (
        <Fan key={-angle} cx={547} bottom={4} len={len} angles={[-angle]} />
      ))}
    </>
  );
}

function front(kind: TraditionalPageKind, index: number) {
  return (
    <>
      <Pic src={`${A}/toran.webp`} style={{ left: 0, top: 0, width: "100%" }} />
      {kind === "cover" ? (
        <>
          <Fan cx={279.5} bottom={20} len={272} angles={[-84, 84, -70, 70, -56, 56, -42, 42, -28, 28, -14, 14, 0]} />
          <Peacock width={214} />
        </>
      ) : (
        <>
          <Pic src={`${A}/border-1170.webp`} style={{ left: 0, bottom: 0, width: "100%" }} />
          {kind === "invitation" ? (
            <>
              <Fan cx={279.5} bottom={10} len={150} angles={[-80, 80, -62, 62, -44, 44, -24, 24]} />
              <Peacock width={120} />
              <Corners />
            </>
          ) : kind === "events" ? (
            <Corners tall={index % 2 ? 210 : 250} lean={index % 2 ? 5 : 0} />
          ) : kind === "family" ? (
            <>
              <Peacock width={104} />
              <Corners tall={200} low={156} lean={index % 2 ? 6 : 2} />
            </>
          ) : index % 2 ? (
            <>
              <Fan cx={279.5} bottom={8} len={140} angles={[-84, 84, -66, 66, -48, 48, -30, 30, -12, 12]} />
              <Peacock width={116} />
            </>
          ) : (
            <>
              <Peacock width={130} />
              <Corners />
            </>
          )}
        </>
      )}
    </>
  );
}

export const morTraditional = sceneSkin({
  id: "mor",
  scene: () => ({ background: `url(${A}/silk.webp) 50% 0 / ${u(240)} ${u(240)} repeat, #0b3f52` }),
  panel: (kind) => (kind === "cover" ? { top: 66, left: 46, right: 46, bottom: 170 } : { top: 66, left: 30, right: 30, bottom: 72 }),
  panelStyle: { path: SHAPES.ogee, fill: ["#fffdf4", "#f8efd8"], border: ["#f3dc9a", "#b8903a", "#f7e6b0", "#9c7526"], borderWidth: 6, keylines: [["#0f5a6e", 2], ["#b8903a", 0.8, "1 4"]], shadow: "rgb(0 0 0 / 0.45)" },
  front,
  inset: (kind) =>
    kind === "cover"
      ? { top: 46, side: 30, bottom: 0, fromPageBottom: 260 }
      : { top: 48, side: 22, bottom: 0, fromPageBottom: kind === "invitation" ? 166 : 150 },
  tokens: { title: "#0c4f63", text: "#173f47", name: "#a11d4f", label: "#0f5a6e", labelInk: "#f9e9b8", rule: "#b8903a", fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" },
  base: 13,
  Ornament: () => <RuleOrnament color="#b8903a" mark={<Pic src={`${A}/mark.webp`} style={{ position: "static", width: u(15) }} />} />,
});
