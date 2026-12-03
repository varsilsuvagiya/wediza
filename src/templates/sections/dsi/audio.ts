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

/** A santoor: each note struck twice by light hammers, a bright ring that fades fast. */
function santoor(freq: number, when: number, vol = 0.04) {
  if (!ctx || !master) return;
  [0, 0.07].forEach((d, k) => {
    ([[1, 1], [2.01, 0.32], [3.02, 0.12]] as const).forEach(([mult, level]) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = mult === 1 ? "triangle" : "sine";
      o.frequency.value = freq * mult * (k ? 1.003 : 1);
      const v = vol * level * (k ? 0.55 : 1);
      const t = when + d;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3 / mult + 0.2);
      o.connect(g);
      g.connect(master!);
      o.start(t);
      o.stop(t + 1.6);
    });
  });
}

/** A bamboo flute note: a soft sine with a little vibrato that settles in, and a quiet octave above. */
function flute(freq: number, when: number, dur: number, vol = 0.05) {
  if (!ctx || !master) return;
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), lfo = ctx.createOscillator();
  const depth = ctx.createGain(), g = ctx.createGain(), g2 = ctx.createGain();
  o.type = "sine"; o.frequency.value = freq;
  o2.type = "triangle"; o2.frequency.value = freq * 2;
  g2.gain.value = 0.12;
  lfo.frequency.value = 5.2;
  depth.gain.setValueAtTime(0, when);
  depth.gain.linearRampToValueAtTime(freq * 0.006, when + Math.min(0.5, dur / 2));
  lfo.connect(depth); depth.connect(o.frequency); depth.connect(o2.frequency);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vol, when + Math.min(0.12, dur / 3));
  g.gain.setValueAtTime(vol, when + dur * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(master);
  [o, o2, lfo].forEach((x) => { x.start(when); x.stop(when + dur + 0.05); });
}

/** A morchang (jaw harp): a buzzing twang whose overtones sweep up and down. */
function morchang(freq: number, when: number, dur: number, vol: number) {
  if (!ctx || !master) return;
  const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = "sawtooth"; o.frequency.value = freq;
  f.type = "bandpass"; f.Q.value = 9;
  f.frequency.setValueAtTime(freq * 3, when);
  f.frequency.linearRampToValueAtTime(freq * 9, when + dur * 0.45);
  f.frequency.linearRampToValueAtTime(freq * 4, when + dur);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vol, when + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(f); f.connect(g); g.connect(master);
  o.start(when); o.stop(when + dur + 0.05);
}

/** A temple bell: one strike and a long ring of inharmonic partials. `v` scales the loudness. */
function bell(when: number, v: number) {
  if (!ctx || !master) return;
  ([[622, 1, 4.2], [1244, 0.5, 3.2], [1717, 0.43, 2.4], [3360, 0.17, 1.4], [311, 0.43, 4.6]] as const).forEach(([f, k, d]) => {
    const o = ctx!.createOscillator(), g = ctx!.createGain();
    o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(v * k, when + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, when + d);
    o.connect(g); g.connect(master!); o.start(when); o.stop(when + d + 0.05);
  });
}

let crackleBuf: AudioBuffer | null = null;

