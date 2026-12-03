/** Options of a press-and-hold step of an opening (the original open.js `O.hold`). */
export type HoldStep = {
  /** How long the press has to be held to finish, in ms. Released early, the progress drains back 1.8 times slower. */
  ms: number;
  onStart?: () => void;
  onDone?: () => void;
  /** Shows the progress on the opening's hint bar. */
  progress: (p: number) => void;
  /** Removes the listeners and stops the animation. */
  signal: AbortSignal;
};

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Makes `el` something the guest presses and holds, like the candle of Sheesh Mahal: progress fills while it is held and drains
 * back slowly when it is let go, so the guest can try again. Space / Enter held on the focused element count as a press.
 * The element gets `holding` while it is pressed.
 */
export function holdStep(el: HTMLElement, o: HoldStep): { value: () => number } {
  let p = 0, down = false, last = 0, raf = 0, done = false;
  const { signal } = o;
  const loop = (t: number) => {
    if (!last) last = t;
    const dt = Math.min(140, t - last);
    last = t;
    p = clamp(p + (down ? dt / o.ms : -dt / (o.ms * 1.8)));
    o.progress(p);
    if (p >= 1 && !done) {
      done = true;
      el.classList.remove("holding");
      o.onDone?.();
      raf = 0;
      return;
    }
    if (down || p > 0) raf = requestAnimationFrame(loop);
    else { raf = 0; last = 0; }
  };
  const start = (e?: Event) => {
    if (done) return;
    if (e?.cancelable) e.preventDefault();
    down = true;
    el.classList.add("holding");
    o.onStart?.();
    if (!raf) { last = 0; raf = requestAnimationFrame(loop); }
  };
  const end = () => {
    if (!down) return;
    down = false;
    el.classList.remove("holding");
    if (!raf && p > 0 && !done) { last = 0; raf = requestAnimationFrame(loop); }
  };
  el.addEventListener("pointerdown", start, { signal });
  window.addEventListener("pointerup", end, { signal });
  window.addEventListener("pointercancel", end, { signal });
  el.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) start(e); }, { signal });
  el.addEventListener("keyup", end, { signal });
  el.addEventListener("contextmenu", (e) => e.preventDefault(), { signal });
  signal.addEventListener("abort", () => cancelAnimationFrame(raf));
  return { value: () => p };
}
