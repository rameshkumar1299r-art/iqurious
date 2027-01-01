/* A page of a fine textbook, set from short lines of text: centred title, numbered Definition / Example / Theorem, notes, tables,
   small figures, blanks to fill, and mathematics in the same serif. The result knows where every word and symbol stands,
   so a reader can point at any of them. Measures are quarter points: A4 is 2381 by 3368, always in its true shape. */
import { math, measure, draw } from './lib/type.js'; import { F, BOOK } from './lib/fonts.js'; import { tryParse, fn, toTeX } from './expr.js'; import { stem } from './say.js';
export const U = 4, A4 = [595.28 * U, 841.89 * U], LETTER = [612 * U, 792 * U], INKY = '#1B1B1F', PAPERY = '#FFFEFA', GREYED = '#6B6B70';
const SZ = 10.6 * U, LEAD = 15.1 * U, WIDE = 398 * U;
/* the maths typesetter, borrowed for a moment in the textbook face */
const asBook = f => { const was = { ...F }; F.sans = BOOK.sans; F.serif = BOOK.serif; F.greek = BOOK.greek; try { return f(); } finally { Object.assign(F, was); } };
export const bookMath = (src, S) => asBook(() => math(/\\/.test(src) ? src : toTeX(src), S + 1e-4 + BOOK.ready * 1e-5));   // the odd size keeps it apart from the same formula in the lecture's own face
const font = (st, s) => `${st === 'i' ? 'italic ' : ''}${st === 'b' ? 700 : 400} ${s}px "${BOOK.serif}"`;
/* signs the lecture face draws as thin lines have real glyphs here */
const REAL = { lt: '<', gt: '>', le: '≤', ge: '≥', approx: '≈', ne: '≠', to: '→', infty: '∞', Rightarrow: '⇒', Leftarrow: '⇐', iff: '⇔', leftarrow: '←', leftrightarrow: '↔', mapsto: '↦', sim: '∼', nabla: '∇', prime: '′', cdots: '⋯' };
const glyph = (g, ch, f, x, y) => { g.font = f; g.fillText(ch, x, y); };
export function drawAtomBook(g, a, X, Y, color) {
  g.fillStyle = color; const S = a.size, f = font('', S);
  if (a.kind === 'g') { glyph(g, a.text, a.font, X, Y); return; }
  if (a.kind === 'r') { g.fillRect(X, Y - a.th * .4, a.w, a.th * .8); return; }
  if (a.kind === 'v' && REAL[a.name]) { const m = measure(f, REAL[a.name]); glyph(g, REAL[a.name], f, X + (a.w - m.w) / 2, Y); return; }
  if (a.kind === 'p' && '()[]{}|'.includes(a.ch)) { const m = measure(f, a.ch), h = m.asc + m.desc, k = (a.bot - a.top) / h; g.save(); g.translate(X + (a.w - m.w) / 2, Y + a.bot - m.desc * k); g.scale(1, k); glyph(g, a.ch, f, 0, 0); g.restore(); return; }
  g.save(); draw(g, { atoms: [{ ...a, x: 0, y: 0, ord: 0 }], n: 1, S, w: a.w, asc: 0, desc: 0 }, X, Y, { color, force: true }); g.restore();
}

