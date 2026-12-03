"use client";

import { useEffect, useRef, useState } from "react";
import type { TemplateIntroProps } from "../extension";
import { sfx } from "../dsi/audio";
import { OpenFrame, useOpenCtl } from "../dsi/culture/open-frame";
import { JANNAT_ART as ART } from "./art";
import { Petals } from "./petals";
import { jannatCopy } from "./strings";

/** The shared Intro keeps the opening on screen this long after the guest steps in (the original removed it after 1.4s). */
export const JANNAT_OPEN_MS = 1400;

const ROUNDS = 1.5;
const TAU = Math.PI * 2;

const vibrate = (p: number | number[]) => {
  try { navigator.vibrate?.(p); } catch { /* unsupported */ }
};

/** One painting of the garden: the portrait one on phones, the wide one on laptops. */
function Garden({ name, className, id, imgRef }: { name: "garden-dry" | "garden-flow"; className: string; id?: string; imgRef?: React.Ref<HTMLImageElement> }) {
  return (
    <picture>
      <source media="(min-aspect-ratio: 4/5)" srcSet={`${ART}/${name}-wide.webp`} />
      <img className={className} id={id} ref={imgRef} src={`${ART}/${name}.webp`} alt="" />
    </picture>
  );
}

/**
 * Turn the brass fountain wheel round (about one and a half turns, with the pointer or a finger), or tap it once and it turns
 * by itself. While it turns the water fills the channel from the far end to the near end; when it is full the fountains rise,
 * santoor notes ring, sparks burst, petals fall and two bulbuls fly across, and the invitation card is shown 3.6 seconds later.
 * Ported from the original script and open.js (Wed.ritual).
 */
