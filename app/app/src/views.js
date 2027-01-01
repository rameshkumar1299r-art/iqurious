/* Three ways to look at a book, all with the same handles:
   go(p, i)  turn(±1)  resize()  light(i, f)  notes()  spot(x, y) → {p, x, y}  page  onpage(p)  dispose()
   Paged   the book's own pages, slid or flipped like paper; zoom without an end
   Endless the pages under one another
   (flow.js holds the third: the text set anew for the screen) */
import { h, spring, calm } from './ui.js'; import { wordNow } from './track.js'; import { inkOf } from './ink.js';
const real = () => devicePixelRatio || 1, dpr = () => real() < 2 ? real() * 2 : Math.min(3, real()), snap = v => Math.round(v * real()) / real(), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// the widest picture kept of a whole page: tablets run out of picture memory above this, and the part in view is painted finer anyway
const MOST = matchMedia('(pointer: coarse)').matches ? 6.4e6 : 14e6;
class Sheet {
  constructor(V, p) { this.V = V; this.S = V.S; this.p = p; this.pic = h('div.pic', {}); this.fine = h('div.fine', {}); this.marks = h('div.marks', {}); this.ink = h('div.inkl', {}); this.picked = h('div.picked', {}); this.el = h('div.pg', { 'data-p': p }, this.pic, this.fine, this.marks, this.ink); this.cur = -1; this.draw(); }
  size(w) { const [a, b] = this.S.size(this.p); this.w = w; this.el.style.width = snap(w) + 'px'; this.el.style.height = snap(w * b / a) + 'px'; if (this.V.moving && this.pic.firstChild) return; this.need(snap(w) * dpr()); }
  async need(px) { const o = this.S.hold; if (o && (o === true || o === this.V)) return; const t = this.V.tint(), [a, b] = this.S.size(this.p); px = Math.round(Math.min(px, 4096, Math.sqrt(MOST * a / b))); if (this.asked === px + t) return; this.asked = px + t; const me = this.asked; if (!this.pic.firstChild) { const q = this.S.small?.(this.p); if (q) { this.pic.append(copy(q)); this.el.classList.add('in'); } } try { const c = await this.S.raster(this.p, px, t); if (this.dead || me !== this.asked) return; const own = c.parentNode ? copy(c) : c; this.pic.replaceChildren(own); this.el.classList.add('in'); this.px = px; if (this.cur >= 0 || this.S.notes.length || this.V.sel) this.draw(); if (!this.V.moving) this.sharp(); } catch (e) { if (!this.dead && e.message !== 'left behind') console.warn('page', this.p, e.message); this.asked = ''; } }
  // the part that can be seen, painted again at full sharpness however close the eye is
  async sharp() {
    if (!this.px || this.S.hold === this.V) return; const r = this.el.getBoundingClientRect(), s = this.V.el.getBoundingClientRect(), [W, H] = this.S.size(this.p), k = r.width / W, q = dpr(); if (r.width * q <= this.px + 2) { this.fine.replaceChildren(); this.fb = null; this.fineAt = ''; return; }
    const cut = m => [clamp((s.left - r.left) / k, 0, W), clamp((s.top - r.top - m) / k, 0, H), clamp((s.right - r.left) / k, 0, W), clamp((s.bottom - r.top + m) / k, 0, H)], v = cut(0); if (v[2] - v[0] < .5 || v[3] - v[1] < .5) return; const K = k * q, area = b => (b[2] - b[0]) * (b[3] - b[1]) * K * K;
    const f = this.fb; if (f && Math.abs(f[4] / K - 1) < .004 && f[0] <= v[0] + .5 && f[1] <= v[1] + .5 && f[2] >= v[2] - .5 && f[3] >= v[3] - .5) return;
    let b = cut(s.height * .4); if (area(b) > MOST) b = v; const scale = Math.min(K, 4096 / (b[2] - b[0]), 4096 / (b[3] - b[1]), K * Math.sqrt(16e6 / area(b))), x0 = Math.floor(b[0] * scale) / scale, y0 = Math.floor(b[1] * scale) / scale, x1 = Math.ceil(b[2] * scale) / scale, y1 = Math.ceil(b[3] * scale) / scale, key = [x0, y0, x1, y1, scale].map(z => z.toFixed(2)).join(); if (key === this.fineAt) return; this.fineAt = key;
    const c = await this.S.paint(this.p, scale, [x0, y0, x1, y1], this.V.tint()).catch(() => null); if (!c || this.dead || key !== this.fineAt) return; this.fb = [b[0], b[1], b[2], b[3], K]; Object.assign(c.style, { left: x0 / W * 100 + '%', top: y0 / H * 100 + '%', width: (x1 - x0) / W * 100 + '%', height: (y1 - y0) / H * 100 + '%' }); this.fine.replaceChildren(c);
  }
  box(r, cls, pad = 1.6) { const [W, H] = this.S.size(this.p); return h('div.' + cls, { style: { left: (r[1] - pad) / W * 100 + '%', top: (r[2] - pad) / H * 100 + '%', width: (r[3] + 2 * pad) / W * 100 + '%', height: (r[4] + 2 * pad) / H * 100 + '%' } }); }
  draw() { this.ink.replaceChildren(inkOf(this.S, this.p) || ''); const o = []; this.runs = []; const on = this.S.on(this.p); for (const n of this.S.notes) if (n.c) for (const r of this.cover(n.a, n.b, n.ca, n.cb)) o.push(this.box(r, 'nt.' + n.c)); o.push(this.picked); this.pick(); if (this.V.word && this.V.word.p === this.p) { const b = this.V.word.box; o.push(this.box([0, b[0], b[1], b[2] - b[0], b[3] - b[1]], 'wd', 1)); } if (this.cur >= 0) { this.bands = band(rows(on.filter(q => q[0] === this.cur).map(q => this.fit(q[1])))); for (const r of this.bands) o.push(this.box(r, 'now', 0)); this.at = null; this.wb = [h('div.ww', {}), h('div.ww', {})]; o.push(...this.wb); } this.marks.replaceChildren(...o); this.sweep(this.c || 0); }
  // the chosen words, drawn on their own so that dragging stays light
  pick() { const s = this.V.sel; this.picked.replaceChildren(...(s ? this.cover(...s).map(r => this.box(r, 'sl', 1.2)) : [])); }
  // the lines on this page between two words: sentence a from letter ca, to sentence b up to letter cb
  cover(a, b, ca, cb) { const o = []; let last = -1; for (const [i, r] of this.S.on(this.p)) { if (i < a || i > b) continue; if (i === a && ca !== undefined || i === b && cb !== undefined) { if (i !== last) o.push(...this.bits(i, i === a ? ca ?? -1 : -1, i === b ? cb ?? 1e9 : 1e9)); } else o.push(this.fit(r)); last = i; } return rows(o); }
  bits(i, lo, hi) { const s = this.S.X.S[i], W = this.S.words(i), o = new Map(); if (!W.length) return this.S.on(this.p).filter(q => q[0] === i).map(q => q[1]); for (const w of W) if (w.from >= lo && w.from <= hi) for (const q of w.at) { const r = s.r[q.r]; if (r[0] !== this.p) continue; const [x0, x1] = this.span(r, q.a, q.b), e = o.get(r); if (e) { e[0] = Math.min(e[0], x0); e[1] = Math.max(e[1], x1); } else o.set(r, [x0, x1]); } return [...o].map(([r, [x0, x1]]) => [r[0], x0, r[2], x1 - x0, r[4]]); }
  light(i, f, c = 0) { const has = this.S.on(this.p).some(q => q[0] === i); if (this.cur !== (has ? i : -1)) { this.cur = has ? i : -1; this.c = 0; this.draw(); } if (has) this.sweep(c); }
  // the marker goes to the word being said
  sweep(c) { this.c = c; if (this.cur < 0 || !this.wb) return; const W = this.S.words(this.cur), k = wordNow(W, c); if (this.at === k) return; this.at = k; const s = this.S.X.S[this.cur], L = k < 0 ? [] : W[k].at.filter(q => s.r[q.r][0] === this.p); this.wb.forEach((e, n) => { const q = L[n]; if (!q) { e.style.display = 'none'; return; } const r = s.r[q.r], [x0, x1] = this.span(r, q.a, q.b), m = r[2] + r[4] / 2, l = this.bands.find(z => m > z[2] && m < z[2] + z[4]) || r, b = this.box([0, x0 - 1.6, l[2], x1 - x0 + 3.2, l[4]], 'ww', 0); e.style.cssText = b.style.cssText; }); }
  // where letters a to b of a line stand: reckoned from their widths, then set against the gaps really seen in the ink
  span(r, a, b) {
    const M = this.spans ||= new Map(); let L = M.get(r); if (!L || L.px !== this.px) { L = this.lineOf(r); L.px = this.px; M.set(r, L); } const w = L.find(q => q.a === a) || { x0: r[1], x1: r[1] + r[3] }; return [w.x0, w.x1]; }
  // the whole printed line is measured at once: where one sentence ends and the next begins inside it is only a guess in the file
  lineOf(r) {
    const on = this.S.on(this.p).map(q => q[1]).filter(q => q === r || Math.abs(q[2] - r[2]) < r[4] * .3 && Math.abs(q[4] - r[4]) < r[4] * .1).sort((a, b) => a[1] - b[1]); let lo = on.indexOf(r), hi = lo; if (lo < 0) { on.splice(0, on.length, r); lo = hi = 0; }
    const by = (a, b) => { const g = b[1] - a[1] - a[3]; return g > -r[4] * .5 && g < r[4] * .9; }; while (lo > 0 && by(on[lo - 1], on[lo])) lo--; while (hi < on.length - 1 && by(on[hi], on[hi + 1])) hi++;
    const R = on.slice(lo, hi + 1), g = pen(), mm = q => g.measureText(q.replace(/[\^_{}]/g, '')).width, T = R.flatMap(q => [...q[5].matchAll(/\S+/g)].map(m => ({ r: q, a: m.index, w: mm(m[0]) }))), n = T.length; if (!n) return [];
    const [, x, y, , hh] = R[0], w = Math.max(...R.map(q => q[1] + q[3])) - x, sum = T.reduce((s, q) => s + q.w, 0), space = n > 1 ? 25 : 0, k = w / (sum + space * (n - 1)); let c = x; for (const q of T) { q.x0 = c; q.x1 = c + q.w * k; c = q.x1 + space * k; }
    const G = n > 1 && this.gaps(x, y, w, hh); if (G && G.length >= n - 1) { // the n−1 gaps, in order, that leave every word nearest its own width
      const m = G.length, sp = space * k, thin = G.map(q => Math.max(0, 1 - (q[1] - q[0]) / sp) ** 2 * hh * hh * .5), was = []; let C = G.map((q, j) => (q[0] - x - T[0].w * k) ** 2 + thin[j]);
      for (let i = 1; i < n - 1; i++) { const D = new Array(m).fill(Infinity), B = new Array(m).fill(-1); for (let j = i; j < m; j++) for (let l = i - 1; l < j; l++) { const v = C[l] + (G[j][0] - G[l][1] - T[i].w * k) ** 2 + thin[j]; if (v < D[j]) { D[j] = v; B[j] = l; } } was.push(B); C = D; }
      let j = -1, v = Infinity; C.forEach((q, l) => { const e = q + (x + w - G[l][1] - T[n - 1].w * k) ** 2; if (e < v) { v = e; j = l; } });
      if (Math.sqrt(v / n) < hh) for (let i = n - 2; i >= 0 && j >= 0; i--) { T[i].x1 = G[j][0]; T[i + 1].x0 = G[j][1]; j = i ? was[i - 1][j] : -1; }
    }
    for (const q of R) if (q !== r) { const L = T.filter(z => z.r === q); L.px = this.px; this.spans.set(q, L); }
    return T.filter(q => q.r === r);
  }
  // a sentence's piece of a line, from its first word's ink to its last word's
  fit(r) { if (!r[5]) return r; this.span(r, -1); const L = this.spans.get(r); return L.length ? [r[0], L[0].x0, r[2], L[L.length - 1].x1 - L[0].x0, r[4], r[5]] : r; }
  gaps(x, y, w, hh) { const c = this.pic.firstChild; if (!c || !c.width || !this.px) return null; try { const k = c.width / this.S.size(this.p)[0], X = Math.max(0, Math.floor(x * k)), Y = Math.max(0, Math.floor((y - hh * .12) * k)), W = Math.min(c.width - X, Math.ceil(w * k)), H = Math.min(c.height - Y, Math.ceil(hh * .98 * k)); if (W < 4 || H < 3) return null; const D = c.getContext('2d').getImageData(X, Y, W, H).data, paper = this.V.tint() === 'night' ? 42 : this.V.tint() === 'cream' ? 711 : 765; const o = []; let s = -1; for (let i = 0; i <= W; i++) { let ink = i === W; for (let j = 0; j < H && !ink; j++) { const n = (j * W + i) * 4; if (Math.abs(D[n] + D[n + 1] + D[n + 2] - paper) > 190) ink = true; } if (!ink && s < 0) s = i; if (ink && s >= 0) { if (s > 0 && i < W && (i - s) / k > hh * .09) o.push([x + s / k, x + i / k]); s = -1; } } return o; } catch { return null; } }
  dispose() { this.dead = true; }
}
let PEN; const pen = () => { PEN ||= document.createElement('canvas').getContext('2d'); PEN.font = '100px "Times New Roman", Times, serif'; return PEN; };
// pieces of one printed line are one bar
const rows = R => { const o = []; for (const r of R) { const l = o[o.length - 1], m = r[2] + r[4] / 2; if (l && m > l[2] && m < l[2] + l[4] && r[1] > l[1] - 2) { const x = Math.max(l[1] + l[3], r[1] + r[3]), b = Math.max(l[2] + l[4], r[2] + r[4]); l[2] = Math.min(l[2], r[2]); l[3] = x - l[1]; l[4] = b - l[2]; } else o.push([...r]); } return o; };
// the lines of one sentence, each grown until it meets the next, and all but the last run to the edge of the column
const band = R => { const L = R.map(r => { const m = Math.min(4, r[4] * .16); return [r[0], r[1] - 1.6, r[2] - m, r[3] + 3.2, r[4] + 2 * m]; }), edge = Math.max(...L.map(r => r[1] + r[3])); L.forEach((r, i) => { const n = L[i + 1]; if (!n || n[2] <= r[2]) return; if (n[1] < r[1] + r[3] && edge - r[1] - r[3] < (edge - r[1]) * .3) r[3] = edge - r[1]; const g = n[2] - r[2] - r[4]; if (g < r[4] * .9) { const y = n[2] - g / 2; r[4] = y - r[2]; n[4] += n[2] - y; n[2] = y; } }); return L; };
const copy = c => { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); return d; };
class Base {
  constructor(S, o) { this.S = S; Object.assign(this, o); this.sel = null; this.word = null; }
  tint() { return this.getTint(); }
  sheets() { return []; }
  light(i, f, c) { this.cur = i; for (const s of this.sheets()) s.light(i, f, c); }
  notes() { for (const s of this.sheets()) s.draw(); }
  pick() { for (const s of this.sheets()) s.pick(); }
  // the word nearest to a point: i sentence, c its first letter in the spoken text, d how far away it is
  wordPos(x, y) {
    let s = null, d = 1e9, e; for (const q of this.sheets()) { const r = q.el.getBoundingClientRect(), v = Math.hypot(Math.max(r.left - x, x - r.right, 0), Math.max(r.top - y, y - r.bottom, 0)); if (v < d) { d = v; s = q; e = r; } } if (!s) return null; const k = e.width / this.S.size(s.p)[0], px = (x - e.left) / k, py = (y - e.top) / k; let best = null; d = 1e9;
    for (const [i, r] of this.S.on(s.p)) { const dx = Math.max(r[1] - px, px - r[1] - r[3], 0), dy = Math.max(r[2] - py, py - r[2] - r[4], 0), v = dy * 3 + dx; if (v < d) { d = v; best = { i, r, p: s.p, d: Math.hypot(dx, dy) }; } } if (!best) return null;
    const S = this.S.X.S[best.i], W = this.S.words(best.i), n = S.r.indexOf(best.r); let w = null; d = 1e9; for (const q of W) for (const a of q.at) if (a.r === n) { const [x0, x1] = s.span(best.r, a.a, a.b), v = Math.max(x0 - px, px - x1, 0); if (v < d) { d = v; w = q; } } return { ...best, c: w ? w.from : 0, w: w ? w.w : '' };
  }
  // where the first and the last chosen word stand on the screen
  edges() { const s = this.sel; return s && s.length > 2 ? [this.edge(s[0], s[2], 0), this.edge(s[1], s[3], 1)] : [null, null]; }
  edge(i, c, end) { const L = this.sheets().sort((a, b) => a.p - b.p); if (end) L.reverse(); for (const s of L) { const B = s.bits(i, c, c); if (!B.length) continue; const r = B[end ? B.length - 1 : 0], e = s.el.getBoundingClientRect(), k = e.width / this.S.size(s.p)[0]; return { x: e.left + (r[1] + (end ? r[3] : 0)) * k, y: e.top + r[2] * k, h: r[4] * k, p: s.p }; } return null; }
  spot(x, y) { for (const s of this.sheets()) { const r = s.el.getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) { const [W, H] = this.S.size(s.p); return { p: s.p, x: (x - r.left) / r.width * W, y: (y - r.top) / r.height * H, k: r.width / W, r }; } } return null; }
  rect(i) { for (const s of this.sheets()) { const L = this.S.on(s.p).filter(q => q[0] === i); if (!L.length) continue; const e = s.el.getBoundingClientRect(), k = e.width / this.S.size(s.p)[0], B = L.map(q => q[1]); return { left: e.left + Math.min(...B.map(r => r[1])) * k, top: e.top + Math.min(...B.map(r => r[2])) * k, right: e.left + Math.max(...B.map(r => r[1] + r[3])) * k, bottom: e.top + Math.max(...B.map(r => r[2] + r[4])) * k }; } return null; }
}

