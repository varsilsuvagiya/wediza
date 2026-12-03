"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { sfx } from "../dsi/audio";
import { DsiCountdown } from "../dsi/countdown";
import { useLightbox, type LightboxItem, type LightboxLabels } from "../dsi/lightbox";
import { ScratchDate } from "../dsi/scratch-date";
import { AYODHYA_ART as ART } from "./art";

/** Night falls on Ayodhya and the diyas come on, the first time the closing is a third in view. */
export function AyodhyaEffects() {
  const anchor = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const finale = anchor.current?.closest<HTMLElement>("[data-template]")?.querySelector("#finale");
    if (!finale) return;
    if (!("IntersectionObserver" in window)) { finale.classList.add("lit"); return; }
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); finale.classList.add("lit"); } }, { threshold: 0.35 });
    io.observe(finale);
    return () => io.disconnect();
  }, []);
  return <span ref={anchor} hidden />;
}

/** The date hides under kumkum in a carved temple frame; the countdown appears once it is wiped away. */
export function KumkumSlab({ hint, revealLabel, ariaLabel, day, date, time, target, labels }: {
  hint: string; revealLabel: string; ariaLabel: string; day?: string; date: string; time?: string; target: string;
  labels: { days: string; hours: string; minutes: string; seconds: string };
}) {
  return (
    <ScratchDate
      material="kumkum"
      cover={`${ART}/scratch-cover.webp`}
      hint={hint}
      revealLabel={revealLabel}
      ariaLabel={ariaLabel}
      day={day}
      date={date}
      time={time}
      frame={(card: ReactNode) => (
        <div className="rm-sdf">
          {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
          <img className="sf" src={`${ART}/scratch-frame.webp`} alt="" aria-hidden="true" loading="lazy" />
          {card}
        </div>
      )}
    >
      <DsiCountdown className="count sd-count" target={target} labels={labels} />
    </ScratchDate>
  );
}

const WIDE = "(min-width:760px)";
const subscribeWide = (cb: () => void) => {
  const q = window.matchMedia(WIDE);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};

/**
 * Photos in carved jharokhas that hang and sway under a marigold toran: rows of three on screens 760px wide and up, rows of two
 * below. The rows are rebuilt when the width crosses 760px, and every frame fades in as it is scrolled to. Tapping one opens the viewer.
 */
export function Pilgrimages({ items, labels }: { items: LightboxItem[]; labels: LightboxLabels }) {
  const box = useRef<HTMLDivElement>(null);
  // the server cannot know the screen: it draws rows of three, and a phone is corrected as soon as the page is alive
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => true);
  const per = wide ? 3 : 2;
  const viewer = useLightbox(items, labels, box);
  const rows: LightboxItem[][] = [];
  for (let i = 0; i < items.length; i += per) rows.push(items.slice(i, i + per));

  useEffect(() => {
    const frames = Array.from(box.current?.querySelectorAll(".jhang") ?? []);
    if (!("IntersectionObserver" in window)) { frames.forEach((f) => f.classList.add("in")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.14 });
    frames.forEach((f) => io.observe(f));
    return () => io.disconnect();
  }, [per, items]);

  return (
    <>
      <div className="jgal" id="jgal" ref={box}>
        {rows.map((r, ri) => (
          <div className="grow" key={`${per}-${ri}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
            <img className="gt" src={`${ART}/toran.webp`} alt="" aria-hidden="true" loading="lazy" />
            <div className="gitems">
              {r.map((g, j) => {
                const n = ri * per + j;
                return (
                  <figure
                    className="jhang"
                    data-i={n}
                    style={{ "--r": j % 2 ? 1 : -1, "--d": `${-(n % 4) * 1.1}s` } as CSSProperties}
                    role="button"
                    tabIndex={0}
                    aria-label={g.caption || `${labels.photo} ${n + 1}`}
                    onClick={() => viewer.open(n)}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); viewer.open(n); } }}
                    key={n}
                  >
                    <div className="swing">
                      {/* eslint-disable-next-line @next/next/no-img-element -- the couple's own photo */}
                      <img className="photo" src={g.image} alt={g.caption ?? ""} loading="lazy" />
                      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
                      <img className="frame" src={`${ART}/jharokha.webp`} alt="" aria-hidden="true" loading="lazy" />
                    </div>
                    {g.caption && <figcaption>{g.caption}</figcaption>}
                  </figure>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {viewer.node}
    </>
  );
}

/** A puja plate with a lotus above it; once the guest's reply is sent the lotus settles on the plate, a halo glows and a bell rings. */
export function Offer({ event }: { event: string }) {
  const [offered, setOffered] = useState(false);
  useEffect(() => {
    let timer = 0;
    const on = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { setOffered(true); sfx("bell"); }, 700);
    };
    window.addEventListener(event, on);
    return () => { window.removeEventListener(event, on); window.clearTimeout(timer); };
  }, [event]);
  return (
    <div className={offered ? "offer offered" : "offer"} id="offer" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="plate" src={`${ART}/puja-plate.webp`} alt="" aria-hidden="true" loading="lazy" />
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="flower" src={`${ART}/lotus.webp`} alt="" aria-hidden="true" loading="lazy" />
      <i className="halo" />
    </div>
  );
}