/* ---------- what was written ---------- */
const NAMED = { def: 'Definition', definition: 'Definition', ex: 'Example', example: 'Example', thm: 'Theorem', theorem: 'Theorem', lemma: 'Lemma', corollary: 'Corollary', proposition: 'Proposition', law: 'Law', proof: 'Proof', solution: 'Solution', note: 'Note', remark: 'Remark', caution: 'Caution', why: 'Why' };
const FREE = /^(Proof|Solution|Note|Remark|Caution|Why)$/;
const DO = /^(read|say|circle|ring|loop|underline|under|highlight|hl|marker|mark|note|write|fill|blank|lift|pull|take|zoom|look|go|walk|revise|key|main|skip|later|curve|dots|points|plot|limit|settle|back|return|cut|whole|page|full|out)\b/i;
/* a line is something to do when it starts with an action word and what follows is a quote, a number or nothing much */
export function isAct(s) {
  const m = DO.exec(s); if (!m) return false; const w = m[1].toLowerCase(), r = s.slice(m[0].length).trim();
  if (/^["“'‘]/.test(r)) return true; if (/^(note|key|main|skip|later|mark|look)$/.test(w)) return /^(?:at\s+)?\d+\s*[:.]|^(?:def|ex|the)\w*\s*:/i.test(r) || (w === 'look' && r.length < 24);
  if (/^(fill|blank)$/.test(w)) return r.length < 40; return r.split(/\s+/).length <= 5 && !/[.!?]$/.test(r);
}
function read1(s) {
  let m; s = s.trim();
  if (/^\$[^$]+\$\s*(?:_{2,}|\$[^$]+\$|[\s.,])*$/.test(s)) return { k: 'eq', t: s };
  if ((m = /^(eq|equation|display|formula)\s*:?\s+(.+)$/i.exec(s))) return { k: 'eq', t: /\$|_{2,}/.test(m[2]) ? m[2] : `$${m[2]}$` };
  if ((m = /^(title|heading|lecture)\s*:?\s+(.+)$/i.exec(s))) return { k: 'title', t: m[1].toLowerCase() === 'lecture' ? s : m[2] };
  if ((m = /^(chapter|running|top)\s*:?\s+(.+)$/i.exec(s))) return { k: 'run', t: /^chapter/i.test(s) && !/^chapter/i.test(m[2]) ? s : m[2] };
  if ((m = /^(sub|section|head|subtitle)\s*:?\s+(.+)$/i.exec(s))) return { k: 'head', t: m[2] };
  if ((m = /^table\s*:?\s+(.+)$/i.exec(s))) return { k: 'table', t: m[1] };
  if ((m = /^(fig|figure|graph)\s*:?\s+(.+)$/i.exec(s))) return { k: 'fig', t: m[2].replace(/^graph\s+/i, '') };
  if ((m = /^([a-z]+)\s*(\d+(?:\.\d+)*)?\s*(?:\(([^)]{2,40})\))?\s*[:.]?\s+(.+)$/i.exec(s)) && NAMED[m[1].toLowerCase()] && !(m[1] === m[1].toLowerCase() && /^(is|are|was|the|of)\b/.test(m[4]) && !m[2])) return { k: 'box', name: NAMED[m[1].toLowerCase()], no: m[2], of: m[3], t: m[4] };
  if ((m = /^(p|para|paragraph|text)\s*:?\s+(.+)$/i.exec(s))) return { k: 'p', t: m[2] };
  return { k: 'p', t: s };
}
/* "x^2 at 2, 2.5, 2.9 and 4, 3.5, 3.1": the engine works the numbers out */
const clean = v => String(+v.toPrecision(12)).replace('-', '−');
function tableOf(t) {
  let m = /^(?:of\s+)?(?:([a-z])\s*\(\s*([a-z])\s*\)\s*=\s*|y\s*=\s*)?(.+?)\s+(?:at|for|near)\s+(?:[a-z]\s*=\s*)?([-−\d.,\s]+?)(?:\s*(?:and|\||;)\s*([-−\d.,\s]+))?$/i.exec(t);
  if (m) { const v = m[2] || (/[a-z]/i.exec(m[3].replace(/sin|cos|tan|exp|sqrt|log|ln|abs|pi/g, '')) || ['x'])[0], T = tryParse(m[3]); if (T) { const f = fn(T, v), nums = s => (s || '').replace(/−/g, '-').split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite), A = nums(m[4]), B = nums(m[5]), row = x => { const y = f(x); return [clean(x), Number.isFinite(y) ? clean(+y.toFixed(6)) : '—']; }, h = [`$${v}$`, `$${m[1] || 'f'}(${v}) = ${toTeX(m[3])}$`]; const n = Math.max(A.length, B.length), rows = Array.from({ length: n }, (_, i) => [...(i < A.length ? row(A[i]) : ['', '']), ...(B.length ? (i < B.length ? row(B[i]) : ['', '']) : [])]); return { head: B.length ? [...h, ...h] : h, rows, f, src: m[3], v, pts: [A, B], pair: B.length > 0 }; } }
  const R = t.split(/\s*;\s*|\n/).map(r => r.split(/\s*[|,]\s*/)).filter(r => r.join('')); const n = Math.max(...R.map(r => r.length)); R.forEach(r => { while (r.length < n) r.push(''); });
  const num = R.slice(1).map(r => r.slice(0, 2).map(z => +String(z).replace(/−/g, '-'))), h = /=\s*([^=$]+)\$?$/.exec(R[0][1] || ''), T = h && tryParse(h[1]); const ok = n === 2 && num.every(r => r.every(Number.isFinite)) && num.length > 1;
  return { head: R[0].map(z => (/^[a-z](\([a-z]\))?(\s*=.*)?$/i.test(z) ? `$${z}$` : z)), rows: R.slice(1), f: T ? fn(T, (/([a-z])\)?\s*=/.exec(R[0][1]) || [0, 'x'])[1]) : null, src: h ? h[1] : '', pts: ok ? [num.map(r => r[0]), []] : null, given: ok ? num : null, v: 'x' };
}
function figOf(t) {
  let cap = ''; t = t.replace(/\s*(?:\/|:|—)\s+([A-Z].+)$/, (m, c) => { cap = c; return ''; }); const m = /^(?:of\s+)?(?:[yf](?:\(x\))?\s*=\s*)?(.+?)(?:\s+from\s+(-?[\d.]+)\s+to\s+(-?[\d.]+))?(?:\s+(?:at|near|with)\s+(?:x\s*=\s*)?(-?[\d.]+))?$/i.exec(t.trim()), T = m && tryParse(m[1]);
  if (!T) return null; const a = m[4] === undefined ? null : +m[4], x0 = m[2] === undefined ? (a === null ? -3 : Math.min(0, a - 2)) : +m[2], x1 = m[3] === undefined ? (a === null ? 3 : a + 1.4) : +m[3]; return { f: fn(T), src: m[1], x0, x1, a, cap };
}