export class Paged extends Base {
  constructor(S, o) { super(S, o); this.el = h('div.stage.paged', {}); this.page = o.start || 0; this.z = 1; this.x = this.y = 0; this.slots = new Map(); this.dx = 0; }
  sheets() { const c = this.slots.get(this.n); return c ? c.L : []; }
  layout() { const W = this.W = this.el.clientWidth, H = this.H = this.el.clientHeight, [a, b] = this.S.first; this.two = this.spread !== 1 && W > 860 && W / H > a / b * 1.55; }
  of(p) { return this.two ? Math.floor((p + 1) / 2) : p; }
  pages(n) { const L = this.two ? n === 0 ? [0] : [2 * n - 1, 2 * n] : [n]; return L.filter(p => p >= 0 && p < this.S.N); }
  get last() { return this.of(this.S.N - 1); }
  slot(n) {
    if (n < 0 || n > this.last) return null; if (this.slots.has(n)) return this.slots.get(n); const L = this.pages(n).map(p => new Sheet(this, p)), cam = h('div.cam', {}, L.map(s => s.el)), el = h('div.slot', {}, cam), q = { n, el, cam, L }; if (this.two && L.length === 1) el.classList.add('lone'); this.fit(q); this.slots.set(n, q); this.el.append(el); if (this.cur !== undefined) for (const s of L) s.light(this.cur, 0); return q;
  }
  fit(q) { const pad = this.W > 700 ? 18 : 0, half = this.two ? 2 : 1; const Z = q.L.map(s => this.S.size(s.p)), T = Math.max(...Z.map(z => z[1])), even = Z.every(z => z[1] > T * .7), up = z => even ? T / z[1] : 1, k = Math.min(...Z.map(z => Math.min((this.W - pad * 2) / half / (z[0] * up(z)), (this.H - pad * 2) / (z[1] * up(z))))); let w = 0, hh = 0; q.boxes = q.L.map((s, i) => { const [a, b] = Z[i], bw = Math.round(a * up(Z[i]) * k), r = { w: bw, h: bw * b / a }; s.size(bw); w += bw; hh = Math.max(hh, r.h); return r; }); q.w = w; q.h = hh; q.left = this.two && q.L.length === 1 ? q.n === 0 ? this.W / 2 : this.W / 2 - w : (this.W - w) / 2; q.top = (this.H - hh) / 2; q.cam.style.width = w + 'px'; q.cam.style.height = hh + 'px'; }
  place() { for (const [n, q] of this.slots) { const d = (n - this.n) * (this.W + 28) + this.dx, far = Math.abs(d) >= this.W + 28; q.el.style.visibility = far ? 'hidden' : ''; q.el.style.transform = `translate3d(${d}px,0,0)`; if (n === this.n) q.cam.style.transform = `translate3d(${snap(q.left + this.x)}px,${snap(q.top + this.y)}px,0) scale(${this.z})`; else q.cam.style.transform = `translate3d(${snap(q.left)}px,${snap(q.top)}px,0)`; } }
  around() { this.S.now = this.page; for (const n of [this.n, this.n + 1, this.n - 1]) this.slot(n); for (const [n, q] of this.slots) if (Math.abs(n - this.n) > 1) { q.L.forEach(s => s.dispose()); q.el.remove(); this.slots.delete(n); } this.place(); }
  resize() { this.stopMove(); const p = this.page; this.layout(); if (!this.W || !this.H) return; for (const q of this.slots.values()) { q.L.forEach(s => s.dispose()); q.el.remove(); } this.slots.clear(); this.n = this.of(p); this.reset(); this.around(); }
  retint() { this.resize(); }
  reset() { this.z = 1; this.x = this.y = 0; this.dx = 0; }
  stopMove() { if (this.mv) this.mv.stop(); this.mv = null; if (this.turnEl) { this.turnEl.remove(); this.turnEl = null; } if (this.zs) this.zs.stop(); this.zs = null; }
  arrived(n) { this.n = n; this.reset(); const L = this.pages(n); if (!L.includes(this.page)) this.page = L[0]; this.around(); this.onpage(this.page); }
  go(p, i, still) { p = clamp(p, 0, this.S.N - 1); const n = this.of(p); this.page = p; if (n === this.n) { this.onpage(p); if (i !== undefined) this.follow(i); return; } if (!still && Math.abs(n - this.n) === 1) return this.turn(n - this.n, p); this.stopMove(); this.arrived(n); this.page = p; }
  turn(d, p) { this.finish(); const to = this.n + d; if (to < 0 || to > this.last) { this.nudge(d); return false; } this.reset(); this.place(); if (this.style() === 'flip' && !calm()) { const T = this.leaf(d); this.mv = spring(0, 1, { k: 95, damp: 1, eps: .002, on: T.set, done: () => { this.mv = null; T.done(true); if (p !== undefined) this.page = p; } }); return true; } this.mv = spring(this.dx, -d * (this.W + 28), { k: 210, damp: 1, on: x => { this.dx = x; this.place(); }, done: () => { this.mv = null; this.arrived(to); if (p !== undefined) { this.page = p; this.onpage(p); } } }); this.pend = to; return true; }
  // a second turn while the first is still moving: the first one is simply finished
  finish() { if (!this.mv) return; this.mv.stop(); this.mv = null; if (this.turnEl) this.T.done(true); else if (this.pend !== undefined && this.pend !== null) this.arrived(this.pend); this.pend = null; }
  nudge(d) { this.mv = spring(-d * 26, 0, { k: 300, on: x => { this.dx = x; this.place(); }, done: () => { this.mv = null; } }); this.pend = null; }

