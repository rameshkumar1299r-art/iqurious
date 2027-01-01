/* Loads the lecture (config, blocks, voice timings) and draws any frame of it.
   Shared by the live player (index.html) and the encoder (render.html), so both show the same thing.
   Between blocks: a quick clean crossfade (lib/cut.js). A block can ask for another cut with
   trans: 'none' (its first frame continues the last one) or trans: 'dust' (dots to dots, only where dust means something). */
import { W, H, clamp, RENDER } from './core.js';
import { Timeline, estimate } from './time.js';
import { paper, chrome } from './stage.js';
import { CUT, lineCut } from './cut.js';
import { loadImages } from './assets.js';
import { Morph, scope, clearRasters } from './dust.js';
import { loadFonts } from './fonts.js';
import { rich, wrap, draw } from './type.js';

export const TRANS = { dur: 1.15 };
const STAGE = .92;   // stage scale when captions are on

/* Captions, burned in: the words as spoken, the mathematics as formulas (captions.js), bottom centre,
   plain ink Geist with maths in Instrument Serif, two rows at most. Each spoken line's caption is cut into
   cues of up to two rows; the line's time is shared between them by length. */
const CAP_SIZE = 34, CAP_LH = 46, CAP_W = 1380, CAP_OPT = { weight: 500, mathScale: 1.1 };
function cueList(b, caps) {
  if (b._cues) return b._cues;
  const out = [], mine = caps && caps[b.id];
  (b.tl.lines || []).forEach((l, i) => {
    const text = mine && typeof mine[i] === 'string' ? mine[i] : l.text;
    if (!text) return;
    const rows = wrap(text, CAP_W, CAP_SIZE, CAP_OPT);
    const groups = []; for (let k = 0; k < rows.length; k += 2) groups.push(rows.slice(k, k + 2));
    const len = r => r.join(' ').replace(/$[^$]*$/g, m => 'x'.repeat(Math.ceil(m.length / 2))).length;
    const total = groups.reduce((a, g) => a + len(g), 0) || 1;
    let acc = 0;
    groups.forEach(gp => { const a = l.t0 + (l.t1 - l.t0) * acc / total; acc += len(gp); const e = l.t0 + (l.t1 - l.t0) * acc / total; out.push({ a, b: e, rows: gp }); });
  });
  // hold each caption until the next one if the pause is short
  out.forEach((q, k) => { const nx = out[k + 1]; q.end = nx && nx.a - q.b < .9 ? nx.a - .02 : q.b + .3; });
  b._cues = out;
  return out;
}
function captions(g, b, t, caps) {
  const q = cueList(b, caps).find(c => t >= c.a - .05 && t < c.end);
  if (!q) return;
  g.save();
  const base = H - 40 - (q.rows.length - 1) * CAP_LH;
  q.rows.forEach((r, k) => draw(g, rich(r, CAP_SIZE, CAP_OPT), W / 2, base + k * CAP_LH, { align: 'center', color: '#1D1D1F' }));
  g.restore();
}

