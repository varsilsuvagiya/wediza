import { Pic, RuleOrnament, sceneSkin, u } from "../../kankotri/traditional/scene";
import { SHAPES } from "../../kankotri/traditional/floral";
import type { TraditionalPageKind } from "../../kankotri/traditional/skin";

/**
 * Rangoli skin of the traditional kankotri: the dark courtyard night, a marble-cream panel, the powder border and corner
 * rangolis, the website's five-ringed rangoli spreading from the foot and the plate of powders. All art is the template's.
 */
const A = "/templates/rangoli";

/** The five rings laid over each other, centred on (x, y from the foot); the page crops what falls outside. */
function Rings({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <>
      {[4, 3, 2, 1].map((n) => (
        <Pic key={n} src={`${A}/ring${n}-1170.webp`} style={{ left: u(x - w / 2), bottom: u(y - w / 2), width: u(w) }} />
      ))}
    </>
  );
}

const Thali = ({ w, x = 279.5, bottom = 36 }: { w: number; x?: number; bottom?: number }) => <Pic src={`${A}/thali-960.webp`} style={{ left: u(x - w / 2), bottom: u(bottom), width: u(w) }} />;

function Bloom({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  return <Pic src={`${A}/bloom.webp`} style={{ left: u(x - w / 2), bottom: u(bottom), width: u(w) }} />;
}

function front(kind: TraditionalPageKind, index: number) {
  const cw = kind === "cover" ? 138 : 104;
  return (
    <>
      {kind === "cover" ? (
        <>
          <Rings x={279.5} y={20} w={470} />
          <Thali w={230} />
        </>
      ) : kind === "invitation" ? (
        <>
          <Rings x={279.5} y={0} w={350} />
          <Thali w={150} bottom={30} />
        </>
      ) : kind === "events" ? (
        <>
          <Rings x={index % 2 ? 559 : 0} y={20} w={280} />
          <Rings x={index % 2 ? 0 : 559} y={20} w={210} />
          <Thali w={104} />
        </>
      ) : kind === "family" ? (
        <>
          <Rings x={0} y={20} w={index % 2 ? 220 : 270} />
          <Rings x={559} y={20} w={index % 2 ? 270 : 220} />
          <Bloom x={279.5} bottom={40} w={78} />
        </>
      ) : index % 2 ? (
        <>
          <Rings x={279.5} y={0} w={330} />
          <Bloom x={279.5} bottom={36} w={100} />
          <Thali w={100} x={84} />
          <Thali w={100} x={475} />
        </>
      ) : (
        <>
          <Rings x={0} y={0} w={320} />
          <Rings x={559} y={0} w={320} />
          <Thali w={150} />
        </>
      )}
      <Pic src={`${A}/border.webp`} style={{ left: 0, top: 0, width: "100%" }} />
      <Pic src={`${A}/border.webp`} style={{ left: 0, bottom: 0, width: "100%" }} />
      <Pic src={`${A}/corner.webp`} style={{ left: 0, top: u(42), width: u(cw) }} />
      <Pic src={`${A}/corner.webp`} style={{ right: 0, top: u(42), width: u(cw), transform: "scaleX(-1)" }} />
    </>
  );
}

export const rangoliTraditional = sceneSkin({
  id: "rgl",
  scene: () => ({ background: `url(${A}/night.webp) 50% 0 / ${u(240)} ${u(240)} repeat, #262040` }),
  panel: (kind) => (kind === "cover" ? { top: 62, left: 44, right: 44, bottom: 168 } : { top: 62, left: 32, right: 32, bottom: 80 }),
  panelStyle: { path: SHAPES.round, fill: ["#fffaea", "#f6e6c4"], border: ["#f4d58a", "#b8862e", "#f6dea0", "#9a6c1c"], borderWidth: 6, keylines: [["#c8175f", 2], ["#0f7f7a", 1.4, "1 5"]], shadow: "rgb(0 0 0 / 0.5)" },
  front,
  inset: (kind) =>
    kind === "cover"
      ? { top: 46, side: 32, bottom: 0, fromPageBottom: 262 }
      : { top: 46, side: 24, bottom: 0, fromPageBottom: kind === "invitation" ? 180 : kind === "page" ? 172 : 156 },
  tokens: { title: "#b01456", text: "#2c2147", name: "#c0145a", label: "#0f6f6b", labelInk: "#fff3cf", rule: "#b8862e", fontTitle: "var(--w-font-display)", fontText: "var(--w-font-body)", fontName: "var(--w-font-display)" },
  base: 13,
  Ornament: () => <RuleOrnament color="#b8862e" mark={<Pic src={`${A}/bloom.webp`} style={{ position: "static", width: u(17) }} />} />,
});
