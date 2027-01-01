/* The strip under the page: the whole book as a row of tiny pages, the page in hand a little larger, a faint tick where a chapter starts */
import { h } from './ui.js'; import { store } from './store.js';
const GAP = 3, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), nap = ms => new Promise(r => setTimeout(r, ms));
export class Strip {
  // o: slide(p) while the finger moves, pick(p) when it lets go, pic(p) a canvas of page p if one is on the screen
  constructor(S, o) {
    this.S = S; this.o = o; this.p = 0; this.pics = {}; this.row = h('div.minis', {}); this.ticks = h('div.ticks', { 'aria-hidden': 'true' }); this.cur = h('div.mini.cur', {}, this.cc = h('canvas', {})); this.see = h('div.peekpg', { 'aria-hidden': 'true' }, h('div.pp', {}, this.pc = h('canvas', {})), this.pt = h('b', {}), this.pn = h('span', {}));
    this.el = h('div.strip', { role: 'slider', tabIndex: 0, 'aria-label': 'Page', 'aria-valuemin': 1 }, this.row, this.ticks, this.cur, this.see); const at = e => { const r = this.row.getBoundingClientRect(); return Math.round(clamp((e.clientX - r.left - this.tw / 2) / Math.max(1, r.width - this.tw), 0, 1) * (this.N - 1)); };
    let id = null, x0 = 0, far = false; this.el.onpointerdown = e => { if (e.button) return; id = e.pointerId; x0 = e.clientX; far = false; this.el.setPointerCapture(id); this.slide(at(e)); }; this.el.onpointermove = e => { if (e.pointerId !== id) return; if (Math.abs(e.clientX - x0) > 3) far = true; if (far) this.slide(at(e)); };
    this.el.onpointerup = e => { if (e.pointerId !== id) return; id = null; this.on = false; this.el.classList.remove('on'); o.pick(this.p); }; this.el.onpointercancel = () => { if (id === null) return; id = null; this.on = false; this.el.classList.remove('on'); this.set(this.was); o.slide(null); };
    this.el.onkeydown = e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: 10, PageUp: -10 }[e.key], p = d ? this.p + d : e.key === 'Home' ? 0 : e.key === 'End' ? this.N - 1 : null; if (p === null) return; e.preventDefault(); e.stopPropagation(); this.set(p); o.pick(this.p); }; this.ro = new ResizeObserver(() => this.lay()); this.ro.observe(this.el);
  }
  get N() { return this.S.N || this.S.b.pages || 1; }
  get id() { return this.S.b.id + '|strip'; }
  async start() { this.pics = await store.get('texts', this.id).catch(() => null) || {}; this.W = 0; this.lay(); }
  lay() {
    const w = this.el.clientWidth; if (!w) return; const [a, b] = this.S.first || [1, 1.36], H = 34; this.tw = Math.round(clamp(H * a / b, 18, 40)); const room = this.row.clientWidth, n = Math.max(1, Math.min(this.N, Math.floor((room + GAP) / (this.tw + GAP)))), key = [room, n, this.N, this.S.L.length].join(); if (key === this.key) return; this.key = key; this.n = n; this.row.style.setProperty('--tw', this.tw + 'px');
    this.at = [...Array(n)].map((_, i) => n < 2 ? 0 : Math.round(i / (n - 1) * (this.N - 1))); this.row.replaceChildren(...this.at.map(p => h('div.mini', { 'data-p': p }, this.pics[p] ? h('img', { src: this.pics[p], alt: '', draggable: false }) : ''))); let last = -9, d0 = Math.min(9, ...this.S.L.map(z => z.d)); this.ticks.replaceChildren(...(this.N < 8 ? [] : this.S.L.filter(z => z.d === d0).map(z => { const x = this.x(z.p); if (x - last < 6) return null; last = x; return h('i', { style: { left: x + 'px' } }); }).filter(Boolean))); this.set(this.p); if (this.S.doc) this.fill();
  }
  x(p) { return this.row.offsetLeft + this.tw / 2 + p / Math.max(1, this.N - 1) * (this.row.clientWidth - this.tw); }
  set(p) { this.p = clamp(p, 0, this.N - 1); if (this.tw) this.cur.style.transform = `translate3d(${this.x(this.p)}px,0,0)`; this.el.setAttribute('aria-valuemax', this.N); this.el.setAttribute('aria-valuenow', this.p + 1); this.el.setAttribute('aria-valuetext', `Page ${this.p + 1} of ${this.N}`); clearTimeout(this.ct); if (!this.on) { this.ct = setTimeout(() => this.face(), 160); } }
  // the page in hand, taken from the screen when it is there
  async face() { if (!this.S.doc || !this.S.first) return; const p = this.p, c = this.o.pic(p) || this.S.look(p, 'white') || await this.S.paint(p, 90 / this.S.size(p)[0], null, 'white').catch(() => null); if (c && p === this.p) put(this.cc, c, 90); }
  slide(p) {
    if (!this.on) { this.on = true; this.was = this.p; this.el.classList.add('on'); } this.set(p); this.o.slide(p); const z = this.S.chapter ? this.S.chapter(p) : null, w = this.el.clientWidth, half = 92; this.pt.textContent = z ? z.t : ''; this.pt.hidden = !z; this.pn.textContent = `${p + 1} of ${this.N}`; this.see.style.transform = `translate3d(${clamp(this.x(p), half, Math.max(half, w - half))}px,0,0)`;
    const near = this.at.reduce((a, b) => Math.abs(b - p) < Math.abs(a - p) ? b : a, this.at[0]), im = this.row.querySelector(`[data-p="${near}"] img`); if (im && im.naturalWidth) { put(this.pc, im, 300); put(this.cc, im, 90); } this.want = p; this.big();
  }
  // only the page under the finger now is painted, never the ones it has passed
  async big() { if (this.bw || !this.S.doc) return; this.bw = true; while (this.on && this.want !== null) { const p = this.want; this.want = null; const c = await this.S.paint(p, 300 / this.S.size(p)[0], null, 'white').catch(() => null); if (c) this.last = [p, c]; if (c && this.on && Math.abs(this.p - p) < 3) { put(this.pc, c, 300); put(this.cc, c, 90); } } this.bw = false; }
  // a small picture of page p, shown in its place until the sharp one is ready
  small(p) { return this.last && this.last[0] === p ? this.last[1] : null; }
  // the small pictures come one by one, when nothing else is being painted, and are kept
  async fill() {
    if (this.busy) return; this.busy = true; await nap(900); let got = 0; for (let k = this.key, i = 0; !this.dead && i < this.at.length; i++) { if (k !== this.key) { k = this.key; i = 0; } const p = this.at[i]; if (this.pics[p]) continue; while (!this.dead && (this.S.jobs.length || this.S.busy || this.on)) await nap(120); if (this.dead) break; const c = this.o.pic(p) || this.S.look(p, 'white') || await this.S.paint(p, 84 / this.S.size(p)[0], null, 'white').catch(() => null); if (!c) continue; const s = document.createElement('canvas'); put(s, c, 84); this.pics[p] = s.toDataURL('image/jpeg', .72); got++; const e = this.row.querySelector(`[data-p="${p}"]`); if (e) e.replaceChildren(h('img', { src: this.pics[p], alt: '', draggable: false })); await nap(12); }
    this.busy = false; if (got) store.put('texts', this.id, this.pics).catch(() => {});
  }
  close() { this.dead = true; this.ro.disconnect(); clearTimeout(this.ct); }
}
function put(to, from, w) { const W = from.naturalWidth || from.width, H = from.naturalHeight || from.height; if (!W) return; to.width = w; to.height = Math.round(w * H / W); const g = to.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(from, 0, 0, to.width, to.height); }
