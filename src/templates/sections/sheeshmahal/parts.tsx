"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useLightbox, type LightboxItem, type LightboxLabels } from "../dsi/lightbox";
import { SHEESH_ART as ART } from "./art";
import { createGlint, GLINT_KINDS } from "./glint";

/**
 * A layer of live mirror glints over the section it sits in (opening, hero, invitation, story vignette, finale): tiny reflections that
 * twinkle and brighten near the pointer, the phone's tilt, or a slow drifting light. They only draw while the section is on screen.
 */
export function Glint({ kind }: { kind: keyof typeof GLINT_KINDS }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = createGlint(cv, GLINT_KINDS[kind]);
    return () => g?.destroy();
  }, [kind]);
  return <canvas className="glint" data-glint={kind} ref={ref} aria-hidden="true" />;
}

/** Photos hanging in mirror-mosaic jharokha frames; they sway on their own and tapping one opens the viewer. */
export function Hangings({ items, labels }: { items: LightboxItem[]; labels: LightboxLabels }) {
  const box = useRef<HTMLDivElement>(null);
  const viewer = useLightbox(items, labels, box);
  return (
    <>
      <div className="mgal" id="mgal" ref={box}>
        {items.map((g, i) => (
          <figure
            className="mhang rv"
            style={{ "--s": i % 3 === 1 ? 1 : 0.88, "--r": i % 2 ? 1 : -1 } as CSSProperties}
            role="button"
            tabIndex={0}
            aria-label={g.caption || `${labels.photo} ${i + 1}`}
            onClick={() => viewer.open(i)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); viewer.open(i); } }}
            key={i}
          >
            <div className="swing">
              {/* eslint-disable-next-line @next/next/no-img-element -- the couple's own photo */}
              <img className="photo" src={g.image} alt={g.caption ?? ""} loading="lazy" />
              {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
              <img className="frame" src={`${ART}/gallery-frame.webp`} alt="" loading="lazy" />
            </div>
            {g.caption && <figcaption>{g.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {viewer.node}
    </>
  );
}

/** The diya beside the RSVP form: about 0.9 seconds after a reply is sent it is lit and its glow flares up. */
export function Diya({ event }: { event: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let timer = 0;
    const on = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ref.current?.classList.add("lit"), 900);
    };
    window.addEventListener(event, on);
    return () => { window.removeEventListener(event, on); window.clearTimeout(timer); };
  }, [event]);
  return (
    <div className="sm-diya" id="smDiya" aria-hidden="true" ref={ref}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static template artwork */}
      <img src={`${ART}/diya.webp`} alt="" />
      <i />
    </div>
  );
}