/* ---------- words into lines ---------- */
// bits of a line that touch each other make one cluster; lines break between clusters
function clusters(text, size, st) {
  const out = []; let cur = null; const add = p => { if (!cur) out.push(cur = { P: [], w: 0 }); p.x = cur.w; cur.P.push(p); cur.w += p.w; };
  String(text).split(/(\$[^$]+\$|_{2,}|\*\*[^*]+\*\*)/).forEach(seg => {
    if (!seg) return; if (/^_{2,}$/.test(seg)) { add({ k: 'blank', w: 46 * U }); return; }
    if (/^\$.+\$$/.test(seg)) { const L = bookMath(seg.slice(1, -1).replace(/\\lim_/g, '\\operatorname{lim}_'), size); add({ k: 'm', L, w: L.w }); return; }
    const b = /^\*\*(.+)\*\*$/.exec(seg), s = b ? 'b' : st; (b ? b[1] : seg).replace(/"([^"]*)"/g, '“$1”').replace(/'/g, '’').replace(/ - /g, ' – ').split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { cur = null; return; } add({ k: 'w', t: w, f: font(s, size), w: measure(font(s, size), w).w, m: measure(font(s, size), w) }); });
  }); return out;
}
// the best breaks for the whole paragraph, not line by line, so the spaces stay even
function breaks(C, W, first, sp) {
  const n = C.length, best = [[0, -1]], pre = [0]; C.forEach((c, i) => pre.push(pre[i] + c.w));
  for (let j = 1; j <= n; j++) { best[j] = [Infinity, j - 1]; for (let i = j - 1; i >= 0; i--) { const room = W - (i === 0 ? first : 0), nat = pre[j] - pre[i] + (j - i - 1) * sp; if (nat - (j - i - 1) * sp * .28 > room && i < j - 1) break; const gaps = j - i - 1, r = j === n && nat <= room ? 0 : gaps ? (room - nat) / (gaps * sp) : 3; let c = r < 0 ? 60 * (-r / .28) ** 3 : 40 * (r / .55) ** 3; if (j === n && j - i < 3 && i > 0) c += 60; const t = best[i][0] + c + 8; if (t < best[j][0]) best[j] = [t, i]; } }
  const cut = []; for (let j = n; j > 0; j = best[j][1]) cut.unshift([best[j][1], j]); return cut;
}
export const norm = s => String(s).toLowerCase().normalize('NFKD').replace(/[−–—]/g, '-').replace(/\\?infty|∞/g, 'infinity').replace(/[^a-z0-9α-ω.=+<>≤≥→-]/g, '').replace(/→/g, 'to').replace(/^[.-]+(?!\d)|[.-]+$/g, '');
export const atomsOf = (p, x, y, size) => { if (p.k === 'w') return [{ t: p.t, s: norm(p.t), x0: x, x1: x + p.w, y0: y - p.m.asc, y1: y + p.m.desc, word: true }]; if (p.k === 'm') return p.L.atoms.map(a => { const b = a.b || [0, -a.size * .7, a.w, a.size * .2], t = a.text || (a.kind === 'v' ? REAL[a.name] : a.kind === 'p' ? a.ch : ''); let y0 = y + a.y + b[1], y1 = y + a.y + b[3]; if (a.kind === 'r') { y0 = y + a.y - a.th; y1 = y + a.y + a.th; } return { t: t || '', s: norm(t || ''), x0: x + a.x + Math.min(0, b[0]), x1: x + a.x + Math.max(b[2], a.kind === 'v' ? a.w : 0), y0, y1, m: true, sz: a.size }; }); void size; return []; };

