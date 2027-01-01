/* No words inside a picture, and a camera for it.
   A plate is shown clean and large; when a part is spoken (or pointed at with "+ part") that part lights up and its name stands below.
   Shots: push, pull, pan, hold, follow, match, reveal. All pure functions of time. */
import { P, clamp, lerp, eo, eio, tint, txt } from './kit.js';
import { mentions } from './say.js';

const LEAD = .2, wordy = s => /[A-Za-z]{3,}/.test(String(s || '')), key = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const zoneOf = e => e.R;

/* ---------- reading a shot ---------- */
const V = { push: 'push', zoom: 'push', closer: 'push', closeup: 'push', 'close-up': 'push', pull: 'pull', wide: 'pull', wider: 'pull', pan: 'pan', tilt: 'pan', track: 'follow', hold: 'hold', still: 'hold', follow: 'follow', match: 'match', reveal: 'reveal', cut: 'match' };
export function shotOf(l) {
  const m = /^(?:\+\s*)?(?:shots?|camera|cam)\b\s*:?\s+(?:is\s+|does\s+)?(?:slow(?:ly)?\s+)?([a-z-]+)\b\s*(.*)$/i.exec(l); if (!m || !V[m[1].toLowerCase()]) return null;
  let to = m[2].replace(/^(?:(?:in|out|back|cut|on|onto|to|toward|towards|into|up on|at|along|across|the|by|from|with|parts?)\b\s*)+/i, '').replace(/[.;]+$/, '').trim(), v = V[m[1].toLowerCase()]; if (m[1].toLowerCase() === 'zoom' && /^out\b/i.test(m[2])) v = 'pull'; if (m[1].toLowerCase() === 'cut' && !/^to\b/i.test(m[2])) return null;
  const x = /\bx?\s*([1-3](?:\.\d+)?)\s*(?:x|times)?$/i.exec(to); let z = 0; if (x && /^(push|follow)$/.test(v)) { z = clamp(+x[1], 1.1, 2.4); to = to.slice(0, x.index).trim(); }
  return { v, to, z };
}

/* ---------- a plate without words ---------- */
const poly = z => { const n = z.n || []; if (z.rot || z.mir || z.by || z.rep || z.an) return null; if (/^(ball|circle)$/.test(z.k)) return ring(n[0], n[1], n[2], n[2], 0); if (z.k === 'ellipse') return ring(n[0], n[1], n[2], n[3], (n[4] || 0) * Math.PI / 180); if (z.k === 'box') { const r = Math.min(n[4] || 0, n[2] / 2, n[3] / 2), o = []; if (!r) return [[n[0], n[1]], [n[0] + n[2], n[1]], [n[0] + n[2], n[1] + n[3]], [n[0], n[1] + n[3]]]; [[n[0] + n[2] - r, n[1] + r, -1], [n[0] + n[2] - r, n[1] + n[3] - r, 0], [n[0] + r, n[1] + n[3] - r, 1], [n[0] + r, n[1] + r, 2]].forEach(([x, y, q]) => { for (let i = 0; i <= 10; i++) { const a = (q + i / 10) * Math.PI / 2; o.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } }); return o; } return /^(poly|blob)$/.test(z.k) && z.p && z.p.length > 2 ? z.p : null; };
const ring = (x, y, a, b, r) => Array.from({ length: 48 }, (_, i) => { const t = i / 24 * Math.PI, c = a * Math.cos(t), s = b * Math.sin(t); return [x + c * Math.cos(r) - s * Math.sin(r), y + c * Math.sin(r) + s * Math.cos(r)]; });
const holds = (p, x, y) => { let o = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) o = !o; return o; };
const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const near = (p, x, y) => { let d = 1e9; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], X = b[0] - a[0], Y = b[1] - a[1], t = clamp(((x - a[0]) * X + (y - a[1]) * Y) / (X * X + Y * Y || 1)); d = Math.min(d, Math.hypot(x - a[0] - t * X, y - a[1] - t * Y)); } return d; };
// what lies under the point a name points at: an outline to light, a line to light, or nothing sure (a ring is drawn)
function under(S, B, l) { const A = (B[2] - B[0]) * (B[3] - B[1]); let hit = null; for (const z of S.shapes) { if (z.p && /^(tube|line|curve|arrow|bend|arc|wave)$/.test(z.k) && !z.rot && !z.mir && !z.by && !z.an && near(z.p, l.x, l.y) < Math.max(1.2, (z.w || 1) * .7)) { hit = { p: z.p, open: true, w: z.k === 'tube' ? z.w || 4 : 0, a: 0 }; continue; } const p = poly(z); if (p && holds(p, l.x, l.y)) { const a = area(p); if (a < A * .5 && (!hit || a <= hit.a * 1.2 || hit.open)) hit = { p, a }; } } return hit; }

