/* The real page of the open book as a board. It answers like a Board (lines, dur, draw), so the player's clock, voice and seeking work on it unchanged.
   The places come from the reader's own sentences (X.S[i].r, page points), so what is lit is exactly what is being said, also in books whose letters cannot be read. */
import { clock } from '/studio/say.js'; import { planPage, stagePage, rooms, roomKind } from '/studio/pagestage.js'; import { Beside } from '/studio/beside.js'; import { SCENES } from '/studio/kit.js'; import { pdfPage } from '/studio/pagepdf.js'; import { U } from '/studio/pageset.js';
export class PageBoard {
  constructor(P, S, voices, terms = [], p = 0, figs = [], pics = []) {
    this.free = true; this.page = P; this.live = {}; this.S = {}; this.job = null; this.b = { says: S.map(s => ({ text: s.t })), els: [], title: '' }; const c = clock(voices, { tail: .8 }); this.lines = c.lines.map((l, i) => ({ ...l, text: S[i].t })); this.dur = c.dur;
    const acts = []; S.forEach((s, i) => { acts.push({ raw: `read "${plain(s.t)}"`, s: i }); if (s.k === 'h') return; const t = terms.filter(t => s.t.includes(t.s) && on(t, s)).sort((a, b) => s.t.indexOf(a.s) - s.t.indexOf(b.s)); for (const z of t.slice(0, 2)) acts.push({ raw: `highlight "${plain(z.s)}"`, s: i, z }); });
    this.PL = planPage(P, acts, this.lines, { at: 0, end: this.dur, shows: drawings(shows(S, this.lines, figs, p), S, this.lines, figs.some(f => f.p === p) ? pics.filter(q => !/^(?:shift|market|keynes)$/.test(q.e.k)) : pics) }); let r = 0;
    for (const a of this.PL.acts) if (a.v === 'read') { const B = placed(P, S[r++], p); if (B.length) { a.S = B; a.p = B[0].l.p; a.exactly = true; } }
    { let i = 0; const seat = []; for (const a of this.PL.acts) if (a.v === 'read') seat[i++] = a; for (const s of this.PL.shows) if (s.live) { const B = seat[s.at] && seat[s.at].S; if (B && B.length) s.from = [Math.min(...B.map(b => b.x0)), Math.min(...B.map(b => b.y0)), Math.max(...B.map(b => b.x1)), Math.max(...B.map(b => b.y1))]; } }
    // a term that was not found letter for letter is not marked at all
    this.PL.acts.forEach(a => { if (a.v === 'hl' && !a.exact) { a.bands = null; a.S = []; } }); this.PL.acts = this.PL.acts.filter(a => a.S === undefined || a.S.length); this.PL.focus = this.PL.focus.filter(a => a.v !== 'hl' && a.S && a.S.length);
  }
  draw(g, t, rest) { const w = g.canvas.width, h = g.canvas.height, k = w / 1920; g.setTransform(k, 0, 0, k, 0, 0); this.ready(1920, h / k, t); stagePage(g, this.PL, t, { x: 0, y: 0, w: 1920, h: h / k, rest }); }
  // the drawings of this page are laid out and checked for the room they get, a few milliseconds at a time, before their sentence comes
  ready(w, h, t) {
    const key = w + 'x' + Math.round(h), V = { x: 0, y: 0, w, h }; if (this.key !== key) { this.key = key; const Rm = rooms(V), kind = roomKind(Rm, V); this.todo = this.PL.shows.filter(s => s.live).map(s => ({ s, go: () => s.live.job(Rm.live, kind) })); }
    if (this.job || !this.todo.length) return; this.todo.sort((a, b) => (a.s.stop < t) - (b.s.stop < t) || a.s.t - b.s.t); let now = null; this.job = { turn: until => { while (until()) { if (!now) { const q = this.todo.shift(); if (!q) return true; try { now = q.go(); } catch (e) { console.warn('drawing', e); q.s.stop = q.s.t; now = null; } if (!now) continue; } if (now.turn(until)) now = null; } return !now && !this.todo.length; } };
  }
  sceneAt() { return null; }
}
/* which figure stands beside the page, from when to when: it comes with the sentence that names it and stays while the paragraph, or the talk of its points and curves, goes on */
export const figIn = t => { const o = []; for (const m of String(t).matchAll(/\b(?:Figures?|Figs?\.)\s*([A-Z]?\d+(?:[.\-–]\d+)*[a-z]?)(?:\s*(?:and|or|,)\s*(\d+(?:[.\-–]\d+)*))?/g)) o.push(m[1], m[2]); return [...new Set(o.filter(Boolean).map(n => n.replace('–', '-')))]; };
const TALK = /\b(?:points? [A-Z]\b|the (?:figure|graph|diagram|picture)|panels?|(?:curves?|lines?|schedules?) (?:shifts?|slopes?|moves?|crosses|intersects?|rises|falls|is|are)|shifts?|intersection|axis|slopes?)/;
const NEXT = /^(?:[vV] )?(?:EXAMPLE|Example|Exercise|EXERCISE|Problem|PROBLEM|Theorem|THEOREM|Definition|DEFINITION)\b/;   // a new task: the last one's picture goes
function shows(S, L, figs, p) {
  const out = []; let cur = null; const shut = i => { if (cur) { cur.stop = L[i] ? L[i].t0 - .1 : L[i - 1].t1 + 9; cur = null; } };
  S.forEach((s, i) => { const f = figs.find(f => f.said.has(s)) || figs.find(f => f.p === p && f.under(s)); if (f) { if (!cur || cur.f !== f) { shut(i); out.push(cur = { f, n: f.n, t: L[i].t0, stop: L[i].t1, P: f.P, B: f.B, max: f.max, marks: [], names: f.names, quiet: !f.said.has(s) }); } if (f.said.has(s)) cur.quiet = false; cur.at = i; } else if (cur && (s.k === 'h' || s.k === 'q' && (cur.quiet || NEXT.test(s.t) || !TALK.test(s.t)))) shut(i); if (cur) cur.marks.push(...ringed(s, L[i], cur.names)); });
  if (cur) shut(S.length); return out;
}
/* the engine's own drawings, where the page has no figure of its own to show: from the sentence that asks for one until the talk of it ends */
const NUM = /^\W{0,3}\d{1,3}(?:[–-]\d{1,3})?\.\s*(?=\S)(?!\d)/;
// a task of the exercise pages: its picture would give the answer away, so none is drawn
function exercise(S, a) { for (let i = a, n = 0; i >= 0 && n < 7; i--, n++) { const t = S[i].t; if (S[i].k === 'h') return /exercise|problem|review|practice/i.test(t); if (NUM.test(t)) return true; if (NEXT.test(t)) return false; } return false; }
function drawings(F, S, L, pics) {
  const out = []; for (const q of pics.sort((a, b) => a.at(a.s0) - b.at(b.s0))) {
    const a = q.at(q.s0); let z = q.at(q.s1); if (!(a >= 0) || !(z >= a) || exercise(S, a)) continue; for (let i = a + 1; i <= z; i++) if (S[i].k === 'h' || NEXT.test(S[i].t) || NUM.test(S[i].t)) z = i - 1; const t = Math.max(.2, L[a].t0 - .5), next = i => S[i] && S[i].k !== 'h' && !NUM.test(S[i].t) && L[i].t1; let e = z, stop = L[z].t1 + .6; while (stop - t < 8 && next(e + 1)) stop = L[++e].t1 + .3; stop = Math.max(stop, t + 8.5);
    if (F.some(f => f.t < stop + 1.5 && f.stop > t - 1.5) || out.some(o => o.id === q.e.k + q.e.raw)) continue; const was = out[out.length - 1]; if (was && t - was.t < 6) continue; if (was && t < was.stop + 5) was.stop = t;
    out.push({ live: new Beside(q, q.at, L, e => SCENES[e.k].read(e.raw, e.beats || [], e)), id: q.e.k + q.e.raw, t, stop, at: a, marks: [] });
  }
  return [...F, ...out].sort((a, b) => a.t - b.t);
}
/* what a sentence names that is printed on the figure: "point A", "DAD_t", "LM": ringed there as the word is said */
const bare = s => String(s).replace(/[−–]/g, '-').replace(/[^A-Za-z0-9\-+*]/g, '');
function ringed(s, L, names) {
  const out = [], T = s.t, at = i => lerp(L.t0, L.t1, i / T.length), lerp = (a, b, u) => a + (b - a) * u, add = (n, i) => { const N = names.filter(z => z.n === n); if (N.length === 1) out.push({ b: N[0].b, sz: N[0].sz, t: Math.max(at(i), L.t0 + .9), for: 2.4 }); };
  for (const m of T.matchAll(/\bpoints?\s+((?:[A-Z]\b(?:,\s*and\s+|,\s*|\s+and\s+|\s+to\s+|\s+or\s+)?)+)/g)) for (const q of m[1].matchAll(/[A-Z]\b/g)) add(q[0], m.index + m[0].indexOf(m[1]) + q.index);
  for (const m of T.matchAll(/(?<![\w_])[A-Z][A-Za-z]*(?:_(?:\([^)]*\)|\w+))?\*?/g)) { const n = bare(m[0]); if (n.length > 1 && !/^[A-Z]?[a-z]+$/.test(n)) add(n, m.index); }
  return out.filter((m, i) => !out.some((q, j) => j < i && q.b === m.b && m.t - q.t < 3));
}
/* which "Figure 3" is meant on page p. Many books count from 1 again in every section, so the figures are cut into runs in which no number comes twice,
   and the run the page lies in (or nearest to) has the say. With a number of its own in the whole book, any distance will do */
