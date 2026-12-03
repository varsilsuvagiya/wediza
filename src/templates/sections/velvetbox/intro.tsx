"use client";

import { useEffect, useRef } from "react";
import type { TemplateIntroProps } from "../extension";
import { sfx } from "../dsi/audio";
import { dragStep } from "../dsi/culture/drag";
import { OpenFrame, useOpenCtl } from "../dsi/culture/open-frame";
import { initial } from "../dsi/format";
import { VELVET_ART as ART } from "./art";
import { velvetCopy } from "./strings";

/** The shared Intro keeps the opening on screen this long after the guest steps in (the original removed it after 1.4s). */
export const VELVET_OPEN_MS = 1400;

const vibrate = (p: number | number[]) => {
  try { navigator.vibrate?.(p); } catch { /* unsupported */ }
};

/**
 * Two steps. Pull the satin bow straight down (or tap it) and the ribbon slips away; then swipe up on the box (or tap it) and the
 * lid lifts, the tissue parts and a gold-foil monogram card rises, with a chime and a burst of gold sparks. The invitation card
 * is shown 4.3 seconds after the lid is lifted. Ported from the original script and open.js (Wed.ritual, O.drag).
 */
function Unboxing({ aria, hint2, mono }: { aria: string; hint2: string; mono: [string, string] }) {
  const ctl = useOpenCtl();
  const box = useRef<HTMLDivElement>(null);
  const bow = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const BOX = box.current, bw = bow.current;
    if (!BOX || !bw) return;
    const timers: number[] = [];
    const ac = new AbortController();
    const { signal } = ac;
    ctl.stage("closed");

    // step 1: the bow is pulled down; the painted box swaps to the lid, the loose ribbon and the bow
    dragStep(bw, {
      axis: "y",
      dist: () => Math.max(120, BOX.getBoundingClientRect().height * 0.28),
      playMs: 800,
      progress: ctl.setProgress,
      signal,
      onProgress: (p) => { BOX.style.setProperty("--pull", p.toFixed(3)); if (p > 0.01) BOX.classList.add("pulled"); },
      onDone: () => {
        ctl.stage("untied");
        vibrate(14);
        sfx("whoosh");
        timers.push(window.setTimeout(() => {
          // step 2: swipe up on the box to lift the lid
          ctl.stage("lid");
          if (hint2) ctl.hint(hint2);
          ctl.setProgress(0);
          dragStep(BOX, {
            axis: "y",
            dir: -1,
            dist: () => Math.max(120, BOX.getBoundingClientRect().height * 0.3),
            playMs: 900,
            progress: ctl.setProgress,
            signal,
            onProgress: (p) => BOX.style.setProperty("--lift", p.toFixed(3)),
            onDone: () => {
              ctl.stage("open");
              vibrate([12, 30, 18]);
              timers.push(window.setTimeout(() => { ctl.stage("tissue"); sfx("whoosh"); }, 500));
              timers.push(window.setTimeout(() => {
                ctl.stage("card");
                sfx("chime");
                const r = card.current?.getBoundingClientRect(), g = BOX.closest(".gate")?.getBoundingClientRect();
                if (r && g) ctl.fx()?.burst(80, r.left - g.left + r.width / 2, r.top - g.top + r.height / 2, { explode: true, speed: 3.6, r: 2.2, life: 140 });
              }, 1700));
              timers.push(window.setTimeout(() => ctl.complete(), 4300));
            },
          });
        }, 900));
      },
    });

    return () => { ac.abort(); timers.forEach((t) => window.clearTimeout(t)); };
  }, [ctl, hint2]);

  return (
    <>
      <div className="op-bg" aria-hidden="true">
        <picture>
          <source media="(min-aspect-ratio: 4/5)" srcSet={`${ART}/table-wide.webp`} />
          { }
          <img src={`${ART}/table.webp`} alt="" />
        </picture>
      </div>
      <div className="vbox" id="vbox" ref={box}>
        {/* Not draggable: a mouse swipe on the box must not turn into the browser dragging the picture away. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="b inside" src={`${ART}/box-inside.webp`} alt="" aria-hidden="true" draggable={false} />
        <div className="mcard" aria-hidden="true" ref={card}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={`${ART}/monogram-card.webp`} alt="" draggable={false} />
          <b className="mini">
            {mono[0]}
            <i>&amp;</i>
            {mono[1]}
          </b>
          <i className="sheen" />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="b open" src={`${ART}/box-open.webp`} alt="" aria-hidden="true" draggable={false} />
        <div className="tis l" aria-hidden="true" />
        <div className="tis r" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="b lid" src={`${ART}/lid.webp`} alt="" aria-hidden="true" draggable={false} />
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="b closed" src={`${ART}/box-closed.webp`} alt="" aria-hidden="true" draggable={false} />
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="rib h" src={`${ART}/ribbon.webp`} alt="" aria-hidden="true" draggable={false} />
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="rib v" src={`${ART}/ribbon.webp`} alt="" aria-hidden="true" draggable={false} />
        <button type="button" className="bow op-touch" id="bow" ref={bow} aria-label={aria}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={`${ART}/bow.webp`} alt="" />
        </button>
      </div>
    </>
  );
}

/** The Velvet Box opening: pull the ribbon, lift the lid, the tissue parts and a gold-foil monogram card rises. */
export function VelvetboxIntro({ opening, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const c = velvetCopy[locale] ?? velvetCopy.en;
  const [first, second] = brideFirst ? [bride, groom] : [groom, bride];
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
      fx={{ kind: "sparks", colors: ["#F3DFA2", "#E2C27A", "#FFF6D8", "#C9A45C"], rain: 0, max: 120, r: 2 }}
      scene={<div className="fill" style={{ backgroundImage: `url('${ART}/table.webp')` }} />}
    >
      <Unboxing aria={c.bowAria} hint2={c.gateHint2} mono={[initial(first), initial(second)]} />
    </OpenFrame>
  );
}