export const bareOf = e => (e.st && e.st.S && e.st.S.labels && e.st.S.labels.length && !(e.st.B || []).some(b => b.hide) && !e.inside ? e.st : null);
// words painted on the sheet become names of the parts they stand on
function strip(S) { if (S.nowords) return S.nowords; if (S.solid || S.clay || S.labels.length < 3) return (S.nowords = S); const more = [], go = L => L.filter(z => { if (z.k === 'text' && wordy(z.t)) { if (z.n && !z.rot && L === S.shapes && !S.labels.some(l => key(l.t) === key(z.t))) more.push({ t: z.t, x: z.n[0], y: z.n[1], step: z.step }); return false; } return true; }).map(z => (z.k === 'group' ? { ...z, L: go(z.L) } : z.t && wordy(z.t) ? { ...z, t: '' } : z)); const shapes = go(S.shapes); return (S.nowords = { ...S, shapes, labels: [...S.labels, ...more] }); }

// one mitochondrion, many mitochondria: a plural in the voice still finds its part
const many = s => [s, s.replace(/ion\b/g, 'ia'), s.replace(/us\b/g, 'i'), s.replace(/um\b/g, 'a'), s.replace(/is\b/g, 'es')], spoken = (s, bd, e, all) => { const W = s.toLowerCase().match(/[a-z]{3,}/g) || [];
  // "right atrium" is not the right ventricle: names that share a word must be said in full
  if (W.length > 1 && all.some(o => o !== s && W.some(w => (o.toLowerCase().match(/[a-z]{3,}/g) || []).includes(w))) && !bd.b.says.some(l => many(s.toLowerCase()).some(q => l.text.toLowerCase().includes(q)))) return []; for (const q of new Set(many(s))) { const m = mentions(q, bd.lines, e.at); if (m.length) return m; } return []; };
const partIn = (L, b) => (b.i >= 0 ? b.i : b.act || b.hide ? -1 : L.findIndex(l => many(l.t).some(w => key(w) === key(b.t))));
// what is lit, and when: pointed at, or spoken; with neither, the parts are walked through in turn
function cues(bd, e) {
  if (e.cues && e.cuesFor === bd.lines) return e.cues; const { S, B } = bareOf(e), L = strip(S).labels, end = endOf(bd, e), Q = [];
  (B || []).forEach((b, i) => { const j = partIn(L, b); if (j >= 0 && e.beats[i]) Q.push({ i: j, t: e.beats[i].at }); }); L.forEach((l, i) => { for (const t of spoken(l.t, bd, e, L.map(o => o.t))) if (t < end && !Q.some(q => q.i === i && Math.abs(q.t - t) < 2.5)) Q.push({ i, t: Math.max(e.at + .7, t - LEAD) }); });
  if (!Q.length || (e.shots || []).some(s => s.v === 'reveal')) { const have = new Set(Q.map(q => q.i)), rest = L.map((_, i) => i).filter(i => !have.has(i)), a = Q.length ? Math.max(...Q.map(q => q.t)) + 1.6 : e.at + Math.min(1.1 + drawn(S), Math.max(1.1, (end - e.at) * .35)), n = Math.max(1, Math.min(rest.length, Math.floor((end - .6 - a) / .9))); rest.slice(0, n).forEach((i, k) => { const t = a + (end - .6 - a) * k / n; if (t < end - .5) Q.push({ i, t }); }); }
  Q.sort((x, y) => x.t - y.t); const O = []; for (const q of Q) { const p = O[O.length - 1]; if (p && q.t - p.t < .45) q.t = p.t + .45; O.push(q); } O.forEach((q, k) => { q.z = Math.min(O[k + 1] ? O[k + 1].t : 1e9, q.t + 3.6, end + 9); }); if (O.length) O[O.length - 1].z = 1e9; e.cuesFor = bd.lines; return (e.cues = O);
}
// the names wait until the pencil has finished
const drawn = S => { if (S.solid || S.clay) return 0; let n = 0; const go = L => L.forEach(z => (z.k === 'group' ? go(z.L) : n++)); go(S.shapes); return Math.min(1.7, n * .12) * .8; };
const endOf = (bd, e) => { const nx = bd.solo && bd.Sc[bd.Sc.indexOf(e) + 1]; return nx ? nx.at : bd.dur; };
const lit = (q, t) => clamp((t - q.t) / .25) * (1 - clamp((t - q.z + .2) / .2));   // one name leaves before the next arrives

