/* The book is the script: turns PDF pages into sentences that know exactly where they sit on the page.
   Page text comes as loose runs of letters. Here they become lines, columns, paragraphs, then sentences,
   while running heads, page numbers and margin junk are left out. No AI, no network. */
import { decoder, hang, small as tiny } from './names.mjs'; import { reduce, rowOf } from './math2d.mjs'; import { Cipher, glyphsOf } from './cipher.mjs';
const SPLIT = /(?<=[.!?…]["”’)\]]?)\s+(?=["“‘([]?[A-Z0-9])/;
const ABBR = /\b(?:e\.g|i\.e|cf|al|Mr|Mrs|Ms|Dr|Prof|Fig|Figs|Eq|Eqs|Sec|Ch|vs|etc|No|Nos|St|approx|pp?|Vol|ed|eds|Jr|Sr|Inc|Co|U\.S|U\.K|Thm|Ex|[A-Z])\.$/;
const MATHF = /math|symbol|cmsy|cmmi|cmex|msam|msbm|euler|stix.*(?:size|sym)|mtsy|mtmi|pi\b|universalgreek|euclid/i;
const LABEL = /^\s*[*†;]?\s?\(?(?:\d{1,3}|[a-zA-Z]|[ivx]{1,4})[.)]$/;
const med = a => { if (!a.length) return 0; const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
const LIG = { 'ﬁ': 'fi', 'ﬂ': 'fl', 'ﬀ': 'ff', 'ﬃ': 'ffi', 'ﬄ': 'ffl', '\u00ad': '', '\u00a0': ' ', '\u2009': ' ', '\u200a': ' ', '\u200b': '' };
const clean = s => s.replace(/[ﬁﬂﬀﬃﬄ\u00ad\u00a0\u2009\u200a\u200b]/g, c => LIG[c]).replace(/[\u0000-\u0008\u000b-\u001f]/g, '');

/* pdf.js drawing commands we listen to (numbers are fixed in pdf.js 4) */
const OP = { save: 10, restore: 11, transform: 12, stroke: 20, closeStroke: 21, fill: 22, eoFill: 23, fillStroke: 24, eoFillStroke: 25, closeFillStroke: 26, closeEOFillStroke: 27, endPath: 28, rgb: 59, shading: 62, form: 74, formEnd: 75, maskGroup: 83, mask2: 84, image: 85, inline: 86, path: 91 };
const PAINT = new Set([20, 21, 22, 23, 24, 25, 26, 27]), IMG = new Set([83, 84, 85, 86, 87, 88, 89, 90, 62]);
const glue = s => s.replace(/\b([A-Za-z]*(?:fi|fl|ffi|ffl)) ([a-z]{2,})/g, (m, p, q) => (/^(?:wi|sci|hi|semper)?-?fi$/i.test(p) && p.length > 2 ? m : p + q)).replace(/([a-z]{2}[.?!]["”’)]?)([A-Z][a-z])/g, '$1 $2').replace(/([a-z]{2};)([a-z]{2})/g, '$1 $2');

/* one page: runs { x, b (baseline), w, h, s, bold, ital, math, fam }, thin lines, and where pictures are; page points, y down */
const fontInfo = (page, f) => { let n = '', dec = null, font = null; try { const o = font = page.commonObjs.get(f); n = o.name || ''; dec = decoder(o); } catch (e) { /* not loaded */ } n = n.replace(/^[A-Z]{6}\+\*?/, ''); return { bold: /bold|black|heavy|semibold|demi|-bd/i.test(n), ital: /ital|obli|cmmi|mtmi/i.test(n), math: MATHF.test(n) || /^MTEX/.test(n), dec, font, fam: n.split(/[-,]|MT|LT/)[0].replace(/(?:Bold|Italic|Roman|Regular)+$/, '') + (/medium/i.test(n) ? 'M' : '') }; };
export async function runsOf(page, cipher, words) {
  const vp = page.getViewport({ scale: 1 }), ops = await page.getOperatorList(), tc = await page.getTextContent({ includeMarkedContent: false }), out = [], F = {};
  for (const f of new Set(tc.items.map(i => i.fontName))) F[f] = fontInfo(page, f);
  let read = null; if (cipher) { const G = await glyphsOf(page); read = cipher.runs(G, f => F[f] || (F[f] = fontInfo(page, f)), words); }
  // in a book with renumbered little fonts, a lone ± ² ³ in the text font is a slash through the next sign, a set difference or a plus-minus; the row decides
  if (Object.values(F).some(f => tiny(f.font))) for (const f of Object.values(F)) if (!f.dec && /^TimesNewRoman/.test(f.fam)) f.dec = s => s.replace(/[±²³]/g, '\u0338');
  if (read) out.push(...read.runs.filter(r => r.s.trim() && r.x > -5 && r.x < vp.width + 5 && r.b > -5 && r.b < vp.height + 20));
  for (const it of read ? [] : tc.items) {
    if (!it.str) continue; const f = F[it.fontName]; let t = clean(f.dec ? f.dec(it.str) : it.str); if (!t.trim()) continue; const m = mul(vp.transform, it.transform), size = Math.hypot(m[2], m[3]) || it.height || 10; if (Math.abs(m[1]) > Math.abs(m[0]) * .2) continue;   // sideways text
    const w = it.width * vp.scale; if (m[4] < -5 || m[4] > vp.width + 5 || m[5] < -5 || m[5] > vp.height + 20) continue;
    const lead = /^\s+/.exec(t), cut = lead ? lead[0].length * size * .25 : 0; if (lead) t = t.slice(lead[0].length); const H = t.trim().length === 1 && hang(f.font, t.trim(), (w - cut) / size), op = H && /[∑∏⋃⋂]/.test(t); out.push({ x: m[4] + cut, b: !H ? m[5] : op ? m[5] + size * (H / 2 + .26) : m[5] + size * H * .76, w: Math.max(.5, w - cut), h: H && !op ? size * H : size, s: glue(t), bold: f.bold, ital: f.ital, math: f.math || f.ital && t.trim().length <= 2, fam: f.fam });
  }
  const rules = [], art = [], panels = []; let M = vp.transform, st = [], pend = null, white = false, C = null, cut = false;   // C = the window that is painted through
  const window = () => { if (cut && pend && pend.r) C = C ? [Math.max(C[0], pend.r[0]), Math.max(C[1], pend.r[1]), Math.min(C[2], pend.r[2]), Math.min(C[3], pend.r[3])] : pend.r; cut = false; };
  const add = (q, kind) => { if (C) { q = [Math.max(C[0], q[0]), Math.max(C[1], q[1]), Math.min(C[2], q[2]), Math.min(C[3], q[3])]; if (q[2] < q[0] || q[3] < q[1]) return; } const x0 = Math.max(0, q[0]), y0 = Math.max(0, q[1]), x1 = Math.min(vp.width, q[2]), y1 = Math.min(vp.height, q[3]), w = x1 - x0, h = y1 - y0; if (!(w >= 0 && h >= 0) || w * h > vp.width * vp.height * .8) return; if (kind !== 'img' && h < 1.6 && w > 2.5) { rules.push({ x: x0, y: (y0 + y1) / 2, w }); if (w > 8) art.push([x0, y0, x1, y1, 'l']); return; } if (w < 1 && h < 1) return; if (kind === 'rect' && w > 60 && h > 12) { panels.push([x0, y0, x1, y1]); return; } art.push([x0, y0, x1, y1, kind]); };
  // one stroke that draws several frames (two definitions on a page): each frame by itself, or their outline would swallow the text between
  const boxes = A => { const o = A[0], c = A[1]; if (!c || !c.length || o.length > 80) return []; const S = []; let k = 0, cur = null; for (const t of o) { if (t === 19) { S.push({ p: [[c[k], c[k + 1]], [c[k] + c[k + 2], c[k + 1] + c[k + 3]]], box: 1 }); k += 4; cur = null; } else if (t === 13) { S.push(cur = { p: [[c[k], c[k + 1]]] }); k += 2; } else if (t === 14) { if (!cur) return []; cur.p.push([c[k], c[k + 1]]); k += 2; } else if (t !== 18) return []; }
    const L = S.filter(q => q.p.length > 1).map(q => ({ r: [Math.min(...q.p.map(p => p[0])), Math.min(...q.p.map(p => p[1])), Math.max(...q.p.map(p => p[0])), Math.max(...q.p.map(p => p[1]))], ok: q.box || q.p.length > 3 && q.p.length < 7 && q.p.every((p, i) => !i || Math.abs(p[0] - q.p[i - 1][0]) < .6 || Math.abs(p[1] - q.p[i - 1][1]) < .6) }));
    return L.length > 1 && L.every(q => q.ok && q.r[2] - q.r[0] > 8 && q.r[3] - q.r[1] > 8) && L.some(q => q.r[2] - q.r[0] > 60) && L.every((q, i) => L.every((z, j) => i === j || q.r[3] < z.r[1] || z.r[3] < q.r[1] || q.r[2] < z.r[0] || z.r[2] < q.r[0])) ? L.map(q => q.r) : []; };
  const bb = (m, r) => { const P = [[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]]].map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]); return [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]; };
  for (let i = 0; i < ops.fnArray.length; i++) { const o = ops.fnArray[i], A = ops.argsArray[i];
    if (o === OP.save) st.push([M, white, C]); else if (o === OP.restore) { const z = st.pop(); if (z) [M, white, C] = z; } else if (o === OP.transform) M = mul(M, A); else if (o === OP.form) { st.push([M, white, C]); if (A && A[0]) M = mul(M, A[0]); } else if (o === OP.formEnd) { const z = st.pop(); if (z) [M, white, C] = z; }
    else if (o === OP.rgb) { const c = A.length === 1 && A[0].length ? A[0] : A; white = c[0] > 250 && c[1] > 250 && c[2] > 250; }
    else if (o === OP.path) { const e = extent(A[0], A[1], M, pend && pend.end); let r = e && e.b || (e ? null : (A[2] && isFinite(A[2][0]) ? bb(M, A[2]) : null)); const was = pend; if (r && was && was.r) r = [Math.min(r[0], was.r[0]), Math.min(r[1], was.r[1]), Math.max(r[2], was.r[2]), Math.max(r[3], was.r[3])]; else if (!r && was) r = was.r; if (r || e) pend = { r, end: e && e.end, rect: !(was && was.r) && A[0].every(k => k === 19 || k === 18) || A[0].length <= 5 && A[0].every(k => k === 13 || k === 14 || k === 18) && A[0].length > 3, many: r ? boxes(A).map(q => bb(M, q)) : [] }; }
    else if (PAINT.has(o)) { if (pend && pend.r && !(white && o >= 22 && o <= 23)) { if (pend.many.length > 1) for (const q of pend.many) add(q, 'rect'); else add(pend.r, pend.rect ? 'rect' : 'v'); } window(); pend = null; } else if (o === 29 || o === 30) cut = true; else if (o === OP.endPath) { window(); pend = null; } else if (o === OP.shading) add(C || [0, 0, vp.width, vp.height], 'img'); else if (IMG.has(o)) add(bb(M, [0, 0, 1, 1]), 'img'); }
  return { w: vp.width, h: vp.height, runs: out, rules, art, panels, ...(read ? { lost: read.lost } : {}) };
}
/* the true size of a path on the page: the pdf library leaves the box of every curve empty, so it is worked out here, curves by their turning points */
function extent(ops, c, m, pen) {   // (one path may come in several goes: the pen stays where it was)
  if (!ops || !c || !c.length) return null; const b = [1e9, 1e9, -1e9, -1e9]; let k = 0, p = pen || [m[4], m[5]], from = p; const at = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]], hit = q => { b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[0]); b[3] = Math.max(b[3], q[1]); return q; };
  const bend = (p0, p1, p2, p3) => { hit(p0); hit(p3); for (const i of [0, 1]) { const A = -p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i], B = 2 * (p0[i] - 2 * p1[i] + p2[i]), C = p1[i] - p0[i], D = B * B - 4 * A * C, T = Math.abs(A) < 1e-9 ? (Math.abs(B) < 1e-9 ? [] : [-C / B]) : D < 0 ? [] : [(-B + Math.sqrt(D)) / 2 / A, (-B - Math.sqrt(D)) / 2 / A]; for (const t of T) if (t > 0 && t < 1) { const u = 1 - t, v = u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]; b[i] = Math.min(b[i], v); b[i + 2] = Math.max(b[i + 2], v); } } return p3; };
  for (const o of ops) { const q = i => at(c[k + i], c[k + i + 1]);
    if (o === 13) { p = from = q(0); k += 2; } else if (o === 14) { hit(p); p = hit(q(0)); k += 2; } else if (o === 15) { p = bend(p, q(0), q(2), q(4)); k += 6; } else if (o === 16) { p = bend(p, p, q(0), q(2)); k += 4; } else if (o === 17) { const e = q(2); p = bend(p, q(0), e, e); k += 4; } else if (o === 18) p = from; else if (o === 19) { const w = c[k + 2], h = c[k + 3], x = c[k], y = c[k + 1]; hit(at(x, y)); hit(at(x + w, y)); hit(at(x, y + h)); hit(at(x + w, y + h)); p = from = at(x, y); k += 4; } else return null; }
  return { b: b[2] >= b[0] && isFinite(b[0]) ? b : null, end: p };
}
const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];

