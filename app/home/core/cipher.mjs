/* Some books store their letters under private numbers, renumbered on every page: the page looks right but its
   text is noise. The letter SHAPES are still the same ones everywhere. So: read a few pages with the computer's
   text reader, see which shape stands where it saw which letter, let the shapes vote, and then every page reads
   exactly, with the real places and sizes (so raised and lowered letters survive). No AI, no network. */
import { pdfjs } from './pdf.mjs';

const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];

/* every letter of a page where it is drawn: { x, b (baseline), w, h (size), key (its shape, '' = blank), font } */
export async function glyphsOf(page) {
  const { OPS } = await pdfjs(), vp = page.getViewport({ scale: 1 }), ops = await page.getOperatorList(), out = [];
  let M = vp.transform, T = [1, 0, 0, 1, 0, 0], L = T, size = 0, id = null, font = null, cs = 0, ws = 0, hs = 1, rise = 0, lead = 0, x = 0; const st = [];
  const move = (dx, dy) => { L = mul(L, [1, 0, 0, 1, dx, dy]); T = L; x = 0; };
  for (let i = 0; i < ops.fnArray.length; i++) { const o = ops.fnArray[i], A = ops.argsArray[i];
    if (o === OPS.save) st.push([M, size, id, font, cs, ws, hs, rise, lead]); else if (o === OPS.restore) { const z = st.pop(); if (z) [M, size, id, font, cs, ws, hs, rise, lead] = z; }
    else if (o === OPS.transform) M = mul(M, A); else if (o === OPS.paintFormXObjectBegin) { st.push([M, size, id, font, cs, ws, hs, rise, lead]); if (A && A[0]) M = mul(M, A[0]); } else if (o === OPS.paintFormXObjectEnd) { const z = st.pop(); if (z) [M, size, id, font, cs, ws, hs, rise, lead] = z; }
    else if (o === OPS.beginText) { T = L = [1, 0, 0, 1, 0, 0]; x = 0; } else if (o === OPS.setFont) { id = A[0]; size = A[1]; try { font = page.commonObjs.get(id); } catch { font = null; } }
    else if (o === OPS.setCharSpacing) cs = A[0]; else if (o === OPS.setWordSpacing) ws = A[0]; else if (o === OPS.setHScale) hs = A[0] / 100; else if (o === OPS.setLeading) lead = -A[0]; else if (o === OPS.setTextRise) rise = A[0];
    else if (o === OPS.moveText) move(A[0], A[1]); else if (o === OPS.setLeadingMoveText) { lead = A[1]; move(A[0], A[1]); } else if (o === OPS.nextLine) move(0, lead);
    else if (o === OPS.setTextMatrix) { L = Array.from(A.length === 1 ? A[0] : A); T = L; x = 0; }
    else if (o === OPS.showText && font) { const k = (font.fontMatrix || [0.001])[0], R = mul(M, T), h = Math.hypot(R[2], R[3]) * Math.abs(size), flat = Math.abs(R[1]) <= Math.abs(R[0]) * .2;
      for (const g of A[0]) { if (typeof g === 'number') { x -= g * size / 1000; continue; } if (!g) continue; const adv = g.width * size * k; if (flat) { const px = x * hs; let key = ''; const n = font.loadedName + '_path_' + g.fontChar; if (page.commonObjs.has(n)) { const p = page.commonObjs.get(n); key = typeof p === 'string' ? p : JSON.stringify(p); if (!/[LCQ]/.test(key)) key = ''; }
          out.push({ x: R[0] * px + R[2] * rise + R[4], b: R[1] * px + R[3] * rise + R[5], w: Math.abs(R[0] * adv * hs), h, key, id, u: g.unicode }); }
        x += adv + cs + (g.isSpace ? ws : 0); } }
  }
  return out;
}