// the scene's window, changed for a clean picture
export function clean(bd, e, E) {
  const st = bareOf(e); if (!st) return E; const S = strip(st.S), C = E.S.c, Q = cues(bd, e), n = (st.B || []).length;
  const memo = (k, f) => { if (k in C) return C[k]; let v = f(); if (/^place/.test(k)) { const B = v.B, R = zoneOf(e), foot = S.steps.length || (st.B || []).some(b => partIn(S.labels, b) < 0 && !b.act) ? 62 : 0, air = bd.b && bd.b.title ? 26 : 0, h = R.h - 88 - foot - air, bw = Math.max(1, B[2] - B[0]), bh = Math.max(1, B[3] - B[1]), z = Math.min(R.w * .97 / bw, h / bh), x = R.x + (R.w - bw * z) / 2, y = R.y + air + (h - bh * z) / 2, pts = v.L.map(l => ({ i: l.i, x: x + (l.x - B[0]) * z, y: y + (l.y - B[1]) * z })); v = { ...v, k: z, x, y, W: [], L: [], pts, capY: Math.min(y + bh * z + 46, R.y + R.h - foot - 22) }; } return (C[k] = v); };
  const beat = (i, d, f) => (i < n ? (partIn(S.labels, st.B[i]) >= 0 ? 0 : E.beat(i, d, f)) : Q[i - n] ? eo(lit(Q[i - n], E.T)) : 0);
  // a solid lights its own part; a flat sheet is lit here
  return { ...E, st: { ...st, S, B: S.solid ? [...(st.B || []), ...Q.map(q => ({ t: '', i: q.i, act: null, n: 0, hide: false }))] : (st.B || []).map(b => (b.i >= 0 ? { ...b, i: -1, t: '' } : b)) }, memo, beat, said: () => 0 };
}
const frameNow = c => { let k = null; for (const q in c) if (/^place/.test(q)) k = c[q]; return k; };
// the edge of a thick line: down one side, round the end, back up the other
function rim(P0, r) { const p = [P0[0]]; for (const q of P0) { const a = p[p.length - 1]; if (Math.hypot(q[0] - a[0], q[1] - a[1]) > Math.max(1.5, r * .12)) p.push(q); } if (p.length < 2) p.push([p[0][0] + .01, p[0][1]]); const n = p.length, ang = i => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }, at = (q, a) => [q[0] + r * Math.cos(a), q[1] + r * Math.sin(a)], out = [], H = Math.PI / 2;
  // a point of the edge that a bend has folded inside the line is left out
  const free = q => p.every((a, i) => { if (i === n - 1) return true; const b = p[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], u = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(q[0] - a[0] - u * dx, q[1] - a[1] - u * dy) > r * .96; }), add = q => { if (free(q)) out.push(q); };
  for (let i = 0; i < n; i++) add(at(p[i], ang(i) + H)); for (let k = 1; k < 12; k++) add(at(p[n - 1], ang(n - 1) + H - k * Math.PI / 12)); for (let i = n - 1; i >= 0; i--) add(at(p[i], ang(i) - H)); for (let k = 1; k < 12; k++) add(at(p[0], ang(0) - H - k * Math.PI / 12)); return out.length > 2 ? out : p; }