  /* one leaf of paper, turned about the spine. f from 0 to 1 */
  leaf(d) {
    const to = this.n + d, A = this.slot(this.n), B = this.slot(to), two = this.two; const face = (q, side) => { const e = h('div.face', {}); const k = two ? (q.L.length === 1 ? (q.n === 0 ? side === 1 ? 0 : -1 : side === 0 ? 0 : -1) : side) : 0; const s = k < 0 ? null : q.L[k]; if (s) { const c = s.pic.firstChild; if (c) e.append(copy(c)); e.append(s.marks.cloneNode(true)); } else e.classList.add('none'); return e; };
    const q = A.L.length >= B.L.length ? A : B, pw = q.boxes[0].w, ph = q.h, left = two ? this.W / 2 - pw : q.left, top = q.top, W = two ? pw * 2 : pw; const box = h('div.turn', { style: { left: left + 'px', top: top + 'px', width: W + 'px', height: ph + 'px' } }); const put = (e, x) => { e.style.left = x + 'px'; e.style.width = pw + 'px'; box.append(e); return e; };
    const leaf = h('div.leaf', { style: { left: (two ? pw : 0) + 'px', width: pw + 'px' } }); let front, back;
    if (two) { if (d > 0) { put(face(A, 0), 0); put(face(B, 1), pw); front = face(A, 1); back = face(B, 0); } else { put(face(B, 0), 0); put(face(A, 1), pw); front = face(B, 1); back = face(A, 0); } } else { put(face(d > 0 ? B : A, 0), 0); front = face(d > 0 ? A : B, 0); back = h('div.face.blank', {}); }
    front.classList.add('front'); back.classList.add('back'); leaf.append(front, back); box.append(leaf); this.el.append(box); this.turnEl = box; A.el.style.visibility = B.el.style.visibility = 'hidden';
    const set = f => { f = clamp(f, 0, 1); const a = d > 0 ? f * 180 : 180 - f * 180, s = Math.sin(a * Math.PI / 180); leaf.style.transform = `rotateY(${-a}deg) skewY(${(-s * 1.4).toFixed(2)}deg)`; this.T.f = f; }; this.T = { set, f: 0, done: yes => { box.remove(); this.turnEl = null; if (yes) this.arrived(to); else { this.place(); } } }; set(0); return this.T;
  }

