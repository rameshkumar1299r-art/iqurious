/* A block's clock. Narration timings come from gen/timeline.json (built by tools/voice.mjs);
   before the voice exists, timings are estimated from word counts so the block still plays.
   Cue specs: 3.2 (seconds) · 'name' (a [[name]] marker in the narration) · 'name+0.5' · 'L2' (line 2 start)
   · 'L2e' (line 2 end) · 'end' (block end) · 'end-1.5'. */
import { clamp, eo } from './core.js';

const MARK = /\[\[([\w.-]+)\]\]/g;
export const spoken = s => s.replace(MARK, '').replace(/\s+/g, ' ').trim();
export const lineText = l => (typeof l === 'string' ? l : l.say);

// estimate a block's timing without audio: ~2.75 words a second, punctuation adds a breath
export function estimate(block, cfg) {
  const lead = block.lead ?? cfg.lead, gap0 = cfg.gap, tail = Math.min(block.tail ?? cfg.tail, cfg.maxTail ?? 1e9);
  let t = lead; const lines = [], cues = {};
  (block.lines || []).forEach((l, i) => {
    const o = typeof l === 'string' ? { say: l } : l;
    t += o.wait || 0;
    const raw = o.say; let words = 0, ofs = 0;
    const toks = raw.split(/(\[\[[\w.-]+\]\])/);
    const t0 = t; let cur = t;
    for (const tok of toks) {
      const m = tok.match(/^\[\[([\w.-]+)\]\]$/);
      if (m) { cues[m[1]] = cur; continue; }
      for (const w of tok.split(/\s+/).filter(Boolean)) { words++; cur += 0.36 + (/[,;:]$/.test(w) ? 0.18 : 0) + (/[.?!]$/.test(w) ? 0.3 : 0); }
    }
    ofs = cur;
    lines.push({ t0, t1: ofs, text: spoken(raw), words: [] });
    t = ofs + (o.gap ?? gap0);
  });
  const last = lines.length ? lines[lines.length - 1].t1 : lead;
  const dur = Math.max(block.minDur || 0, last + tail);
  return { dur, lines, cues, estimated: true };
}

export class Timeline {
  constructor(data, id) {
    this.id = id; this.dur = data.dur; this.lines = data.lines; this.cues = data.cues || {};
    this.estimated = !!data.estimated; this.t = 0; this._warned = new Set();
  }
  at(t) { this.t = t; return this; }
  c(spec) {
    if (typeof spec === 'number') return spec;
    if (Array.isArray(spec)) return this.c(spec[0]) + (spec[1] || 0);
    // 'name', 'name+0.5', 'name+0.5-0.2' (offsets add up)
    const m = /^([A-Za-z_]\w*)((?:[+-][\d.]+)*)$/.exec(spec);
    if (!m) return this._miss(spec);
    const name = m[1], off = (m[2].match(/[+-][\d.]+/g) || []).reduce((s, v) => s + parseFloat(v), 0);
    let v;
    if (name === 'end') v = this.dur;
    else if (name === 'start') v = 0;
    else if (/^L\d+e?$/.test(name)) { const i = parseInt(name.slice(1)); const l = this.lines[Math.min(i, this.lines.length - 1)]; v = l ? (name.endsWith('e') ? l.t1 : l.t0) : this.dur; }
    else if (name in this.cues) v = this.cues[name];
    else return this._miss(spec);
    return v + off;
  }
  _miss(spec) { if (!this._warned.has(spec)) { this._warned.add(spec); console.warn(`[${this.id}] unknown cue "${spec}"`); } return this.dur; }
  has(name) { return name in this.cues; }
  since(spec) { return this.t - this.c(spec); }
  on(spec) { return this.t >= this.c(spec); }
  // eased progress over `dur` seconds from a cue
  p(spec, dur = 0.8, fn = eo) { return fn(clamp((this.t - this.c(spec)) / dur)); }
  lin(spec, dur = 1) { return clamp((this.t - this.c(spec)) / dur); }
  // progress between two cues
  pp(a, b, fn = x => x) { const t0 = this.c(a), t1 = this.c(b); return fn(clamp((this.t - t0) / Math.max(1e-6, t1 - t0))); }
  // n staggered progress values starting at a cue
  seq(spec, n, dur = 0.6, stagger = 0.08, fn = eo) { const t0 = this.c(spec); const out = []; for (let i = 0; i < n; i++) out.push(fn(clamp((this.t - t0 - i * stagger) / dur))); return out; }
  // index of the narration line being spoken (or the last one started)
  lineAt(t = this.t) { let k = -1; this.lines.forEach((l, i) => { if (l.t0 <= t + 1e-6) k = i; }); return k; }
}
