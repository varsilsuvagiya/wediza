"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { sfx } from "../audio";
import { createFx, type Fx, type FxConfig } from "../fx";
import { dateShort, initial } from "../format";

/** What a template's ritual can do to the opening it sits in. */
export type OpenCtl = {
  /** 0..1: drives the glow and the progress bar of the frame. */
  setProgress: (p: number) => void;
  /** Ritual finished: shows the card with the names and the enter button. `skipped` = no chime. */
  complete: (skipped?: boolean) => void;
  /** The particle layer (dust, petals ...); null before it is mounted. */
  fx: () => Fx | null;
  /** Centre of an element, relative to the opening. */
  center: (el: Element) => [number, number];
  /** Names the stage of the ritual (data-stage on the opening), for CSS that changes with it. */
  stage: (name: string) => void;
  /** Replaces the hint under the ritual ("Swipe up to lift the lid"), for rituals with more than one step. */
  hint: (text: string) => void;
};

const OpenContext = createContext<OpenCtl | null>(null);

/** The controls of the opening the calling ritual sits in. */
export function useOpenCtl(): OpenCtl {
  const c = useContext(OpenContext);
  if (!c) throw new Error("useOpenCtl must be used inside <OpenFrame>");
  return c;
}

type Props = {
  opening: boolean;
  onOpen: () => void;
  groom: string;
  bride: string;
  isoDate?: string;
  /** The bride's name is written first (the original's basics.order = "bride_first"). */
  brideFirst?: boolean;
  /** Initial data-stage of the opening. */
  stage?: string;
  copy: { kicker: string; line: string; hint: string; skip: string; button: string; doneHint: string };
  /** Art behind the ritual (inside .op-scene). */
  scene: ReactNode;
  fx: FxConfig;
  /** The ritual itself (inside .op-ritual); it reaches the frame through useOpenCtl(). */
  children: ReactNode;
};

/**
 * The cinematic opening frame of the regional templates (ported from the original open.js): a scene, the template's ritual,
 * a hint with a progress bar, a skip button and, once the ritual is done, a card with the monogram, names, date and the
 * enter button. The shared Intro overlay supplies the dialog and removes the opening after `onOpen`.
 */
export function OpenFrame({ opening, onOpen, groom, bride, isoDate, brideFirst, stage, copy, scene, fx: fxConfig, children }: Props) {
  const [first, second] = brideFirst ? [bride, groom] : [groom, bride];
  const gate = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const enter = useRef<HTMLButtonElement>(null);
  const hintText = useRef<HTMLSpanElement>(null);
  const fxRef = useRef<Fx | null>(null);
  const cfg = useRef(fxConfig);
  const finished = useRef(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const fx = createFx(c, cfg.current);
    fxRef.current = fx;
    return () => { fx.stop(); fxRef.current = null; };
  }, []);

  const ctl = useMemo<OpenCtl>(() => {
    const setProgress = (p: number) => gate.current?.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3));
    return {
      setProgress,
      complete(skipped) {
        if (finished.current) return;
        finished.current = true;
        setProgress(1);
        setDone(true);
        if (!skipped) {
          sfx("chime");
          try { navigator.vibrate?.([12, 50, 24]); } catch { /* unsupported */ }
        }
        window.setTimeout(() => { try { enter.current?.focus({ preventScroll: true }); } catch { /* not focusable yet */ } }, 1100);
      },
      fx: () => fxRef.current,
      stage: (name) => gate.current?.setAttribute("data-stage", name),
      hint: (text) => { if (hintText.current) hintText.current.textContent = text; },
      center(el) {
        const r = el.getBoundingClientRect();
        const g = gate.current?.getBoundingClientRect() ?? { left: 0, top: 0 };
        return [r.left - g.left + r.width / 2, r.top - g.top + r.height / 2];
      },
    };
  }, []);

  return (
    <div ref={gate} className={`gate op${done ? " done" : ""}${opening ? " open" : ""}`} data-stage={stage}>
      <div className="op-scene" aria-hidden="true">{scene}</div>
      <div className="op-ritual"><OpenContext.Provider value={ctl}>{children}</OpenContext.Provider></div>
      <div className="op-top">
        <small>{copy.kicker}</small>
        <p>{copy.line}</p>
      </div>
      <canvas className="op-fx" ref={canvas} aria-hidden="true" />
      <div className="op-hint" aria-live="polite">
        <i aria-hidden="true" />
        <span ref={hintText}>{copy.hint}</span>
        <b className="op-prog" aria-hidden="true"><s /></b>
      </div>
      <button className="op-skip" type="button" onClick={() => ctl.complete(true)}>{copy.skip}</button>

      <div className="op-done" aria-live="polite">
        <div className="op-card">
          <div className="op-mono" aria-hidden="true">
            <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="57" /><circle cx="60" cy="60" r="50" /></svg>
            <span className="op-ini"><b>{initial(first)}</b><i>&amp;</i><b>{initial(second)}</b></span>
          </div>
          <small>{copy.kicker}</small>
          <h1>{first} &amp; {second}</h1>
          <div className="date">{isoDate ? dateShort(isoDate) : ""}</div>
          <button className="enter" id="enter" type="button" ref={enter} disabled={opening} onClick={() => { sfx("chime"); onOpen(); }}>{copy.button}</button>
          <div className="op-sub">{copy.doneHint}</div>
        </div>
      </div>
      <div className="op-flash" aria-hidden="true" />
    </div>
  );
}
