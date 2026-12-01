"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ARCH, archStyle, forest, InlayFlower, Jaali } from "./art";

const ease = [0.65, 0, 0.35, 1] as const;

type Props = {
  opening: boolean;
  groom: string;
  bride: string;
  date: string;
  label: { youAreInvited?: string; enter?: string; skip?: string; and: string };
  onOpen: () => void;
};

/**
 * Emerald Mahal opening: on emerald, gold inlay vines draw around a pointed arch; two carved
 * lattice doors fade in and slide apart; a soft golden light fills the arch; the invitation title
 * and "Continue" appear. Skip (or a tap anywhere) jumps to the end. Markup never depends on the
 * reduced-motion setting (it would break hydration); reduced motion is applied with CSS
 * (motion-reduce:): doors hidden, everything shown still.
 */
export function ArchIntro({
  opening,
  groom,
  bride,
  date,
  label,
  onOpen,
}: Props) {
  const [ready, setReady] = useState(false);
  const cont = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 2600);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    if (ready) cont.current?.focus({ preventScroll: true });
  }, [ready]);

  // Skipped: every animation jumps to its end.
  const tr = (delay: number, duration: number) =>
    ready ? { duration: 0 } : { delay, duration, ease };

  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "var(--w-accent)" }}
      animate={opening ? { opacity: 0, scale: 1.04 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.7, ease }}
      onClick={() => setReady(true)}
    >
      <Jaali className="absolute inset-0 size-full" opacity={0.12} />
      {/* Gold vines drawing along both edges */}
      {(["left", "right"] as const).map((side) => (
        <svg
          key={side}
          viewBox="0 0 20 200"
          preserveAspectRatio="none"
          className="absolute inset-y-[4%] w-5 sm:w-8"
          style={{ [side]: "3%" }}
          aria-hidden
        >
          <motion.path
            d="M10 0C2 20 18 40 10 60S2 100 10 120 18 160 10 200"
            fill="none"
            stroke="var(--w-accent2)"
            strokeWidth="0.8"
            vectorEffect="non-scaling-stroke"
            className="motion-reduce:![stroke-dasharray:none]"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={tr(0.1, 1.2)}
          />
        </svg>
      ))}

      <div className="absolute top-1/2 left-1/2 aspect-[100/140] w-[min(78vw,380px,calc(80svh*0.714))] -translate-x-1/2 -translate-y-1/2">
        {/* Inside the arch: ivory marble lit by a soft golden light */}
        <div
          className="absolute inset-0"
          style={{ ...archStyle(), background: "var(--w-bg)" }}
        >
          <motion.div
            className="absolute inset-0 motion-reduce:![transform:none] motion-reduce:!opacity-100"
            style={{
              background:
                "radial-gradient(ellipse 70% 55% at 50% 52%, color-mix(in oklab, var(--w-accent2) 55%, #fff) 0%, transparent 72%)",
            }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={tr(1.3, 1.1)}
            aria-hidden
          />
          <motion.div
            className="absolute inset-x-[8%] top-[24%] flex flex-col items-center text-center motion-reduce:![transform:none] motion-reduce:!opacity-100"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={tr(1.9, 0.7)}
          >
            <InlayFlower className="h-12" />
            {label.youAreInvited && (
              <p className="w-label mt-3">{label.youAreInvited}</p>
            )}
            <p
              className="w-display mt-3 text-[calc(clamp(1.9rem,8vw,2.6rem)*var(--w-scale))] leading-tight"
              style={{ color: "var(--w-accent)" }}
            >
              {groom}
              <span
                className="w-body mx-2 align-middle text-[0.45em]"
                style={{ color: "var(--w-line)" }}
              >
                {label.and}
              </span>
              {bride}
            </p>
            {date && <p className="w-body w-muted mt-2 text-sm">{date}</p>}
          </motion.div>

          {/* Carved lattice doors */}
          {(["left", "right"] as const).map((side) => (
            <motion.div
              key={side}
              className="absolute inset-y-0 w-1/2 motion-reduce:hidden"
              style={{
                [side]: 0,
                background: forest,
                borderInline: "1px solid var(--w-accent2)",
              }}
              initial={{ opacity: 0, x: 0 }}
              animate={{ opacity: 1, x: side === "left" ? "-101%" : "101%" }}
              transition={
                ready
                  ? { duration: 0 }
                  : {
                      opacity: { delay: 0.3, duration: 0.5 },
                      x: { delay: 0.9, duration: 1.1, ease },
                    }
              }
              aria-hidden
            >
              <Jaali className="absolute inset-[8%] size-[84%]" opacity={0.7} />
              <span
                className="absolute top-1/2 size-2.5 rounded-full"
                style={{
                  [side === "left" ? "right" : "left"]: "10%",
                  background: "var(--w-accent2)",
                }}
              />
            </motion.div>
          ))}
        </div>

        {/* Gold arch outline */}
        <svg
          viewBox="0 0 100 140"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -inset-[3%] size-[106%]"
          aria-hidden
        >
          <motion.path
            d={ARCH}
            fill="none"
            stroke="var(--w-accent2)"
            strokeWidth="1.4"
            vectorEffect="non-scaling-stroke"
            className="motion-reduce:!opacity-100"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={tr(0.1, 1)}
          />
        </svg>

        <motion.button
          ref={cont}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          disabled={opening}
          className={`absolute bottom-[9%] left-1/2 -translate-x-1/2 rounded-full px-8 py-3 text-sm whitespace-nowrap motion-reduce:!pointer-events-auto motion-reduce:!opacity-100 ${ready ? "" : "pointer-events-none"}`}
          style={{
            background: "var(--w-accent)",
            color: "var(--w-bg)",
            boxShadow:
              "0 0 0 1px var(--w-accent2), 0 0 0 4px var(--w-bg), 0 0 0 5px var(--w-accent2)",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={tr(2.4, 0.5)}
        >
          {label.enter ?? "Continue"}
        </motion.button>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setReady(true);
        }}
        autoFocus
        className={`absolute top-4 right-4 rounded-full border px-4 py-1.5 text-xs motion-reduce:hidden ${ready ? "invisible" : ""}`}
        style={{ borderColor: "var(--w-accent2)", color: "var(--w-accent2)" }}
      >
        {label.skip ?? "Skip"}
      </button>
    </motion.div>
  );
}
