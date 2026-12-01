"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type CanvasMode = "intro" | "idle";

type Props = {
  /** "intro": bud → bloom once over `duration` ms, then idles. "idle": fully open, slow sway. */
  mode: CanvasMode;
  /** Start the bloom (intro mode). */
  play?: boolean;
  /** Jump straight to full bloom (skip / reduced motion). */
  complete?: boolean;
  duration?: number;
  onBloomed?: () => void;
  className?: string;
  /** Shown until the 3D scene is ready, and instead of it if WebGL is unavailable. */
  fallback: ReactNode;
  /** Camera framing: "front" looks into the bloom; "high" looks down on it. */
  view?: "front" | "high";
};

/**
 * Renders the procedural 3D peony. three.js is loaded only after mount (code-split), the pixel ratio
 * is capped, phones get the lighter flower, the loop pauses while off-screen, and any failure keeps
 * the static fallback. Transparent canvas: the page background shows through.
 */
export function PeonyCanvas({ mode, play = true, complete = false, duration = 2600, onBloomed, className, fallback, view = "front" }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const state = useRef({ play, complete, start: 0, bloomed: false, onBloomed });
  // Keep the animation loop's view of the props current without re-creating the scene.
  useEffect(() => {
    state.current.play = play;
    state.current.complete = complete;
    state.current.onBloomed = onBloomed;
  }, [play, complete, onBloomed]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      try {
        const THREE = await import("three");
        const { createPeony } = await import("./peony3d");
        if (disposed) return;
        const narrow = window.innerWidth < 768;
        const renderer = new THREE.WebGLRenderer({ antialias: !narrow, alpha: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, narrow ? 1.5 : 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 0.95;
        renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
        el.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
        const css = getComputedStyle(el);
        const v = (n: string, d: string) => css.getPropertyValue(n).trim() || d;
        const peony = createPeony({
          quality: narrow ? "lite" : "full",
          colours: { base: "#E7906F", mid: v("--wzp-petal", "#E48AA3"), tip: v("--wzp-petal-tip", "#F7CDD5"), heart: "#E8C46A", leaf: v("--wzp-leaf", "#7E9174") },
        });
        scene.add(peony.group);
        // Golden-hour light: warm key from the upper left, cool blush fill, a rim from behind.
        const key = new THREE.DirectionalLight("#ffd9a8", 2.6);
        key.position.set(-3, 5, 4);
        const fill = new THREE.DirectionalLight("#f6c9d4", 0.45);
        fill.position.set(4, 1.5, 3);
        const rim = new THREE.DirectionalLight("#fff0dc", 1.6);
        rim.position.set(0, 3, -5);
        scene.add(key, fill, rim, new THREE.HemisphereLight("#fff3e8", "#4a3440", 0.5));

        const frame = () => {
          const w = el.clientWidth || 1;
          const h = el.clientHeight || 1;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          // Portrait screens: pull back so the whole bloom fits, and frame it in the upper part.
          const portrait = camera.aspect < 1;
          const dist = (view === "high" ? 6.4 : 6.8) * (portrait ? Math.min(2.1, 1.25 / camera.aspect) : 1);
          camera.position.set(0, view === "high" ? dist * 0.78 : dist * 0.5, view === "high" ? dist * 0.62 : dist * 0.86);
          camera.lookAt(0, portrait ? -0.9 : 0.35, 0);
          camera.updateProjectionMatrix();
        };
        frame();
        const ro = new ResizeObserver(frame);
        ro.observe(el);

        let visible = true;
        const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
        io.observe(el);
        let raf = 0;
        const t0 = performance.now();
        const tick = (now: number) => {
          raf = requestAnimationFrame(tick);
          if (!visible) return;
          const s = state.current;
          let bloom = 1;
          if (mode === "intro" && !s.complete) {
            if (!s.play) bloom = 0;
            else {
              if (!s.start) s.start = now;
              bloom = Math.min(1, (now - s.start) / duration);
            }
          }
          if (bloom >= 1 && !s.bloomed) {
            s.bloomed = true;
            s.onBloomed?.();
          }
          peony.setBloom(bloom);
          const idle = (now - t0) / 1000;
          peony.group.rotation.y = idle * 0.06 + (1 - bloom) * 0.6;
          peony.group.rotation.z = Math.sin(idle * 0.5) * 0.02;
          renderer.render(scene, camera);
        };
        raf = requestAnimationFrame(tick);
        setReady(true);
        cleanup = () => {
          cancelAnimationFrame(raf);
          ro.disconnect();
          io.disconnect();
          peony.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
      } catch {
        if (!disposed) setFailed(true);
      }
    })();
    return () => {
      disposed = true;
      cleanup();
    };
  }, [mode, duration, view]);

  return (
    <div className={cn("relative", className)} aria-hidden>
      <div ref={host} style={{ position: "absolute", inset: 0, opacity: ready && !failed ? 1 : 0, transition: "opacity 0.6s" }} />
      {(!ready || failed) && <div style={{ position: "absolute", inset: 0 }}>{fallback}</div>}
    </div>
  );
}
