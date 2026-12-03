/** Options of one drag step of an opening (the original open.js O.drag). */
export type DragStep = {
  /** Axis the pointer is followed on, and `dir` -1 when the movement counts the other way (swipe up = progress). */
  axis?: "x" | "y";
  dir?: 1 | -1;
  /** Pixels of movement that make the whole step. */
  dist: () => number;
  /** How long the step takes when it plays on its own (a tap, or a release past `snap`). */
  playMs?: number;
  /** Release past this progress and the step completes by itself; below it springs back. */
  snap?: number;
  onProgress?: (p: number) => void;
  onDone?: () => void;
  /** Shows the progress on the opening's hint bar. */
  progress: (p: number) => void;
  /** Removes the listeners and stops any animation. */
  signal: AbortSignal;
};

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Makes `el` draggable along an axis like the openings of the original templates: progress follows the pointer, a release past
 * 45% (or a tap that moved less than 6px) plays the step to its end, anything less springs back. Enter / Space also complete it.
 */
export function dragStep(el: HTMLElement, o: DragStep): { play: () => void } {
  const axis = o.axis ?? "y", dir = o.dir ?? 1;
  let p = 0, start: number | null = null, base = 0, done = false, moved = false, anim = 0;
  const { signal } = o;
  const set = (v: number) => { p = clamp(v); o.onProgress?.(p); o.progress(p); };
  const to = (target: number, cb?: () => void) => {
    cancelAnimationFrame(anim);
    const from = p, t0 = performance.now(), d = target === 1 ? (o.playMs ?? 900) : 380;
    const f = (t: number) => {
      const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3);
      set(from + (target - from) * e);
      if (k < 1) anim = requestAnimationFrame(f); else cb?.();
    };
    f(t0);
  };
  const finish = () => { if (done) return; done = true; el.classList.remove("dragging"); o.onDone?.(); };
  el.addEventListener("pointerdown", (e) => {
    if (done) return;
    cancelAnimationFrame(anim);
    start = axis === "y" ? e.clientY : e.clientX; base = p; moved = false;
    try { el.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
    el.classList.add("dragging");
  }, { signal });
  el.addEventListener("pointermove", (e) => {
    if (start == null || done) return;
    const d = ((axis === "y" ? e.clientY : e.clientX) - start) * dir;
    if (Math.abs(d) > 6) moved = true;
    set(base + d / o.dist());
  }, { signal });
  const up = () => {
    if (start == null || done) return;
    start = null;
    el.classList.remove("dragging");
    if (!moved || p >= (o.snap ?? 0.45)) to(1, finish); else to(0);
  };
  el.addEventListener("pointerup", up, { signal });
  el.addEventListener("pointercancel", up, { signal });
  el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); to(1, finish); } }, { signal });
  signal.addEventListener("abort", () => cancelAnimationFrame(anim));
  return { play: () => to(1, finish) };
}