/** The hiss and pops of an old shellac record. */
function crackle(when: number, dur: number, vol: number) {
  if (!ctx || !master) return;
  if (!crackleBuf) {
    const n = ctx.sampleRate * 2;
    crackleBuf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = crackleBuf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * 0.16 + (Math.random() < 0.0007 ? Math.random() * 2 - 1 : 0);
  }
  const s = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  s.buffer = crackleBuf;
  s.loop = true;
  f.type = "bandpass";
  f.frequency.value = 2400;
  f.Q.value = 0.5;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vol, when + 0.05);
  g.gain.setValueAtTime(vol, when + dur - 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  s.connect(f);
  f.connect(g);
  g.connect(master);
  s.start(when);
  s.stop(when + dur + 0.02);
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
  /** Haveli Gramophone: an old film-song waltz on a gramophone: muffled strings, an oom-pah-pah bass and record crackle. */
  gramophone: {
    every: 6000,
    play: (t) => {
      const s = 0.375;
      crackle(t, 6.05, 0.022);
      [[440, 0, 2], [587.33, 2, 1], [698.46, 3, 2], [659.25, 5, 1], [587.33, 6, 2], [554.37, 8, 1], [587.33, 9, 3], [466.16, 12, 1], [440, 13, 1], [392, 14, 1], [349.23, 15, 1]].forEach(([f, at, len]) => {
        note(f, t + at * s, len * s + 0.25, "sawtooth", 0.016, 1300);
        note(f, t + at * s, len * s + 0.3, "triangle", 0.022, 1800);
      });
      [[146.83, 349.23, 440], [146.83, 349.23, 440], [110, 277.18, 329.63], [116.54, 293.66, 349.23]].forEach((c, bar) => {
        const t0 = t + bar * 4 * s;
        [0, 2].forEach((k) => note(k ? c[0] * 1.5 : c[0], t0 + k * s, s * 1.2, "triangle", 0.04, 700));
        [1, 3].forEach((k) => {
          note(c[1], t0 + k * s, s * 0.6, "triangle", 0.011, 1200);
          note(c[2], t0 + k * s, s * 0.6, "triangle", 0.009, 1200);
        });
      });
    },
  },
  /** Ayodhya: a temple aarti, bells over a soft drone and a slow bamboo-flute melody. */
  aarti: {
    every: 8000,
    play: (t) => {
      bell(t, 0.05);
      bell(t + 4, 0.035);
      note(146.83, t, 8, "sine", 0.02);
      note(220, t + 2, 6, "sine", 0.012);
      [[523.25, 0.4, 1], [587.33, 1.3, 0.7], [659.25, 1.9, 1.1], [783.99, 3, 1.3], [659.25, 4.4, 0.7], [587.33, 5.1, 0.7], [523.25, 5.8, 1.8]].forEach(([f, at, len]) => flute(f, t + at, len + 0.2, 0.04));
    },
  },
  /** Jannat Bagh: a santoor melody over a soft drone, like water running through a garden. */
  santoor: {
    every: 6400,
    play: (t) => {
      [[587.33, 0], [659.25, 0.4], [739.99, 0.8], [880, 1.2], [987.77, 1.8], [880, 2.2], [739.99, 2.6], [830.61, 3.2], [739.99, 3.6], [659.25, 4.1], [587.33, 4.6], [493.88, 5.2]].forEach(([f, at]) => santoor(f, t + at, 0.034));
      note(146.83, t, 6.4, "sine", 0.018);
      note(220, t + 3.2, 3.2, "sine", 0.01);
    },
  },
  /** Safed Rann: Kutch's jodiya pava, one flute holds the drone while the other sings, with a morchang twang, a soft dhol and camel bells. */
  kutch: {
    every: 6400,
    play: (t) => {
      flute(293.66, t, 6.4, 0.016);
      [[587.33, 0, 0.5], [659.25, 0.5, 0.5], [739.99, 1, 0.9], [659.25, 1.9, 0.4], [587.33, 2.3, 0.5], [659.25, 2.8, 0.4], [739.99, 3.2, 0.4], [880, 3.6, 0.9], [739.99, 4.5, 0.4], [659.25, 4.9, 0.5], [587.33, 5.4, 0.9]].forEach(([f, at, len]) => flute(f, t + at, len + 0.2, 0.04));
      [0, 0.8, 1.6, 2.4, 3.2, 4, 4.8, 5.6].forEach((b, i) => {
        morchang(146.83, t + b, 0.36, i % 2 ? 0.018 : 0.026);
        hit(t + b, i % 4 === 0 ? 70 : 150, 0.22, i % 4 === 0 ? 0.3 : 0.12);
      });
      [1.2, 4.4].forEach((b) => [1568, 2093, 2349].forEach((f, k) => note(f, t + b + k * 0.07, 0.9, "sine", 0.008)));
    },
  },
  /** Sheesh Mahal: a slow sitar phrase over a low drone, in a palace of mirrors. */
  sitar: {
    every: 4200,
    play: (t) => {
      [293.66, 329.63, 369.99, 440, 493.88, 440, 369.99, 329.63].forEach((f, i) => note(f, t + i * 0.45, 1.3, "sawtooth", 0.025, 1500));
      note(146.83, t, 4, "sawtooth", 0.02, 600);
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
/** `a` / `b`: "morse" takes the pitch and the length of the tap, "drop" (a water drop) and "santoor" (one struck note) take the pitch; "bell" is one temple bell. */
export function sfx(kind: "click" | "chime" | "stamp" | "whoosh" | "needle" | "morse" | "drop" | "santoor" | "bell", a?: number, b?: number) {
  if (!context() || !ctx) return;
  const t = ctx.currentTime + 0.01;
  if (kind === "click") note(1800, t, 0.05, "square", 0.02, 4000);
  if (kind === "chime") [1318.51, 1567.98, 2093].forEach((f, i) => note(f, t + i * 0.09, 1.2, "sine", 0.03));
  if (kind === "stamp") hit(t, 90, 0.25, 0.6);
  if (kind === "needle") {
    crackle(t, 1.4, 0.05);
    hit(t, 140, 0.18, 0.25);
  }
  if (kind === "morse") note(a || 760, t, b || 0.09, "sine", 0.05, 3000);
  if (kind === "santoor") santoor(a || 587.33, t, 0.06);
  if (kind === "bell") bell(t, 0.07);
  if (kind === "drop" && master) {
    const f = a || 1100;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.4, t + 0.14);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + 0.25);
  }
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