/* the page's own pictures: drawn pieces that touch grow into one figure; its small labels go with it */
export function figures(P, body) {
  const inside = a => P.runs.reduce((n, r) => n + (r.x + r.w / 2 > a[0] && r.x + r.w / 2 < a[2] && r.b > a[1] && r.b < a[3] ? (r.s.match(/[A-Za-z]{3,}/g) || []).length : 0), 0);
  // a frame or tint round running text is not a drawing, and it must not swallow the drawings inside it
  const frame = a => a[4] !== 'img' && a[2] - a[0] > P.w * .3 && a[3] - a[1] > body * 6 && inside(a) > 40 + (a[2] - a[0]) * (a[3] - a[1]) / 1400;
  // a box with nothing in it but lines of type and sums (a definition, a rule)
  const ruled = a => P.art.some(q => q !== a && (q[2] - q[0] < 2.5 && q[3] - q[1] > (a[3] - a[1]) * .7 && q[1] > a[1] - 3 && q[3] < a[3] + 3 && q[0] > a[0] + 6 && q[2] < a[2] - 6 || q[3] - q[1] < 2.5 && q[2] - q[0] > (a[2] - a[0]) * .7 && q[0] > a[0] - 3 && q[2] < a[2] + 3 && q[1] > a[1] + 6 && q[3] < a[3] - 6));   // a table has rules across it
  const boxed = a => a[4] !== 'img' && a[4] !== 'l' && a[2] - a[0] > P.w * .3 && a[3] - a[1] > body * 2.5 && P.runs.filter(r => r.x > a[0] - 2 && r.x + r.w < a[2] + 2 && r.b > a[1] && r.b < a[3]).reduce((n, r) => n + r.s.trim().length, 0) > 24
    && !P.art.some(q => q !== a && q[0] > a[0] - 3 && q[2] < a[2] + 3 && q[1] > a[1] - 3 && q[3] < a[3] + 3 && !(q[3] - q[1] < 2.5) && !(q[2] - q[0] < 17 && q[3] - q[1] < 17) && !(q[2] - q[0] > (a[2] - a[0]) * .96 && q[3] - q[1] > (a[3] - a[1]) * .9) && !(q[2] - q[0] < 2.5 && q[3] - q[1] > (a[3] - a[1]) * .9)) && !ruled(a);
  // the small coloured square before a heading
  const bullet = a => a[4] !== 'img' && a[4] !== 'l' && a[2] - a[0] < 24 && a[3] - a[1] < 11 && P.runs.some(r => r.x > a[2] - 1 && r.x < a[2] + 13 && r.b > a[1] && r.b < a[3] + 4 && /^\s*[A-Z][a-z]{2,}/.test(r.s)) && !P.art.some(q => q !== a && q[0] < a[2] + 1 && q[2] > a[0] - 1 && q[1] < a[3] + 1 && q[3] > a[1] - 1 && (q[2] - q[0] > 18 || q[3] - q[1] > 11));
  // the coloured box with a section's number before its heading
  const number = a => a[4] !== 'img' && a[4] !== 'l' && a[2] - a[0] < 70 && a[3] - a[1] < 26 && P.runs.some(r => r.h > body * 1.1 && r.x > a[2] - 4 && r.x < a[2] + 18 && r.b > a[1] && r.b < a[3] + 2 && /^\s*[A-Z][A-Za-z]{2,}/.test(r.s)) && P.runs.some(r => /^\s*[A-Z]?\d+(?:\.\d+)*\s*$/.test(r.s) && r.h > body * 1.05 && r.x + r.w / 2 > a[0] && r.x + r.w / 2 < a[2] && r.b > a[1] && r.b < a[3] + 2);
  // a tall rule that nothing drawn touches only parts the columns
  const divide = a => a[2] - a[0] < 2 && a[3] - a[1] > P.h * .28 && !P.art.some(q => q !== a && q[2] - q[0] < P.w * .6 && q[0] < a[2] + 1 && q[2] > a[0] - 1 && q[1] < a[3] - 2 && q[3] > a[1] + 2);
  // a long line that turns a corner at both its ends is the way back round a chain of boxes, not a rule of the page
  const loop = a => { const side = x => P.art.find(q => q !== a && q[2] - q[0] < 3 && Math.abs((q[0] + q[2]) / 2 - x) < 2.5 && q[3] - q[1] > 8 && q[3] - q[1] < 60 && (Math.abs(q[1] - a[1]) < 2.5 || Math.abs(q[3] - a[3]) < 2.5)), L = side(a[0]), R = side(a[2]); return a[3] - a[1] < 3 && L && R && (Math.abs(L[3] - a[3]) < 2.5) === (Math.abs(R[3] - a[3]) < 2.5) && !P.art.some(q => q !== a && q[2] - q[0] > (a[2] - a[0]) * .9 && Math.abs(q[0] - a[0]) < 6 && Math.abs(q[1] - a[1]) < 70 && (q[1] < a[1] - 3 || q[3] > a[3] + 3)); };
  const A = P.art.filter(a => (a[4] !== 'l' || a[2] - a[0] < P.w * .6 || loop(a)) && !frame(a) && !boxed(a) && !divide(a) && !bullet(a) && !number(a));
  // a tint the drawing covers out to its edges (a map's land) is part of the drawing
  for (const p of P.panels || []) { const q = P.art.filter(a => a[0] > p[0] - 2 && a[2] < p[2] + 2 && a[1] > p[1] - 2 && a[3] < p[3] + 2); if (q.length < 20 || p[3] - p[1] > P.h * .5 || inside(p) > 44) continue;
    if ([q.some(a => a[0] < p[0] + 2), q.some(a => a[1] < p[1] + 2), q.some(a => a[2] > p[2] - 2), q.some(a => a[3] > p[3] - 2)].filter(Boolean).length > 2) A.push([p[0], p[1], p[2], p[3], 'v']); } if (A.length > 60000) return [];
  // a surface drawn as thousands of little tiles: the tiles that lie in one small square count as one piece
  if (A.length > 3000) { const M = new Map(), big = []; for (const a of A) { if (a[4] === 'img' || a[2] - a[0] > 8 || a[3] - a[1] > 8) { big.push(a); continue; } const k = Math.floor((a[0] + a[2]) / 12) + ',' + Math.floor((a[1] + a[3]) / 12), q = M.get(k); if (!q) M.set(k, a.slice()); else { for (const i of [0, 1]) { q[i] = Math.min(q[i], a[i]); q[i + 2] = Math.max(q[i + 2], a[i + 2]); } if (a[4] !== 'l') q[4] = a[4]; } } A.length = 0; for (const a of big) A.push(a); for (const a of M.values()) A.push(a); }
  const join = (A, grow) => { const G = []; for (const a of A) { let b = [a[0], a[1], a[2], a[3], a[4] === 'img' ? 50 : a[4] === 'l' ? .3 : 1]; for (let i = G.length - 1; i >= 0; i--) { const g = G[i]; if (b[0] < g[2] + grow && b[2] > g[0] - grow && b[1] < g[3] + grow && b[3] > g[1] - grow) { b = [Math.min(b[0], g[0]), Math.min(b[1], g[1]), Math.max(b[2], g[2]), Math.max(b[3], g[3]), b[4] + g[4]]; G.splice(i, 1); i = G.length; } } G.push(b); } return G; };
  // whole lines of running text at the size of the body: the pieces of type of one line put together
  const row = new Map(); { let n = 0, at = -9; for (const r of [...P.runs].sort((a, b) => a.b - b.b)) { if (r.b - at > 1.2) { n++; at = r.b; } row.set(r, n); } }   // (letters of one line can stand a hair apart in height)
  const raised = (x0, x1, b) => P.runs.some(q => q.h < body * .85 && q.x > x0 - 2 && q.x + q.w < x1 + 2 && Math.abs(q.b - b) > 1 && Math.abs(q.b - b) < body * .7);
  const lines = []; for (const r of [...P.runs].sort((a, b) => row.get(a) - row.get(b) || a.x - b.x)) { if (Math.abs(r.h - body) > body * .16 && r.h > 6) { if (r.h > body * 1.16) continue; } const q = lines.find(z => Math.abs(z.b - r.b) < 2.5 && r.x - z.x - z.w < body * (r.x - z.x - z.w > body * 1.05 && raised(z.x + z.w, r.x, r.b) ? 2.4 : 1.05) && r.x > z.x + z.w - body); if (q) { q.s += ' ' + r.s; q.w = Math.max(q.w, r.x + r.w - q.x); } else lines.push({ x: r.x, b: r.b, w: r.w, h: r.h, s: r.s }); if (lines.length > 40) lines.sort((a, b) => b.b - a.b); }
  const prose = lines.filter(r => (r.s.match(/[A-Za-z]{2,}/g) || []).length > 6 && r.w > P.w * .3);
  const wordy = g => { const w = g[2] - g[0], h = g[3] - g[1]; if (inside(g) > 40 + w * h / 1400) return true;
    return !P.art.some(a => a[4] === 'img' && a[2] - a[0] > w * .8) && prose.filter(r => r.x > g[0] - 4 && r.b > g[1] && r.b < g[3] && r.x < g[2] && !P.art.some(a => a[4] !== 'l' && a[2] - a[0] > r.w && a[0] < r.x && a[2] > r.x + r.w - 2 && a[1] < r.b && a[3] > r.b)).length > 2; };
  const slices = g => P.runs.some(r => r.s.length > 24 && r.b > g[1] + 2 && r.b < g[3] - 2 && r.x < g[2] - 4 && r.x + r.w > g[2] + 12);
  // one bare curve and nothing else is still a figure when its label stands right under it
  const signed = g => g[4] >= 1 && g[3] - g[1] < P.h * .5 && !inside(g) && P.runs.some(r => /^\s*(?:figure|fig\.?)(?:\s*[\dA-Z][\d.\-–]*[a-z]?)?\s*$/i.test(r.s) && r.x < g[2] && r.x + r.w > g[0] - 6 && r.b - r.h > g[3] - 4 && r.b - r.h - g[3] < 26);
  const out = [], bits = []; for (const g of join(A, 9)) { const w = g[2] - g[0], h = g[3] - g[1]; if (w < 42 || h < 30 || g[4] < 3 && !signed(g)) { if (g[4] >= 3 && w > 20 && h > 20 && !inside(g)) bits.push(g.slice(0, 4)); continue; } if (!wordy(g) && !(slices(g) && inside(g) > 14)) { out.push(g.slice(0, 4)); continue; }
    // a picture on a tinted panel or beside a rule: without the panel, the rule and the small marks of the text, it stands alone
    const inn = A.filter(a => a[0] >= g[0] - 1 && a[1] >= g[1] - 1 && a[2] <= g[2] + 1 && a[3] <= g[3] + 1 && !(a[4] === 'l' && (a[2] - a[0] > w * .95 || a[3] - a[1] > h * .95)) && !(a[4] !== 'img' && a[2] - a[0] > w * .5 && prose.some(r => r.x > a[0] - 4 && r.x < a[2] && r.b > a[1] && r.b < a[3])) && !(a[4] === 'rect' && (a[2] - a[0] > w * .8 || a[3] - a[1] > h * .8)) && !(a[2] - a[0] > P.w * .9)
      && !(a[4] === 'img' && P.runs.some(r => r.s.length > 24 && r.b > a[1] && r.b < a[3] && r.x < a[2] - 8 && r.x + r.w > a[0] + 8))   // a colour fill reaches past what it paints
      && !(a[3] - a[1] < 16 && a[4] === 'rect' && P.runs.some(r => /[A-Za-z0-9]/.test(r.s) && r.x + r.w / 2 > a[0] && r.x + r.w / 2 < a[2] && r.b > a[1] && r.b < a[3])));
    for (const q of join(inn, 6)) if (q[2] - q[0] > 42 && q[3] - q[1] > 40 && q[4] >= 5 && !wordy(q) && !slices(q) && inside(q) < 14) out.push(q.slice(0, 4)); }
  // a part of a drawing too small to stand by itself (one machine of a chain), or a plain strip, close at the side of a drawing: it is part of that
  for (const p of P.panels || []) if (!inside(p) && p[3] - p[1] < P.h * .2 && p[2] - p[0] < P.w * .5) bits.push([...p.slice(0, 4), 32]);
  for (let on = bits.length > 0; on;) { on = false; for (const b of bits) { const g = out.find(g => { const dx = Math.max(g[0] - b[2], b[0] - g[2]), dy = Math.min(g[3], b[3]) - Math.max(g[1], b[1]); return dx < (b[4] || 20) && dy > (b[3] - b[1]) * .7 && !(b[0] >= g[0] && b[2] <= g[2]) && !P.runs.some(r => r.s.trim().length > 30 && r.x < Math.max(g[2], b[2]) && r.x + r.w > Math.min(g[0], b[0]) && r.b > b[1] && r.b < b[3] + 2); }); if (!g) continue; g[0] = Math.min(g[0], b[0]); g[1] = Math.min(g[1], b[1]); g[2] = Math.max(g[2], b[2]); g[3] = Math.max(g[3], b[3]); bits.splice(bits.indexOf(b), 1); on = true; break; } }
  for (let i = 0; i < out.length; i++) for (let k = out.length - 1; k > i; k--) { const a = out[i], b = out[k], w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); if (w > 0 && h > 0 && w * h > .3 * Math.min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1]))) { out[i] = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; out.splice(k, 1); k = out.length; } }
  // two drawings that grew into one across the label of the upper one, or across lines of the text (a picture's frame is often far larger than what it paints)
  const drawn = (g, y0, y1) => A.some(a => a[4] !== 'img' && a[0] < g[2] && a[2] > g[0] && a[1] < y1 && a[3] > y0), room = L => [Math.min(...L.map(a => a[0])), Math.min(...L.map(a => a[1])), Math.max(...L.map(a => a[2])), Math.max(...L.map(a => a[3]))];
  for (let i = 0; i < out.length; i++) { const g = out[i]; let cut = null;
    const r = P.runs.find(r => /^\s*(?:figure|fig\.?)(?:\s*[\dA-Z][\d.\-–]*[a-z]?)?\s*$/i.test(r.s) && r.x > g[0] - 14 && r.x + r.w < g[2] + 4 && r.b - g[1] > 40 && g[3] - r.b > 40 && !drawn(g, r.b - r.h, r.b + 1)); if (r) cut = [r.b - r.h, r.b + r.h * .3];
    else { const L = prose.filter(l => l.b - l.h > g[1] + 20 && l.b < g[3] - 20 && Math.min(l.x + l.w, g[2]) - Math.max(l.x, g[0]) > (g[2] - g[0]) * .5).sort((a, b) => a.b - b.b); if (L.length > 2 && !drawn(g, L[0].b - L[0].h * .8, L[L.length - 1].b + 1) && L.every((l, k) => !k || l.b - L[k - 1].b < l.h * 2.2)) cut = [L[0].b - L[0].h * .8, L[L.length - 1].b + L[0].h * .28]; }
    if (!cut) continue; const [y0, y1] = cut, In = A.filter(a => a[0] > g[0] - 2 && a[2] < g[2] + 2 && a[1] > g[1] - 2 && a[3] < g[3] + 2), line = In.filter(a => a[4] !== 'img'), a1 = line.filter(a => a[3] < y1).length, a2 = line.filter(a => a[1] > y0).length, part = (a, low) => a[4] !== 'img' || !(a[1] < y0 && a[3] > y1) || (a2 < 2 ? !low : a1 < 2 ? low : (a[3] - y1 > y0 - a[1]) === low);
    const up = In.filter(a => a[1] < y0 && part(a, false)).map(a => [a[0], a[1], a[2], Math.min(a[3], y0)]), low = In.filter(a => a[3] > y1 && part(a, true)).map(a => [a[0], Math.max(a[1], y1), a[2], a[3]]), good = [up, low].filter(L => L.length > 1).map(room).filter(b => b[2] - b[0] > 30 && b[3] - b[1] > 20); if (!good.length) continue; out.splice(i, 1, ...good); }
  // labels just outside the drawing belong to it
  for (const g of out) for (let pass = 0; pass < 2; pass++) for (const r of P.runs) { const t = r.s.trim(), x1 = r.x + r.w; if (t.length > 22 || r.h > body * 1.15 || prose.some(l => Math.abs(l.b - r.b) < 2.5 && r.x > l.x - 1 && x1 < l.x + l.w + 1) || /^(?:figure|fig\.?|table)\b/i.test(t)) continue; const gapx = Math.max(g[0] - x1, r.x - g[2], 0), gapy = Math.max(g[1] - r.b, r.b - r.h * .7 - g[3], 0); if (gapx < 5 && gapy < 7 && (gapx || gapy)) { const alone = !P.runs.some(q => q !== r && Math.abs(q.b - r.b) < 3 && q.s.trim().length > 22 && (q.x < x1 + 14 && q.x + q.w > r.x - 14)); if (alone) { g[0] = Math.min(g[0], r.x - 1); g[1] = Math.min(g[1], r.b - r.h * .8); g[2] = Math.max(g[2], x1 + 1); g[3] = Math.max(g[3], r.b + r.h * .25); } } }
  // the empty margin of a printed picture can lie over the lines of text above and under it: the figure ends where they begin
  for (const g of out) for (const l of prose) { const y0 = l.b - l.h * .8, y1 = l.b + l.h * .28, H = g[3] - g[1]; if (Math.min(l.x + l.w, g[2]) - Math.max(l.x, g[0]) < Math.min(l.w, g[2] - g[0]) * .4 || y1 < g[1] || y0 > g[3]) continue; const ink = P.art.filter(a => a[4] !== 'img' && a[0] > g[0] - 2 && a[2] < g[2] + 2 && a[1] < y1 && a[3] > y0); if (ink.length) continue; if (y1 < g[1] + H * .25) g[1] = y1; else if (y0 > g[3] - H * .25) g[3] = y0; }
  return out.filter((g, i) => !out.some((q, j) => j !== i && q[0] <= g[0] && q[1] <= g[1] && q[2] >= g[2] && q[3] >= g[3] && (j < i || q[2] - q[0] > g[2] - g[0])));
}

