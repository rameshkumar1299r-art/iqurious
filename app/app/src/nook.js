/* The column at the left on a wide screen: the outline of the book, and the player under it. It stays while the page or the lecture changes beside it */
import { h, btn, icon } from './ui.js'; import { store } from './store.js'; import { dock } from './dock.js'; import { READ } from './book.js';
const PACE = 14.5, GAP = .3, NUM = /^\s*(?:(?:chapter|part|unit|lecture|lesson|section)\s+)?((?:\d+|[A-Z](?=\.\d))(?:\.\d+)*)\s*[.:)]?\s+(\S.*)$/i;
export class Nook {
  constructor(R) {
    this.R = R; const at = () => R.W || null;
    this.dock = dock({ ai: () => R.asker.toggle(), play: () => at() ? at().P.toggle() : R.toggle(), step: d => { const W = at(); if (W) W.skip(d); else R.step(d); }, jump: d => { const W = at(); if (W) W.hop(d); else R.para(d); }, rate: () => R.rate, setRate: r => { const W = at(); if (W) W.rate(r); else { R.rate = r; store.set('rate', r); R.dock.rate(r); if (R.playing) R.say(); } } });
    this.list = h('nav.nlist', { 'aria-label': 'Contents' }); this.fill = h('i'); this.name = h('b', {}); this.left = h('span', {});
    this.el = h('aside.nook', {}, h('div.nhead', {}, btn('back', 'Back to the library', () => R.close(), 'ib', 22), btn('side', 'Hide the contents', () => this.show(false), 'ib', 22)), h('h2', {}, 'Contents'), this.list, h('div.ncard', {}, this.name, this.left, h('div.nbar', {}, this.fill), this.dock.el));
    this.shade = h('div.nshade', { onclick: () => this.show(false) }); this.open = h('div.caps.nopen', {}, btn('side', 'Show the contents', () => this.show(true), 'ib', 22)); this.t = setInterval(() => this.tick(), 400);
  }
  // where there is no room beside the page it slides over it
  show(on) { if (!this.R.el.classList.contains('roomy')) return this.slide(on); store.set('nook', on); this.fit(); }
  slide(on) { this.over = on; this.R.el.classList.toggle('drawer', on); if (on) { this.key = this.at = undefined; this.tick(); } }
  // is there room for it, and is it wanted
  fit() { const e = this.R.el, room = e.clientWidth >= 1000 && e.clientWidth / e.clientHeight >= 1.2, on = room && store.kv.set.nook !== false; e.classList.toggle('roomy', room); if (room && this.over) this.slide(false); if (on === !!this.on) return false; this.on = on; e.classList.toggle('sided', on); if (this.R.V) { this.R.build(this.R.V.page); } if (this.R.W) this.R.W.place(); this.tick(); return true; }
  tick() {
    const R = this.R, S = R.S, W = R.W; if (!this.on && !this.over || R.dead || !R.V) return; const talk = W && W.P.talking, i = W ? (W.P.item >= 0 ? W.P.item : W.i0 || 0) : R.playing ? R.i : -1, X = S.X, p = i >= 0 && X ? X.S[i]?.p ?? 0 : R.V.page, c = S.L.length ? S.chapter(p) : null; let at = S.topic(p) || c;
    this.rows(c, at); const on = W ? W.P.playing : R.playing; if (on !== this.was) { this.was = on; this.dock.playing(on); } if (R.rate !== this.rt) { this.rt = R.rate; this.dock.rate(R.rate); } this.dock.wait(W ? W.vid.classList.contains('busy') : !!R.wantPlay);
    let f = 0, left = 0; if (W && W.map) { f = (W.now || 0) / W.map.all; left = W.map.all - (W.now || 0); } else if (X) { const T = this.times(c), j = i >= 0 ? i : S.firstOn(p), q = T.at.get(j) ?? 0; f = q / T.all; left = T.all - q; } const m = Math.max(1, Math.round(left / R.rate / 60));
    const t = talk ? 'Explanation' : at ? at.t.replace(NUM, '$2').trim() : 'Reading', l = X ? `${m} min left` : 'Reading the text…'; if (this.name.textContent !== t) this.name.textContent = t; if (this.left.textContent !== l) this.left.textContent = l; this.fill.style.transform = `scaleX(${Math.max(0, Math.min(1, f)).toFixed(4)})`;
  }
  times(c) { const X = this.R.S.X, k = c ? c.n : 'all'; if (this.T && this.T.k === k && this.T.X === X) return this.T; const at = new Map(), a = c ? c.p : 0, b = c ? c.to : 1e9; let t = 0; X.S.forEach((s, i) => { if (s.p < a || s.p >= b || !READ.has(s.k)) return; at.set(i, t); t += s.t.length / PACE + GAP; }); return this.T = { k, X, at, all: Math.max(1, t) }; }
  // chapters, and the parts of the one being read opened under it
  rows(c, at) {
    const S = this.R.S, L = S.L, key = L.length + ':' + (c ? c.n : -1); if (this.key !== key) { this.key = key; const k0 = c ? c.d : Math.min(...L.map(z => z.d)), rows = []; for (const z of L) { const own = c && z !== c && z.p >= c.p && z.p < c.to && z.d > c.d && z.d <= c.d + 2; if (z.d <= k0 || own) rows.push([z, z.d <= k0 ? 0 : z.d - k0]); } const any = rows.some(([z]) => NUM.test(z.t));
      this.list.replaceChildren(...rows.map(([z, d]) => { const m = NUM.exec(z.t), b = h('button', { type: 'button', title: z.t, onclick: () => this.go(z) }, any ? h('em', {}, m ? m[1] : '') : '', h('span', {}, m ? m[2] : z.t)); b.dataset.d = d; b.z = z; return b; })); if (!L.length) this.list.replaceChildren(h('p', {}, 'This book has no contents list.')); }
    if (this.at === at && this.drawn === key) return; this.at = at; this.drawn = key; let hit = null; for (const b of this.list.children) { const on = !!b.z && b.z === at; b.classList.toggle('on', on); if (on) { b.setAttribute('aria-current', 'true'); hit = b; } else b.removeAttribute('aria-current'); } if (!hit && c) for (const b of this.list.children) if (b.z === c) { b.classList.add('on'); hit = b; }
    if (hit) { const y = hit.offsetTop, H = this.list.clientHeight; if (y < this.list.scrollTop + 20 || y > this.list.scrollTop + H - 60) this.list.scrollTo({ top: y - H * .35, behavior: 'smooth' }); }
  }
  go(z) { const R = this.R, W = R.W; if (this.over) this.slide(false); if (W) { const i = W.starts(z); if (i >= 0) W.jump(i); } else { R.away(); R.V.go(z.p); } setTimeout(() => this.tick(), 60); }
  close() { clearInterval(this.t); }
}