  /* fingers */
  drag(dx, dy) { // while the finger is down
    if (this.z > 1.01) { this.x = this.x0 + dx; this.y = this.y0 + dy; this.rub(); this.place(); return; }
    if (this.style() === 'flip' && !calm()) { const d = dx < 0 ? 1 : -1; if (!this.turnEl) { if (this.n + d < 0 || this.n + d > this.last || Math.abs(dx) < 4) return; this.fd = d; this.leaf(d); } this.T.set(-dx * this.fd / (this.W * (this.two ? .8 : .95))); return; }
    const end = dx > 0 && this.n === 0 || dx < 0 && this.n === this.last; this.dx = this.dx0 + (end ? dx * .28 : dx); this.place();
  }
  grab() { this.finish(); if (this.zs) { this.zs.stop(); this.zs = null; } this.x0 = this.x; this.y0 = this.y; this.dx0 = this.dx; }
  drop(dx, vx, vy) {
    if (this.z > 1.01) { this.glide(vx, vy); return; }
    if (this.turnEl) { const T = this.T, go = T.f > .5 || -vx * this.fd > 250, f = T.f; this.mv = spring(f, go ? 1 : 0, { k: 110, damp: 1, eps: .002, v: clamp(-vx * this.fd / this.W, -4, 4), on: T.set, done: () => { this.mv = null; T.done(go); } }); return; }
    let d = 0; if (dx < -this.W * .28 || vx < -320) d = 1; else if (dx > this.W * .28 || vx > 320) d = -1; if (this.n + d < 0 || this.n + d > this.last) d = 0; const to = this.n + d; this.pend = to; this.mv = spring(this.dx, -d * (this.W + 28), { k: 230, damp: 1, v: vx, on: x => { this.dx = x; this.place(); }, done: () => { this.mv = null; if (d) this.arrived(to); else { this.dx = 0; this.place(); } } });
  }
  lim() { const q = this.slots.get(this.n), w = q.w * this.z, hh = q.h * this.z, X = w <= this.W ? [(this.W - w) / 2, (this.W - w) / 2] : [this.W - w, 0], Y = hh <= this.H ? [(this.H - hh) / 2, (this.H - hh) / 2] : [this.H - hh, 0]; return [X[0] - q.left, X[1] - q.left, Y[0] - q.top, Y[1] - q.top]; }
  rub() { const [a, b, c, d] = this.lim(), r = (v, lo, hi) => v < lo ? lo - (lo - v) * .35 : v > hi ? hi + (v - hi) * .35 : v; this.x = r(this.x, a, b); this.y = r(this.y, c, d); }
  glide(vx, vy) { const [a, b, c, d] = this.lim(), X = clamp(this.x + vx * .22, a, b), Y = clamp(this.y + vy * .22, c, d), x = this.x, y = this.y; this.zs = spring(0, 1, { k: 90, damp: 1, eps: .001, on: t => { this.x = x + (X - x) * t; this.y = y + (Y - y) * t; this.place(); }, done: () => this.fine() }); }
  zoomAt(z, cx, cy) { const q = this.slots.get(this.n), r = this.el.getBoundingClientRect(), px = cx - r.left - q.left, py = cy - r.top - q.top; z = clamp(z, .6, 400); this.x = px - (px - this.x) * z / this.z; this.y = py - (py - this.y) * z / this.z; this.z = z; this.place(); clearTimeout(this.ft); this.ft = setTimeout(() => this.fine(), 160); }
  zoomEnd() { if (this.z < 1.04) { const z = this.z, x = this.x, y = this.y; this.zs = spring(0, 1, { k: 260, eps: .001, on: t => { this.z = z + (1 - z) * t; this.x = x * (1 - t); this.y = y * (1 - t); this.place(); }, done: () => { this.reset(); this.place(); this.fine(); } }); } else this.glide(0, 0); }
  zoomTo(z, cx, cy) { this.finish(); const a = this.z, x = this.x, y = this.y; this.zoomAt(z, cx, cy); if (z <= 1) { this.x = this.y = 0; } else { const [p, q, r, s] = this.lim(); this.x = clamp(this.x, p, q); this.y = clamp(this.y, r, s); } const X = this.x, Y = this.y; this.zs = spring(0, 1, { k: 200, damp: 1, eps: .001, on: t => { this.z = a + (z - a) * t; this.x = x + (X - x) * t; this.y = y + (Y - y) * t; this.place(); }, done: () => this.fine() }); }
  fine() { for (const s of this.sheets()) s.sharp(); }
  // a zoomed page moves along with the voice
  follow(i) { if (this.z < 1.05) return; const r = this.rect(i), e = this.el.getBoundingClientRect(); if (!r || r.top > e.top + 70 && r.bottom < e.bottom - 120 && r.left > e.left - 4 && r.right < e.right + 4) return; const [a, b, c, d] = this.lim(), wide = r.right - r.left > this.W, X = clamp(this.x + (wide ? e.left + 16 - r.left : e.left + this.W / 2 - (r.left + r.right) / 2), a, b), Y = clamp(this.y + e.top + this.H * .36 - (r.top + r.bottom) / 2, c, d), x = this.x, y = this.y; if (this.zs) this.zs.stop(); this.zs = spring(0, 1, { k: 70, damp: 1, eps: .001, on: t => { this.x = x + (X - x) * t; this.y = y + (Y - y) * t; this.place(); }, done: () => this.fine() }); }
  shows(p) { return this.pages(this.n).includes(p); }
  dispose() { this.stopMove(); clearTimeout(this.ft); for (const q of this.slots.values()) q.L.forEach(s => s.dispose()); this.el.remove(); }
}

