// Sound effects for transitions and motion only (teaching parts carry the voice alone).
// Synthesised here, deterministic, no samples to license: dust snaps, gathers, pops, ticks, swishes, chimes.
// Blocks list effects as  sfx: [['cue+0.2', 'pop', 0.8], …]; the line cut's soft stroke at each block start is added automatically.
// Any effect that overlaps speech is pulled down by 12 dB.
export const SR = 48000;
export const SFX_VERSION = 3;

function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) / 4294967296) * 2 - 1; }; }
// RBJ biquad band-pass whose centre can move every block of samples
function bandpass(x, f0At, q = 1.2) {
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0, b1, b2, a1, a2;
  for (let i = 0; i < x.length; i++) {
    if (i % 32 === 0) { const f0 = f0At(i / SR), w = 2 * Math.PI * f0 / SR, al = Math.sin(w) / (2 * q), a0 = 1 + al; b0 = al / a0; b1 = 0; b2 = -al / a0; a1 = -2 * Math.cos(w) / a0; a2 = (1 - al) / a0; }
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
function onePoleHP(x, fc) { const y = new Float32Array(x.length), a = Math.exp(-2 * Math.PI * fc / SR); let px = 0, py = 0; for (let i = 0; i < x.length; i++) { py = a * (py + x[i] - px); px = x[i]; y[i] = py; } return y; }
function onePoleLP(x, fc) { const y = new Float32Array(x.length), a = Math.exp(-2 * Math.PI * fc / SR); let py = 0; for (let i = 0; i < x.length; i++) { py = (1 - a) * x[i] + a * py; y[i] = py; } return y; }
const norm = (x, peak) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); const k = m ? peak / m : 0; for (let i = 0; i < x.length; i++) x[i] *= k; return x; };
const noise = (n, seed) => { const r = rng(seed), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = r(); return x; };