/* which number each drawing carries: the label "Figure 15-8" printed over, under or in it (never the same words inside a sentence).
   Drawings that share a label are one figure; w is the room they fill together, with the label when it stands alone */
const NUM = /^(?:FIGURE|Figure|FIG\.?|Fig\.?)\s*([A-Z]?\d+(?:[.\-–]\d+)*[a-z]?)\s*[.:—–|]?\s*(.*)$/;
export function named(P) {
  const F = P.figs || [], out = F.map(() => null); if (!F.length) return out; const rows = [];
  for (const r of [...P.runs].sort((a, b) => a.b - b.b || a.x - b.x)) { let q = null; for (let i = rows.length - 1; i >= 0 && r.b - rows[i].b < 9; i--) if (Math.abs(rows[i].b - r.b) < Math.max(rows[i].h, r.h) * .35 && r.x > rows[i].x1 - 2 && r.x - rows[i].x1 < r.h * 2.4) { q = rows[i]; break; } if (q) { q.s += (r.x - q.x1 > r.h * .12 ? ' ' : '') + r.s; q.x1 = r.x + r.w; q.h = Math.max(q.h, r.h); } else rows.push({ x: r.x, x1: r.x + r.w, b: r.b, h: r.h, s: r.s }); }
  const tags = []; for (const q of rows) { const m = NUM.exec(q.s.trim()); if (!m || m[2] && !/^[A-Z(“"\d]/.test(m[2]) && !/^FIG/.test(q.s.trim())) continue; if (/^F[a-z]/.test(q.s.trim()) && rows.some(z => q.b - z.b > 2 && q.b - z.b < q.h * 1.8 && Math.abs(z.h - q.h) < .6 && Math.abs(z.x - q.x) < q.h * 3 && z.s.length > 24 && !/[.?!:;]['”"’)]?\s*$/.test(z.s.trim()))) continue; const more = rows.some(z => z !== q && z.b - q.b > 2 && z.b - q.b < q.h * 1.9 && Math.min(z.x1, q.x1) - Math.max(z.x, q.x) > 20 && z.s.length > 30); tags.push({ n: m[1].replace('–', '-'), box: [q.x, q.b - q.h * .85, q.x1, q.b + q.h * .3], alone: q.s.length < 60 && !more }); }
  const far = (g, b) => { const dx = Math.max(g[0] - b[2], b[0] - g[2], 0), dy = Math.max(g[1] - b[3], b[1] - g[3], 0); return dy + dx * 1.6; };
  F.forEach((g, i) => { let best = null; for (const t of tags) { const d = far(g, t.box); if (d < 70 && (!best || d < best.d)) best = { d, t }; } if (best) out[i] = best.t; });
  // a label that has a drawing of its own at its side leaves the drawing below to the label under that one
  F.forEach((g, i) => { const t = out[i]; if (!t || t.box[3] > g[1] + (g[3] - g[1]) * .2 || !F.some((q, k) => k !== i && far(q, t.box) < 70 && q[1] < t.box[1] - 20 && q[3] < g[1] + 20)) return;
    const u = tags.filter(u => u !== t && u.alone && u.box[0] < g[2] && u.box[2] > g[0] && u.box[1] > g[3] - 6 && u.box[1] - g[3] < 40 && !F.some((q, k) => k !== i && q[0] < u.box[2] && q[2] > u.box[0] && q[1] > g[3] - 4 && q[3] < u.box[1] + 6)).sort((a, b) => a.box[1] - b.box[1])[0]; if (u) out[i] = u; });
  // a label belongs to the drawing it stands under; one further down the page is the next figure's
  { const under = (i, t) => out[i] === t && F[i][3] <= t.box[1] + 6 && far(F[i], t.box) < 28; F.forEach((g, i) => { const t = out[i]; if (t && g[1] >= t.box[3] - 2 && far(g, t.box) > 12 && F.some((q, k) => k !== i && under(k, t) && (tags.some(q => q !== t && q.box[1] > g[1]) || [0, 1].some(e => Math.min(g[e + 2] - g[e], q[e + 2] - q[e]) < .6 * Math.max(g[e + 2] - g[e], q[e + 2] - q[e]))))) out[i] = null; }); }
  // a stack of drawings with the label under each: a label right under one drawing is not the next one's, when that has its own below it
  for (const i of F.map((_, i) => i).sort((a, b) => F[b][1] - F[a][1])) { const g = F[i], t = out[i], over = (q, b) => q[0] < b[2] + 30 && q[2] > b[0] - 30; if (!t || g[1] < t.box[3] - 2 || !F.some((q, k) => k !== i && over(q, t.box) && q[3] <= t.box[1] + 6 && t.box[1] - q[3] < 34)) continue;
    const u = tags.filter(u => u !== t && over(g, u.box) && u.box[1] > g[3] - 6 && u.box[1] - g[3] < 110 && !F.some((q, k) => k !== i && over(q, u.box) && q[1] > g[3] - 4 && q[3] < u.box[1] + 6)).sort((a, b) => a.box[1] - b.box[1])[0]; if (u && !out.includes(u)) out[i] = u; }
  // a label in the margin, its drawing across the column: the nearest free drawing on the same height, and the panels that stand in one row with it
  for (const t of tags) { if (out.includes(t) || !t.alone) continue; const y = t.box[3], row = F.map((g, i) => [Math.max(g[0] - t.box[2], t.box[0] - g[2], 0), i, g]).filter(q => !out[q[1]] && y > q[2][1] - 6 && y < q[2][3] + 34 && q[0] < 230 && !tags.some(u => u !== t && u.alone && Math.abs(u.box[0] - t.box[0]) < 30 && Math.abs(u.box[3] - q[2][3]) < Math.abs(y - q[2][3]))).sort((a, b) => a[0] - b[0]); if (!row.length) continue; out[row[0][1]] = t; let e = row[0][2]; for (const q of row.slice(1)) { const g = q[2], both = Math.min(g[3], e[3]) - Math.max(g[1], e[1]); if (g[0] - e[2] > 70 || g[0] < e[2] - 12 || both < Math.min(g[3] - g[1], e[3] - e[1]) * .55) continue; out[q[1]] = t; e = g; } }
  // a row of panels marked (a), (b) right above a named row marked (c), (d): one figure in two rows
  { const mark = g => rows.map(r => ({ r, m: /^\(([a-h])\)/.exec(r.s.trim()) })).filter(q => q.m && q.r.x > g[0] - 12 && q.r.x < g[2] && q.r.b > g[3] - 4 && q.r.b < g[3] + 32).map(q => q.m[1]).sort()[0];
    F.forEach((g, i) => { if (out[i]) return; const m = mark(g); if (!m) return; const j = F.findIndex((q, k) => out[k] && q[1] > g[3] && q[1] - g[3] < 75 && mark(q) > m); if (j >= 0) out[i] = out[j]; }); }
  // a second panel beside or under a named one
  const prose = F.map(g => rows.filter(r => r.x > g[0] - 4 && r.x1 < g[2] + 4 && r.b > g[1] && r.b < g[3] + 2).reduce((n, r) => n + (r.s.match(/[a-z]{3,}/g) || []).length, 0) > 11);   // a framed definition is no drawing
  for (let again = true; again;) { again = false; F.forEach((g, i) => { if (out[i] || prose[i]) return; const size = (a, b, p, q) => Math.min(a[q] - a[p], b[q] - b[p]) / Math.max(a[q] - a[p], b[q] - b[p]), beside = q => { const gap = Math.max(g[0] - q[2], q[0] - g[2]), both = Math.min(g[3], q[3]) - Math.max(g[1], q[1]); return gap > 0 && gap < 75 && both > .85 * Math.min(g[3] - g[1], q[3] - q[1]) && size(g, q, 1, 3) > .6 && size(g, q, 0, 2) > (gap < 34 ? .4 : .5); }, parted = (q, t) => Math.max(g[1] - q[3], q[1] - g[3]) > 0 && Math.min(g[2], q[2]) > Math.max(g[0], q[0]) && tags.some(u => Math.max(g[0] - u.box[2], u.box[0] - g[2], 0) < 400 && (u === t ? q[3] < g[1] && u.box[3] < g[1] + 6 && u.box[1] > q[3] - 6 : u.box[3] > Math.min(g[1], q[3]) - 4 && u.box[3] < g[3] + 34)), stacked = q => { const gap = Math.max(g[1] - q[3], q[1] - g[3]); return gap > 0 && gap < 48 && Math.min(g[2], q[2]) - Math.max(g[0], q[0]) > .85 * Math.min(g[2] - g[0], q[2] - q[0]) && size(g, q, 1, 3) > .6 && size(g, q, 0, 2) > .8; }; const both2 = (q, k) => F.some((z, m) => out[m] && out[m] !== out[k] && far(g, z) < far(g, q) + 12 && z[1] >= g[3] === q[1] >= g[3] && (z[0] > q[2] || z[2] < q[0]) && g[0] < Math.min(z[0], q[0]) + 6 && g[2] > Math.max(z[2], q[2]) - 6);   // a table over two figures is neither's
    const j = F.findIndex((q, k) => out[k] && !both2(q, k) && !parted(q, out[k]) && (far(g, q) < 33 || beside(q) || stacked(q))); if (j >= 0) { out[i] = out[j]; again = true; } }); }
  const room = G => [0, 1, 2, 3].map(k => +(k < 2 ? Math.min(...G.map(g => g[k])) : Math.max(...G.map(g => g[k]))).toFixed(1));
  return out.map((t, i) => { if (!t) return null; let G = F.filter((_, k) => out[k] === t), bare = room(G);
    // running text in the corner the panels leave free: each row of panels on its own
    if (G.length > 1 && rows.some(r => (r.s.match(/[A-Za-z]{2,}/g) || []).length > 5 && r.x > bare[0] - 4 && r.b > bare[1] + 4 && r.b < bare[3] - 4 && r.x < bare[2] && !G.some(g => r.x < g[2] && r.x1 > g[0] && r.b > g[1] - 2 && r.b < g[3] + 14))) { G = G.filter(g => Math.min(g[3], F[i][3]) - Math.max(g[1], F[i][1]) > 0); bare = room(G); } let w = bare; if (t.alone) { w = room([...G, t.box]); if (P.art && P.art.some(q => q[4] !== 'l' && q[4] !== 'img' && q[2] - q[0] > 12 && q[3] - q[1] > 12 && q[2] - q[0] < P.w * .6 && meet(q, w, 1) && !holds(w, q) && !meet(q, bare, 6)) || rows.some(r => { const z = [r.x, r.b - r.h * .8, r.x1, r.b + r.h * .25]; return meet(z, w, 1) && !meet(z, bare) && !meet(z, t.box) && (!holds(w, z) || (r.s.match(/[A-Za-z]{2,}/g) || []).length > 2 && !/^\([a-h]\)/.test(r.s.trim())); })) w = bare; } return { n: 'Figure ' + t.n, w }; });
}

