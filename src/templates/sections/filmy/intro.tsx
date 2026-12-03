"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import type { TemplateIntroProps } from "../extension";
import { sfx } from "../dsi/audio";
import { filmyCopy, fill } from "./strings";

/**
 * The shared Intro keeps the opening on screen this long after the show starts: the original added `reveal`, then 250 ms later `open`
 * and `gone` (curtains part for 1.8 s, then the gate is hidden at 1.9 s).
 */
export const FILMY_OPEN_MS = 2150;

/**
 * The Filmy Forever opening: closed red curtains and a start screen; "START THE SHOW" runs a film leader (a sweeping clock hand and
 * 3, 2, 1, each with a click, then a heart and a chime) and half a second later the curtains part. Ported from the inline gate script
 * of the original template. `extra` carries the presenter line, the title and the tagline (written from the site's data).
 */
export function FilmyIntro({ opening, locale, onOpen, extra }: TemplateIntroProps) {
  const c = filmyCopy[locale] ?? filmyCopy.en;
  const [run, setRun] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [gone, setGone] = useState(false);
  const leadN = useRef<HTMLDivElement>(null);
  const sweep = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const timers = useRef<number[]>([]);
  const done = useRef(false);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    cancelAnimationFrame(raf.current);
    setRun(false);
    onOpen();
  };

  // the original unlocks scrolling as soon as the show is on (the shared Intro would keep the page locked until the gate is gone), and the
  // curtains part 250 ms after the reveal
  useEffect(() => {
    if (!opening) return;
    const r = requestAnimationFrame(() => {
      document.documentElement.style.overflow = "";
      timers.current.push(window.setTimeout(() => setGone(true), 250));
    });
    return () => cancelAnimationFrame(r);
  }, [opening]);

  useEffect(() => () => { cancelAnimationFrame(raf.current); timers.current.forEach((t) => window.clearTimeout(t)); }, []);

  const start = () => {
    if (run || done.current) return;
    setRun(true);
    const ln = leadN.current, sw = sweep.current;
    if (!ln || !sw) return;
    let n = 3;
    ln.textContent = String(n);
    sfx("click");
    const t0 = performance.now();
    const frame = (ts: number) => {
      const el = (ts - t0) / 1000, sec = Math.floor(el), frac = el - sec;
      sw.style.setProperty("--a", `${frac * 360}deg`);
      const k = 3 - sec;
      if (k !== n && k > 0) { n = k; ln.textContent = String(n); sfx("click"); }
      if (k <= 0) {
        ln.textContent = "❤";
        sw.style.setProperty("--a", "0deg");
        sfx("chime");
        timers.current.push(window.setTimeout(finish, 500));
        return;
      }
      raf.current = requestAnimationFrame(frame);
    };
    frame(t0);
  };

  const cls = ["gate", run && "run", opening && "reveal", skipped && "curtain-hidden", gone && "open gone"].filter(Boolean).join(" ");
  const title = extra?.title ?? c.title;

  return (
    <div className={cls} id="gate">
      <div className="flick" />
      <div className="scratch" />
      <div className="leader" aria-hidden="true">
        <div className="sweep" id="sweep" ref={sweep} />
        <div className="cr" />
        <div className="cr cr2" />
        <div className="x" />
        <div className="y" />
        <div className="n" id="leadN" ref={leadN}>3</div>
      </div>
      <div className="curtain l" />
      <div className="curtain r" />
      <div className="g-start">
        <small>{extra?.presenter}</small>
        <h1>
          {title.split("\n").map((l, i) => (
            <Fragment key={i}>
              {i > 0 && <br />}
              {l}
            </Fragment>
          ))}
        </h1>
        <p>{extra?.line ?? fill(c.gateLine, { ddmmyyyy: "" })}</p>
        <button className="btn" id="start" type="button" style={{ marginTop: 10 }} onClick={start}>{c.gateButton}</button>
        <p style={{ fontSize: 12 }}>{c.gateSound}</p>
      </div>
      <button className="kit-skip" id="skip" type="button" style={{ zIndex: 6 }} onClick={() => { setSkipped(true); finish(); }}>{c.gateSkip}</button>
    </div>
  );
}