export class Lecture {
  // base is resolved against the page, since dynamic import() would resolve it against lib/
  constructor(base = './', chap = 'sample/') { this.base = new URL(base, location.href).href; this.chap = this.base + chap; this.blocks = []; this.snaps = new Map(); }
  async load(o = {}) {
    if (o.scale) RENDER.scale = o.scale;
    this.captions = o.captions ?? true;
    await loadFonts(this.base + 'fonts/');
    const cfgMod = await import(this.chap + 'lecture.js' + (o.bust ? '?v=' + Date.now() : ''));
    this.cfg = cfgMod.default;
    let tl = { blocks: {} };
    try { const r = await fetch(this.base + 'gen/timeline.json', { cache: 'no-store' }); if (r.ok) tl = await r.json(); } catch (e) { /* no voice yet */ }
    this.voice = tl;
    try { this.caps = (await import(this.chap + 'captions.js' + (o.bust ? '?v=' + Date.now() : ''))).default; } catch (e) { this.caps = {}; }
    this.blocks = [];
    for (const id of this.cfg.blocks) this.blocks.push({ id, mod: await importBlock(this.chap, id, o.bust) });
    await loadImages(this.base, [...new Set(this.blocks.flatMap(b => (b.mod && b.mod.images) || []))]);
    this.layout();
    return this;
  }
  async reloadBlock(i) {
    const b = this.blocks[i];
    b.mod = await importBlock(this.chap, b.id, true); b.ready = false; clearRasters(b.id); this.last = null;
    await loadImages(this.base, b.mod.images || []);
    try { this.caps = (await import(this.chap + 'captions.js?v=' + Date.now())).default; } catch (e) { }
    try { const r = await fetch(this.base + 'gen/timeline.json', { cache: 'no-store' }); if (r.ok) this.voice = await r.json(); } catch (e) { }
    this.snaps.clear(); for (const x of this.blocks) delete x._cues; this.layout();
  }
  layout() {
    const fps = this.cfg.fps; let f = 0, last = null;
    for (const b of this.blocks) {
      // the contents box opens only where a topic ends and the next begins
      b.newTopic = !!(b.mod && b.mod.topic != null && !(last && last.sec === b.mod.sec && last.topic === b.mod.topic)); last = b.mod;
      const v = this.voice.blocks && this.voice.blocks[b.id];
      const fresh = v && b.mod && v.sig === sigOf(b.mod, this.cfg);
      const data = fresh ? v : (b.mod ? estimate(b.mod, this.cfg) : (v || { dur: 10, lines: [], cues: {} }));
      b.tl = new Timeline(data, b.id); b.audio = fresh ? v.audio : null; b.stale = !fresh; b._cues = null;
      b.frames = Math.round(data.dur * fps); b.dur = b.frames / fps; b.f0 = f; b.start = f / fps; f += b.frames;
      if (b.mod && b.mod.setup && !b.ready) { b.mod.setup({ W, H, fps }); b.ready = true; }
    }
    this.frames = f; this.dur = f / fps;
  }
  at(time) { // global seconds → [block index, local seconds]
    let i = this.blocks.length - 1;
    for (let k = 0; k < this.blocks.length; k++) if (time < this.blocks[k].start + this.blocks[k].dur) { i = k; break; }
    return [i, clamp(time - this.blocks[i].start, 0, this.blocks[i].dur)];
  }
  // draw block i at local time t (seconds)
  chromeOf(b) { return { k: 1, map: this.cfg.topics, chapter: this.cfg.chapter, newTopic: b.newTopic }; }
  frame(g, i, t, o = {}) {
    const b = this.blocks[i];
    paper(g);
    const kind = b.mod.trans ?? 'line', cut = i > 0 && o.trans !== false;
    const m = cut && kind === 'dust' && t < TRANS.dur ? this.morphFor(i) : null;
    if (m) m.draw(g, t); else this.paint(g, i, t);
    chrome(g, b.mod, t, this.chromeOf(b));
    if (cut && kind === 'line' && t < CUT.dur) lineCut(g, this.lastOf(i - 1), t / CUT.dur);
    if (this.captions && o.captions !== false && b.mod.captions !== false) captions(g, b, t, this.caps);
  }
  // the block's own drawing, without the chrome. With captions on, the stage sits a little smaller,
  // so a clear band is left at the bottom for them (a caption safe area).
  paint(g, i, t, still = false) {
    const b = this.blocks[i];
    const T = b.tl.at(t);
    g.save(); scope(b.id);
    if (this.captions && b.mod.captions !== false) { g.translate(W / 2, 60); g.scale(STAGE, STAGE); g.translate(-W / 2, -60); }
    try { b.mod.draw(g, T, { t, W, H, fps: this.cfg.fps, i, lecture: this, still }); }
    catch (e) { console.error(`[${b.id}]`, e); g.restore(); g.save(); g.fillStyle = '#EC4565'; g.font = '28px Geist'; g.fillText(`${b.id}: ${e.message}`, 96, H - 120); }
    g.restore();
    const s = RENDER.scale; g.setTransform(s, 0, 0, s, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  // block k's last frame with its chrome, kept for the line cut (one at a time: a 4K frame is 33 MB)
  lastOf(k) {
    if (this.last && this.last.k === k) return this.last.cv;
    const b = this.blocks[k], cv = new OffscreenCanvas(Math.round(W * RENDER.scale), Math.round(H * RENDER.scale)), g = cv.getContext('2d');
    paper(g); this.paint(g, k, b.dur - 1 / this.cfg.fps, true); chrome(g, b.mod, b.dur, this.chromeOf(b));
    this.last = { k, cv };
    return cv;
  }
  // the flight from block i-1's last frame into block i's frame at the end of the flight, built once
  morphFor(i) {
    if (this.snaps.has(i)) return this.snaps.get(i);
    const prev = this.blocks[i - 1], cur = this.blocks[i];
    if (!prev || !prev.mod || !cur.mod) { this.snaps.set(i, null); return null; }
    const still = (k, t) => { const cv = new OffscreenCanvas(Math.round(W * RENDER.scale), Math.round(H * RENDER.scale)), g = cv.getContext('2d', { willReadFrequently: true }); paper(g); this.paint(g, k, t, true); return cv; };
    const A = still(i - 1, prev.dur - 1 / this.cfg.fps), B = still(i, TRANS.dur);
    const m = new Morph(A, B, { dur: TRANS.dur, seed: i * 3.7 + 1 });
    this.snaps.set(i, m);
    return m;
  }
}

// a block that is missing or fails to load still plays, as a labelled placeholder
async function importBlock(base, id, bust) {
  try { return (await import(base + 'blocks/' + id + '.js' + (bust ? '?v=' + Date.now() : ''))).default; }
  catch (e) {
    const msg = String(e && e.message || e);
    if (!/Failed to fetch|Cannot find module|404/.test(msg)) console.error(`[${id}]`, e);
    return placeholder(id, /Failed to fetch|Cannot find module|404/.test(msg) ? 'not built yet' : msg);
  }
}
export function placeholder(id, why = 'not built yet') {
  return {
    placeholder: true, name: id + ' (' + why + ')', sec: '', title: '', minDur: 3, lines: [],
    draw(g) { g.fillStyle = '#8E8E93'; g.font = '500 30px Geist'; g.textAlign = 'center'; g.fillText(id, W / 2, H / 2 - 10); g.font = '400 22px Geist'; g.fillText(why, W / 2, H / 2 + 30); g.textAlign = 'left'; },
  };
}

// a block's voice signature: when it changes, the stored timings no longer fit the words
export function voiceKey(cfg) {
  const v = cfg.voice || {};
  if (v.engine === 'kokoro') { const e = cfg.kokoro || {}; return ['kokoro', e.voice || 'af_heart', e.speed || 1].join('|'); }
  if (v.engine === 'openrouter') { const e = cfg.openrouter || {}; return ['openrouter', e.model, e.voice].join('|'); }
  if (v.engine === 'gemini') { const e = cfg.gemini || {}; return ['gemini', e.model, e.voice].join('|'); }
  if (v.engine === 'eleven') { const e = cfg.eleven || {}; return ['eleven', e.voiceId, e.model, e.stability, e.similarity, e.style].join('|'); }
  return [v.engine, v.name, v.rate, v.pitch].join('|');
}
export function sigOf(mod, cfg) {
  const lines = (mod.lines || []).map(l => (typeof l === 'string' ? l : JSON.stringify(l)));
  return hashStr([voiceKey(cfg), mod.lead ?? cfg.lead, Math.min(mod.tail ?? cfg.tail, cfg.maxTail ?? 1e9), cfg.gap, mod.minDur || 0, ...lines].join('\u0001'));
}
export function hashStr(s) { let h1 = 0x811c9dc5, h2 = 0x1000193; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 ^ c, 2246822519); } return ((h1 >>> 0).toString(16) + (h2 >>> 0).toString(16)).padStart(16, '0'); }