export function typeset(items, o = {}) {
  const [PW, PH] = o.size === 'letter' ? LETTER : A4, P = { w: PW, h: PH, n: o.n || null, paras: [], lines: [], blanks: [], kind: 'set', made: BOOK.ready }; const X0 = 72 * U, X1 = X0 + WIDE, count = {}; P.X0 = X0; P.X1 = X1; let y = 58 * U, num = 0; const k = o.k || 1;
  const L = items.map(z => (typeof z === 'string' ? read1(z) : z)), run = (L.find(q => q.k === 'run') || {}).t;
  const para = (kind, extra = {}) => { const p = { kind, lines: [], y0: y, ...extra }; if (!/^(title|head|run)$/.test(kind)) p.no = ++num; P.paras.push(p); return p; };
  const line = (p, base, size, parts, x0, x1) => { const l = { base, size, ops: [], A: [], p, i: P.lines.length, x0, x1 }; for (const [q, x] of parts) { if (q.k === 'blank') { const b = { x0: x, x1: x + q.w, y: base + 2 * U, l, i: P.blanks.length }; P.blanks.push(b); l.ops.push({ blank: b }); l.A.push({ t: '___', s: '', x0: x, x1: x + q.w, y0: base - size * .7, y1: base + 2.6 * U, blank: b }); continue; } l.ops.push({ q, x }); l.A.push(...atomsOf(q, x, base, size)); } l.y0 = Math.min(base - size * .72, ...l.A.map(a => a.y0)); l.y1 = Math.max(base + size * .24, ...l.A.map(a => a.y1)); P.lines.push(l); p.lines.push(l); return l; };
  // set a run of text between two margins
  const flow = (p, text, q = {}) => {
    const size = (q.size || SZ) * k, lead = (q.lead || LEAD) * k, sp = measure(font(q.st, size), ' ').w * 1.02, C = clusters(text, size, q.st); let first = q.first || 0; const a = q.x0 ?? X0, W = (q.x1 ?? X1) - a, cut = breaks(C, W, first, sp);
    cut.forEach(([i, j], r) => { const row = C.slice(i, j), nat = row.reduce((s, c) => s + c.w, 0), room = W - (r ? 0 : first), gaps = row.length - 1; let g = sp; if (q.align !== 'center' && gaps && (r < cut.length - 1 || nat + gaps * sp > room)) g = Math.min((room - nat) / gaps, sp * 2.2); const w = nat + g * gaps; let x = q.align === 'center' ? a + (W - w) / 2 : a + (r ? 0 : first); const M = row.flatMap(c => c.P.filter(z => z.k === 'm').map(z => z.L)), up = Math.max(size * .76, ...M.map(z => z.asc)), dn = Math.max(size * .26, ...(p.low ? [p.low] : [])); const parts = r ? [] : (q.lead0 || []); for (const c of row) { for (const z of c.P) parts.push([z, x + z.x]); x += c.w + g; } y += Math.max(lead, up + dn + size * .2); line(p, y, size, parts, a, a + W); p.low = Math.max(0, ...M.map(z => z.desc)); });
  };
  const gap = v => { y += v * U * k; };
  P.top = run || ''; if (o.n || run) { P.runY = 40 * U; }
  for (const q of L) {
    if (q.k === 'run') continue;
    if (q.k === 'title') { const m = /^(\d+(?:\.\d+)*|Lecture \d+)\s*[:.]?\s+(.+)$/.exec(q.t), p = para('title'); gap(8); flow(p, m ? `${m[1]}   ${m[2]}` : q.t, { size: 21 * U, lead: 25 * U, st: 'b', align: 'center' }); gap(17); p.y1 = y; continue; }
    if (q.k === 'head') { const p = para('head'); gap(8); flow(p, q.t, { size: 13 * U, lead: 16 * U, st: 'b' }); gap(3); p.y1 = y; continue; }
    if (q.k === 'eq') { const p = para('eq'); gap(4.5); flow(p, q.t.replace(/\\lim_/g, '\\lim _').replace(/\$\s+(?=_)/g, '$ ').replace(/\s{2,}/g, ' '), { align: 'center', size: SZ * 1.06 }); y += Math.max(0, (p.low || 0) - SZ * .26); gap(8.5); p.y1 = y; continue; }
    if (q.k === 'table') { setTable(q); continue; }
    if (q.k === 'fig') { const f = figOf(q.t); if (f) setFig(f); else { const p = para('p'); flow(p, q.t); gap(7); } continue; }
    if (q.k === 'box') { count[q.name] = (count[q.name] || 0) + 1; const free = FREE.test(q.name), p = para(q.name.toLowerCase(), { name: q.name }), lab = q.name + (free ? '.' : ` ${q.no || count[q.name]}.`), st = /^(Theorem|Lemma|Corollary|Proposition|Law)$/.test(q.name) ? 'i' : '', size = SZ * k, f = font(q.name === 'Proof' ? 'i' : 'b', size), ws = lab.split(' ').map(t => ({ k: 'w', t, f, w: measure(f, t).w, m: measure(f, t) })); let x = X0; const lead0 = ws.map(z => { const r = [z, x]; x += z.w + size * .25; return r; }); if (q.of) for (const t of `(${q.of})`.split(' ')) { const f2 = font('', size), z = { k: 'w', t, f: f2, w: measure(f2, t).w, m: measure(f2, t) }; lead0.push([z, x]); x += z.w + size * .25; } p.label = lab.replace('.', ''); gap(2); flow(p, q.t + (q.name === 'Proof' ? '' : ''), { st, first: x - X0 + size * .35, lead0 }); gap(9); p.y1 = y; continue; }
    { const p = para('p'); flow(p, q.t); gap(8); p.y1 = y; }
  }
  function setTable(q) {
    const T = tableOf(q.t), p = para('table', { T }), size = 10.2 * U * k, rh = 14.4 * U * k, n = T.head.length; count.Table = (count.Table || 0) + 1; const cell = t => clusters(t, size, ''), width = C => C.reduce((s, c) => s + c.w, 0) + (C.length - 1) * size * .25, W = Array.from({ length: n }, (_, c) => Math.max(...[T.head, ...T.rows].map(r => width(cell(r[c] || '')))) + 22 * U * k);
    if (T.pair) { W[0] = W[2] = Math.max(W[0], W[2]); W[1] = W[3] = Math.max(W[1], W[3]); } const mid = T.pair ? 14 * U : 0, tw = W.reduce((a, b) => a + b, 0) + mid, x0 = (X0 + X1 - tw) / 2, cx = c => x0 + W.slice(0, c).reduce((a, b) => a + b, 0) + W[c] / 2 + (T.pair && c > 1 ? mid : 0); gap(3);
    p.rules = []; const rule = (yy, w) => { if (T.pair) { p.rules.push([x0, yy, x0 + W[0] + W[1], yy, w], [x0 + W[0] + W[1] + mid, yy, x0 + tw, yy, w]); } else p.rules.push([x0, yy, x0 + tw, yy, w]); }; const top = y + 4 * U; rule(top, 1.1 * U); y = top + 1.5 * U; p.cells = [];
    // decimals line up on the point
    const point = Array.from({ length: n }, (_, c) => { const R = T.rows.map(r => String(r[c] || '')); if (!R.every(s => !s || /^[−-]?\d*\.?\d*$/.test(s))) return null; const f = font('', size); return { l: Math.max(...R.map(s => measure(f, s.split('.')[0]).w)), r: Math.max(...R.map(s => (s.includes('.') ? measure(f, '.' + s.split('.')[1]).w : 0))) }; });
    [T.head, ...T.rows].forEach((r, i) => { y += rh; const parts = [], at = []; r.forEach((t, c) => { const C = cell(t), w = width(C), z = point[c]; let x = i && z ? cx(c) - (z.l + z.r) / 2 + z.l - measure(font('', size), String(t).split('.')[0]).w : cx(c) - w / 2; const a = x; for (const b of C) { for (const e of b.P) parts.push([e, x + e.x]); x += b.w + size * .25; } at.push({ x0: a, x1: a + w, t }); }); const l = line(p, y, size, parts, x0, x0 + tw); l.row = i; if (i) p.cells.push(at.map(q2 => ({ ...q2, base: y, size, l }))); if (!i) { rule(y + 5 * U * k, .55 * U); y += 4.5 * U * k; } });
    y += 6 * U * k; rule(y, 1.1 * U); p.box = [x0 - 6 * U, top - 5 * U, x0 + tw + 6 * U, y + 5 * U]; gap(1); const cap = q.cap || (T.src ? `**Table ${count.Table}.** Values of $${T.src}$ worked out on both sides.` : ''); if (cap && T.pair) flow(p, cap, { size: 9 * U, lead: 13 * U, align: 'center' }); gap(9); p.y1 = y;
  }
  function setFig(f) { const p = para('fig', { G: f }), w = 230 * U, h = 122 * U * k; count.Figure = (count.Figure || 0) + 1; gap(6); p.box = [(X0 + X1 - w) / 2, y, (X0 + X1 + w) / 2, y + h]; y += h; gap(3); flow(p, `**Figure ${count.Figure}.** ${f.cap || `The graph of $y = ${toTeX(f.src)}$.`}`, { size: 9 * U, lead: 13 * U, align: 'center' }); gap(9); p.y1 = y; }
  P.end = y; // too much for one page: set again a little tighter, never cut and never squeezed sideways
  if (y > PH - 62 * U && !o.k) { let best = P; for (const z of [.95, .9, .85, .8, .74, .68]) { best = typesetAt(items, o, z); if (best.end <= PH - 62 * U) break; } return best; }
  for (const p of P.paras) { p.y1 ??= y; const B = p.lines.reduce((b, l) => [Math.min(b[0], ...l.A.map(a => a.x0)), Math.min(b[1], l.y0), Math.max(b[2], ...l.A.map(a => a.x1)), Math.max(b[3], l.y1)], p.box ? [...p.box] : [1e9, 1e9, -1e9, -1e9]); p.B = B; } index(P); return P;
}
const typesetAt = (items, o, z) => typeset(items, { ...o, k: z });