/* a drawn sign that is only bars is known without being read: one flat bar is a minus, two are an equals sign */
export function barSign(key) {
  if (!key || /[CQcq]/.test(key)) return null; const parts = key.split('M').filter(Boolean); if (parts.length > 2) return null;
  const boxes = parts.map(p => { const n = (p.match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number), xs = n.filter((v, i) => !(i % 2)), ys = n.filter((v, i) => i % 2), pts = new Set(xs.map((v, i) => v + ' ' + ys[i])); return pts.size <= 4 && new Set(xs).size <= 2 && new Set(ys).size <= 2 ? [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] : null; });
  if (boxes.some(b => !b || (b[2] - b[0]) < (b[3] - b[1]) * 3)) return null; const mid = (boxes[0][1] + boxes[0][3]) / 2; if (mid < .1 || mid > .5) return null;   // an underline or an over-bar is not a sign
  return boxes.length === 2 ? '=' : '−';
}

/* the same letter comes out a hair different from page to page, so shapes are compared, not copied: how many
   closed lines it has, the box it fills, and how much of the outline runs through each part of that box */
function shape(key) {
  const tok = key.match(/[MLCQZ]|-?\d*\.?\d+(?:e-?\d+)?/g) || [], seg = []; let i = 0, x = 0, y = 0, sx = 0, sy = 0, cmd = '', n = 0;
  const num = () => +tok[i++], line = (X, Y) => { seg.push([x, y, X, Y]); x = X; y = Y; };
  while (i < tok.length) { if (/[MLCQZ]/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'M') { x = sx = num(); y = sy = num(); n++; cmd = 'L'; } else if (cmd === 'L') line(num(), num()); else if (cmd === 'Z') { line(sx, sy); cmd = ''; }
    else if (cmd === 'C' || cmd === 'Q') { const P = [x, y, num(), num(), num(), num(), ...(cmd === 'C' ? [num(), num()] : [])]; for (let k = 1; k <= 6; k++) { const t = k / 6, u = 1 - t, at = j => (cmd === 'C' ? u * u * u * P[j] + 3 * u * u * t * P[j + 2] + 3 * u * t * t * P[j + 4] + t * t * t * P[j + 6] : u * u * P[j] + 2 * u * t * P[j + 2] + t * t * P[j + 4]); line(at(0), at(1)); } } else i++; }
  if (!seg.length) return null; const xs = seg.flatMap(q => [q[0], q[2]]), ys = seg.flatMap(q => [q[1], q[3]]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], w = box[2] - box[0] || 1e-3, h = box[3] - box[1] || 1e-3, grid = new Float32Array(35); let all = 0;
  for (const [a, b, c, d] of seg) { const len = Math.hypot(c - a, d - b), m = Math.max(1, Math.ceil(len / .02)); for (let k = 0; k < m; k++) { const t = (k + .5) / m, gx = Math.max(0, Math.min(3.999, (a + (c - a) * t - box[0]) / w * 4.999 - .5)), gy = Math.max(0, Math.min(5.999, (b + (d - b) * t - box[1]) / h * 6.999 - .5)), ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, v = len / m; for (const [p, q, s] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) grid[(iy + q) * 5 + ix + p] += v * s; all += v; } }
  if (all) for (let k = 0; k < 35; k++) grid[k] /= all; return { n, box, grid };
}
/* which letters of a word belong to the unnamed shapes in it (undefined in T), given that half or more are named.
   An unnamed shape may take up to three letters ("ffi" is one shape). Returns [shape index, letters]. */