function FountainWheel({ aria }: { aria: string }) {
  const ctl = useOpenCtl();
  const stage = useRef<HTMLDivElement>(null);
  const chan = useRef<HTMLImageElement>(null);
  const key = useRef<HTMLDivElement>(null);
  const wheel = useRef<HTMLButtonElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    const KEY = key.current, wh = wheel.current, ch = chan.current, st = stage.current;
    if (!KEY || !wh || !ch || !st) return;
    const timers: number[] = [];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wideQ = window.matchMedia("(min-aspect-ratio: 4/5)");
    let rot = 0, acc = 0, last = 0, down = false, moved = 0, done = false, ticks = 0, auto = 0;
    ctl.stage("dry");

    /** The channel as a trapezoid in % of the painting: far end (top) to near end (bottom). */
    const clip = (p: number) => {
      const C = wideQ.matches ? { t: 50, b: 86.5, tl: 47.5, tr: 52.5, bl: 31, br: 70 } : { t: 47.5, b: 84.5, tl: 46.5, tr: 53.5, bl: 13, br: 86 };
      const y = C.t + (C.b - C.t) * p, l = C.tl + (C.bl - C.tl) * p, r = C.tr + (C.br - C.tr) * p;
      ch.style.clipPath = `polygon(${C.tl}% ${C.t - 1}%,${C.tr}% ${C.t - 1}%,${r.toFixed(2)}% ${y.toFixed(2)}%,${l.toFixed(2)}% ${y.toFixed(2)}%)`;
      ch.style.opacity = p > 0 ? "1" : "0";
    };
    clip(0);

    const finish = () => {
      done = true;
      cancelAnimationFrame(auto);
      wh.classList.remove("holding");
      clip(1);
      ctl.stage("flow");
      vibrate([16, 40, 26]);
      [0, 0.16, 0.32, 0.5].forEach((d, i) => timers.push(window.setTimeout(() => sfx("santoor", [587.33, 739.99, 880, 1174.66][i]), d * 1000)));
      const g = KEY.closest(".gate")?.getBoundingClientRect(), s = st.getBoundingClientRect();
      if (g) {
        const fy = s.top - g.top + s.height * (wideQ.matches ? 0.72 : 0.7), fxp = s.left - g.left + s.width * 0.5;
        [0, 500, 1000].forEach((d, i) => timers.push(window.setTimeout(() => ctl.fx()?.burst(46, fxp, fy - i * s.height * 0.05, { explode: true, speed: 3.2, r: 2, life: 120 }), 300 + d)));
      }
      if (!still) setBurst(true);
      timers.push(window.setTimeout(() => ctl.complete(), 3600));
    };

    const turn = (d: number) => {
      if (done) return;
      rot += d;
      wh.style.transform = `rotate(${(rot * 57.2958).toFixed(1)}deg)`;
      acc += Math.min(0.6, Math.abs(d));
      const p = Math.min(1, acc / (TAU * ROUNDS));
      ctl.setProgress(p);
      if (ring.current) ring.current.style.strokeDashoffset = (100 - p * 100).toFixed(1);
      clip(p * 0.96);
      const t = Math.floor(acc / (Math.PI / 3));
      if (t > ticks) { ticks = t; sfx("drop", 700 + (t % 6) * 90); vibrate(6); }
      if (p >= 1) finish();
    };

    /** A tap (or Enter) turns the wheel on its own. */
    const play = () => {
      if (done || auto) return;
      wh.classList.add("holding");
      const f = () => { turn(0.085); if (!done) auto = requestAnimationFrame(f); };
      f();
    };

    const at = (e: PointerEvent) => {
      const r = wh.getBoundingClientRect();
      return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
    };
    const ac = new AbortController();
    const { signal } = ac;
    KEY.addEventListener("pointerdown", (e) => {
      if (done || auto) return;
      down = true; moved = 0; last = at(e);
      wh.classList.add("holding");
      try { KEY.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
      if (e.cancelable) e.preventDefault();
    }, { signal });
    KEY.addEventListener("pointermove", (e) => {
      if (!down || done) return;
      const a = at(e);
      let d = a - last;
      if (d > Math.PI) d -= TAU;
      if (d < -Math.PI) d += TAU;
      last = a; moved += Math.abs(d);
      turn(d);
    }, { signal });
    const up = () => {
      if (!down) return;
      down = false;
      if (!done && moved < 0.15) play(); else wh.classList.remove("holding");
    };
    KEY.addEventListener("pointerup", up, { signal });
    KEY.addEventListener("pointercancel", up, { signal });
    wh.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); play(); } }, { signal });

    return () => { ac.abort(); cancelAnimationFrame(auto); timers.forEach((t) => window.clearTimeout(t)); };
  }, [ctl]);

  return (
    <>
      <div className="stage" id="stage" ref={stage} aria-hidden="true">
        <Garden name="garden-dry" className="bg dry" />
        <Garden name="garden-flow" className="bg chan" id="chan" imgRef={chan} />
        <Garden name="garden-flow" className="bg flow" />
        <i className="sun" aria-hidden="true" />
      </div>
      <div className="op-birds" aria-hidden="true">
        {burst && [1, 3].map((b, i) => (
          <i className={i ? "rtl" : undefined} style={{ "--y": `${16 + i * 12}%`, "--d": `${0.6 + i * 0.5}s` } as React.CSSProperties} key={b}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
            <img src={`${ART}/bulbul-${b}.webp`} alt="" />
          </i>
        ))}
      </div>
      <Petals n={burst ? 16 : 0} burst className="op-petals" />
      <div className="key" id="key" ref={key}>
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="post" src={`${ART}/post.webp`} alt="" aria-hidden="true" />
        <div className="wb">
          <svg className="orbit" viewBox="0 0 100 100" aria-hidden="true">
            <circle className="guide" cx="50" cy="50" r="46" />
            <circle className="done" cx="50" cy="50" r="46" pathLength="100" ref={ring} />
          </svg>
          <button type="button" className="wheel op-touch" id="wheel" ref={wheel} aria-label={aria}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
            <img src={`${ART}/wheel.webp`} alt="" />
          </button>
          <i className="arrow" aria-hidden="true" />
        </div>
      </div>
    </>
  );
}

/** Jannat Bagh opening: turn the brass fountain wheel and the water fills the channel and the garden blooms. */
export function JannatIntro({ opening, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const c = jannatCopy[locale] ?? jannatCopy.en;
  return (
    <OpenFrame
      opening={opening}
      onOpen={onOpen}
      groom={groom}
      bride={bride}
      brideFirst={brideFirst}
      isoDate={isoDate}
      stage="dry"
      copy={{ kicker: c.gateKicker, line: c.gateLine, hint: c.gateHint, skip: c.gateSkip, button: c.gateButton, doneHint: c.gateDone }}
      fx={{ kind: "sparks", colors: ["#FFFFFF", "#E6F4FA", "#FFE7C2", "#F8C9D4"], rain: 0, max: 130, r: 2 }}
      scene={<div className="fill" style={{ backgroundImage: `url('${ART}/garden-dry.webp')` }} />}
    >
      <FountainWheel aria={c.wheelAria} />
    </OpenFrame>
  );
}