/* a figure made of type alone (a truth table, a list of steps) with "Figure 1.5." under it: the rows over the label, up to the first white band or line of prose.
   It stays in the text as before; this only says where it stands, so that it can be shown when it is spoken of */
export function typed(P) {
  const L = [], out = []; for (const r of [...P.runs].filter(r => r.s.trim()).sort((a, b) => a.b - b.b)) { const q = L[L.length - 1]; q && r.b - q.b < 3.2 ? q.r.push(r) : L.push({ b: r.b, r: [r] }); }
  L.forEach((l, k) => {
    const R = l.r.sort((a, b) => a.x - b.x), T = []; for (const r of R) { const q = T[T.length - 1]; if (q && r.x - q.x1 < r.h * 1.6) { q.s += ' ' + r.s; q.x1 = r.x + r.w; } else T.push({ s: r.s, x: r.x, x1: r.x + r.w, h: r.h }); }
    if (T.some(t => !NUM.test(t.s.trim()))) return;
    T.forEach((t, j) => {
      const m = NUM.exec(t.s.trim()); if (t.s.length > 70 || m[2] && !/^[A-Z(“"]/.test(m[2])) return; const nx = L[k + 1]; if (nx && nx.b - l.b < t.h * 1.5 && nx.r.map(r => r.s).join(' ').length > 30) return;
      const a = j ? (T[j - 1].x1 + t.x) / 2 : -1e9, b = T[j + 1] ? (t.x1 + T[j + 1].x) / 2 : 1e9, box = [1e9, 1e9, -1e9, -1e9]; let at = l.b, n = 0; const top = L[0] && L[0].b < P.h * .09 && L[0].r.some(r => /^\s*\d{1,4}\s*$/.test(r.s)) ? 0 : -1;
      for (let i = k - 1; i > top; i--) { const q = L[i].r.filter(r => r.x + r.w / 2 > a && r.x + r.w / 2 < b), s = q.map(r => r.s).join(' '); if (!q.length) continue; if (at - L[i].b > t.h * (n ? 2.3 : 4) || (s.match(/[A-Za-z]{3,}/g) || []).length > 5 || q.some(r => NUM.test(r.s.trim()))) break; at = L[i].b; n++; for (const r of q) { box[0] = Math.min(box[0], r.x); box[1] = Math.min(box[1], r.b - r.h * .85); box[2] = Math.max(box[2], r.x + r.w); box[3] = Math.max(box[3], r.b + r.h * .3); } }
      if (n < 2) return; for (const f of P.rules || []) if (f.y > box[1] - 12 && f.y < l.b && f.x > a && f.x + f.w < b && f.w < P.w * .7) { box[0] = Math.min(box[0], f.x); box[2] = Math.max(box[2], f.x + f.w); box[1] = Math.min(box[1], f.y - 1); }
      const o = [0, 1, 2, 3].map(i => +box[i].toFixed(1)); if ((P.figs || []).some(g => g[0] < o[2] && g[2] > o[0] && g[1] < o[3] && g[3] > o[1])) return; out.push({ n: 'Figure ' + m[1].replace('–', '-'), b: o, w: [Math.min(o[0], t.x), o[1], Math.max(o[2], t.x1), l.b + t.h * .3].map(v => +v.toFixed(1)) });
    });
  }); return out;
}

/* a guessed box is kept only when it is clean: drawn pieces it cuts are taken in whole, running text and other labels at its edge are left out,
   and a box that still slices something, or holds prose, is dropped: no picture is better than a wrong one */
const prose = r => (r.s.match(/[A-Za-z]{2,}/g) || []).length > 5 && r.s.length > 34, spot = r => [r.x, r.b - r.h * .8, r.x + r.w, r.b + r.h * .25], meet = (a, b, e = 0) => a[0] < b[2] - e && a[2] > b[0] + e && a[1] < b[3] - e && a[3] > b[1] + e, holds = (a, b, e = 2) => b[0] >= a[0] - e && b[1] >= a[1] - e && b[2] <= a[2] + e && b[3] <= a[3] + e;
export function tidy(P, q) {
  const b = [...q.b], rows = [], runs = P.runs.filter(r => r.s.trim()); for (const r of [...runs].sort((x, y) => x.b - y.b || x.x - y.x)) { const z = rows.find(z => Math.abs(z.b - r.b) < 2.5 && r.x - z.x - z.w < r.h * .9 && r.x > z.x + z.w - 3); if (z) { z.s += ' ' + r.s; z.w = r.x + r.w - z.x; z.h = Math.max(z.h, r.h); } else rows.push({ x: r.x, b: r.b, w: r.w, h: r.h, s: r.s }); }
  const art = (P.art || []).filter(a => a[2] - a[0] < P.w * .7 && a[3] - a[1] < P.h * .6), bad = rows.filter(r => prose(r) || NUM.test(r.s.trim())).map(spot), tail = r => rows.some(q => prose(q) && r.b - q.b > 4 && r.b - q.b < q.h * 1.7 && Math.abs(q.h - r.h) < q.h * .25 && r.x - q.x > -4 && r.x - q.x < q.h * 14 && (r.s.match(/[A-Za-z]{2,}/g) || []).length > 1), own = rows.filter(r => !prose(r) && !NUM.test(r.s.trim()) && !tail(r)).map(spot); for (const r of rows) if (!prose(r) && !NUM.test(r.s.trim()) && tail(r)) bad.push(spot(r));
  for (let k = 0; k < 6; k++) { let ch = false; for (const a of [...art, ...own]) if (meet(a, b, 1) && !holds(b, a)) { for (const i of [0, 1]) b[i] = Math.min(b[i], a[i]); for (const i of [2, 3]) b[i] = Math.max(b[i], a[i]); ch = true; } if (!ch) break; }
  for (const r of rows) if (NUM.test(r.s.trim())) { const t = spot(r); let at = r.b; for (const z of rows) if (z.b > at + 2 && z.b - at < r.h * 1.9 && Math.min(z.x + z.w, r.x + Math.max(r.w, 120)) - Math.max(z.x, r.x) > 6 && Math.abs(z.x - r.x) < 60 && /[a-z]{2,}|=/.test(z.s)) { t[3] = z.b + z.h * .3; t[2] = Math.max(t[2], z.x + z.w); at = z.b; bad.push(t); } }
  for (const t of bad) { if (!meet(t, b)) continue; const H = b[3] - b[1], W = b[2] - b[0]; if (t[3] - b[1] < H * .3) b[1] = t[3] + 1; else if (b[3] - t[1] < H * .2) b[3] = t[1] - 1; else if (t[2] - b[0] < W * .2) b[0] = t[2] + 1; else if (b[2] - t[0] < W * .2) b[2] = t[0] - 1; else return null; }
  (P.figs || []).forEach((g, i) => { const n = P.names && P.names[i]; if (!n || n.n === q.n || !meet(g, b, 2) || g[1] > b[3] - 8) return; const lab = rows.find(r => { const m = NUM.exec(r.s.trim()); return m && 'Figure ' + m[1].replace('–', '-') === q.n; }); if (lab && lab.x > g[2] - 4) b[0] = Math.max(b[0], g[2] + 3); else if (lab && lab.x + lab.w < g[0] + 4) b[2] = Math.min(b[2], g[0] - 3); });
  // a drawing beside its label, and past a white channel only words and sums of the text column: those stay out
  { const lab = rows.find(r => { const m = NUM.exec(r.s.trim()); return m && 'Figure ' + m[1].replace('–', '-') === q.n && r.b > b[1] && r.b < b[3] + 40; }), In = [...art, ...rows.map(spot)].filter(a => meet(a, b)).sort((x, y) => x[0] - y[0]), ink = (a, c) => (P.art || []).some(z => (z[4] === 'v' || z[4] === 'img') && meet(z, b) && z[0] >= a - 1 && z[2] <= c + 1); if (lab && In.length) { let e = In[0][2]; for (const a of In) { if (a[0] - e > 14) { const L = ink(b[0], e), R = ink(a[0], b[2]), left = lab.x + lab.w <= e + 6; if (left && L && !R) { b[2] = e + 1; break; } if (!left && lab.x > e && R && !L) { b[0] = a[0] - 1; break; } } e = Math.max(e, a[2]); } } }
  if (b[2] - b[0] < 24 || b[3] - b[1] < 24 || [...art, ...own].some(a => meet(a, b, 2.5) && !holds(b, a, 3))) return null; const f = v => +v.toFixed(1), tag = rows.map(r => [r, NUM.exec(r.s.trim())]).filter(z => z[1] && 'Figure ' + z[1][1].replace('–', '-') === q.n && z[0].b > b[1]).map(z => spot(z[0])).sort((x, y) => Math.abs(x[1] - b[3]) - Math.abs(y[1] - b[3]))[0];
  // the words of the caption under a label in the margin come with it
  if (tag && (tag[2] < b[0] + 4 || tag[0] > b[2] - 4)) { const t0 = [...tag]; let at = tag[3], h = tag[3] - tag[1], n = 0; for (const r of [...rows].sort((x, y) => x.b - y.b)) { const z = spot(r); if (z[1] < at - 3 || z[1] - at > h * .9 || !(z[0] < tag[2] && z[2] > tag[0]) || meet(z, b, 1) || prose(r) && r.w > P.w * .3) continue; tag[0] = Math.min(tag[0], z[0]); tag[2] = Math.max(tag[2], z[2]); tag[3] = z[3]; at = z[3]; if (++n > 5) { tag.splice(0, 4, ...t0); break; } } }
  const w = tag && tag[1] - b[3] < 40 ? [Math.min(b[0], tag[0]), b[1], Math.max(b[2], tag[2]), Math.max(b[3], tag[3])] : b, clean = !rows.some(r => { const z = spot(r); return meet(z, w, 1) && !holds(w, z) || prose(r) && meet(z, w) && !(tag && z[1] === tag[1]); }); return { ...q, b: b.map(f), w: (clean ? w : b).map(f) };
}

/* labels still without a drawing (thin line work, or lines the file hides): what stands over the label, up to the first line of prose, is the figure.
   A label in the margin looks only at the margin */
export function loose(P, had) {
  const runs = P.runs.filter(r => r.s.trim()), tags = runs.filter(r => { const m = NUM.exec(r.s.trim()); return m && !m[2] && !had.has(m[1].replace('–', '-')) && !runs.some(q => q !== r && Math.abs(q.b - r.b) < 2 && (Math.abs(q.x + q.w - r.x) < r.h * .8 || Math.abs(r.x + r.w - q.x) < r.h * .4) && q.s.trim().length > 12); }), out = []; if (!tags.length) return out;
  const wide = runs.filter(r => r.w > P.w * .36 && (r.s.match(/[A-Za-z]{2,}/g) || []).length > 5), tot = {}; for (const r of wide) { const k = Math.round(r.x / 4) * 4; tot[k] = (tot[k] || 0) + 1; } const M = +(Object.entries(tot).sort((a, b) => b[1] - a[1])[0] || [0])[0], right = Math.max(P.w * .6, ...wide.map(r => r.x + r.w));
  const items = [...runs.map(r => ({ x0: r.x, x1: r.x + r.w, y0: r.b - r.h * .85, y1: r.b + r.h * .25, r })), ...(P.art || []).filter(a => a[2] - a[0] < P.w * .7).map(a => ({ x0: a[0], x1: a[2], y0: a[1], y1: a[3] }))].sort((a, b) => b.y1 - a.y1);
  const size = (wide.map(r => r.h).sort((a, b) => a - b)[wide.length >> 1] || 0);
  for (const t of tags) {
    const margin = t.x + t.w < M - 4, mates = tags.concat(runs.filter(r => NUM.test(r.s.trim()))).filter(q => q !== t && Math.abs(q.b - t.b) < 3), a = Math.max(-1, ...mates.filter(q => q.x < t.x).map(q => (q.x + q.w + t.x) / 2)), b = Math.min(margin ? M - 3 : P.w, ...mates.filter(q => q.x > t.x).map(q => (t.x + t.w + q.x) / 2));
    const box = [1e9, 1e9, -1e9, -1e9]; let top = t.b - t.h * .8, art = 0, n = 0; for (const q of items) { const c = (q.x0 + q.x1) / 2; if (q.y1 > t.b - t.h * .5 || q.r === t || c < a || c > b || q.x1 > b + 30) continue; if (q.r && size && q.r.h > size * 1.15 && /[A-Za-z]{3,}|^\s*\d+\.\d+\s*$/.test(q.r.s)) break;   /* a heading */ if (top - q.y1 > (margin ? 34 : 90) || q.y0 < P.h * .07 && q.r) break; if (q.r && (NUM.test(q.r.s.trim()) || (q.r.s.match(/[A-Za-z]{2,}/g) || []).length > (margin ? 3 : 5))) break; top = Math.min(top, q.y0); n++; if (!q.r) art++; box[0] = Math.min(box[0], q.x0); box[1] = Math.min(box[1], q.y0); box[2] = Math.max(box[2], q.x1); box[3] = Math.max(box[3], q.y1); }
    if (n < 2 || box[3] - box[1] < 24 || box[2] - box[0] < 24 || box[3] - box[1] > P.h * .6) continue; if (!art && !margin) { box[0] = Math.min(box[0], M || box[0]); box[2] = Math.max(box[2], right); } const pad = art ? 2 : 8, o = [Math.max(0, box[0] - pad), Math.max(0, box[1] - pad), Math.min(P.w, box[2] + pad), Math.min(box[3] + pad, t.b - t.h * .8)].map(v => +v.toFixed(1));
    out.push({ n: 'Figure ' + NUM.exec(t.s.trim())[1].replace('–', '-'), b: o, w: [Math.min(o[0], t.x), o[1], Math.max(o[2], t.x + t.w), t.b + t.h * .3].map(v => +v.toFixed(1)) });
  } return out;
}

/* one run may hold two far letters ("n   x") with a comma of another run between them: cut it at the space */
function apart(R) { const out = []; for (const r of R) { const m = r.s.length < 40 && /^(.*\S)\s+(\S+\s*)$/.exec(r.s), z = m && R.find(q => q !== r && Math.abs(q.b - r.b) < r.h * .1 && q.x > r.x + r.h * .15 && q.x + q.w < r.x + r.w - r.h * .1 && /^[,;:.=+−]/.test(q.s.trim()) && q.s.trim().length < 3); if (!z || z.x + z.w > r.x + r.w - m[2].trim().length * r.h * .2) { out.push(r); continue; } const x2 = Math.max(z.x + z.w + .5, r.x + r.w - m[2].trim().length * r.h * .47); out.push(...apart([{ ...r, s: m[1], w: Math.max(1, z.x - r.x) }, ...R.filter(q => q === z)]).filter(q => q !== z), { ...r, s: m[2], x: x2, w: r.x + r.w - x2, math: r.math || r.ital && m[2].trim().length <= 2 }); } return out; }

/* runs → line pieces (a wide gap starts a new piece, so two columns never join) */
export function linesOf(P) {
  const tot = {}; for (const r of P.runs) { const k = Math.round(r.h * 2) / 2; tot[k] = (tot[k] || 0) + r.s.length; } const M = +(Object.entries(tot).sort((a, b) => b[1] - a[1])[0] || [10])[0];
  P.figs = P.art ? figures(P, M) : []; const inFig = r => P.figs.some(g => r.x + r.w / 2 > g[0] - 1 && r.x + r.w / 2 < g[2] + 1 && r.b - r.h * .3 > g[1] - 1 && r.b - r.h * .3 < g[3] + 1);
  let R = apart(P.runs).filter(r => !inFig(r)); if (P.rules && P.rules.length < 900) R = reduce(R, P.rules.filter(l => !P.figs.some(g => l.x > g[0] - 2 && l.x + l.w < g[2] + 2 && l.y > g[1] && l.y < g[3])), M);
  // full-size pieces make the rows; small raised or lowered ones then join the row they touch
  const rows = [], big = [], small = []; for (const r of R) { const mate = R.some(q => q !== r && q.h > r.h * 1.15 && q.h < r.h * 2.4 && Math.abs(q.b - r.b) < q.h * (q.tall && /∫/.test(q.s) ? .95 : .75) && q.x < r.x + r.w + q.h * .5 && q.x + q.w > r.x - q.h * .5); (mate && (r.s.trim().length < 26 || r.made) ? small : big).push(r); }
  // the rest of a long power: small pieces that go on from a raised or lowered one
  for (let i = 0; i < small.length; i++) { const r = small[i]; if (r.made || /[A-Za-z]{4}/.test(r.s)) continue; for (let j = big.length - 1; j >= 0; j--) { const q = big[j]; if (Math.abs(q.h - r.h) < .3 && Math.abs(q.b - r.b) < r.h * .12 && q.x > r.x && (q.x - r.x - r.w < r.h * .5 || q.x - r.x - r.w < r.h * 1.4 && /^[)\]|,]/.test(q.s) && small.some(z => z !== r && z.h < r.h * .87 && z.x > r.x + r.w - 1 && z.x + z.w < q.x + 1 && Math.abs(z.b - r.b) < r.h * .8)) && q.x - r.x - r.w > -r.h * .3 && q.s.trim().length < 12 && !/[A-Za-z]{4}/.test(q.s)) { q.tail = r.tail || r; big.splice(j, 1); small.push(q); } } }
  for (const r of big.sort((a, b) => (a.tall && !a.made ? 1 : 0) - (b.tall && !b.made ? 1 : 0) || a.b - b.b || a.x - b.x)) { let best = null; for (let i = rows.length - 1; i >= 0 && (r.tall || i > rows.length - 16); i--) { const d = Math.abs(rows[i].b - r.b); if (d < Math.min(rows[i].h, r.h) * (r.tall && !r.made && rows[i].runs.some(z => z.x < r.x + r.w + r.h && z.x + z.w > r.x - r.h) ? .62 : .32) && (!best || d < best.d)) best = { q: rows[i], d }; } if (best) { best.q.runs.push(r); if (r.h > best.q.h) best.q.h = r.h; } else rows.push({ b: r.b, h: r.h, runs: [r] }); }
  // a piece that goes on from another one waits until that one has its row (a Greek letter set a hair larger would else come first and stand alone)
  const late = small.sort((a, b) => b.h - a.h); for (let i = 0, n = late.length * 12; i < late.length && n > 0; n--) { const r = late[i]; if (r.tail && late.indexOf(r.tail, i + 1) > 0) { late.splice(i, 1); late.splice(late.indexOf(r.tail) + 1, 0, r); } else i++; }
  for (const r of late) { let best = null; for (const q of rows) { const d = Math.abs(q.b - r.b); if (d > q.h * .8) continue; const near = Math.min(...q.runs.map(z => Math.max(z.x - r.x - r.w, r.x - z.x - z.w, 0))); const v = d + near * .8; if (near < q.h * 1.2 && (!best || v < best.v)) best = { q, v }; } if (r.tail) { const q = rows.find(z => z.runs.includes(r.tail)); if (q) best = { q }; } if (best) best.q.runs.push(r); else rows.push({ b: r.b, h: r.h, runs: [r] }); }
  const out = [];
  for (const q of rows) {
    q.runs.sort((a, b) => a.x - b.x); let cur = null; const thin = q.runs.length > 6 && q.runs.filter(r => r.s.trim().length <= 1).length > q.runs.length * .7;
    for (const r of q.runs) { const gap = cur ? r.x - cur.x1 : 0, z = cur && cur.runs[cur.runs.length - 1]; const eqy = cur && (r.math || cur.math) && !(/[A-Za-z]{4}/.test(cur.txt) && gap > q.h * 3.2); if (!cur || gap > Math.max(Math.min(r.h, z.h) * 1.55, 13) && /[A-Za-z]{3}/.test(r.s) && /[A-Za-z]{3}/.test(z.s) && !r.made && !z.made || gap > Math.max(q.h * (thin ? 2.4 : 1.55), 13) && !(eqy && gap < q.h * (/[A-Za-z]{3}/.test(cur.txt) ? 3 : 4.6))) { cur = { b: q.b, h: q.h, x: r.x, x1: r.x + r.w, runs: [r], math: r.math, txt: r.s }; out.push(cur); } else { cur.runs.push(r); cur.x1 = Math.max(cur.x1, r.x + r.w); cur.math = r.math; cur.txt += r.s; } }
  }
  for (const l of out) {
    const t = rowOf(l.runs); l.s = t.s.replace(/\s+$/, ''); l.map = t.map; l.b = t.B; l.size = t.S; l.tex = t.tex; const tp = Math.min(...l.runs.map(r => r.top !== undefined && r.made ? r.top : 1e9)), bt = Math.max(...l.runs.map(r => r.bot !== undefined && r.made ? r.bot : -1e9)); l.y = Math.min(l.b - l.size * .8, tp); l.y1 = Math.max(l.b + l.size * .24, bt); l.w = l.x1 - l.x; let bold = 0, fam = {}; for (const r of l.runs) { const n = r.s.replace(/\s/g, '').length; if (r.bold) bold += n; fam[r.fam] = (fam[r.fam] || 0) + n; } l.n = t.chars; l.bold = bold > t.chars * .7; l.fam = Object.entries(fam).sort((a, b) => b[1] - a[1])[0][0];
    const s = l.s, sym = (s.match(/[=+<>≤≥≠±×÷∫∑∏√∞∂∇→∈∉⊂⊆∪∩∀∃¬∧∨⇒⇔^|{}[\]\/−]|\(cid|[\ue000-\uf8ff]/g) || []).length, words = (s.match(/[A-Za-z]{3,}/g) || []).filter(w => !/^(sin|cos|tan|cot|sec|csc|lim|log|max|min|det|sqrt|cbrt|arcsin|arccos|arctan|sinh|cosh|tanh)$/.test(w)).length; l.math = t.chars ? (t.maths + sym * 1.5) / t.chars : 0; l.words = words; l.built = l.runs.some(r => r.made && !r.bar); delete l.runs;
  }
  return out.filter(l => l.s.trim());
}

/* does this page's text make sense, or are its letters scrambled in the file? */
/* letter soup: the share of a text that is long words mixing cases and odd signs, as a font with lost names gives */
export function soup(t) {
  let bad = 0, all = 0; for (const w of t.split(/\s+/)) { const n = w.length; all += n; if (n < 5 || /www|http|\.(?:com|org|edu|net)|@\w+\./.test(w) || /=/.test(w) && !/[A-Za-z]{4}|[%&\\`#@!?;:$~"]/.test(w) && w.split('{').length === w.split('}').length) continue;
    const flip = (w.match(/[a-z](?=[A-Z])/g) || []).length, odd = (w.match(/[%&\\`#@!?;:$~"{}<>*\u00a1-\u00af\u00b2-\u00b6\u00b8-\u00d6\u00d8-\u00de](?=[A-Za-z\d%&\\`#@!?;:$~"{}<>*\u00a1-\u00af])/g) || []).length;
    if (flip >= 3 || odd >= 3 || flip >= 1 && odd >= 1 && flip + odd >= 3 || flip >= 2 && n < 14 && /[a-z][A-Z]{2,}[a-z]/.test(w)) bad += n; }
  return all ? bad / all : 0;
}
/* maths and words from text recognition that came out wrong: read aloud they are noise. eq: a displayed formula, held to a strict form */
const FN = /^(?:sin|cos|tan|log|ln|exp|det|rank|dim|lim|max|min|sqrt|trace|if|and|or|for|then|is|when|so|gives|with)$/;
export function lost(t, eq) {
  if (/[\u00a1-\u00af\u00e6\\~`@#$]|\^\([—–=+\-−<>≤≥\s]+\)|_\([^)]*[a-z]{4,}[^)]*\)/.test(t.replace(/\$(?=\d)/g, '').replace(/\S+@\S+|\S*MATLAB\S*/g, ''))) return true;
  const W = t.split(/\s+/).filter(Boolean); const turn = w => (w.match(/[A-Za-z](?=\d)|\d(?=[A-Za-z])/g) || []).length;
  if (W.some(w => /^[%&*{}|]+,?$/.test(w) || /^[^\s=(^_]{4,}$/.test(w) && turn(w) >= 3 || /^(?=.*I.*I)[A-Z]{5,}$/.test(w))) return true;
  if (!/[\p{L}\d]/u.test(t) || /(?:^|\s)[—–](?:\s|$)/.test(t) && !/[a-z]{3,}["”’)]?\s[—–]\s["“‘(]?[A-Za-z]?[a-z]{2,}/.test(t)) return true; if (!eq) { const all = W.join('').length, good = W.filter(w => /^[("“‘]*(?:[A-Za-z]?[a-z]+(?:[-’'—][A-Za-z]+)*|[A-Z]{2,}|[aAI])[)”"’.,;:?!]*$/.test(w) && (w.length < 4 || /[aeiouy]/i.test(w))).join('').length; return W.length > 2 && good < all * .5 || /[=+<>]$/.test(t); }
  if (!/[=<>≤≥]/.test(t) || /^[=<>≤≥]|[=<>≤≥+\-−—(,]\s*$/.test(t) || /[^\w\s=+\-−()·.,\/^<>≤≥[\]θλπ²³]/.test(t)) return true;
  let d = 0; for (const c of t) { if ('(['.includes(c)) d++; if (')]'.includes(c) && --d < 0) return true; } if (d) return true;
  return (t.match(/[A-Za-z\d.]+/g) || []).some(w => !/^(?:\d+(?:\.\d+)?|\d*[a-z]|\d*[A-Z]{1,3}[a-z]?|[a-z]\d)\.?$/.test(w) && !FN.test(w));
}
export function readable(P) { const t = P.lines.map(l => l.s).join(' '), n = t.replace(/\s/g, '').length; if (n < 120) return P.art && P.art.some(a => a[4] === 'img' && (a[2] - a[0]) * (a[3] - a[1]) > P.w * P.h * .5) ? 'scan' : 'ok'; const W = t.split(/\s+/).filter(w => w.length > 3), good = W.filter(w => /^["“‘(\[]*[A-Za-zÀ-ɏ]+(?:[-’'—–][A-Za-zÀ-ɏ]+)*["”’)\].,;:?!]*$/.test(w) && /[aeiouyàéèêíóöüáAEIOU]/.test(w) && !/[a-z][A-Z]{2}|[A-Z]{2}[a-z]{2}/.test(w)).length; if (n > 120 && P.lines.reduce((a, l) => a + (soup(l.s) > .3 ? l.s.length : 0), 0) > n * .15) return 'scrambled'; const odd = W.filter(w => /[A-Za-z][<>_\]\[%&*\\^`#@!?;:\d][A-Za-z]/.test(w)).length; return W.length > 12 && good < W.length * .3 && odd > W.length * .2 ? 'scrambled' : 'ok'; }

/* reading order: cut the page along empty gutters and gaps, again and again */
export function order(L) {
  if (L.length < 2) return [L]; const x0 = Math.min(...L.map(l => l.x)), x1 = Math.max(...L.map(l => l.x1)), W = x1 - x0, hs = med(L.map(l => l.size));
  const cutY = () => { const A = [...L].sort((a, b) => a.y - b.y); let end = -1e9, best = null; A.forEach((l, i) => { if (i) { const g = l.y - end; if (g > hs * .55 && (!best || g > best.g)) best = { g, i }; } end = Math.max(end, l.y1); }); return best && { g: best.g, a: A.slice(0, best.i), b: A.slice(best.i) }; };
  const cutX = () => { const A = [...L].sort((a, b) => a.x - b.x); let end = -1e9, best = null; A.forEach((l, i) => { if (i) { const g = l.x - end; if (g > Math.max(7, hs * .7) && (!best || g > best.g)) best = { g, i }; } end = Math.max(end, l.x1); }); if (!best) return null; const a = A.slice(0, best.i), b = A.slice(best.i), span = q => Math.max(...q.map(l => l.y1)) - Math.min(...q.map(l => l.y)); const both = Math.min(span(a), span(b)); return both > hs * 2.4 && a.length > 1 && b.length > 1 ? { g: best.g, a, b } : null; };
  const X = cutX(); if (X) return [...order(X.a), ...order(X.b)];
  const Y = cutY(); if (Y && Y.g > hs * .55) { const A = order(Y.a), B = order(Y.b); return [...A, ...B]; }
  void W; return [[...L].sort((a, b) => (Math.abs(a.b - b.b) < Math.min(a.h, b.h) * .5 ? a.x - b.x : a.b - b.b))];
}

const bare = s => s.toLowerCase().replace(/\d+|\b[ivxlc]+\b/g, '#').replace(/[^a-z#]+/g, ' ').trim();
/* what the whole book looks like: body size, line spacing, running heads */
export function survey(pages) {
  const size = new Map(), top = new Map(), fam = new Map(), vocab = new Set();
  pages.forEach((P, i) => { for (const l of P.lines) { const k = Math.round(l.size * 2) / 2; size.set(k, (size.get(k) || 0) + l.n); fam.set(l.fam, (fam.get(l.fam) || 0) + l.n); const ws = l.s.toLowerCase().match(/[a-z]+(?:-[a-z]+)*-?/g) || []; ws.forEach((w, j) => { if (!w.endsWith('-') && j) vocab.add(w); }); if (l.y < P.h * .11 || l.y1 > P.h * .9) { const b = bare(l.s) + (l.y < P.h / 2 ? '^' : '_'); (top.get(b) || top.set(b, new Set()).get(b)).add(i); } } });
  const body = [...size].sort((a, b) => b[1] - a[1])[0]; const heads = new Set([...top].filter(([k, v]) => v.size >= Math.max(3, Math.min(6, pages.length * .02)) || /^#[\^_]$/.test(k)).map(z => z[0])); return { vocab, body: body ? body[0] : 10, fam: ([...fam].sort((a, b) => b[1] - a[1])[0] || [''])[0], heads };
}
const CAP = /^(?:FIGURE|Figure|FIG\.?|Fig\.?|TABLE|Table|Diagram|DIAGRAM|Plate|PLATE|Exhibit|EXHIBIT|Chart|Map|Box|BOX)\s*[A-Z]?\d+(?:[.\-–]\d+)*(?=\s*$|\s*[.:—–|]|\s+[A-Z(“]|\s{2,})/, LIST = /^(?:[•■▪●–—*]|[*†;]?\s?\(?\d{1,3}[.)]|\(?[a-z][.)])\s*/;

/* grown until no line of the page is half in and half out */
function cut(x0, y0, x1, y1, lines) {
  for (let again = true; again;) { again = false; for (const l of lines) { if (l.x1 <= x0 || l.x >= x1) continue; const mid = (l.y + l.y1) / 2; if (mid <= y0 || mid >= y1) continue; if (l.x < x0 || l.x1 > x1 || l.y < y0 || l.y1 > y1) { x0 = Math.min(x0, l.x); x1 = Math.max(x1, l.x1); y0 = Math.min(y0, l.y); y1 = Math.max(y1, l.y1); again = true; } } }
  return { x: +x0.toFixed(1), y: +y0.toFixed(1), w: +(x1 - x0).toFixed(1), h: +(y1 - y0).toFixed(1) };
}
export class Weaver {   // pages in, sentences out; a sentence may run on to the next page
  constructor(info, o = {}) { this.I = info; this.o = o; this.S = []; this.carry = null; this.open = null; this.joined = 0; this.first = []; this.heads = []; this.figs = []; this.boxes = []; }
  page(P, no) {
    const { body, heads } = this.I; this.first[no] = this.S.length;
    const L = P.lines.filter(l => { const edge = l.y < P.h * .11 || l.y1 > P.h * .9; return !(edge && (heads.has(bare(l.s) + (l.y < P.h / 2 ? '^' : '_')) || /^\d{1,4}$|^[ivxlc]{1,6}$|^(?:\d{1,4}|[ivxlc]{1,7})\s*\|\s*\S|\S\s*\|\s*(?:\d{1,4}|[ivxlc]{1,7})$/.test(l.s.trim())) && l.size < body * 1.5); });
    const T = this.tables(L); const blocks = order(L.filter(l => !l.tab).concat(T.map(t => t.line))), paras = [];
    for (const B of blocks) {
      if (B.some(l => l.grid)) { const Q = []; for (const l of B) (l.grid || !Q.length || Q[Q.length - 1][0].grid ? (Q.push([]), Q[Q.length - 1]) : Q[Q.length - 1]).push(l); if (Q.length > 1) { blocks.splice(blocks.indexOf(B) + 1, 0, ...Q); continue; } paras.push({ k: 'tab', lines: B }); continue; }
      let cur = null, prev = null; const left = med(B.map(l => l.x)), right = Math.max(...B.map(l => l.x1)), lead = med(B.slice(1).map((l, i) => l.b - B[i].b).filter(d => d > 0)) || body * 1.3;
      for (const l of B) {
        let kind = this.kind(l, B, prev, P); const same = prev && Math.abs(l.b - prev.b) < l.h * .5;
        if (kind === 'eq' && cur && cur.k === 'p' && prev && l.b - prev.b < lead * 1.2 && (same || Math.abs(l.x - left) < 4) && !/[.:;!?]$/.test(prev.s)) kind = 'p'; if (kind === 'eq' && cur && cur.k === 'p' && prev && l.b - prev.b < lead * 1.2 && !/[.:;!?]$/.test(prev.s) && l.x - left < body * 3.5 && /^(?:that|then|if|and|so|is|are|of|to|with|where|for|we)\s+[a-z]/.test(l.s)) kind = 'p'; if (kind === 'h' && cur && cur.k === 'p' && prev && l.b - prev.b < lead * 1.2 && !/[.:!?]$/.test(prev.s) && l.size < body * 1.18) kind = 'p';
        const br = !cur || (!same && (kind !== cur.k || kind === 'eq' && false || Math.abs(l.size - prev.size) > Math.max(1, body * .12) && kind !== 'eq' || l.b - prev.b > lead * 1.45 || (kind === 'p' && l.x - left > body * .8 && prev.x - left < body * .8 && prev.x1 > right - body * 6 && l.x - left < body * 4) || l.fam !== prev.fam && kind === 'h' || LIST.test(l.s) && l.x <= left + body * 3 && /^(?:[•■▪●]|[*†;]?\s?\(?\d{1,3}[.)]\s|\([a-z]\))/.test(l.s) || (l.bold !== prev.bold && kind === 'p' && /[.?!:]$/.test(prev.s) && l.bold)));
        if (br) { cur = { k: kind, lines: [] }; paras.push(cur); } else if (cur.k === 'x' && kind !== 'x') cur.k = kind; cur.lines.push(l); l.kd = kind; prev = l;   // a stray small piece first on a row must not silence the row
      }
    }
    this.merge(paras); const at0 = this.S.length; for (const p of paras) { const n = this.S.length; this.para(p, no, P); if (p.k === 'x' || this.S.length === n && p.k !== 'p') continue;
      this.box(no, p.k, p.lines, L, n); if (p.k !== 'eq') { let e = []; for (const l of p.lines.concat({})) if (l.kd === 'eq') e.push(l); else if (e.length) { this.box(no, 'eq', e, L, n); e = []; } } }
    for (const g of P.figs || []) this.boxes.push({ p: no, k: 'fig', ...cut(g[0], g[1], g[2], g[3], L) });
    for (const [gi, g] of (P.figs || []).entries()) { let best = null; for (let i = at0; i < this.S.length; i++) { const c = this.S[i]; if (c.k !== 'cap' || i && this.S[i - 1].k === 'cap' && !CAP.test(c.t)) continue; const r = c.r[0], dx = Math.max(g[0] - r[1] - r[3], r[1] - g[2], 0), dy = Math.max(g[1] - r[2] - r[4], r[2] - g[3], 0), d = dx + dy; if (d < 90 && (!best || d < best.d)) best = { d, i }; } this.figs.push({ p: no, b: g.map(v => +v.toFixed(1)), ...(best ? { c: best.i, n: (CAP.exec(this.S[best.i].t) || [""])[0] } : {}) , ...((P.names || [])[gi] || {}) }); } for (const t of P.typed || []) this.figs.push({ p: no, ...t, type: 1 });
  }
  // one paragraph, table, caption or equation as a rectangle on its page, for showing it cut out of the page
  box(no, k, lines, all, i) { const b = cut(Math.min(...lines.map(l => l.x)), Math.min(...lines.map(l => l.y)), Math.max(...lines.map(l => l.x1)), Math.max(...lines.map(l => l.y1)), all); this.boxes.push({ p: no, k, ...b, i }); }
  kind(l, B, prev, P) {
    const { body, fam } = this.I, t = l.s.trim(); if (CAP.test(t) && !(prev && /^[FTD][a-z]/.test(t) && !l.bold && Math.abs(l.size - prev.size) < .6 && l.b - prev.b > 0 && l.b - prev.b < l.size * 1.8 && Math.abs(l.x - prev.x) < l.size * 3 && !/[.?!:;]['”"’)]?\s*$/.test(prev.s.trim()) && !CAP.test(prev.s.trim()))) return 'cap'; const low = P && l.y > P.h * .7, plain = !LIST.test(t) && !/[.;,=]$/.test(t);
    if (l.words && l.math < .4 && t.length < 140 && (l.size > body * 1.18 && l.size < body * 5 || l.size >= body * .98 && t.length < 80 && plain && (l.bold || l.fam !== fam && fam && t.length > 3 && /^[A-Z0-9]/.test(t)))) return 'h';
    const W = (t.match(/[A-Za-z]{3,}/g) || []).filter(w => !/^(?:and|for|then|when|where|all|otherwise|sin|cos|tan|cot|sec|csc|lim|log|max|min|det|sqrt|cbrt|arcsin|arccos|arctan|sinh|cosh|tanh)$/.test(w)).length; if (!/^(?:EXAMPLE|SOLUTION|Example|Solution|Find|Then|Thus|Hence|Let|Suppose|Since|So|But|Another|Prove|Show)\b/.test(t) && (l.built && W < 2 || W < 1 && l.math > .12 || W <= 1 && l.math > .34)) return 'eq'; if (l.size < body * .86 && low) return 'fn'; if (l.words < 1 && t.length < 24) return 'x'; return 'p';
  }
  tables(L) {
    const rows = []; for (const l of L.filter(l => l.s.length < 46).sort((a, b) => a.b - b.b)) { const q = rows[rows.length - 1]; if (q && Math.abs(q.b - l.b) < l.size * .35) q.L.push(l); else rows.push({ b: l.b, L: [l] }); }
    const out = [], ok = q => q.L.length >= 2 && q.L.every(l => l.s.length < 46 && !/^\(?[a-z\d]{1,3}[.)]\s/.test(l.s)); let i = 0;
    while (i < rows.length) { if (!ok(rows[i])) { i++; continue; } let j = i, G = [rows[i]]; while (j + 1 < rows.length && rows[j + 1].b - rows[j].b < rows[j].L[0].size * 2.9 && (ok(rows[j + 1]) || j + 2 < rows.length && ok(rows[j + 2]) && rows[j + 1].L.length === 1 && rows[j + 1].L[0].s.length < 46)) { j++; if (ok(rows[j])) G.push(rows[j]); }
      const n = med(G.map(q => q.L.length)), same = G.filter(q => q.L.length === n), all = same.flatMap(q => q.L.slice(1)), num = all.filter(l => /^[−–\-+$€£(]?\s?[\d.,]+\s*[%)]?$|^[−\-±]?[\d.]+$|^[TF✓×–—-]$/.test(l.s.trim())).length; const X = [...same[0].L].sort((a, b) => a.x - b.x); const line = same.length >= 3 && X.every((c, k) => same.filter(q => { const l = [...q.L].sort((a, b) => a.x - b.x)[k]; return Math.abs(l.x - c.x) < 14 || Math.abs((l.x + l.x1) / 2 - (c.x + c.x1) / 2) < 14 || Math.abs(l.x1 - c.x1) < 14; }).length >= same.length * .7);
      if (line && num >= all.length * .5) { const up = rows[i - 1]; if (up && up.L.length >= 2 && rows[i].b - up.b < rows[i].L[0].size * 4.2 && up.L.every(l => !l.tab)) i--; const fits = l => X.some(c => Math.abs(l.x - c.x) < 24 || Math.abs((l.x + l.x1) / 2 - (c.x + c.x1) / 2) < 24 || Math.abs(l.x1 - c.x1) < 24); const A = rows.slice(i, j + 1).flatMap(q => q.L).filter(fits), x = Math.min(...A.map(l => l.x)), x1 = Math.max(...A.map(l => l.x1)), y = Math.min(...A.map(l => l.y)), y1 = Math.max(...A.map(l => l.y1)); A.forEach(l => l.tab = 1); const cols = X.map(l => (l.x + l.x1) / 2), hd = this.colheads(L, { x, x1, y, z: rows[i].L[0].size }, cols); out.push({ line: { ...A[0], x, x1, y: hd ? hd.y : y, y1, b: y1, w: x1 - x, grid: (hd ? [hd.r] : []).concat(rows.slice(i, j + 1).map(q => { const r = cols.map(() => ''); for (const l of q.L.filter(fits)) { let k = 0; cols.forEach((c, z) => { if (Math.abs((l.x + l.x1) / 2 - c) < Math.abs((l.x + l.x1) / 2 - cols[k])) k = z; }); r[k] += (r[k] ? ' ' : '') + l.s.trim(); } return r; }).filter(r => r.some(Boolean))), tab: 0 } }); }
      i = j + 1; }
    return out;
  }
  // the names over the columns, often formulas and often run together as one line: short lines right above the numbers
  colheads(L, T, cols) {
    const r = cols.map(() => ''), got = []; let y = T.y;
    for (const l of L.filter(l => !l.tab && l.y1 < T.y + 3 && l.x > T.x - 30 && l.x1 < T.x1 + 40).sort((a, b) => b.y1 - a.y1)) { if (y - l.y1 > T.z * 2) break; if (l.s.length > 60 || CAP.test(l.s) || LIST.test(l.s) || /[.:;,]$/.test(l.s.trim()) || (l.s.match(/[A-Za-z]{3,}/g) || []).length > 4 || L.some(q => q !== l && !q.tab && Math.abs(q.b - l.b) < 3 && (q.x < T.x - 30 && l.x - q.x1 < T.z * 1.6 || q.x1 > T.x1 + 40 && q.x - l.x1 < T.z * 1.6))) break; got.push(l); y = Math.min(y, l.y); }
    if (!got.length || !got.some(l => l.math > .1 || l.built || l.s.trim().length < 3 || l.map.some(([, q], k) => k && q.x - l.map[k - 1][1].x - l.map[k - 1][1].w > l.size))) return null;
    const bits = []; for (const l of got.reverse()) { let c = null; l.map.forEach(([o, q], k) => { const s = l.s.slice(o, k + 1 < l.map.length ? l.map[k + 1][0] : undefined); if (c && q.x - c.x1 < l.size * .95) { c.s += s; c.x1 = Math.max(c.x1, q.x + q.w); } else bits.push(c = { s, x: q.x, x1: q.x + q.w }); }); l.tab = 1; }
    for (const c of bits) { let k = 0; cols.forEach((v, z) => { if (Math.abs((c.x + c.x1) / 2 - v) < Math.abs((c.x + c.x1) / 2 - cols[k])) k = z; }); r[k] += (r[k] ? ' ' : '') + c.s.trim(); }
    return { r, y };
  }
  // a display equation in the middle of a sentence belongs to that sentence's paragraph
  merge(P) { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (a.k === 'tab' || b.k === 'tab') continue; if (a.k === 'cap' && (b.k === 'p' || b.k === 'fn') && Math.abs(b.lines[0].x - a.lines[0].x) < 40 && b.lines[0].size < this.I.body * .97) b.k = 'cap'; if (a.k === 'h' && b.k === 'h' && Math.abs(a.lines[0].size - b.lines[0].size) < 1 && b.lines[0].b - a.lines[a.lines.length - 1].b < a.lines[0].size * 1.7) { a.lines.push(...b.lines); P.splice(i--, 1); } } }
  para(p, no, P) {
    let s = ''; const M = [];   // M: [char index, line, char index in line]
    p.lines.forEach((l, i) => { let t = l.s, cut = 0; if (!i && p.k === 'p') { const m = /^[•■▪●]\s*/.exec(t); if (m) { cut = m[0].length; t = t.slice(cut); } } if (s) { if (/[A-Za-z]-$/.test(s) && /^[a-z]/.test(t)) { const w = /([A-Za-z]+)-$/.exec(s)[1], v = (/^[a-z]+/.exec(t) || [''])[0], V = this.I.vocab, lw = w.toLowerCase(); if (V && !V.has(lw + v) && V.has(lw + '-' + v)) { /* keep */ } else if (V && !V.has(lw + v) && w.length > 2 && v.length > 2 && V.has(lw) && V.has(v)) { /* keep */ } else if (V && V.has(lw + v)) s = s.slice(0, -1); else if (!/^(?:self|non|well|co|pre|re|semi|cross|high|low|long|short|two|three|first|second)$/i.test(w)) s = s.slice(0, -1); } else s += ' '; } M.push([s.length, l, cut]); s += t; });
    const from = this.carry && p.k === 'p' && !p.lines[0].bold ? this.carry : null, segs = (a, b) => { const r = []; M.forEach(([o, l, cut], i) => { const e = i + 1 < M.length ? M[i + 1][0] : s.length, x = Math.max(a, o), y = Math.min(b, e); if (y <= x) return; const A = this.xAt(l, x - o + cut), B = this.xAt(l, y - o + cut); if (B > A) r.push([no, +A.toFixed(1), +l.y.toFixed(1), +(B - A).toFixed(1), +(l.y1 - l.y).toFixed(1), s.slice(x, y).trim()]); }); return r; };
    const put = (t, r, k) => { const m = k !== 'eq' ? this.garble(t) : /\ufffd/.test(t); this.S.push({ p: r.length ? r[0][0] : no, k, t, r, ...(m ? { m: 1 } : {}) }); };
    if (p.k === 'tab') { const l = p.lines[0]; this.S.push({ p: no, k: 'tab', t: '', g: l.grid, r: [[no, +l.x.toFixed(1), +l.y.toFixed(1), +l.w.toFixed(1), +(l.y1 - l.y).toFixed(1), '']] }); return; }
    if (p.k === 'x' || !s.trim()) return; if (p.k === 'h') { const t = s.replace(/\s+/g, ' ').trim(); if (t.length > 1) { put(t, segs(0, s.length), 'h'); this.heads.push({ t, p: no, i: this.S.length - 1, z: +p.lines[0].size.toFixed(1) }); this.carry = null; this.open = null; } return; }
    if (p.k === 'eq') { p.lines.forEach((l, i) => { const a = M[i][0], b = i + 1 < M.length ? M[i + 1][0] : s.length, t = s.slice(a, b).replace(/\s+/g, ' ').trim(); if (!t) return; const r = segs(a, b); put(t, r, 'eq'); const q = this.S[this.S.length - 1]; q.x = l.tex; if (this.noise(q, P)) return; const z = this.open !== null && this.S[this.open]; const e0 = z && z.r[z.r.length - 1], c0 = z && Math.min(...z.r.map(v => v[1])), c1 = z && Math.max(...z.r.map(v => v[1] + v[3])); if (z && e0 && this.joined < 5 && (e0[0] === no ? l.y - e0[2] - e0[4] < this.I.body * 3.2 && l.y > e0[2] - 4 : no - e0[0] < 2) && l.x > c0 - 30 && l.x1 < Math.max(c1, c0 + P.w * .45) + 40) { q.i = this.open; z.t += (/[=<>≤≥]$/.test(z.t) || /^[=<>≤≥]/.test(t) || !this.joined ? ' ' : ', ') + t; z.r.push(...r); this.joined++; if (/\.$/.test(t)) { this.open = null; this.carry = null; } } }); return; }
    // words the book sets in bold or italics: its own key terms
    const em = []; M.forEach(([o, l, cut]) => l.map.forEach(([i, r], k) => { if (!(r.ital || r.bold) || l.bold || r.made || !/[A-Za-z]{3}/.test(r.s)) return; const a = o + i - cut, b = Math.min(a + r.s.length, o + l.s.length - cut), z = em[em.length - 1]; if (a < o) return; if (z && a - z[1] < 3 && z[2] === !!r.bold) z[1] = b; else em.push([a, b, !!r.bold]); })); const many = em.reduce((n, q) => n + q[1] - q[0], 0) > s.length * .3;
    const terms = (a, b) => many ? [] : em.filter(q => q[0] >= a - 1 && q[1] <= b + 1).map(q => s.slice(q[0], q[1]).replace(/\s+/g, ' ').replace(/^[\s.,;:(“"]+|[\s.,;:)”"]+$/g, '')).filter(t => /[A-Za-z]{4}/.test(t) && t.split(' ').length <= 5 && !/^(?:example|solution|theorem|proof|definition|note|figure|table|exercise|remark|lemma|corollary|warning|step|chapter|section|and|then|that|with|from|when|where|only|must|every|this|very|does|some|both|either|each|will|always|never|more|less|same|your|their)\b/i.test(t));
    let at = 0; const out = []; let cur = null; for (const q of s.split(SPLIT)) { const a = s.indexOf(q, at), b = a + q.length; at = b; if (cur) cur[1] = b; else cur = [a, b]; const z = s.slice(cur[0], cur[1]); if (ABBR.test(z) || LABEL.test(z)) continue; out.push(cur); cur = null; } if (cur) out.push(cur);
    out.forEach(([a, b], i) => { let t = s.slice(a, b).replace(/\s+/g, ' ').trim(); if (!t) return; const r = segs(a, b);
      if (!i && from && !(from.over && from.p === no) && (/^[a-z(“"0-9,;]/.test(t) || this.S.length - 1 === from.i && /^[A-Z][a-z]+ [a-z]/.test(t)) && this.S[from.i]) { const z = this.S[from.i]; z.t = /[a-z]-$/.test(z.t) && /^[a-z]/.test(t) ? z.t.slice(0, -1) + t : z.t + ' ' + t; z.r.push(...r); this.carry = null; }
      else put(t, r, p.k === 'cap' ? 'cap' : p.k === 'fn' ? 'fn' : i ? 'p' : 'q'); const tm = terms(a, b); if (tm.length && p.k === 'p') { const z = this.S[this.S.length - 1]; z.e = [...new Set([...(z.e || []), ...tm])].slice(0, 4); }   // q opens a paragraph
    });
    const held = from && this.carry === from && from.p === no && !/[.!?:;,…]/.test(this.S[from.i].t.slice(-1)) && /^[A-Z]/.test(s) && /[.!?]["”’)\]]?$/.test(s.trim()) ? { ...from, over: 1 } : null;   // the words under a figure came between; the sentence itself goes on overleaf
    if (p.k === 'p') { const z = this.S[this.S.length - 1]; const u = z && (z.k === 'p' || z.k === 'q'); this.carry = u && !/[.!?:…]["”’)\]]?$/.test(z.t) ? { i: this.S.length - 1, p: no } : held; if (u && !/[.!?…]["”’)\]]?$/.test(z.t)) { this.open = this.S.length - 1; this.joined = 0; } else this.open = null; }
    void P;
  }
  // where a letter of a line sits, letter widths guessed inside one run
  xAt(l, i) { let q = l.map[0]; for (const m of l.map) if (m[0] <= i) q = m; else break; const [o, r] = q, n = r.s.length || 1, k = Math.min(1, Math.max(0, (i - o) / n)); return r.x + r.w * k; }
  // text whose symbols were lost in the file: better shown than read aloud
  noise(s, P) { return !!s.t && (s.m === 1 || soup(s.t) > .3 || !!P.ocr && s.k !== 'cap' && lost(s.t, s.k === 'eq')); }
  // sentences that came out as noise stay selectable but are no longer read (kind x)
  hush(pages) { const S = this.S, H = new Set(); S.forEach((s, i) => { if (s.k === 'x' || s.k === 'tab' || !this.noise(s, pages[s.p])) return; const n = S[i + 1]; if (s.k === 'q' && n && n.k === 'p') n.k = 'q'; if (s.k === 'h') H.add(i); s.k = 'x'; s.m = 1; }); if (H.size) this.heads = this.heads.filter(h => !H.has(h.i)); }
  garble(t) { return /[\ufffd\ue000-\uf8ff]|\(cid:\d+\)/.test(t); }
}

/* one page → its lines and figures, and whether its letters can be read ('ok', 'scan' or scrambled) */
export async function onePage(doc, i, cipher, words) { let P; try { const p = await doc.getPage(i + 1); P = await runsOf(p, cipher, words); P.lines = linesOf(P); P.names = named(P); const has = new Set(P.names.filter(Boolean).map(q => q.n)); P.typed = typed(P).filter(q => !has.has(q.n)).map(q => tidy(P, q)).filter(Boolean); P.typed.push(...loose(P, new Set([...has, ...P.typed.map(q => q.n)].map(n => n.slice(7)))).map(q => tidy(P, q)).filter(Boolean)); p.cleanup(); } catch (e) { P = { w: 612, h: 792, lines: [], figs: [] }; } const k = P.lines.length ? readable(P) : P.art && P.art.length ? 'scan' : 'ok'; delete P.runs; delete P.art; delete P.rules; return [P, k]; }
/* the whole book: say(fraction) reports progress; many(put, say) may read the pages with several threads; ocr reads the scrambled ones */
export async function extract(doc, o = {}) {
  const N = doc.numPages, pages = Array(N), bad = []; let c = 0; const put = (i, P, k) => { if (pages[i]) return; pages[i] = P; if (k !== 'ok') bad.push(i); if (++c % 10 === 0 && o.say) o.say(c / N); if (o.early && (c === 60 || c === N >> 2 || c === N >> 1) && c < N * .8) o.early(sofar(pages)); };
  if (o.many) try { await o.many(put); } catch { /* the pages it missed are read below */ }
  const from = o.from || 0;   // the page being read comes first, then the rest
  for (let n = 0; n < N; n++) { const i = (from + n) % N; if (!pages[i]) { put(i, ...await onePage(doc, i)); if (n % 10 === 0) await new Promise(r => setImmediate(r)); } }
  bad.sort((x, y) => x - y);
  // scrambled pages: the text reader reads every one; where the letter shapes are known too, the exact page is kept instead
  const D = bad.length && o.ocr ? await decipher(doc, bad, o) : null; let chain = Promise.resolve(), seen = 0;
  const use = (i, runs, Q) => { if (Q) pages[i] = Q; else { const P = pages[i]; P.runs = runs; P.rules = []; P.art = []; P.figs = P.figs || []; P.lines = linesOf(P); delete P.runs; delete P.rules; delete P.art; P.ocr = 1; } if (o.early && ++seen % 60 === 20 && seen < bad.length) o.early(sofar(pages)); };
  const got = (i, runs) => { if (!D) return use(i, runs); chain = chain.then(async () => { const [Q, k] = await onePage(doc, i, D.C, runs); use(i, runs, k === 'ok' && Q.lost < LOST ? Q : null); }).catch(() => use(i, runs)); };
  if (bad.length && o.ocr) { if (D) for (const [i, runs] of D.read) got(i, runs); await o.ocr(bad.filter(i => !(D && D.read.has(i))), got); await chain; }
  return weave(pages, { bad: o.ocr ? [] : bad });
}
/* scrambled pages that are not photographs: learn the letter shapes from a few of them first. What that teaches, and
   the pages the text reader has already read, are handed back. A page still holding more than LOST unknown letters
   is left to the text reader. */
const LOST = .15;
async function decipher(doc, bad, o) {
  const G = new Map(), C = new Cipher(), read = new Map(), pick = [];
  for (let k = 0; k < 40 && k < bad.length; k++) pick.push(bad[Math.floor((k + .5) * bad.length / Math.min(40, bad.length))]);
  try { for (const i of pick) { const p = await doc.getPage(i + 1), g = await glyphsOf(p); if (g.length > 200 && g.filter(q => q.key).length > g.length * .6) G.set(i, g); } } catch { return null; }
  if (G.size < 3) return null; await o.ocr([...G.keys()], (i, runs) => { if (G.has(i)) { read.set(i, runs); C.learn(G.get(i), runs); } });
  return C.solve() < 40 ? null : { C, read };
}
/* what can be read before the book is finished: pages still to come are blank */
const sofar = pages => weave(structuredClone(Array.from(pages, P => P || { w: 612, h: 792, lines: [], figs: [] })));
/* the letters and numbers that stand on a drawing (θ, r, D, y = x²) are part of the picture: they keep their place but are no sentence, so nobody reads them out. A small formula of the text stays one */
export function labels(S, figs, body) {
  const by = new Map(); for (const f of figs) (by.get(f.p) || by.set(f.p, []).get(f.p)).push(f.b); const tall = s => Math.max(...s.r.map(r => r[4])), rel = t => /[=<>≤≥≈≠≡∈∉⊆⊂→⇒↔∼≅]/.test(t);
  const on = s => (by.get(s.p) || []).some(b => s.r.every(r => r[0] === s.p && r[1] >= b[0] - 8 && r[1] + r[3] <= b[2] + 8 && r[2] + r[4] / 2 >= b[1] - 8 && r[2] + r[4] / 2 <= b[3] + 8)); const L = S.map(s => {
    if (!s.r.length || !/^(?:eq|p|q)$/.test(s.k)) return 0; const t = s.t.trim(); if (s.k !== 'eq') return t.length <= 30 && !/[.!?]$/.test(t.replace(/^[A-Z][a-z]{2,3}\.$/, '')) && on(s) ? 1 : 0;
    if (on(s) && tall(s) <= body * 1.05 && t.length <= 40 || !/[\p{L}\p{N}]/u.test(t) && t.length <= 3) return 1; if (/^[(\[].*[a-z]{3,}|\b(?:since|because|where|for all)\b/.test(t)) return 0; const h = tall(s) / body; if (h < .95 && /^\d{1,3}\.?$/.test(t)) return 1; if (h > .86) return 0; return !rel(t) && t.length <= 24 ? 1 : t.length <= 22 ? .5 : 0; });
  S.forEach((s, i) => { if (L[i] === 1 || L[i] === .5 && [i - 2, i - 1, i + 1, i + 2].filter(j => S[j] && S[j].p === s.p && (L[j] === 1 || S[j].k === 'cap')).length > 1) s.k = 'lab'; });
}
export function weave(pages, extra = {}) { const info = survey(pages), W = new Weaver(info); pages.forEach((P, i) => W.page(P, i)); W.hush(pages); labels(W.S, W.figs, info.body); return { pages: pages.map(P => [+P.w.toFixed(1), +P.h.toFixed(1)]), S: W.S, first: W.first, heads: W.heads, figs: W.figs, boxes: W.boxes, body: info.body, bad: extra.bad || [] }; }