/* ---------- finding what was quoted ---------- */
export function index(P) { let s = ''; const at = []; for (const l of P.lines) { l.txt = l.A.filter(a => a.t).map(a => a.t).join(l.A.some(a => a.word) ? ' ' : ''); for (const a of l.A) { a.l = l; for (const c of a.s) { s += c; at.push(a); } } } P.stream = s; P.at = at; }
const span = (P, i, n) => { const A = [...new Set(P.at.slice(i, i + n))], by = new Map(); for (const a of A) (by.get(a.l) || by.set(a.l, []).get(a.l)).push(a); return [...by].map(([l, a]) => ({ l, x0: Math.min(...a.map(q => q.x0)), x1: Math.max(...a.map(q => q.x1)), y0: Math.min(...a.map(q => q.y0)), y1: Math.max(...a.map(q => q.y1)), A: a })); };
const wordsOf = s => String(s).toLowerCase().replace(/[^a-z0-9α-ω.]+/g, ' ').split(' ').map(w => w.replace(/^\.+|\.+$/g, '')).filter(Boolean);
const like = (a, b) => { if (a === b) return 1; if (stem(a) === stem(b)) return .95; if (a.length < 4 || b.length < 4) return 0; const T = z => { const o = new Set(); for (let i = 0; i < z.length - 1; i++) o.add(z.slice(i, i + 2)); return o; }, A = T(a), B = T(b); let n = 0; for (const t of A) if (B.has(t)) n++; const d = 2 * n / (A.size + B.size); return d > .6 ? d * .8 : 0; };
/* quote → { S: boxes line by line, exact }. Found letter by letter first; if not, the line that shares most of its words; never nothing. */
export function find(P, q, o = {}) {
  q = String(q ?? '').trim(); const near = o.near || P.lines.find(l => l.p.no) || P.lines[0]; let m;
  if (!o.words && (m = /^(?:para(?:graph)?|line|no\.?|#)?\s*(\d+)$/i.exec(q)) && !o.quoted) { const p = P.paras.find(z => z.no === +m[1]); if (p) return { S: p.lines.map(whole), exact: true, p }; }
  if (!o.quoted && (m = /^(?:the\s+)?(def\w*|ex\w*|theorem|thm|proof|note|lemma|table|fig\w*|graph|eq\w*|title|remark)\s*(\d+)?$/i.exec(q))) { const w = m[1].toLowerCase().replace(/^graph/, 'fig'), H = P.paras.filter(p => p.kind.startsWith(w.slice(0, 2)) && !(w[0] === 'e' && w[1] !== p.kind[1])), p = H[(+m[2] || 1) - 1] || H[0]; if (p) return { S: p.lines.map(whole), exact: true, p }; }
  const t = norm(q.replace(/\$/g, '').replace(/\\([a-z]+)/gi, '$1').replace(/[\^_{}\s]/g, '').replace(/squared/g, '2').replace(/->/g, 'to')), sols = [];
  if (t) for (let i = P.stream.indexOf(t); i >= 0; i = P.stream.indexOf(t, i + 1)) { const a = P.at[i], z = P.at[i + t.length - 1], head = i === 0 || P.at[i - 1] !== a, tail = i + t.length === P.at.length || P.at[i + t.length] !== z; if ((t.length < 4 && !(head && tail)) || (!head && t.length < 7)) continue; sols.push([(head ? 0 : 3) + (tail ? 0 : 1) + (o.p && a.l.p !== o.p ? 40 : 0) + (a.l.i < near.i ? 6 + (near.i - a.l.i) * .5 : (a.l.i - near.i) * .5), i]); }
  if (sols.length) { const i = sols.sort((a, b) => a[0] - b[0])[0][1], S = span(P, i, t.length); return { S, exact: true, p: S[0].l.p }; }
  const Q = wordsOf(q); let best = null, top = 0; for (const l of P.lines) { if (o.p && l.p !== o.p) continue; const W = l.W || (l.W = wordsOf(l.A.map(a => a.t).join(' ').replace(/(\S) (?=[()=+²])/g, '$1'))); let s = 0; for (const a of Q) s += Math.max(0, ...W.map(b => like(a, b))) * (a.length > 3 ? 1.6 : .5); s -= Math.abs(l.i - near.i) * .002; if (s > top + 1e-9) { top = s; best = l; } }
  const l = top > .45 ? best : near; return { S: [whole(l)], exact: false, p: l.p, score: top };
}
export const whole = l => ({ l, x0: Math.min(...l.A.map(a => a.x0)), x1: Math.max(...l.A.map(a => a.x1)), y0: l.y0, y1: l.y1, A: l.A, all: true });
/* the page as numbered paragraphs, for a teacher who answers with numbers */
export const pageText = P => P.paras.filter(p => p.no).map(p => `${p.no} ${p.label ? p.label + ': ' : p.kind === 'table' || p.kind === 'fig' ? p.kind + ': ' : ''}${p.lines.map(l => l.txt).join(' ').slice(p.label ? p.label.length + 2 : 0)}`).join('\n');