export function finder(all) {
  const F = all.filter(f => f.w).map(f => ({ f, n: figIn(f.n)[0] })).sort((a, b) => a.f.p - b.f.p || a.f.w[1] - b.f.w[1]), by = new Map(), G = []; let g = null;
  for (const q of F) { const twin = g && g.has(q.n); if (twin && g.get(q.n).p === q.f.p && g.get(q.n).w.join() === q.f.w.join()) continue; if (!g || twin) G.push(g = Object.assign(new Map(), { a: q.f.p, b: q.f.p })); g.set(q.n, q.f); g.b = q.f.p; (by.get(q.n) || by.set(q.n, []).get(q.n)).push({ f: q.f, g }); }
  return (n, p, t = '') => { const L = by.get(n); if (!L) return null; if (L.length === 1 && G.length < 3) return L[0].f; if (new RegExp(`${n}\\s*(?:\\([a-z]\\)\\s*)?(?:in|of|from) (?:Section|Chapter|Appendix)`).test(t)) return null; const d = q => Math.max(q.g.a - p, p - q.g.b, 0) * 10 + Math.abs(q.f.p - p), s = L.reduce((a, b) => (d(b) < d(a) ? b : a)); return d(s) <= 45 ? s.f : null; };
}
/* the edges of a cut-out, read from the page as it is printed: every side stands in the white between the figure and its neighbours, so no line, letter or curve is sliced.
   A side may move in a little (a neighbour's text in the margin of air) or out (a curve the file does not list); a guessed box that finds no white is not shown at all */
