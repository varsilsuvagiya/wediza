"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { sfx } from "../dsi/audio";
import { DsiCountdown } from "../dsi/countdown";
import { useLightbox, type LightboxItem, type LightboxLabels } from "../dsi/lightbox";
import { ScratchDate } from "../dsi/scratch-date";
import { SAFED_ART as ART } from "./art";

/**
 * The date under white salt in a carved Kutchi frame. When it is brushed away two flamingos fly across the section (the section gets
 * `fly`); it is already open on a repeat visit.
 */
export function SaltSlab({ hint, revealLabel, ariaLabel, day, date, time, target, labels }: {
  hint: string; revealLabel: string; ariaLabel: string; day?: string; date: string; time?: string; target: string;
  labels: { days: string; hours: string; minutes: string; seconds: string };
}) {
  const frame = useRef<HTMLDivElement>(null);
  return (
    <ScratchDate
      material="salt"
      cover={`${ART}/scratch-cover.webp`}
      hint={hint}
      revealLabel={revealLabel}
      ariaLabel={ariaLabel}
      day={day}
      date={date}
      time={time}
      onOpen={() => frame.current?.closest(".count-sec")?.classList.add("fly")}
      frame={(card: ReactNode) => (
        <div className="sr-sdf" ref={frame}>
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

/** The decorated camel that walks in across the salt once the guest is in (about 5.6 s), then stops and kneels. */
export function HeroCamel() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const c = ref.current;
    const root = c?.closest<HTMLElement>("[data-template]");
    if (!c || !root) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: number[] = [];
    const start = () => {
      if (c.classList.contains("walk") || c.classList.contains("rest")) return;
      if (still) { c.classList.add("rest"); return; }
      c.classList.add("walk");
      timers.push(window.setTimeout(() => { c.classList.remove("walk"); c.classList.add("rest"); }, 5600));
    };
    let mo: MutationObserver | null = null;
    if (root.classList.contains("entered")) timers.push(window.setTimeout(start, 400));
    else {
      mo = new MutationObserver(() => {
        if (root.classList.contains("entered")) { mo?.disconnect(); timers.push(window.setTimeout(start, 1400)); }
      });
      mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    }
    return () => { mo?.disconnect(); timers.forEach((t) => window.clearTimeout(t)); };
  }, []);
  return (
    <div className="h-camel" id="hCamel" aria-hidden="true" ref={ref}>
      {[1, 2, 3, 4].map((n) => (
        // eslint-disable-next-line @next/next/no-img-element -- static template artwork
        <img className={`f f${n}`} src={`${ART}/camel-walk-${n}.webp`} alt="" key={n} />
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="kneel" src={`${ART}/camel-kneel.webp`} alt="" />
    </div>
  );
}

/** Photos in mirror-work frames hanging from a toran, swaying a little; tapping one opens the viewer. */
export function Hangings({ items, labels }: { items: LightboxItem[]; labels: LightboxLabels }) {
  const box = useRef<HTMLDivElement>(null);
  const viewer = useLightbox(items, labels, box);
  return (
    <>
      <div className="sgal" id="sgal" ref={box}>
        {items.map((g, n) => (
          <figure
            className="sph rv"
            data-i={n}
            style={{ "--d": `${(n % 3) * 0.12}s`, "--sw": `${(-(n * 1.3) % 5).toFixed(1)}s` } as CSSProperties}
            role="button"
            tabIndex={0}
            aria-label={g.caption || `${labels.photo} ${n + 1}`}
            onClick={() => viewer.open(n)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); viewer.open(n); } }}
            key={n}
          >
            <i className="thread" />
            <div className="sw">
              {/* eslint-disable-next-line @next/next/no-img-element -- the couple's own photo */}
              <img className="photo" src={g.image} alt={g.caption ?? ""} loading="lazy" />
              {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
              <img className="frame" src={`${ART}/gallery-frame.webp`} alt="" aria-hidden="true" loading="lazy" />
            </div>
            {g.caption && <figcaption>{g.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {viewer.node}
    </>
  );
}

/**
 * The reply card on the moonlit rann: once a reply is sent the guest's name is signed on it (`signed`), and 1.9 seconds later it slips
 * into an embroidered potli (`packed`, with a drop sound).
 */
export function Reply({ event, kicker }: { event: string; kicker: string }) {
  const card = useRef<HTMLDivElement>(null);
  const sig = useRef<HTMLElement>(null);
  useEffect(() => {
    let timer = 0;
    const on = (e: Event) => {
      const r = card.current, s = sig.current;
      const name = String((e as CustomEvent<{ name: string }>).detail?.name ?? "").trim();
      if (!r || !s || !name) return;
      s.textContent = name;
      r.classList.remove("signed", "packed");
      void r.offsetWidth; // restart the writing if the guest replies again
      r.classList.add("signed");
      try { r.scrollIntoView({ behavior: "smooth", block: "center" }); } catch { /* old browser */ }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { r.classList.add("packed"); sfx("drop", 900); }, 1900);
    };
    window.addEventListener(event, on);
    return () => { window.removeEventListener(event, on); window.clearTimeout(timer); };
  }, [event]);
  return (
    <div className="reply rv" aria-hidden="true" ref={card}>
      <div className="card">
        {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
        <img className="rcb" src={`${ART}/reply-card.webp`} alt="" aria-hidden="true" loading="lazy" />
        <small>{kicker}</small>
        <b className="sig" ref={sig}>{" "}</b>
        <i className="rule" />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="potli" src={`${ART}/potli.webp`} alt="" aria-hidden="true" loading="lazy" />
    </div>
  );
}

/** The camel that carries the potli across the rann about 3 seconds after a reply is sent (with a bell). */
export function RsCamel({ event }: { event: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let timer = 0;
    const on = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const c = ref.current;
        if (c) { c.classList.remove("go"); void c.offsetWidth; c.classList.add("go"); }
        sfx("bell");
      }, 3000);
    };
    window.addEventListener(event, on);
    return () => { window.removeEventListener(event, on); window.clearTimeout(timer); };
  }, [event]);
  return (
    <div className="rs-camel" aria-hidden="true" ref={ref}>
      {[1, 2, 3, 4].map((n) => (
        // eslint-disable-next-line @next/next/no-img-element -- static template artwork
        <img className={`f f${n}`} src={`${ART}/camel-walk-${n}.webp`} alt="" aria-hidden="true" loading="lazy" key={n} />
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img className="bag" src={`${ART}/potli.webp`} alt="" aria-hidden="true" loading="lazy" />
    </div>
  );
}

/** When the finale is a third on screen the village lights up (`lit` on the section) after 0.6 s. */
export function FinaleLit() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const sec = ref.current?.closest("section");
    if (!sec) return;
    let timer = 0;
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting) { io.disconnect(); timer = window.setTimeout(() => sec.classList.add("lit"), 600); }
    }, { threshold: 0.35 });
    io.observe(sec);
    return () => { io.disconnect(); window.clearTimeout(timer); };
  }, []);
  return <span ref={ref} hidden />;
}