export function light(g, bd, e, t) {
  const st = bareOf(e), c = bd.S[e.i] && bd.S[e.i].c, F = c && frameNow(c); if (!st || !F || !F.pts) return; const S = strip(st.S); if (S.solid) return;
  for (const q of cues(bd, e)) { const v = eo(lit(q, t)); if (v <= 0) continue; const l0 = S.labels[q.i], mv = l0.mv, at = mv && mv(Math.max(0, t - e.at)), l = mv ? { ...l0, x: at[0], y: at[1] } : l0, X = x => F.x + (x - F.B[0]) * F.k, Y = y => F.y + (y - F.B[1]) * F.k, H = S.clay ? null : mv && (mv.hit || !mv.still) ? (mv.hit ? mv.hit(Math.max(0, t - e.at)) : null) : (l.hit === undefined ? (l.hit = under(S, F.B, l)) : l.hit);
    g.save(); g.globalAlpha *= v; g.lineJoin = g.lineCap = 'round'; if (H && H.cut) for (const L of H.cut) { g.beginPath(); g.rect(-4e3, -4e3, 12e3, 12e3); L.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); g.clip('evenodd'); } g.beginPath();
    if (H && H.set) { const A = g.globalAlpha, w = Math.max(3, H.w * .57 * F.k); for (const z of H.set) { g.globalAlpha = A * z.a; g.beginPath(); z.p.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); if (H.shut) g.closePath(); const c = /^#[0-9a-f]{6}/i.test(z.c || '') ? z.c.slice(0, 7) : H.c || P.blue; if (H.line) { g.fillStyle = 'rgba(255,255,255,.16)'; g.fill(); g.lineWidth = 11; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke(); g.lineWidth = 4; g.strokeStyle = P.blue; g.stroke(); } else for (const [q, a] of H.shut ? [[9, .3]] : [[w + 14, .1], [w + 7, .17]]) { g.lineWidth = q; g.strokeStyle = tint(c, a); g.stroke(); } } }      // a whole family of lines: each glows, and keeps its own colour
    else if (H && H.open && H.w * F.k > 15) { const Q = rim(H.p.map(([x, y]) => [X(x), Y(y)]), H.w * F.k / 2 + 1); Q.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.lineJoin = 'round'; g.fillStyle = tint(P.blue, .14); g.fill(); g.lineWidth = 10; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke(); g.lineWidth = 4; g.strokeStyle = P.blue; g.stroke(); }
    else if (H && H.c && H.pw) { const w = Math.max(3, H.pw * F.k); H.p.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); if (!H.open) g.closePath(); for (const [q, a] of [[22, .13], [13, .2]]) { g.lineWidth = w + q; g.strokeStyle = tint(H.c, a); g.stroke(); } }      // a line keeps its own colour and glows in it
    else if (H && !H.open && S.labels.length === 1 && H.p.length > 2 && area(H.p) > .4 * (F.B[2] - F.B[0]) * (F.B[3] - F.B[1])) { /* the name is about the whole picture: nothing to pick out */ }
    else if (H) { H.p.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); if (!H.open) { g.closePath(); if (!H.bare) { g.fillStyle = 'rgba(255,255,255,.16)'; g.fill(); } } const w = H.open ? Math.max(6, H.w * F.k) : 4; g.lineWidth = w + 7; g.strokeStyle = H.open ? tint(P.blue, .2) : 'rgba(255,255,255,.8)'; g.stroke(); g.lineWidth = H.open && H.w ? 3 : w; if (H.open && H.w) { g.strokeStyle = tint(P.blue, .55); g.lineWidth = w; } else g.strokeStyle = P.blue; g.stroke(); }
    else { const r = Math.max(26, Math.min(64, .07 * Math.min((F.B[2] - F.B[0]), (F.B[3] - F.B[1])) * F.k)) * lerp(1.5, 1, v); g.arc(X(l.x), Y(l.y), r, 0, 7); g.fillStyle = tint(P.blue, .12); g.fill(); g.lineWidth = 9; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke(); g.lineWidth = 4; g.strokeStyle = P.blue; g.stroke(); }
    g.restore(); }
}
// the name, below the picture, never inside it, and never moved by the camera
export function caption(g, bd, e, t) {
  const st = bareOf(e), c = bd.S[e.i] && bd.S[e.i].c, F = c && frameNow(c); if (!st || !F || !F.pts) return; const L = strip(st.S).labels, R = zoneOf(e);
  for (const q of cues(bd, e)) { const v = lit(q, t); if (v <= 0) continue; const s = L[q.i].t; txt(g, s.charAt(0).toUpperCase() + s.slice(1), R.x + R.w / 2, F.capY + (R.h > 900 ? 8 : 0), { size: R.h > 900 ? 52 : 40, weight: 600, color: P.blue, words: true, alpha: eo(v) }); }
}

