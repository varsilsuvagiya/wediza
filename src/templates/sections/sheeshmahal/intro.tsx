"use client";

import { useEffect, useRef } from "react";
import type { TemplateIntroProps } from "../extension";
import { sfx } from "../dsi/audio";
import { holdStep } from "../dsi/culture/hold";
import { OpenFrame, useOpenCtl } from "../dsi/culture/open-frame";
import { SHEESH_ART as ART } from "./art";
import { askTilt, createGlint } from "./glint";
import { sheeshCopy } from "./strings";

/** The shared Intro keeps the opening on screen this long after the guest steps in (the original removed it after 1.4s). */
export const SHEESH_OPEN_MS = 1400;

const vibrate = (p: number | number[]) => {
  try { navigator.vibrate?.(p); } catch { /* unsupported */ }
};

/**
 * A dark mirror hall with one candle. Press and hold the candle for about 2.2 seconds (a flame grows on its wick and a progress bar
 * fills; let go early and it drains back over about four seconds, so the guest can try again). When it is lit the hall fades in, a wave
 * of mirror glints sweeps out from the candle and gold sparks burst; 3.4 seconds later the invitation card appears. Ported from the
 * original script and open.js (Wed.ritual, O.hold).
 */
function Candle({ aria }: { aria: string }) {
  const ctl = useOpenCtl();
  const stage = useRef<HTMLDivElement>(null);
  const candle = useRef<HTMLButtonElement>(null);
  const glint = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const st = stage.current, cd = candle.current, cv = glint.current;
    if (!st || !cd || !cv) return;
    const ac = new AbortController();
    const { signal } = ac;
    const gl = createGlint(cv, { zone: 0.66, top: true, max: 190, per: 4200, gain: 0.18 });
    let timer = 0;
    ctl.stage("dark");
    holdStep(cd, {
      ms: 2200,
      progress: ctl.setProgress,
      signal,
      onStart: () => { sfx("click"); askTilt(); },
      onDone: () => {
        sfx("chime");
        vibrate([18, 40, 30]);
        ctl.stage("lit");
        const box = st.getBoundingClientRect(), c = ctl.center(cd), wick = cd.offsetHeight * 0.42;
        if (gl) { gl.gain(1); gl.wave((c[0] - box.left) / box.width, (c[1] - box.top - wick) / box.height); }
        ctl.fx()?.burst(70, c[0], c[1] - wick, { explode: true, speed: 4, r: 2.2, life: 140 });
        timer = window.setTimeout(() => ctl.complete(), 3400);
      },
    });
    return () => { ac.abort(); window.clearTimeout(timer); gl?.destroy(); };
  }, [ctl]);

  return (
    <div className="stage" id="stage" ref={stage}>
      <picture>
        <source media="(min-aspect-ratio: 4/5)" srcSet={`${ART}/hall-dark-wide.webp`} />
        <img className="bg dark" src={`${ART}/hall-dark.webp`} alt="" />
      </picture>
      <picture>
        <source media="(min-aspect-ratio: 4/5)" srcSet={`${ART}/hall-lit-wide.webp`} />
        <img className="bg lit" src={`${ART}/hall-lit.webp`} alt="" />
      </picture>
      <canvas className="glint" id="opGlint" ref={glint} aria-hidden="true" />
      <i className="warm" aria-hidden="true" />
      <button type="button" className="candle op-touch" id="candle" ref={candle} aria-label={aria}>
        <i className="ring" aria-hidden="true" />
        <i className="halo" aria-hidden="true" />
        <i className="flame" aria-hidden="true" />
      </button>
    </div>
  );
}

/** The Sheesh Mahal opening: press and hold the candle and the palace of mirrors lights up. */
export function CandleIntro({ opening, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const c = sheeshCopy[locale] ?? sheeshCopy.en;
  return (
    <OpenFrame
      opening={opening}
      onOpen={onOpen}
      groom={groom}
      bride={bride}
      brideFirst={brideFirst}
      isoDate={isoDate}
      stage="dark"
      copy={{ kicker: c.gateKicker, line: c.gateLine, hint: c.gateHint, skip: c.gateSkip, button: c.gateButton, doneHint: c.gateDone }}
      fx={{ kind: "sparks", colors: ["#FFE3A3", "#FFD27A", "#FFF6DE"], rain: 0, max: 90, r: 1.8 }}
      scene={<div className="fill" style={{ backgroundImage: `url('${ART}/hall-dark.webp')` }} />}
    >
      <Candle aria={c.candleAria} />
    </OpenFrame>
  );
}