export function snug(P, w, guess) {
  const pad = 7, far = 70, near = guess ? 70 : 26, I = P.pix, W0 = P.w / U, H0 = P.h / U, plain = [Math.max(0, w[0] - pad), Math.max(0, w[1] - pad), Math.min(W0, w[2] + pad), Math.min(H0, w[3] + pad)]; if (!I) return plain;
  const k = I.width / W0, R = [Math.max(0, w[0] - far - 2), Math.max(0, w[1] - far - 2), Math.min(W0, w[2] + far + 2), Math.min(H0, w[3] + far + 2)], x0 = Math.floor(R[0] * k), y0 = Math.floor(R[1] * k), cw = Math.min(I.width, Math.ceil(R[2] * k)) - x0, ch = Math.min(I.height, Math.ceil(R[3] * k)) - y0; if (cw < 8 || ch < 8) return plain;
  const D = I.getContext('2d').getImageData(x0, y0, cw, ch).data, L = new Uint8Array(cw * ch), hist = new Uint32Array(256); for (let i = 0; i < L.length; i++) { L[i] = D[i * 4] * .3 + D[i * 4 + 1] * .59 + D[i * 4 + 2] * .11; hist[L[i]]++; } const paper = hist.indexOf(Math.max(...hist)), ink = i => Math.abs(L[i] - paper) > 12;
  const B = [w[0] - x0 / k, w[1] - y0 / k, w[2] - x0 / k, w[3] - y0 / k].map(v => v * k), lim = [cw, ch, cw, ch], c = v => Math.round(v), was = [...B];
  const clean = (side, at) => { if (at < 0 || at >= lim[side]) return true; const v = side % 2, a = Math.max(0, c(B[v ? 0 : 1])), b = Math.min(v ? cw : ch, c(B[v ? 2 : 3])); for (let i = a; i < b; i++) if (ink(v ? at * cw + i : i * cw + at)) return false; return true; };
  const worded = (s, a, b) => { const z = [B[0], B[1], B[2], B[3]]; z[s < 2 ? s + 2 : s - 2] = a; z[s] = b; const q = [z[0] / k + x0 / k, z[1] / k + y0 / k, z[2] / k + x0 / k, z[3] / k + y0 / k]; return (P.runs || []).some(r => r.x < q[2] && r.x + r.w > q[0] && r.b - r.h * .3 > q[1] && r.b - r.h * .3 < q[3] && ((r.s.match(/(?<![A-Za-z])[a-z]{2,}(?![A-Za-z])/g) || []).length > 3 || figIn(r.s.trim().slice(0, 14)).length)); };
  // a side that finds no white outside may step in past a neighbour's words (a caption in the margin, the corner of a table): only when nothing of the figure itself is lost
  const inward = s => {
    const v = s % 2, dir = s < 2 ? 1 : -1, from = c(B[s]), a = Math.max(0, c(B[v ? 0 : 1])), b = Math.min(v ? cw : ch, c(B[v ? 2 : 3])), room = Math.abs(B[s < 2 ? s + 2 : s - 2] - B[s]) * .3; let to = null; for (let d = 1; d < room && to === null; d++) { to = from + dir * d; for (let e = 0; e < 3 * k; e++) if (!clean(s, to + dir * e)) { to = null; break; } } if (to === null) return null;
    const X = (i, j) => (v ? j * cw + i : i * cw + j), T = (P.runs || []).map(r => [(r.x - 1) * k - x0, (r.b - r.h) * k - y0, (r.x + r.w + 1) * k - x0, (r.b + r.h * .35) * k - y0]).filter(q => q[2] > 0 && q[3] > 0 && q[0] < cw && q[1] < ch), text = (i, j) => { const x = v ? i : j, y = v ? j : i; return T.some(q => x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3]); };
    const seen = new Set(), Q = []; for (let i = a; i < b; i++) if (ink(X(i, from))) { Q.push([i, from]); seen.add(X(i, from)); } const lo = Math.min(from, to), hi = Math.max(from, to); while (Q.length) { const [i, j] = Q.pop(); for (let di = -1; di < 2; di++) for (let dj = -1; dj < 2; dj++) { const p = i + di, q = j + dj; if (p < a || p >= b || q < lo || q > hi) continue; const n = X(p, q); if (!seen.has(n) && ink(n)) { seen.add(n); Q.push([p, q]); } } }
    let lost = 0; for (let j = lo; j <= hi; j++) for (let i = a; i < b; i++) { const n = X(i, j); if (ink(n) && !seen.has(n) && !text(i, j) && ++lost > 3) return null; } return to;
  };
  // white of less than 3 points above or below is the gap between two lines of one caption, or a letter's foot: the next real margin is taken when no sentence stands before it
  // (between two lines of one caption: the next line starts less than half a line lower, so the picture ends before the caption or after all of it)
  const amid = at => { const y = at / k + y0 / k, l = B[0] / k + x0 / k, r1 = B[2] / k + x0 / k; return (P.runs || []).some(r => r.s.trim() && r.x > l - 3 && r.x < r1 && r.b - r.h * .72 > y - 1 && r.b - r.h * .72 < y + r.h * .5); };
  const slim = (s, at, n = 3) => { for (let e = 0; e < n * k; e++) if (!clean(s, at + (s < 2 ? -1 : 1) * e)) return true; return false; }, margin = (s, at) => { const out = s < 2 ? -1 : 1; for (let d = 1; d <= 26 * k; d++) if (clean(s, at + out * d) && !slim(s, at + out * d, 1.8) && !(s === 3 && amid(at + out * d))) return worded(s, at, at + out * d) ? null : at + out * d; return null; };
  const done = [0, 0, 0, 0]; for (let pass = 0; pass < 4; pass++) { let ch2 = false; for (let s = 0; s < 4; s++) { const out = s < 2 ? -1 : 1, from = c(B[s]); const thin = !clean(s, from) && s % 2 === 0, wide = d => { for (let e = 0; e < 4.5 * k; e++) if (!clean(s, from + out * (d + e))) return false; return true; }; let best = null; if (thin) for (let d = 1; d <= far * k && best === null; d++) if (wide(d)) best = from + out * d;   // (the white between two letters is no margin)
    for (let d = 0; d <= far * k && best === null; d++) { if (clean(s, from + out * d)) best = from + out * d; else if (!pass && d <= 3 * k && clean(s, from - out * d)) best = from - out * d; } if (best !== null && Math.abs(best - from) > near * k && worded(s, from, best)) best = null; if (best === null && !guess) best = inward(s); if (best !== null && s === 3 && !guess && slim(s, best)) best = margin(s, best) ?? best; if (best === null) { done[s] = 1; continue; } done[s] = 0; if (best !== from) { B[s] = best; ch2 = true; } } if (!ch2) break; }
  if (done.some(Boolean)) { if (guess) return null; for (let s = 0; s < 4; s++) if (done[s]) B[s] = was[s]; }
  const E = B.map((v, s) => { const out = s < 2 ? -1 : 1; let n = 0; while (n < pad * k * 2 && clean(s, c(v) + out * n)) n++; return v + out * (n >= pad * k * 2 ? pad * k : n * .5); }); const o = [E[0] / k + x0 / k, E[1] / k + y0 / k, E[2] / k + x0 / k, E[3] / k + y0 / k], z = [Math.max(0, o[0]), Math.max(0, o[1]), Math.min(W0, o[2]), Math.min(H0, o[3])];
  if (guess) { const T = []; for (const r of (P.runs || []).filter(r => r.x < z[2] && r.x + r.w > z[0] && r.b - r.h * .4 < z[3] && r.b > z[1]).sort((a, b) => a.x - b.x)) { const q = T.find(q => Math.abs(q.b - r.b) < 2.5 && r.x - q.x1 < r.h * 1.2); if (q) { q.s += ' ' + r.s; q.x1 = r.x + r.w; } else T.push({ s: r.s, b: r.b, x1: r.x + r.w }); } if (T.some(q => !figIn(q.s.trim().slice(0, 14)).length && (q.s.match(/(?<![A-Za-z])[a-z]{2,}(?![A-Za-z])/g) || []).length > 6)) return null; } return z;
}
/* one figure of the open book, ready to stand beside a page: f from X.figs, P the page it is printed on */
export function figure(P, f) {
  const w = f.w || f.b, box = snug(P, w, f.type), B = box && box.map(v => v * U), G = []; if (!B) return null;
  for (const r of (P.runs || []).filter(r => r.x > w[0] - 3 && r.x + r.w < w[2] + 3 && r.b > w[1] && r.b - r.h * .5 < w[3]).sort((a, b) => a.x - b.x)) { const s = r.s.trim(), q = G.find(q => r.x - q.x1 < r.h * .22 && r.x > q.x1 - r.h * .4 && Math.abs(r.b - q.b) < q.h * .5 && !/\s$/.test(q.raw)); if (!s) continue; if (q) { q.n += s; q.raw = r.s; q.x1 = r.x + r.w; q.y0 = Math.min(q.y0, r.b - r.h * .74); q.y1 = Math.max(q.y1, r.b + r.h * .06); } else G.push({ n: s, raw: r.s, x0: r.x, x1: r.x + r.w, b: r.b, h: r.h, y0: r.b - r.h * .74, y1: r.b + r.h * .06 }); }
  const n = figIn(f.n)[0], under = s => s.r.length && s.r.every(r => r[0] === f.p && r[1] < w[2] && r[1] + r[3] > w[0] && r[2] > w[3] - 4 && r[2] < w[3] + 190) && f.cap && f.cap.has(s);
  return { n, p: f.p, P, B, box, max: 1.3, under, said: f.said || new Set(), names: G.map(q => ({ n: bare(q.n), sz: q.h * U, b: { x0: q.x0 * U, x1: q.x1 * U, y0: q.y0 * U, y1: q.y1 * U } })) };
}
const plain = s => String(s).replace(/["“”]/g, ' ').replace(/\s+/g, ' ').trim();
const on = (t, s) => s.r.some(r => r[0] === t.p && t.b > r[2] - 2 && t.b < r[2] + r[4] + 3 && t.x + t.w > r[1] - 2 && t.x < r[1] + r[3] + 2);
/* the white gaps between the words of one line, looked up in the page itself; a sentence that starts or ends inside a line then starts and ends exactly between two words */
function gaps(P, l) {
  if (l.gaps) return l.gaps; const out = l.gaps = [], I = P.pix; if (!I) return out; const k = I.width / P.w, x0 = Math.max(0, Math.floor(l.x0 * k) - 2), y0 = Math.max(0, Math.floor(l.y0 * k)), w = Math.min(I.width - x0, Math.ceil((l.x1 - l.x0) * k) + 4), h = Math.min(I.height - y0, Math.ceil((l.y1 - l.y0) * k)); if (w < 4 || h < 4) return out;
  const D = I.getContext('2d').getImageData(x0, y0, w, h).data, L = new Uint8Array(w * h); for (let i = 0; i < L.length; i++) L[i] = D[i * 4] * .3 + D[i * 4 + 1] * .59 + D[i * 4 + 2] * .11; const mid = [...L].sort((a, b) => a - b)[L.length >> 1], need = (l.y1 - l.y0) * k * .11, y2 = Math.round(h * .14), y3 = Math.round(h * .86); let from = -1;
  for (let x = 0; x <= w; x++) { let ink = x === w; for (let y = y2; y < y3 && !ink; y++) if (Math.abs(L[y * w + x] - mid) > 46) ink = true; if (!ink) { if (from < 0) from = x; } else { if (from >= 0 && x - from >= need) out.push([(x0 + from) / k, (x0 + x) / k]); from = -1; } } /* a line of n words has n − 1 gaps between them: the widest ones, never the thin white inside a word */ const n = Math.max(1, l.A.length - 1); if (out.length > n) { const w = out.map(q => q[1] - q[0]).sort((a, b) => b - a)[n - 1]; l.gaps = out.filter(q => q[1] - q[0] >= w * .97); return l.gaps; } return out;
}
const snap = (P, l, x, side) => { const H = l.y1 - l.y0, Z = gaps(P, l); if (Z.length && (side ? l.x1 - x < H && !Z.some(q => q[0] > x - H * .12) : x - l.x0 < H && !Z.some(q => q[1] < x + H * .12))) return side ? l.x1 : l.x0; let best = x, d = (l.y1 - l.y0) * 1.1; for (const G of gaps(P, l)) { const q = Math.abs(G[side ? 0 : 1] - x) / Math.min(1.6, .5 + (G[1] - G[0]) / (l.y1 - l.y0) * 3); if (q < d) { d = q; best = G[side ? 0 : 1]; } } return best; };
/* the reader's boxes of one sentence → the lines of the page they lie on */
function placed(P, s, p0) {
  const out = [], seen = new Map(); for (const [p, x, y, w, h] of s.r) { if (p !== p0) continue; const y0 = y * U, y1 = (y + h) * U, x0 = x * U, x1 = (x + w) * U; let best = null, top = 0; for (const l of P.lines) { if (l.p.kind === 'fig' && !P.mute) continue; const v = Math.min(l.y1, y1) - Math.max(l.y0, y0), u = Math.min(l.x1, x1) - Math.max(l.x0, x0); if (v <= 0 || u <= 0) continue; const q = v / Math.min(l.y1 - l.y0, y1 - y0) * (.2 + u / (x1 - x0)); if (q > top) { top = q; best = l; } } if (!best || top < .3) continue; const was = seen.get(best); if (was) { was.x0 = Math.min(was.x0, x0); was.x1 = Math.max(was.x1, x1); } else { const b = { l: best, x0, x1, y0: best.y0, y1: best.y1, A: best.A }; seen.set(best, b); out.push(b); } } for (const b of out) { const l = b.l; if (b.x0 - l.x0 > 3 * U) b.x0 = snap(P, l, b.x0, 0); if (l.x1 - b.x1 > 3 * U) b.x1 = snap(P, l, b.x1, 1); } return out;
}
/* the number printed on the page itself, which is what the reader's own copy says; the file's count is used when there is none */
const folio = (runs, h) => { const N = runs.filter(r => (r.b < h * .13 || r.b > h * .9) && /^\s*(\d{1,4})\s*(?:\||$)/.test(r.s) && !runs.some(q => q !== r && Math.abs(q.b - r.b) < 2 && /^\s*(?:chapter|section|figure|table)\s*$/i.test(q.s) && q.x < r.x && r.x - q.x - q.w < 12)); return N.length ? /\d+/.exec(N.sort((a, b) => Math.min(b.x, 600 - b.x - b.w) < Math.min(a.x, 600 - a.x - a.w) ? 1 : -1)[0].s)[0] : null; };
/* one page of the open PDF, ready for the stage; sharper pieces are drawn when the camera is close */
export async function openPage(doc, p, X, changed) {
  const pg = await doc.getPage(p + 1), v = pg.getViewport({ scale: 1 }), w = v.width, h = v.height, paint = async (scale, [x0, y0, x1, y1]) => { const c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * scale); c.height = Math.ceil((y1 - y0) * scale); const g = c.getContext('2d', { alpha: false }); await pg.render({ canvasContext: g, viewport: pg.getViewport({ scale }), transform: [1, 0, 0, 1, -x0 * scale, -y0 * scale] }).promise; return c; };
  const image = await paint(Math.min(3, 1700 / w), [0, 0, w, h]), tc = await pg.getTextContent(), face = {}; let runs = [], body = 0; const n = {};
  const bold = f => { if (f in face) return face[f]; let s = ''; try { s = pg.commonObjs.get(f).name || ''; } catch { /* not loaded */ } return face[f] = /bold|black|heavy|semibold|demi|-bd/i.test(s) && !/math|symbol/i.test(s); };
  for (const it of tc.items) { if (!it.str || !it.str.trim()) continue; const a = v.transform, b = it.transform, m = [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; if (Math.abs(m[1]) > Math.abs(m[0]) * .2) continue; const size = Math.hypot(m[2], m[3]) || 10; runs.push({ s: it.str, x: m[4], b: m[5], w: it.width, h: size, bold: bold(it.fontName), p }); const k = Math.round(size * 2) / 2; n[k] = (n[k] || 0) + it.str.length; }
  body = +Object.keys(n).sort((a, b) => n[b] - n[a])[0] || 10;
  // no letters in the file (a scan that was read by eye): the reader's own sentences say what stands where
  if (!runs.length) for (const s of X.S) { if (s.p > p) break; const R = s.r.filter(r => r[0] === p); if (!R.length) continue; const W = s.t.split(/\s+/), all = s.r.reduce((q, r) => q + r[3], 0) || 1; let at = 0, k = 0; for (const r of s.r) { at += r[3]; const to = Math.round(at / all * W.length), t = W.slice(k, to).join(' '); k = to; if (r[0] === p && t) runs.push({ s: t, x: r[1], w: r[3], h: r[4] * .82, b: r[2] + r[4] * .78, p }); } }
  // words the author printed bold inside the running text are the terms worth marking
  const terms = []; for (const r of runs) { const s = r.s.trim().replace(/[.,;:]+$/, ''); if (!r.bold || Math.abs(r.h - body) > body * .12 || s.length < 4 || s.length > 46 || !/[a-z]{3}/i.test(s) || /^(figure|fig|table|example|chapter|section|definition|theorem|proof|note|solution|exercise)\b/i.test(s)) continue; if (runs.some(q => !q.bold && Math.abs(q.b - r.b) < 2 && q.s.trim().length > 6)) terms.push({ ...r, s }); }
  const P = pdfPage({ n: p + 1, w, h, image, runs, render: paint, changed }); P.cut = paint; P.terms = terms; P.pix = image; P.runs = runs; P.folio = folio(runs, h); return P;
}