/* ---------- the camera ---------- */
const DIR = { left: [-1, 0], right: [1, 0], up: [0, -1], top: [0, -1], down: [0, 1], bottom: [0, 1] };
function find(bd, e, to, t) {
  const k = key(to), S = bd.S[e.i], R = zoneOf(e), d = DIR[(to.toLowerCase().match(/\b(left|right|up|down|top|bottom)\b/) || [])[1]]; if (d) return [R.x + R.w * (.5 + d[0] * .3), R.y + R.h * (.5 + d[1] * .3)]; if (!k) return null; const st = bareOf(e), F = S && frameNow(S.c);
  if (st && F && F.pts) { const L = strip(st.S).labels, i = L.findIndex(l => { const q = key(l.t); return q === k || (k.length > 3 && (q.includes(k) || k.includes(q))) || many(l.t).some(w => key(w) === k); }), l = i >= 0 && (L[i].mv ? (q => ({ x: F.x + (q[0] - F.B[0]) * F.k, y: F.y + (q[1] - F.B[1]) * F.k }))(L[i].mv(Math.max(0, t - e.at))) : F.pts.find(p => p.i === i) || { x: F.x + (L[i].x - F.B[0]) * F.k, y: F.y + (L[i].y - F.B[1]) * F.k }); if (l) return [l.x, l.y]; }
  return (S && S.where && S.where(to, t)) || null;
}
export function plan(bd, e) {   // when each shot starts: on its own word, else spread over its sentence
  if (e.plan && e.planFor === bd.lines) return e.plan; let f = e.at + .5; const by = {}; e.shots.forEach(s => { (by[s.s] = by[s.s] || []).push(s); }); const O = [];
  for (const s of e.shots) { if (s.v === 'match') { O.push({ ...s, t: e.at, d: 1.9 }); continue; } if (s.v === 'reveal') continue; const l = bd.lines[s.s], L = by[s.s], i = L.indexOf(s), m = l && s.to ? mentions(s.to, [l], f) : []; const t = Math.max(f, m.length ? m[0] - LEAD : l ? lerp(l.t0, l.t1, i / L.length) : f), d = s.v === 'pan' ? 2.6 : 1.9; O.push({ ...s, t, d }); f = t + (s.v === 'hold' ? 1.2 : d * .8); }
  // the last look is the whole picture, unless the writer holds the shot
  const z = O[O.length - 1], end = endOf(bd, e); if (z && /^(push|pan|follow)$/.test(z.v) && end - 2.4 > z.t + z.d) O.push({ v: 'pull', to: '', t: end - 2.3, d: 1.8 }); e.planFor = bd.lines; return (e.plan = O);
}
export function camera(bd, e, t) {
  const R = zoneOf(e), C = [R.x + R.w / 2, R.y + R.h / 2]; let z = 1, c = C; const go = (z1, c1, u) => { z = Math.exp(lerp(Math.log(z), Math.log(z1), u)); c = [lerp(c[0], c1[0], u), lerp(c[1], c1[1], u)]; };
  for (const s of plan(bd, e)) { if (t < s.t) break; const u = eio(clamp((t - s.t) / s.d)), at = s.to ? find(bd, e, s.to, t) : null; if (s.v === 'match') { z = 1.42; c = at || C; go(1, C, u); } else if (s.v === 'push') go(s.z || 1.5, at || C, u); else if (s.v === 'pull') go(1, C, u); else if (s.v === 'pan') go(Math.max(z, 1.3), at || c, u); else if (s.v === 'follow') go(s.z || 1.45, at || C, u); }
  if (z < 1.001) return null; const hx = R.w / 2 / z, hy = R.h / 2 / z; c = [clamp(c[0], R.x + hx, R.x + R.w - hx), clamp(c[1], R.y + hy, R.y + R.h - hy)]; return { z, x: C[0] - c[0] * z, y: C[1] - c[1] * z };
}
// a zoomed picture ends softly at the edge of its own room
export function window_(g, bd, e, cam, soft) {
  const R = zoneOf(e), x0 = bd.T.length && R.x > bd.M.X0 + 20 ? R.x - 24 : 0, x1 = bd.T.length && R.x <= bd.M.X0 + 20 ? R.x + R.w + 24 : bd.M.W, y0 = R.y - 14, y1 = bareOf(e) ? Math.min(bd.M.H, frameNow(bd.S[e.i].c) ? frameNow(bd.S[e.i].c).capY - 30 : bd.M.H) : bd.M.H; void cam; g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
  return () => { if (!soft) return; const veil = (a, b, r) => { const q = g.createLinearGradient(...a, ...b); q.addColorStop(0, '#FFFFFF'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(...r); }; const w = 46 * clamp((cam.z - 1) * 6); if (w < 1) return; veil([0, y0], [0, y0 + w], [x0, y0, x1 - x0, w]); if (y1 < bd.M.H) veil([0, y1], [0, y1 - w], [x0, y1 - w, x1 - x0, w]); if (x0 > 0) veil([x0, 0], [x0 + w, 0], [x0, y0, w, y1 - y0]); if (x1 < bd.M.W) veil([x1, 0], [x1 - w, 0], [x1 - w, y0, w, y1 - y0]); };
}
