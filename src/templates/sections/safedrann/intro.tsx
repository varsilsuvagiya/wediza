"use client";

import { useEffect, useRef } from "react";
import type { TemplateIntroProps } from "../extension";
import { sfx } from "../dsi/audio";
import { dragStep } from "../dsi/culture/drag";
import { OpenFrame, useOpenCtl } from "../dsi/culture/open-frame";
import { SAFED_ART as ART } from "./art";
import { Glints, Stars } from "./decor";
import { safedCopy } from "./strings";

/** The shared Intro keeps the opening on screen this long after the guest steps in (the original removed it after 1.4s). */
export const SAFED_OPEN_MS = 1400;

const vibrate = (p: number | number[]) => {
  try { navigator.vibrate?.(p); } catch { /* unsupported */ }
};

/** A painting with a wider version for laptops (the original's <picture> pairs). */
function Pic({ name, className }: { name: string; className?: string }) {
  return (
    <picture className={className}>
      <source media="(min-aspect-ratio: 4/5)" srcSet={`${ART}/${name}-wide.webp`} />
      <img src={`${ART}/${name}.webp`} alt="" />
    </picture>
  );
}

/**
 * Two steps on a mirror-work bhunga at dusk. Drag the full moon up into the sky (or tap it): dusk turns to night, a chime plays, sparks
 * burst and a band of moonlight sweeps across the salt. About 1.9 seconds later tap the carved door: a bell rings, the leaves swing
 * open, the music starts, the camera steps inside and the invitation card appears. Ported from the original script and open.js
 * (Wed.ritual, O.drag, O.stage).
 */
function MoonRise({ moonAria, doorAria, hint2 }: { moonAria: string; doorAria: string; hint2: string }) {
  const ctl = useOpenCtl();
  const scene = useRef<HTMLDivElement>(null);
  const grip = useRef<HTMLButtonElement>(null);
  const door = useRef<HTMLDivElement>(null);
  const knock = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sc = scene.current, gp = grip.current, dr = door.current, kn = knock.current;
    const moon = sc?.querySelector<HTMLElement>(".moon");
    const gate = sc?.closest<HTMLElement>(".gate");
    if (!sc || !gp || !dr || !kn || !moon || !gate) return;
    const timers: number[] = [];
    const ac = new AbortController();
    const { signal } = ac;
    let now = "dusk", opened = false;
    const setStage = (s: string) => { now = s; ctl.stage(s); };
    setStage("dusk");

    // the invisible handle follows the moon
    const place = () => {
      const m = moon.getBoundingClientRect();
      gp.style.left = `${m.left + m.width / 2}px`;
      gp.style.top = `${m.top + m.height / 2}px`;
      gp.style.width = gp.style.height = `${Math.max(90, m.width * 1.3)}px`;
    };
    place();
    timers.push(window.setTimeout(place, 300), window.setTimeout(place, 1200));
    window.addEventListener("resize", place, { signal });
    const ro = new ResizeObserver(place);
    ro.observe(sc);

    dragStep(gp, {
      axis: "y",
      dir: -1,
      dist: () => Math.max(140, window.innerHeight * 0.34),
      playMs: 1500,
      progress: ctl.setProgress,
      signal,
      onProgress: (p) => { sc.style.setProperty("--p", p.toFixed(3)); place(); },
      onDone: () => {
        setStage("night");
        vibrate(12);
        sfx("chime");
        gp.hidden = true;
        const c = ctl.center(moon);
        ctl.fx()?.burst(60, c[0], c[1], { explode: true, speed: 2.6, r: 1.6, life: 120 });
        timers.push(window.setTimeout(() => {
          setStage("door");
          ctl.setProgress(0);
          if (hint2) ctl.hint(hint2);
          kn.tabIndex = 0;
        }, 1900));
      },
    });

    // step 2: the bhunga's door (it only reacts once the stage is "door")
    const openDoor = () => {
      if (opened || now !== "door") return;
      opened = true;
      setStage("open");
      ctl.setProgress(0.5);
      vibrate([10, 40, 14]);
      sfx("bell");
      const mb = document.querySelector<HTMLButtonElement>("[data-music]");
      if (mb && !mb.classList.contains("playing")) timers.push(window.setTimeout(() => mb.click(), 300));
      const d = dr.getBoundingClientRect(), s = sc.getBoundingClientRect();
      sc.style.setProperty("--ox", `${(((d.left + d.width / 2 - s.left) / s.width) * 100).toFixed(2)}%`);
      sc.style.setProperty("--oy", `${(((d.top + d.height / 2 - s.top) / s.height) * 100).toFixed(2)}%`);
      timers.push(window.setTimeout(() => { setStage("inside"); ctl.setProgress(1); }, 1200));
      timers.push(window.setTimeout(() => {
        const g = gate.getBoundingClientRect();
        ctl.fx()?.burst(90, g.width / 2, g.height * 0.45, { explode: true, speed: 3.4, r: 2, life: 140 });
      }, 2300));
      timers.push(window.setTimeout(() => ctl.complete(), 3600));
    };
    kn.addEventListener("click", openDoor, { signal });
    dr.addEventListener("click", openDoor, { signal });

    return () => { ac.abort(); ro.disconnect(); timers.forEach((t) => window.clearTimeout(t)); };
  }, [ctl, hint2]);

  return (
    <>
      <div className="sr-scene" id="srScene" ref={scene}>
        <Pic name="bhunga-dusk" className="pd" />
        <Pic name="bhunga-night" className="pn" />
        <Pic name="bhunga-night" className="sweep" />
        <Stars />
        <div className="sky" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img className="moon" src={`${ART}/moon.webp`} alt="" />
        </div>
        <i className="win w1" aria-hidden="true" />
        <i className="win w2" aria-hidden="true" />
        <div className="door" id="srDoor" ref={door}>
          <div className="glow" aria-hidden="true">
            <Pic name="bhunga-inside" />
          </div>
          <Pic name="door-l" className="lf" />
          <Pic name="door-r" className="rt" />
          <button type="button" className="knock op-touch" id="srKnock" ref={knock} aria-label={doorAria} tabIndex={-1} />
        </div>
      </div>
      <button type="button" className="moon-grip op-touch" id="srMoon" ref={grip} aria-label={moonAria} />
      <div className="sr-inside" aria-hidden="true">
        <Pic name="bhunga-inside" />
        <Glints />
      </div>
    </>
  );
}

/** The Safed Rann opening: raise the full moon over the bhunga, then open its door and step inside. */
export function MoonriseIntro({ opening, groom, bride, isoDate, brideFirst, locale, onOpen }: TemplateIntroProps) {
  const c = safedCopy[locale] ?? safedCopy.en;
  return (
    <OpenFrame
      opening={opening}
      onOpen={onOpen}
      groom={groom}
      bride={bride}
      brideFirst={brideFirst}
      isoDate={isoDate}
      stage="dusk"
      copy={{ kicker: c.gateKicker, line: c.gateLine, hint: c.gateHint, skip: c.gateSkip, button: c.gateButton, doneHint: c.gateDone }}
      fx={{ kind: "sparks", colors: ["#FFFFFF", "#E8F0FF", "#FFE6B0", "#F6D27A"], rain: 0, max: 140, r: 1.8 }}
      scene={<div className="fill" style={{ backgroundImage: `url('${ART}/bhunga-dusk.webp')` }} />}
    >
      <MoonRise moonAria={c.moonAria} doorAria={c.doorAria} hint2={c.gateHint2} />
    </OpenFrame>
  );
}