const LIB = {
  // fine dust blown off a drawing: an airy band of noise that falls in pitch, with a few grains crackling
  snap() {
    const n = Math.round(1.3 * SR), x = noise(n, 11);
    const y = bandpass(x, t => 3200 * Math.exp(-t * 1.6) + 700, 1.1);
    const r = rng(5), out = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / SR, env = Math.min(1, t / .07) * Math.exp(-t * 2.6); out[i] = y[i] * env; }
    for (let k = 0; k < 140; k++) { const t = Math.abs(r()) * 1.0, i = Math.floor(t * SR), a = Math.exp(-t * 3) * (.25 + .35 * Math.abs(r())); for (let j = 0; j < 90 && i + j < n; j++) out[i + j] += a * Math.exp(-j / 14) * r(); }
    return norm(onePoleHP(out, 180), .5);
  },
  // the hairline crossing the frame: one short, soft stroke of air
  hair() { const n = Math.round(.5 * SR), y = bandpass(noise(n, 23), t => 900 + 3400 * Math.sin(Math.PI * Math.min(1, t / .5)), 1.4), out = new Float32Array(n); for (let i = 0; i < n; i++) out[i] = y[i] * Math.sin(Math.PI * Math.min(1, i / n)) ** 2; return norm(out, .24); },
  // dust arriving: the snap run backwards, ending in a soft settle
  gather() { const s = LIB.snap().reverse(); const n = s.length; for (let i = 0; i < 1200; i++) s[n - 1 - i] *= i / 1200; return norm(s, .45); },
  // a small clean pop for a point appearing
  pop() {
    const n = Math.round(.18 * SR), out = new Float32Array(n); let ph = 0;
    for (let i = 0; i < n; i++) { const t = i / SR, f = 520 + 780 * Math.exp(-t * 55); ph += 2 * Math.PI * f / SR; out[i] = Math.sin(ph) * Math.min(1, t / .002) * Math.exp(-t * 32); }
    const c = noise(n, 3); for (let i = 0; i < 160; i++) out[i] += c[i] * .25 * Math.exp(-i / 30);
    return norm(onePoleHP(out, 120), .42);
  },
  // a pencil tick for marks, ticks and stamps of small text
  tick() { const n = Math.round(.06 * SR), x = noise(n, 9), out = new Float32Array(n); for (let i = 0; i < n; i++) out[i] = x[i] * Math.exp(-i / (SR * .004)); return norm(onePoleHP(out, 2500), .3); },
  // air moving past: for slides, morphs and camera moves
  swish() {
    const n = Math.round(.45 * SR), x = noise(n, 21);
    const y = bandpass(x, t => 500 + 3000 * Math.pow(t / .45, 1.3), .9);
    for (let i = 0; i < n; i++) { const u = i / n; y[i] *= Math.sin(Math.PI * u) ** 1.6; }
    return norm(y, .32);
  },
  // a softer, lower glide for big drawings forming
  glide() { const n = Math.round(.8 * SR), x = noise(n, 33); const y = onePoleLP(bandpass(x, t => 300 + 900 * t, .7), 2000); for (let i = 0; i < n; i++) { const u = i / n; y[i] *= Math.sin(Math.PI * u) ** 2; } return norm(y, .3); },
  // two glassy notes for an answer or a key result
  chime() {
    const n = Math.round(1.6 * SR), out = new Float32Array(n);
    const notes = [[1046.5, 0, .5], [1568, .07, .38], [2093, .07, .12]];
    for (const [f, d, a] of notes) for (let i = Math.round(d * SR); i < n; i++) { const t = i / SR - d; out[i] += a * Math.sin(2 * Math.PI * f * t) * Math.min(1, t / .004) * Math.exp(-t * 3.2); }
    return norm(out, .3);
  },
  // a muted stamp for a boxed result landing
  stamp() { const n = Math.round(.25 * SR), out = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, f = 60 + 70 * Math.exp(-t * 40); ph += 2 * Math.PI * f / SR; out[i] = Math.sin(ph) * Math.exp(-t * 22); } const c = noise(n, 4); for (let i = 0; i < 400; i++) out[i] += c[i] * .2 * Math.exp(-i / 60); return norm(out, .5); },
  // a short riser before a reveal
  rise() { const n = Math.round(.7 * SR), x = noise(n, 41); const y = bandpass(x, t => 400 + 4200 * (t / .7) ** 2, 1.4); for (let i = 0; i < n; i++) { const u = i / n; y[i] *= u * u * (1 - Math.pow(u, 8)); } return norm(y, .26); },
};
const CACHE = new Map();
export function sound(name) { if (!CACHE.has(name)) { if (!LIB[name]) throw new Error('unknown sound ' + name); CACHE.set(name, LIB[name]()); } return CACHE.get(name); }
export const NAMES = Object.keys(LIB);

/* mix effects into a block's voice track (Float32 at SR). events: [{ t (s), name, gain }] */
export function mixBlock(voice, events, o = {}) {
  const out = Float32Array.from(voice);
  // voice activity, smoothed, for ducking
  const win = Math.round(.03 * SR), act = new Float32Array(Math.ceil(voice.length / win) + 1);
  for (let k = 0; k < act.length; k++) { let m = 0; for (let i = k * win; i < Math.min(voice.length, (k + 1) * win); i++) m = Math.max(m, Math.abs(voice[i])); act[k] = m; }
  const near = new Float32Array(act.length); for (let k = 0; k < act.length; k++) { let m = 0; for (let j = k - 4; j <= k + 4; j++) if (j >= 0 && j < act.length) m = Math.max(m, act[j]); near[k] = m > .02 ? 1 : 0; }
  const master = o.gain ?? .7;
  for (const e of events) {
    const s = sound(e.name), at = Math.round(e.t * SR), gain = (e.gain ?? 1) * master;
    for (let i = 0; i < s.length; i++) {
      const j = at + i; if (j < 0 || j >= out.length) continue;
      const duck = near[Math.floor(j / win)] ? .25 : 1;
      out[j] += s[i] * gain * duck;
    }
  }
  // gentle limiter
  for (let i = 0; i < out.length; i++) { const v = out[i]; out[i] = Math.abs(v) > .9 ? Math.sign(v) * (.9 + (Math.abs(v) - .9) * .2) : v; }
  return out;
}
