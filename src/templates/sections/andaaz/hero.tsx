"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { KeyRound, Mouse } from "lucide-react";
import { tr } from "../../engine/style";
import { OPEN_EVENT } from "../intro";
import type { SectionProps } from "../shared";

const noopSubscribe = () => () => {};

export function AndaazHero(p: SectionProps) {
  const video = useRef<HTMLVideoElement>(null);
  const introKey = `wz-intro-${p.live?.slug ?? "preview"}`;
  // Returning guest in this tab: skip the intro. Read from sessionStorage after hydration (server snapshot: false).
  const seen = useSyncExternalStore(
    noopSubscribe,
    () => p.mode === "live" && sessionStorage.getItem(introKey) !== null,
    () => false,
  );
  const [enteredState, setEntered] = useState(false);
  const [opening, setOpening] = useState(false);
  const [videoDoneState, setVideoDone] = useState(false);
  const entered = enteredState || seen;
  const videoDone = videoDoneState || seen;
  const eventName = tr(p.data.events[0]?.name, p.locale) || "Celebration";
  const family =
    (p.data.families[0]?.title && tr(p.data.families[0].title, p.locale)) ||
    `${tr(p.data.groom.name, p.locale)} & ${p.t.family.toLowerCase()}`;

  useEffect(() => {
    if (seen) return;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [seen]);

  const open = () => {
    if (opening) return;
    setOpening(true);
    window.dispatchEvent(new Event(OPEN_EVENT));
    if (p.mode === "live") {
      sessionStorage.setItem(`wz-intro-${p.live?.slug ?? "preview"}`, "1");
    }
    void video.current?.play().catch(() => {});
    window.setTimeout(() => {
      document.documentElement.style.overflow = "";
      setEntered(true);
    }, 650);
  };

  return (
    <header id="hero" className="andaaz-hero andaaz-page relative isolate">
      <video
        ref={video}
        className="andaaz-hero-video absolute inset-0 size-full object-cover"
        src="/templates/andaaz/door.mp4"
        preload="auto"
        muted
        playsInline
        onEnded={() => setVideoDone(true)}
        aria-hidden="true"
      />
      <div className="andaaz-hero-wash absolute inset-0" aria-hidden="true" />
      {videoDone && <>
      {/* eslint-disable-next-line @next/next/no-img-element -- captured template ornament */}
      <img
        src="/templates/andaaz/chandelier.png"
        alt=""
        fetchPriority="high"
        className="andaaz-chandelier absolute left-1/2 top-0 -translate-x-1/2"
      />
      <div className="andaaz-hero-copy absolute inset-x-6 top-[43%] text-center">
        <p className="andaaz-kicker">Celebrating a new beginning</p>
        <h1 className="andaaz-hero-title">{eventName}</h1>
      </div>
      <div className="andaaz-scroll-cue absolute bottom-8 left-1/2 -translate-x-1/2" aria-hidden="true">
        <Mouse size={24} strokeWidth={1.2} />
      </div>
      </>}
      {!entered && (
        <div
          className={`andaaz-gate fixed inset-0 z-[60] grid place-items-center px-6 ${opening ? "is-opening" : ""}`}
          role="dialog"
          aria-label={`${p.t.youAreInvited}: ${eventName}`}
        >
          <div className="andaaz-gate-card relative w-full max-w-[380px] px-6 py-6 text-center sm:px-10">
            <div className="andaaz-gate-frame pointer-events-none absolute inset-3" aria-hidden="true" />
            <p className="andaaz-gate-kicker relative">You are cordially invited</p>
            <h2 className="andaaz-gate-title relative mt-4">{eventName}</h2>
            <p className="andaaz-gate-ceremony relative mt-2">Ceremony</p>
            <div className="andaaz-key-seal relative mx-auto mt-8 grid size-[76px] place-items-center rounded-full">
              <KeyRound size={25} strokeWidth={1.6} aria-hidden="true" />
            </div>
            <button
              type="button"
              className="andaaz-open-button relative mt-5 inline-flex min-h-11 items-center justify-center px-7"
              onClick={open}
              disabled={opening}
            >
              Open Invitation
            </button>
            <p className="andaaz-gate-family relative mt-5">{family}</p>
          </div>
        </div>
      )}
    </header>
  );
}
