/**
 * Browser-generated music for the Dil Se Invite template ports (no audio files, starts only on a tap).
 * Ported from the original kit; presets are added here as templates need them.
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