function align(T, W) {
  const n = T.length, m = W.length, un = T.filter(c => c === undefined).length; if (!un || n < 2 || un > n / 2 || Math.abs(n - m) > 3) return [];
  const D = Array.from({ length: n + 1 }, () => Array(m + 1).fill(1e9)), F = D.map(r => r.slice()); D[0][0] = 0;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const d = D[i][j]; if (d >= 1e9) continue; const go = (a, b, c) => { if (a <= n && b <= m && d + c < D[a][b]) { D[a][b] = d + c; F[a][b] = [i, j]; } };
    if (i < n && T[i] === undefined) { go(i + 1, j + 1, .4); go(i + 1, j + 2, .9); go(i + 1, j + 3, 1.3); } else if (i < n) { const L = [...T[i]].length || 1; go(i + 1, j + L, W.slice(j, j + L).join('') === T[i] ? 0 : 1); } go(i + 1, j, 1); go(i, j + 1, 1); }
  if (D[n][m] > un * .9 + Math.abs(n - m) * .3 + n * .12) return [];
  const out = []; for (let i = n, j = m; i || j;) { const [a, b] = F[i][j]; if (a === i - 1 && T[a] === undefined && j > b) out.push([a, W.slice(b, j).join('')]); i = a; j = b; } return out;
}
export class Cipher {
  constructor() { this.votes = new Map(); this.map = new Map(); this.ids = new Map(); this.kinds = new Map(); this.count = 0; }
  /* which known shape is this? (a new number when none is close) */
  id(key) {
    let id = this.ids.get(key); if (id !== undefined) return id; const s = shape(key); if (!s) return -1;
    const cell = (a, b) => s.n + ',' + a + ',' + b, gw = Math.round((s.box[2] - s.box[0]) * 25), gh = Math.round((s.box[3] - s.box[1]) * 25); let best = null, bd = .22;
    for (let a = gw - 1; a <= gw + 1; a++) for (let b = gh - 1; b <= gh + 1; b++) for (const q of this.kinds.get(cell(a, b)) || []) { if (q.box.some((v, k) => Math.abs(v - s.box[k]) > .026)) continue; let d = 0; for (let k = 0; k < 35; k++) d += Math.abs(q.grid[k] - s.grid[k]); d += q.box.reduce((t, v, k) => t + Math.abs(v - s.box[k]), 0); if (d < bd) { bd = d; best = q; } }
    if (!best) { best = { ...s, id: this.count++ }; const c = cell(gw, gh); (this.kinds.get(c) || this.kinds.set(c, []).get(c)).push(best); }
    this.ids.set(key, best.id); return best.id;
  }
  /* one sample page: its shapes beside the words the text reader found there */
  learn(G, words) { (this.samples ||= []).push([G, words]); }
  /* each word the text reader saw, beside the shapes standing where it saw it */
  pair(G, words) {
    const ink = G.filter(g => g.key).map(g => ({ ...g, key: this.id(g.key), raw: g.key })).sort((a, b) => a.x - b.x), out = [];
    for (const r of words) { const t = r.s.trim(); if (!t) continue; const g = ink.filter(q => q.x + q.w / 2 > r.x - .5 && q.x + q.w / 2 < r.x + r.w + .5 && q.b > r.b - r.h * .45 && q.b < r.b + r.h * .3); if (g.length) out.push([g, t]); }
    return out;
  }
  /* a page's shapes that are still nameless, read off the words the text reader saw on that very page */
  fill(G, words) {
    const V = new Map();
    for (const [g, t] of this.pair(G, words)) { const T = g.map(q => this.read(q.raw) ?? undefined), W = [...t]; if (T.every(c => c !== undefined)) continue;
      for (const [k, c] of T.length === W.length ? T.flatMap((c, i) => c === undefined ? [[i, W[i]]] : []) : align(T, W)) { let v = V.get(g[k].key); if (!v) V.set(g[k].key, v = new Map()); v.set(c, (v.get(c) || 0) + 1); } }
    return new Map([...V].map(([id, v]) => [id, [...v].sort((a, b) => b[1] - a[1])[0][0]]));
  }
  /* count the votes: first words with one shape per letter, then what is left over (joined letters like "fi") */
  solve() {
    const S = this.samples || [], pairs = [];
    for (const [G, words] of S) pairs.push(...this.pair(G, words));
    const count = () => { this.map.clear(); for (const [key, v] of this.votes) { const [best] = [...v].sort((a, b) => b[1] - a[1]); this.map.set(key, best[0]); } };
    const vote = (key, c) => { let v = this.votes.get(key); if (!v) this.votes.set(key, v = new Map()); v.set(c, (v.get(c) || 0) + 1); };
    for (const [g, t] of pairs) { const c = [...t]; if (g.length === c.length) g.forEach((q, i) => vote(q.key, c[i])); }
    count();
    // words whose length does not fit: line the shapes up with the letters, the named ones holding the place
    for (let pass = 0; pass < 4; pass++) { const more = new Map(); for (const [g, t] of pairs) align(g.map(q => this.map.get(q.key)), [...t]).forEach(([k, c]) => { let v = more.get(g[k].key); if (!v) more.set(g[k].key, v = new Map()); v.set(c, (v.get(c) || 0) + 1); });
      let got = 0; for (const [key, v] of more) { const L = [...v].sort((a, b) => b[1] - a[1]), all = L.reduce((n, q) => n + q[1], 0); if (L[0][1] >= 2 && L[0][1] > all * .6) { this.map.set(key, L[0][0]); got++; } } if (!got) break; }
    for (const [G] of S) for (const g of G) { const s = g.key && barSign(g.key); if (s) this.map.set(this.id(g.key), s); }
    this.fromWords(S);
    this.known = []; for (const L of this.kinds.values()) for (const q of L) if (this.map.has(q.id)) this.known.push([q, this.map.get(q.id)]);
    this.samples = null; return this.map.size;
  }
  /* shapes still unnamed are solved like a crossword: "Ch?pter" can only be "Chapter". The words are the ones the
     pages themselves show. Repeats until nothing more falls out. */
  fromWords(S) {
    const vocab = new Set(); for (const [, words] of S) for (const r of words) for (const w of r.s.match(/[A-Za-z]{2,}/g) || []) vocab.add(w);
    const lines = []; for (const [G] of S) { let w = [], x = null, b = null; const end = () => { if (w.length > 2) lines.push(w); w = []; }; for (const g of G) { if (!g.key || x !== null && (g.x - x > g.h * .16 || Math.abs(g.b - b) > g.h * .1)) end(); if (g.key) { w.push(this.id(g.key)); x = g.x + g.w; b = g.b; } else x = null; } end(); }
    const byEnds = new Map(); for (const v of vocab) for (const k of [v.length + '^' + v[0], v.length + '$' + v[v.length - 1]]) (byEnds.get(k) || byEnds.set(k, []).get(k)).push(v);
    for (let pass = 0; pass < 4; pass++) { const votes = new Map();
      for (const w of lines) { const t = w.map(id => this.map.get(id)); let un = null, n = 0, ok = true; t.forEach((c, i) => { if (c === undefined || c === null) { if (un === null) un = w[i]; else if (un !== w[i]) ok = false; n++; } }); if (!ok || n !== 1) continue; const word = t.map(c => c ?? '\u0001').join('').replace(/^[^A-Za-z\u0001]+|[^A-Za-z\u0001]+$/g, ''), k = word.indexOf('\u0001'); if (k < 0 || word.length < 3) continue; const head = word.slice(0, k), tail = word.slice(k + 1); if (!/^[A-Za-z]*$/.test(head + tail)) continue;
        const found = new Set(); for (let len = 1; len <= 3; len++) { const L = head.length + len + tail.length; for (const v of byEnds.get(head ? L + '^' + head[0] : L + '$' + tail[tail.length - 1]) || []) if (v.startsWith(head) && v.endsWith(tail)) found.add(v.slice(k, k + len)); }
        for (const c of found) { let m = votes.get(un); if (!m) votes.set(un, m = new Map()); m.set(c, (m.get(c) || 0) + 1 / found.size); } }
      let got = 0; for (const [id, m] of votes) { const L = [...m].sort((a, b) => b[1] - a[1]), all = L.reduce((n, q) => n + q[1], 0); if (L[0][1] >= 1.5 && L[0][1] > all * .7) { this.map.set(id, L[0][0]); got++; } } if (!got) break; }
  }
  /* a shape never seen among the samples borrows the letter of the nearest one that was, if it is near enough */
  read(key) {
    const id = this.id(key); if (this.map.has(id)) return this.map.get(id); const bar = barSign(key); if (bar) return bar;
    const s = shape(key); let best = null, bd = .5; if (s) for (const [q, c] of this.known || []) { if (q.n !== s.n || q.box.some((v, k) => Math.abs(v - s.box[k]) > .035)) continue; let d = 0; for (let k = 0; k < 35; k++) d += Math.abs(q.grid[k] - s.grid[k]); d += q.box.reduce((t, v, k) => t + Math.abs(v - s.box[k]), 0); if (d < bd) { bd = d; best = c; } }
    this.map.set(id, best); return best;
  }
  /* a page's shapes → runs of text like the ones a clean PDF gives, and the share of letters no one could name */
  /* words (what the text reader saw on this page): a word that holds a nameless shape is taken from the reader whole,
     so nothing comes out garbled; every other letter keeps its exact place and size. */
  runs(G, info, words) {
    const extra = words && this.fill(G, words), name = g => this.read(g.key) ?? extra?.get(this.id(g.key));
    const out = [], swap = new Map(), skip = new Set(), back = [];
    if (words) for (const r of words) { if (!r.s.trim()) continue; const g = G.filter(q => q.key && !skip.has(q) && q.x + q.w / 2 > r.x - .5 && q.x + q.w / 2 < r.x + r.w + .5 && q.b > r.b - r.h * .45 && q.b < r.b + r.h * .3); if (g.every(q => name(q) != null)) continue; g.forEach(q => skip.add(q)); swap.set(g[0], r); }
    let cur = null, all = 0, lost = 0;
    for (const g of G) {
      if (skip.has(g)) { const r = swap.get(g); if (r) back.push({ x: r.x, b: r.b, w: r.w, h: r.h, s: r.s, ...info(g.id), math: false }); all++; if (name(g) == null) lost++; cur = null; continue; }
      if (words && g.key && name(g) == null) { all++; lost++; continue; }
      if (!g.key) { if (cur && !/\s$/.test(cur.s)) cur.s += ' '; continue; }
      const c = name(g); all++; if (c === undefined || c === null) lost++; const ch = c ?? '\ufffd', f = info(g.id);
      const gap = cur ? g.x - cur.x1 : 0;
      if (cur && cur.id === g.id && Math.abs(cur.b - g.b) < g.h * .05 && Math.abs(cur.h - g.h) < .2 && gap > -g.h * .3 && gap < g.h * .6) { if (gap > g.h * .16 && !/\s$/.test(cur.s)) cur.s += ' '; cur.s += ch; cur.x1 = g.x + g.w; cur.w = cur.x1 - cur.x; }
      else { if (cur && gap > g.h * .16 && Math.abs(cur.b - g.b) < g.h * .05 && !/\s$/.test(cur.s)) cur.s += ' '; cur = { id: g.id, x: g.x, x1: g.x + g.w, b: g.b, w: g.w, h: g.h, s: ch, f }; out.push(cur); }
    }
    return { runs: out.map(r => ({ x: r.x, b: r.b, w: Math.max(.5, r.w), h: r.h, s: r.s, bold: r.f.bold, ital: r.f.ital, math: r.f.math || r.f.ital && r.s.trim().length <= 2, fam: r.f.fam })).concat(back.map(r => ({ x: r.x, b: r.b, w: r.w, h: r.h, s: r.s, bold: r.bold, ital: r.ital, math: false, fam: r.fam }))), lost: all ? lost / all : 0, n: all };
  }
}