export class Endless extends Base {
  constructor(S, o) { super(S, o); this.free = true; this.inner = h('div.roll', {}); this.el = h('div.stage.endless', { tabIndex: -1, onscroll: () => this.seen() }, this.inner); this.page = o.start || 0; this.z = 1; this.map = new Map(); }
  sheets() { return [...this.map.values()]; }
  resize() { this.W = this.el.clientWidth; this.H = this.el.clientHeight; if (!this.W) return; const p = this.page, off = this.off || 0; this.lay(); const to = this.top[p] + off * this.hs[p]; this.el.scrollTop = to; if (this.el.scrollTop < to - this.H - 200) return; this.el.scrollLeft = (this.inner.offsetWidth - this.W) / 2; this.seen(true); }
  lay() { const pad = this.W > 760 ? 24 : 0, base = Math.min(this.W - pad * 2, 980) * this.z, gap = this.W > 760 ? 18 : 8, T = Array.from({ length: Math.min(15, this.S.N) }, (_, i) => this.S.size(Math.floor((i + .5) * this.S.N / Math.min(15, this.S.N)))[0]).sort((a, b) => a - b), a0 = this.a0 = T[T.length >> 1], most = this.most = pad ? 1.2 : 1; this.pw = base; this.top = []; this.hs = []; let y = this.head || 0; for (let p = 0; p < this.S.N; p++) { const [a, b] = this.S.size(p), w = base * Math.min(most, a / a0); this.top.push(y); this.hs.push(w * b / a); y += w * b / a + gap; } this.inner.style.height = y + 160 + 'px'; this.inner.style.width = Math.max(this.W, base + pad * 2) + 'px'; for (const s of this.map.values()) this.seat(s); }
  seat(s) { const w = this.pw * Math.min(this.most, this.S.size(s.p)[0] / this.a0), W = Math.max(this.W, this.pw + (this.W > 760 ? 48 : 0)); s.el.style.top = snap(this.top[s.p]) + 'px'; s.el.style.left = snap((W - w) / 2) + 'px'; s.size(w); }
  find(y) { let a = 0, b = this.top.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (this.top[m] <= y) a = m; else b = m - 1; } return a; }
  seen(force) { if (!this.top) return; const y = this.el.scrollTop, a = Math.max(0, this.find(y - this.H * .8)), b = this.find(y + this.H * 1.8); for (const [p, s] of this.map) if (p < a || p > b) { s.dispose(); s.el.remove(); this.map.delete(p); } for (let p = a; p <= b; p++) if (!this.map.has(p)) { const s = new Sheet(this, p); this.map.set(p, s); this.seat(s); this.inner.append(s.el); if (this.cur !== undefined) s.light(this.cur, 0); } const p = this.find(y + this.H * .35); this.off = (y - this.top[p]) / this.hs[p]; this.S.now = p; if (p !== this.page || force) { this.page = p; this.onpage(p); } this.onplace(p, (y + this.H * .35 - this.top[p]) / this.hs[p] * this.S.size(p)[1]); clearTimeout(this.ft); this.ft = setTimeout(() => this.fine(), this.moving ? 110 : 160); }
  retint() { for (const s of this.map.values()) { s.asked = ''; s.need(s.w * dpr()); s.fineAt = ''; s.fb = null; s.fine.replaceChildren(); } }
  fine() { this.moving = false; for (const s of this.map.values()) s.sharp(); for (const s of this.map.values()) s.need(snap(s.w) * dpr()); }
  go(p, i, still) { p = clamp(p, 0, this.S.N - 1); if (i !== undefined && i >= 0) { const L = this.S.on(p).filter(q => q[0] === i); if (L.length) { const y = this.top[p] + L[0][1][2] / this.S.size(p)[1] * this.hs[p] - this.H * .3; return this.slide(y, still); } } this.slide(this.top[p] - (this.head || 4), still); }
  slide(y, still) { if (this.mv) this.mv.stop(); y = clamp(y, 0, this.el.scrollHeight - this.H); const a = this.el.scrollTop; if (still || Math.abs(y - a) > this.H * 3) { this.el.scrollTop = y; return; } this.mv = spring(a, y, { k: 80, damp: 1, on: v => { this.el.scrollTop = v; }, done: () => { this.mv = null; } }); }
  turn(d) { this.slide(this.el.scrollTop + d * (this.H - 90)); return true; }
  follow(i) { const r = this.rect(i), e = this.el.getBoundingClientRect(); if (r && r.top > e.top + 80 && r.bottom < e.bottom - 150) return; const s = this.S.X.S[i], p = s.r.length ? s.r[0][0] : s.p; this.go(p, i); }
  grab() { if (this.mv) { this.mv.stop(); this.mv = null; } if (this.zs) { this.zs.stop(); this.zs = null; } }
  zoomAt(z, cx, cy) { z = clamp(z, .35, 14); const r = this.el.getBoundingClientRect(), y = this.el.scrollTop + cy - r.top, x = this.el.scrollLeft + cx - r.left, p = this.find(y), f = (y - this.top[p]) / this.hs[p], W0 = this.inner.offsetWidth, fx = (x - (W0 - this.pw) / 2) / this.pw; this.moving = true; this.z = z; this.lay(); this.el.scrollTop = this.top[p] + f * this.hs[p] - (cy - r.top); this.el.scrollLeft = (this.inner.offsetWidth - this.pw) / 2 + fx * this.pw - (cx - r.left); this.seen(); }
  zoomEnd() { if (this.z > .94 && this.z < 1.06) this.zoomAt(1, innerWidth / 2, innerHeight / 2); this.fine(); }
  zoomTo(z, x, y) { this.zs?.stop?.(); const b = this.z; this.aim = z; this.zs = spring(0, 1, { k: 260, damp: 1, eps: .002, on: t => this.zoomAt(b * (z / b) ** t, x, y), done: () => { this.zs = null; this.zoomAt(z, x, y); this.fine(); } }); }
  shows(p) { return this.map.has(p) && this.top[p] < this.el.scrollTop + this.H && this.top[p] + this.hs[p] > this.el.scrollTop; }
  dispose() { this.grab(); clearTimeout(this.ft); for (const s of this.map.values()) s.dispose(); this.el.remove(); }
}
export { Sheet };
