import { SHAPES } from "../../kankotri/traditional/floral";
import { Pic, sceneSkin, u } from "../../kankotri/traditional/scene";
import type { TraditionalPageKind } from "../../kankotri/traditional/skin";
import { HAVELI_ART as A } from "./art";

/**
 * Haveli Gramophone skin of the traditional kankotri: the website's painted courtyard, lamplit room and lit facade behind an
 * old letterpress card, with the chandelier overhead and the gramophone, lamps, pigeons and keepsakes at its foot.
 */
const F_B = `"PL Cormorant Garamond", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
const F_D = `"PL Limelight", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
const F_S = `"PL Pinyon Script", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), cursive`;

const SCENES = ["courtyard", "night-lit", "room"];
const sceneOf = (kind: TraditionalPageKind, index: number) =>
  kind === "cover" ? 1 : kind === "invitation" ? 0 : kind === "events" ? 2 + index : kind === "family" ? 1 + index : index;

/** A gramophone with its record on the turntable. */
function Gramophone({ left, bottom, width }: { left: number; bottom: number; width: number }) {
  return (
    <div style={{ position: "absolute", left: u(left), bottom: u(bottom), width: u(width), aspectRatio: "852 / 1218", filter: "drop-shadow(0 8px 10px rgb(0 0 0 / 0.6))" }}>
      <Pic src={`${A}/gramophone.webp`} style={{ inset: 0, width: "100%", height: "100%" }} />
      <Pic src={`${A}/record.webp`} style={{ left: "17.4%", top: "42.3%", width: "52.6%", transform: "scaleY(.283)" }} />
    </div>
  );
}

export const haveliTraditional = sceneSkin({
  id: "hav",
  scene: (kind, index) => ({ src: `${A}/${SCENES[sceneOf(kind, index) % SCENES.length]}.webp`, position: "50% 40%" }),
  panel: (kind) =>
    kind === "cover" ? { top: 62, left: 54, right: 54, bottom: 244 } : kind === "invitation" ? { top: 62, left: 44, right: 44, bottom: 112 } : { top: 54, left: 38, right: 38, bottom: 94 },
  panelStyle: { path: SHAPES.ogee, fill: ["#fbf3df", "#f1e2c0"], border: ["#f3dc9c", "#a8823e", "#f8e8b8", "#7a5a22"], borderWidth: 7, keylines: [["#6E1A1F", 1.6], ["#1f5a41", 0.8]], shadow: "rgb(0 0 0 / 0.6)" },
  front: (kind, index) => {
    const chandelier = <Pic src={`${A}/chandelier.webp`} style={{ left: "50%", marginLeft: u(kind === "cover" ? -55 : -42), top: u(kind === "cover" ? -24 : -22), width: u(kind === "cover" ? 110 : 84) }} />;
    if (kind === "cover")
      return (
        <>
          {chandelier}
          <Pic src={`${A}/pigeon-1.webp`} style={{ left: u(2), top: u(28), width: u(108) }} />
          <Pic src={`${A}/pigeon-2.webp`} style={{ right: u(2), top: u(28), width: u(96) }} />
          <Gramophone left={192} bottom={8} width={168} />
          <Pic src={`${A}/trunk.webp`} style={{ left: u(2), bottom: u(6), width: u(176) }} />
          <Pic src={`${A}/lamp.webp`} style={{ right: u(14), bottom: u(8), width: u(92) }} />
          <Pic src={`${A}/roses.webp`} style={{ right: u(72), bottom: u(2), width: u(150) }} />
        </>
      );
    const k = (kind === "invitation" ? 0 : kind === "events" ? 1 + index : kind === "family" ? 2 + index : 3 + index) % 4;
    return (
      <>
        {chandelier}
        {k === 0 && (
          <>
            <Gramophone left={6} bottom={8} width={116} />
            <Pic src={`${A}/lamp.webp`} style={{ right: u(18), bottom: u(8), width: u(72) }} />
            <Pic src={`${A}/roses.webp`} style={{ left: u(200), bottom: u(20), width: u(170) }} />
          </>
        )}
        {k === 1 && (
          <>
            <Pic src={`${A}/camera.webp`} style={{ left: u(8), bottom: u(8), width: u(112) }} />
            <Pic src={`${A}/letters.webp`} style={{ right: u(8), bottom: u(10), width: u(130) }} />
            <Pic src={`${A}/pigeon-1.webp`} style={{ left: u(222), bottom: u(12), width: u(110) }} />
          </>
        )}
        {k === 2 && (
          <>
            <Pic src={`${A}/trunk.webp`} style={{ left: u(4), bottom: u(8), width: u(158) }} />
            <Gramophone left={433} bottom={8} width={116} />
            <Pic src={`${A}/roses.webp`} style={{ left: u(205), bottom: u(22), width: u(165) }} />
          </>
        )}
        {k === 3 && (
          <>
            <Pic src={`${A}/lamp.webp`} style={{ left: u(16), bottom: u(8), width: u(72) }} />
            <Pic src={`${A}/lamp.webp`} style={{ right: u(16), bottom: u(8), width: u(72) }} />
            <Pic src={`${A}/pigeon-2.webp`} style={{ left: u(128), bottom: u(12), width: u(100) }} />
            <Pic src={`${A}/pigeon-1.webp`} style={{ right: u(120), bottom: u(12), width: u(116) }} />
          </>
        )}
      </>
    );
  },
  inset: (kind) =>
    kind === "cover" ? { top: 74, side: 36, bottom: 20 } : kind === "invitation" ? { top: 70, side: 36, bottom: 40 } : { top: 66, side: 34, bottom: 42 },
  tokens: (locale) => ({ title: "#6E1A1F", text: "#2e2219", name: "#7d1f24", label: "#6E1A1F", labelInk: "#F4EAD5", rule: "#A8823E", fontTitle: locale === "en" ? F_D : F_B, fontText: F_B, fontName: locale === "en" ? F_S : F_B }),
  base: 12.5,
  Ornament: () => <Pic src={`${A}/divider.webp`} style={{ position: "static", width: "66%" }} />,
});
