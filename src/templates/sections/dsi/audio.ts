/**
 * Browser-generated music and sound effects for the Dil Se Invite template ports (no audio files, starts only on a tap).
 * Ported from the original kit; presets and effects are added here as templates need them.
 */

type Preset = { every: number; play: (t: number) => void };

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function context(): AudioContext | null {
  if (!ctx) {
    const A = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!A) return null;
    ctx = new A();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  }
  void ctx.resume();
  return ctx;
}

function note(freq: number, when: number, dur: number, type: OscillatorType = "sine", vol = 0.05, cutoff = 2400) {
  if (!ctx || !master) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  o.type = type;
  o.frequency.value = freq;
  f.type = "lowpass";
  f.frequency.value = cutoff;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vol, when + Math.min(0.04, dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(f);
  f.connect(g);
  g.connect(master);
  o.start(when);
  o.stop(when + dur + 0.05);
}

/** A drum hit: a sine that drops from 2.2x to 1x of `freq`. */
function hit(when: number, freq: number, decay: number, vol: number) {
  if (!ctx || !master) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(freq * 2.2, when);
  o.frequency.exponentialRampToValueAtTime(freq, when + 0.08);
  g.gain.setValueAtTime(vol, when);
  g.gain.exponentialRampToValueAtTime(0.0001, when + decay);
  o.connect(g);
  g.connect(master);
  o.start(when);
  o.stop(when + decay + 0.05);
}

export const presets: Record<string, Preset> = {
  drone: {
    every: 3600,
    play: (t) => {
      [110, 146.83, 146.83, 73.42].forEach((f, i) => {
        note(f, t + i * 0.9, 3.2, "sawtooth", 0.035, 900);
        note(f * 2, t + i * 0.9, 2.4, "sine", 0.02);
      });
    },
  },
  /** Garba: a dhol pattern with a square-wave tune. */
  beat: {
    every: 2400,
    play: (t) => {
      const s = 0.3;
      [0, 3, 4, 6].forEach((b) => hit(t + b * s, 70, 0.35, 0.5));
      [2, 5, 7].forEach((b) => hit(t + b * s, 320, 0.12, 0.18));
      [392, 440, 523.25, 440, 392, 349.23, 392, 0].forEach((f, i) => {
        if (f) note(f, t + i * s, s * 0.9, "square", 0.02, 1800);
      });
    },
  },
  /** The Shaadi Times: a music box playing "Mary had a little lamb". */
  musicbox: {
    every: 4800,
    play: (t) => {
      [659.25, 587.33, 523.25, 587.33, 659.25, 659.25, 659.25, 0, 587.33, 587.33, 587.33, 0, 659.25, 783.99, 783.99, 0].forEach((f, i) => {
        if (!f) return;
        note(f, t + i * 0.3, 0.9, "triangle", 0.035);
        note(f * 2, t + i * 0.3, 0.4, "sine", 0.01);
      });
    },
  },
};

/** Starts or stops the preset tune. Returns the new playing state, or null when the browser has no Web Audio. */
let timer: ReturnType<typeof setInterval> | null = null;
export function toggleTune(name: string): boolean | null {
  const P = presets[name] ?? presets.drone;
  if (!context()) return null;
  if (timer) {
    clearInterval(timer);
    timer = null;
    return false;
  }
  P.play(ctx!.currentTime + 0.05);
  timer = setInterval(() => P.play(ctx!.currentTime + 0.05), P.every);
  return true;
}

export function stopTune() {
  if (timer) clearInterval(timer);
  timer = null;
}

/** Short sound effects used by the openings and toasts. */
export function sfx(kind: "click" | "chime" | "stamp" | "whoosh") {
  if (!context() || !ctx) return;
  const t = ctx.currentTime + 0.01;
  if (kind === "click") note(1800, t, 0.05, "square", 0.02, 4000);
  if (kind === "chime") [1318.51, 1567.98, 2093].forEach((f, i) => note(f, t + i * 0.09, 1.2, "sine", 0.03));
  if (kind === "stamp") hit(t, 90, 0.25, 0.6);
  if (kind === "whoosh" && master) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(200, t);
    o.frequency.exponentialRampToValueAtTime(1800, t + 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.02, t + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + 0.7);
  }
}
