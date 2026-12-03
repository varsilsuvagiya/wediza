"use client";

import { useEffect, useRef } from "react";
import type { TemplateIntroProps } from "../extension";
import { sfx } from "../dsi/audio";
import { OpenFrame, useOpenCtl } from "../dsi/culture/open-frame";
import { HAVELI_ART as ART } from "./art";
import { haveliCopy } from "./strings";

/** The shared Intro keeps the opening on screen this long after the guest steps in (the original removed it after 1.4s). */
export const HAVELI_OPEN_MS = 1400;

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** The courtyard in old sepia (flickering) and the same courtyard in colour, which opens out from the record. */
function Courtyard({ court }: { court: React.RefObject<HTMLDivElement | null> }) {
  const pic = (cls: string) => (
    <picture className={cls}>
      <source media="(min-aspect-ratio: 4/5)" srcSet={`${ART}/courtyard-wide.webp`} />
      <img src={`${ART}/courtyard.webp`} alt="" />
    </picture>
  );
  return (
    <div className="hg-court" id="hgCourt" ref={court} aria-hidden="true">
      {pic("sep")}
      {pic("col")}
    </div>
  );
}

/**
 * Drop the needle: drag the tone arm down onto the spinning record (or tap it). The music starts, colour spreads out from
 * the record across the courtyard, sparks burst and the pigeons fly; five seconds later the invitation is shown.
 * Ported from the original script and open.js (O.drag, O.stage).
 */
function Gramophone({ aria }: { aria: string }) {
  const ctl = useOpenCtl();
  const court = useRef<HTMLDivElement>(null);
  const gram = useRef<HTMLDivElement>(null);
  const arm = useRef<HTMLButtonElement>(null);
  const rec = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = arm.current, g = gram.current;
    if (!el || !g) return;
    ctl.stage("sepia");
    const timers: number[] = [];
    let p = 0, start: number | null = null, base = 0, done = false, moved = false, anim = 0;
    const dist = () => Math.max(90, g.getBoundingClientRect().width * 0.28);
    const set = (v: number) => { p = clamp(v); g.style.setProperty("--drop", p.toFixed(3)); ctl.setProgress(p); };
    const to = (target: number, cb?: () => void) => {
      cancelAnimationFrame(anim);
      const from = p, t0 = performance.now(), d = target === 1 ? 1100 : 380;
      const f = (t: number) => {
        const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3);
        set(from + (target - from) * e);
        if (k < 1) anim = requestAnimationFrame(f); else cb?.();
      };
      f(t0);
    };

    function landed() {
      ctl.stage("play");
      try { navigator.vibrate?.(10); } catch { /* unsupported */ }
      sfx("needle");
      // the music starts the moment the needle touches the record
      const music = document.querySelector<HTMLButtonElement>("[data-music]");
      if (music && !music.classList.contains("playing")) timers.push(window.setTimeout(() => music.click(), 350));
      // the colour spreads out from the record
      const r = rec.current?.getBoundingClientRect(), gate = g?.closest(".gate")?.getBoundingClientRect();
      if (!r || !gate) return;
      const cx = r.left - gate.left + r.width / 2, cy = r.top - gate.top + r.height / 2;
      court.current?.style.setProperty("--cx", ((cx / gate.width) * 100).toFixed(1) + "%");
      court.current?.style.setProperty("--cy", ((cy / gate.height) * 100).toFixed(1) + "%");
      timers.push(window.setTimeout(() => { ctl.stage("color"); ctl.fx()?.burst(70, cx, cy, { explode: true, speed: 3.2, r: 2, life: 130 }); }, 900));
      timers.push(window.setTimeout(() => ctl.fx()?.rain(0.3), 1800));
      timers.push(window.setTimeout(() => ctl.complete(), 5200));
    }
    const finish = () => { if (done) return; done = true; el.classList.remove("dragging"); landed(); };

    const ac = new AbortController();
    const { signal } = ac;
    el.addEventListener("pointerdown", (e) => {
      if (done) return;
      cancelAnimationFrame(anim);
      start = e.clientY; base = p; moved = false;
      try { el.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
      el.classList.add("dragging");
    }, { signal });
    el.addEventListener("pointermove", (e) => {
      if (start == null || done) return;
      const d = e.clientY - start;
      if (Math.abs(d) > 6) moved = true;
      set(base + d / dist());
    }, { signal });
    const up = () => {
      if (start == null || done) return;
      start = null;
      el.classList.remove("dragging");
      if (!moved || p >= 0.45) to(1, finish); else to(0);
    };
    el.addEventListener("pointerup", up, { signal });
    el.addEventListener("pointercancel", up, { signal });
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); to(1, finish); } }, { signal });

    return () => { ac.abort(); cancelAnimationFrame(anim); timers.forEach((t) => window.clearTimeout(t)); };
  }, [ctl]);

  return (
    <>
      <Courtyard court={court} />
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="hg-chand" src={`${ART}/chandelier.webp`} alt="" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="hg-chand c2" src={`${ART}/chandelier.webp`} alt="" aria-hidden="true" />
      <div className="gram" id="gram" ref={gram}>
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="gb" src={`${ART}/gramophone.webp`} alt="" aria-hidden="true" />
        <div className="rec" aria-hidden="true" ref={rec}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={`${ART}/record.webp`} alt="" />
        </div>
        <i className="spindle" aria-hidden="true" />
        <i className="armbase" aria-hidden="true" />
        <button type="button" className="arm op-touch" id="arm" ref={arm} aria-label={aria}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img src={`${ART}/tone-arm-r.webp`} alt="" />
          <i className="glow" />
        </button>
      </div>
      <div className="hg-grain" aria-hidden="true" />
      <div className="hg-birds" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="b1" src={`${ART}/pigeon-1.webp`} alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="b2" src={`${ART}/pigeon-2.webp`} alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="b3" src={`${ART}/pigeon-3.webp`} alt="" />
      </div>
    </>
  );
}

/** Haveli Gramophone opening: drop the needle on the gramophone and the sepia haveli fills with colour. */
export function HaveliIntro({ opening, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const c = haveliCopy[locale] ?? haveliCopy.en;
  return (
    <OpenFrame
      opening={opening}
      onOpen={onOpen}
      groom={groom}
      bride={bride}
      brideFirst={brideFirst}
      isoDate={isoDate}
      stage="sepia"
      copy={{ kicker: c.gateKicker, line: c.gateLine, hint: c.gateHint, skip: c.gateSkip, button: c.gateButton, doneHint: c.gateDone }}
      fx={{ kind: "sparks", colors: ["#F3DFA2", "#E2C27A", "#FFF6D8", "#C9A45C"], rain: 0, max: 140, r: 2 }}
      scene={<div className="fill" style={{ backgroundImage: `url('${ART}/courtyard.webp')` }} />}
    >
      <Gramophone aria={c.needleAria} />
    </OpenFrame>
  );
}
