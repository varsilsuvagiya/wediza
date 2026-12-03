"use client";

import { useEffect, useRef, useState } from "react";
import type { TemplateIntroProps } from "../extension";
import { sfx } from "../dsi/audio";
import { OpenFrame, useOpenCtl } from "../dsi/culture/open-frame";
import { AYODHYA_ART as ART } from "./art";
import { Petals } from "./petals";
import { ayodhyaCopy } from "./strings";

/** The shared Intro keeps the opening on screen this long after the guest steps in (the original removed it after 1.4s). */
export const AYODHYA_OPEN_MS = 1400;

const ROUNDS = 2;
const TAU = Math.PI * 2;

const vibrate = (p: number | number[]) => {
  try { navigator.vibrate?.(p); } catch { /* unsupported */ }
};

/**
 * Circle the aarti thali before the temple doors (pointer or finger, two full rounds; a bell rings every half turn), or tap it and
 * it circles by itself. After two rounds the doors swing open on a golden sanctum, sparks burst and marigold petals fall; the
 * invitation card is shown 3.9 seconds later. Ported from the original script and open.js (Wed.ritual).
 */
function AartiThali({ aria }: { aria: string }) {
  const ctl = useOpenCtl();
  const mandir = useRef<HTMLDivElement>(null);
  const thali = useRef<HTMLButtonElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    const M = mandir.current, th = thali.current;
    if (!M || !th) return;
    const timers: number[] = [];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ang = Math.PI / 2, acc = 0, last = 0, down = false, moved = 0, done = false, bells = 0, auto = 0;
    ctl.stage("closed");

    /** The point the thali circles (50% across, 58.5% down the temple) and the radius of its path (27% of the width). */
    const center = (): [number, number, number] => {
      const r = M.getBoundingClientRect();
      return [r.left + r.width * 0.5, r.top + r.height * 0.585, r.width * 0.27];
    };
    const place = () => {
      const c = center();
      th.style.setProperty("--tx", (Math.cos(ang) * c[2]).toFixed(1) + "px");
      th.style.setProperty("--ty", (Math.sin(ang) * c[2]).toFixed(1) + "px");
    };
    const finish = () => {
      done = true;
      cancelAnimationFrame(auto);
      th.classList.remove("holding");
      ctl.stage("open");
      vibrate([18, 40, 30]);
      sfx("bell");
      const r = M.getBoundingClientRect(), g = M.closest(".gate")?.getBoundingClientRect();
      if (g) timers.push(window.setTimeout(() => ctl.fx()?.burst(90, r.left - g.left + r.width / 2, r.top - g.top + r.height * 0.58, { explode: true, speed: 4.4, r: 2.4, life: 150 }), 500));
      if (!still) setBurst(true);
      timers.push(window.setTimeout(() => ctl.complete(), 3900));
    };
    const grow = (d: number) => {
      if (done) return;
      acc += Math.min(0.7, Math.abs(d));
      const p = Math.min(1, acc / (TAU * ROUNDS));
      ctl.setProgress(p);
      if (ring.current) ring.current.style.strokeDashoffset = (100 - p * 100).toFixed(1);
      const b = Math.floor(acc / Math.PI);
      if (b > bells) { bells = b; sfx("bell"); vibrate(10); }
      if (p >= 1) finish();
    };
    /** A tap (or Enter) performs the aarti on its own. */
    const play = () => {
      if (done || auto) return;
      th.classList.add("holding");
      const f = () => { ang += 0.075; place(); grow(0.075); if (!done) auto = requestAnimationFrame(f); };
      f();
    };

    place();
    const at = (e: PointerEvent) => { const c = center(); return Math.atan2(e.clientY - c[1], e.clientX - c[0]); };
    const ac = new AbortController();
    const { signal } = ac;
    window.addEventListener("resize", place, { passive: true, signal });
    M.addEventListener("pointerdown", (e) => {
      if (done || auto) return;
      down = true; moved = 0; last = at(e);
      th.classList.add("holding");
      try { M.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
      if (e.cancelable) e.preventDefault();
    }, { signal });
    M.addEventListener("pointermove", (e) => {
      if (!down || done) return;
      const a = at(e);
      let d = a - last;
      if (d > Math.PI) d -= TAU;
      if (d < -Math.PI) d += TAU;
      last = a; moved += Math.abs(d); ang = a;
      place();
      grow(d);
    }, { signal });
    const up = () => {
      if (!down) return;
      down = false;
      if (!done && moved < 0.15) play(); else th.classList.remove("holding");
    };
    M.addEventListener("pointerup", up, { signal });
    M.addEventListener("pointercancel", up, { signal });
    th.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); play(); } }, { signal });

    return () => { ac.abort(); cancelAnimationFrame(auto); timers.forEach((t) => window.clearTimeout(t)); };
  }, [ctl]);

  return (
    <>
      <div className="op-bg" aria-hidden="true">
        <picture>
          <source media="(min-aspect-ratio: 6/5)" srcSet={`${ART}/temple-wide.webp`} />
          { }
          <img src={`${ART}/temple.webp`} alt="" />
        </picture>
      </div>
      <div className="mandir" id="mandir" ref={mandir}>
        <div className="sanct" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={`${ART}/sanctum.webp`} alt="" />
          <i className="rays" />
        </div>
        <div className="doors" aria-hidden="true">
          <i className="dl">
            {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
            <img src={`${ART}/door.webp`} alt="" />
          </i>
          <i className="dr">
            {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
            <img src={`${ART}/door.webp`} alt="" />
          </i>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="frame" src={`${ART}/doorway.webp`} alt="" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="flag" src={`${ART}/dhwaja.webp`} alt="" aria-hidden="true" />
        <svg className="orbit" viewBox="0 0 100 100" aria-hidden="true">
          <circle className="gring" cx="50" cy="50" r="46" />
          <circle className="guide" cx="50" cy="50" r="46" />
          <circle className="done" cx="50" cy="50" r="46" pathLength="100" ref={ring} />
        </svg>
        <button type="button" className="thali op-touch" id="thali" ref={thali} aria-label={aria}>
          <i className="glow" aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={`${ART}/thali.webp`} alt="" />
        </button>
      </div>
      <Petals n={burst ? 18 : 0} fast className="op-petals" />
    </>
  );
}

/** Ayodhya opening: circle the aarti thali twice and the temple doors swing open. */
export function AyodhyaIntro({ opening, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const c = ayodhyaCopy[locale] ?? ayodhyaCopy.en;
  return (
    <OpenFrame
      opening={opening}
      onOpen={onOpen}
      groom={groom}
      bride={bride}
      brideFirst={brideFirst}
      isoDate={isoDate}
      stage="closed"
      copy={{ kicker: c.gateKicker, line: c.gateLine, hint: c.gateHint, skip: c.gateSkip, button: c.gateButton, doneHint: c.gateDone }}
      fx={{ kind: "sparks", colors: ["#FFD27A", "#FFB347", "#FFF1C9", "#FF8A3D"], rain: 0, max: 120, r: 2 }}
      scene={<div className="fill" style={{ backgroundImage: `url('${ART}/temple.webp')` }} />}
    >
      <AartiThali aria={c.thaliAria} />
    </OpenFrame>
  );
}
