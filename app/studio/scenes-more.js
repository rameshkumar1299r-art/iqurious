/* The world map. Land, borders and places are coarse, typed in from general knowledge, and only as precise as a lecture needs.
   Numbers are lon lat pairs in degrees; the map is Mercator, so shapes stay right at every zoom. */
import { LAND, LAKES, placeAt, nums2 } from './land.js';
export { placeAt, PLACE_NAMES } from './land.js';
import { scene, SCENES, P, SER, INK, MUTE, GREY, PAPER, TAU, PI, clamp, lerp, eo, eio, tint, mix, dot, ring, polyline, rrect, halo, lay, txt, nums, pair, nice } from './kit.js';

export const BODY = '#3A3A3F';
export const W = (g, s, x, y, o = {}) => txt(g, s, x, y, { words: true, halo: true, size: 34, ...o });
// a line meant for another scene is handed over, so one word can mean two things
export const hand = (e, k, raw, beats) => { if (e) e.k = k; return SCENES[k].read(raw, beats, e); };
export const beatOf = (E, re) => { const i = E.e.beats.findIndex(b => re.test(b.raw.toLowerCase())); return { i, on: i >= 0, u: i >= 0 ? E.beat(i, .8) : 0, T: i >= 0 ? E.since(i) : -1 }; };
export const asked = (E, re, after = 2) => { const b = beatOf(E, re); if (b.on) return b; return re.test(String(E.raw).toLowerCase()) ? { i: 99, on: true, u: E.p(after), T: E.t - after } : b; };

/* ---------- land ---------- */
// two flat maps: close up, Mercator (small shapes stay true); the whole world, Patterson (sizes stay fair, the poles fit)
let FAR = 0; const my = lat => { if (!FAR) return Math.log(Math.tan(PI / 4 + clamp(lat, -84, 84) * PI / 360)) * 180 / PI; const a = clamp(lat, -90, 90) * PI / 180, b = a * a; return a * (1.0148 + b * b * (.23185 + b * (-.14499 + b * .02406))) * 180 / PI; };
const LP = [], KP = [], AP = new Map();
const toPath = Ls => { const p = new Path2D(); for (const L of Ls) { L.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x, -my(y))); p.closePath(); } return p; };
const landPath = () => LP[FAR] || (LP[FAR] = toPath(LAND.split('\n').map(nums2))), lakePath = () => KP[FAR] || (KP[FAR] = toPath(LAKES.split('\n').map(nums2)));
const km = (a, b) => { const r = PI / 180, h = Math.sin((b[1] - a[1]) * r / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin((b[0] - a[0]) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };

scene('world', {
  span: 5, free: true, wide: true, as: ['worldmap', 'map', 'atlas', 'geography', 'route', 'routes', 'voyage', 'journey', 'traderoute', 'country', 'countries', 'location', 'locations', 'globe', 'migration', 'travel', 'empire'],
  sig: 'world Venice -> Constantinople -> Xi\'an; India (cotton); Roman Empire      (a map of any places, countries, seas; -> draws a route)      details: distance', words: ['country', 'countries', 'city', 'empire', 'ocean', 'sea', 'river', 'continent', 'route', 'sailed', 'voyage', 'traveled', 'europe', 'asia', 'africa', 'america', 'india', 'china', 'located', 'coast', 'invaded', 'colony', 'trade route', 'migrated', 'island'],
  read(raw, beats, e) {
    if (/^\s*[\[(]?\s*-?\d+(\.\d+)?\s+-?\d/.test(raw) && /\d\s*;/.test(raw)) return hand(e, 'transform', raw, beats);
    const I = [], R = [], get = (z, own) => { const x = nums(z), nm = z.replace(/\(?\s*-?\d[\d.]*\s*°?\s*[NSns]?\s*[, ]\s*-?\d[\d.]*\s*°?\s*[EWew]?\s*\)?/, '').trim(), p = pair(z); let q = placeAt(p[0], { loose: false }), note = p[1]; if (!q && !p[1]) q = placeAt(z); if (!q && /\(|:|=/.test(z)) q = placeAt(p[0]); if (!q && x.length > 1 && nm && Math.abs(x[0]) <= 90 && Math.abs(x[1]) <= 180) { q = { n: nm.replace(/[:(]$/, '').trim(), at: [x[1] * (/\d\s*°?\s*W/i.test(z) && x[1] > 0 ? -1 : 1), x[0] * (/\d\s*°?\s*S\b/i.test(z) && x[0] > 0 ? -1 : 1)], kind: 'spot', k: nm.toLowerCase() }; note = ''; } if (!q) return null; let i = I.findIndex(w => w.k === q.k); if (i < 0) { i = I.length; I.push({ ...q, note: '' }); } if (note && !/^-?[\d.]+\s*,/.test(note)) I[i].note = note; if (own) I[i].own = own; return i; };
    const eat = (s, b) => String(s).split(/\s*[;|\n]\s*/).forEach(z => { z = z.replace(/^\s*(?:highlight|show|mark|route|path|from|zoom(?: to)?|label|arrow)s?\s*:?\s+/i, ''); if (/->|→|=>|\bto\b(?!.*,)/.test(z)) { const way = z.split(/\s*(?:->|→|=>|\bto\b)\s*/).map(q => (q.trim() ? get(q, 'way') : null)).filter(q => q !== null); if (way.length > 1) R.push({ w: way, b }); return; } let q = z.split(/\s*,\s*(?![^()]*\))(?:and\s+)?/); if (q.length > 1 && /:/.test(q[0]) && !placeAt(q[1], { loose: false })) q = [z]; q.forEach(y => { if (y.trim()) { const i = get(y); if (i !== null && I[i].b === undefined) I[i].b = b; } }); });
    eat(raw, -1); beats.forEach((b, i) => { if (!/^\s*(?:distance|zoom)\b/i.test(b.raw)) eat(b.raw, i); }); if (!I.length && !raw.trim()) eat('North America; South America; Europe; Africa; Asia; Australia; Antarctica', -1); if (!I.length) return null;
    if (I.length > 14) I.length = 14; for (const r of R) r.w = r.w.filter(i => i < I.length);
    return { I, R: R.filter(r => r.w.length > 1), dist: /distance|how far|\bkm\b/i.test(raw + beats.map(b => b.raw).join(' ')) };
  },
  draw(g, E) {
    const s = E.st, R = E.R, { I } = s, names = I.map(z => z.n);
    const M = E.memo('M', () => { const make = f => { FAR = f;
      // go round the back of the globe when that is the shorter way
      const xs = I.map(z => z.at[0]), sp = a => Math.max(...a) - Math.min(...a), alt = xs.map(x => (x < -30 ? x + 360 : x)), wrap = !I.some(z => z.kind === 'area') && sp(alt) < sp(xs) - 20; const lon = x => (wrap && x < -30 ? x + 360 : x);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const ext = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, my(y)); y1 = Math.max(y1, my(y)); };
      for (const z of I) { ext(lon(z.at[0]), z.at[1]); if (z.L) for (const [x, y] of z.kind === 'area' ? z.L[0] : z.L) ext(lon(x), clamp(y, -60, 74)); }
      const hi = I.some(z => z.at[1] > 74) ? 84 : 76, lo = I.some(z => z.at[1] < -58) ? (FAR ? -90 : -84) : -57, full = Math.min(R.w / 352, R.h / (FAR ? my(hi) - my(lo) : my(74) - my(-56))), few = I.length === 1 && !I[0].L, dx = Math.max(x1 - x0, few ? 26 : 9), dy = Math.max(y1 - y0, few ? 14 : 5), k1 = Math.max(full, Math.min(R.w / (dx * 1.34 + 3), R.h / (dy * 1.28 + 2), few ? 26 : 95)), hx = R.w / k1 / 2, hy = R.h / k1 / 2;
      let cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; const c0 = wrap ? 180 : 8; if (hx * 2 >= 340) cx = c0; else if (!wrap) cx = clamp(cx, -172 + Math.min(hx, 170), 188 - Math.min(hx, 170)); const top = my(hi), bot = my(lo); cy = hy * 2 >= top - bot ? (top + bot) / 2 : clamp(cy, bot + hy, top - hy);
      return { lon, k0: full * 1.02, k1, c0: [c0, (my(76) + my(-57)) / 2], c1: [cx, cy], wrap, FAR, far: k1 / full > 1.25 };
    }; const a = make(0); return a.far ? a : make(1); }); FAR = M.FAR;
    const z = M.far ? E.p(.35, 1.5, eio) : 1, k = Math.exp(lerp(Math.log(M.k0), Math.log(M.k1), z)), zz = M.far ? (1 / M.k0 - 1 / k) / (1 / M.k0 - 1 / M.k1) : 1, cx = lerp(M.c0[0], M.c1[0], zz), cy = lerp(M.c0[1], M.c1[1], zz), ox = R.x + R.w / 2 - cx * k, oy = R.y + R.h / 2 + cy * k, X = lon => ox + M.lon(lon) * k, Y = lat => oy - my(lat) * k, u0 = E.p(0, .5), up = (i, d) => (I[i].b >= 0 ? E.beat(I[i].b, d) : E.part('n', names, i, d)) * clamp(z * 8 - 7);
    g.save(); g.globalAlpha *= u0; const pw = M.far ? R.w : Math.min(R.w, 360 * k); rrect(g, R.x + (R.w - pw) / 2, R.y, pw, R.h, 20); g.fillStyle = '#F1F6FA'; g.fill(); g.clip();
    const turn = f => { for (const d of [-360, 0, 360]) { const a = ox + (d - 172) * k, b = ox + (d + 194) * k; if (b < R.x || a > R.x + R.w) continue; g.save(); g.translate(ox + d * k, oy); g.scale(k, k); f(); g.restore(); } };
    turn(() => { g.fillStyle = '#DADFE5'; g.fill(landPath()); g.lineWidth = 1.2 / k; g.strokeStyle = '#DADFE5'; g.stroke(landPath()); });
    // regions: the shape of the land inside a rough border
    const areas = I.map((q, i) => [q, i]).filter(q => q[0].kind === 'area'); const colr = i => [...SER, '#5B6878'][areas.length > 1 ? areas.findIndex(q => q[1] === i) % 7 : 0];
    if (areas.length) turn(() => { g.save(); g.clip(landPath()); areas.forEach(([q, i]) => { const u = up(i, .9); if (u <= 0) return; const p = AP.get(q.k + FAR) || AP.set(q.k + FAR, toPath(q.L)).get(q.k + FAR), c = colr(i); g.fillStyle = mix('#DADFE5', c, (.38 + .2 * E.said(q.n)) * u); g.fill(p); if (q.k === 'antarctica') return; g.lineWidth = 2.4 / k; g.strokeStyle = tint(PAPER, .9 * u); g.stroke(p); }); g.restore(); });
    turn(() => { g.fillStyle = '#F1F6FA'; g.fill(lakePath()); });
    I.forEach((q, i) => { if (q.kind === 'stream') polyline(g, smooth(q.L).map(([x, y]) => [X(x), Y(y)]), /road|wall/i.test(q.n) ? P.coral : P.cyan, 5 + 2 * E.said(q.n), { u: up(i, 1.4) }); });
    // routes: each leg is an arc, drawn as its end is named; then something keeps travelling along it
    s.R.forEach((r, ri) => {
      const legs = []; for (let j = 1; j < r.w.length; j++) { const a = I[r.w[j - 1]], b = I[r.w[j]], p = [X(a.at[0]), Y(a.at[1])], q = [X(b.at[0]), Y(b.at[1])], d = Math.hypot(q[0] - p[0], q[1] - p[1]), bow = Math.min(.24, 90 / (d + 1) + .1) * (q[0] >= p[0] ? 1 : -1), c = [(p[0] + q[0]) / 2 + (q[1] - p[1]) * bow, (p[1] + q[1]) / 2 - (q[0] - p[0]) * bow], pts = []; for (let t = 0; t <= 28; t++) { const v = t / 28; pts.push([(1 - v) ** 2 * p[0] + 2 * v * (1 - v) * c[0] + v * v * q[0], (1 - v) ** 2 * p[1] + 2 * v * (1 - v) * c[1] + v * v * q[1]]); } const u = r.b >= 0 ? eio(clamp((E.since(r.b) - (j - 1) * .7) / .9)) : up(r.w[j], .9); legs.push({ pts, u, d, a, b }); }
      const c = [P.violet, P.coral, P.green][ri % 3]; legs.forEach((l, j) => { polyline(g, l.pts, tint(PAPER, .8), 11, { u: l.u }); polyline(g, l.pts, c, 5, { u: l.u, head: j === legs.length - 1 || l.d > 160 ? 20 : 0 }); if (s.dist && l.u >= 1) { const v = beatOf(E, /distance|far|km/), w = v.on ? v.u : 1, q = l.pts[14]; if (w > 0) W(g, `${nice(Math.round(km(l.a.at, l.b.at) / 10) * 10)} km`, q[0], q[1] - 34, { u: w, size: 30, color: mix(c, '#000000', .15) }); } });
      if (legs.every(l => l.u >= 1)) { const L = legs.reduce((a, l) => a + l.d, 0); let d = ((E.t * 210) % (L + 260)); for (const l of legs) { if (d <= l.d) { const f = d / l.d * 28, i = Math.min(27, Math.floor(f)); dot(g, lerp(l.pts[i][0], l.pts[i + 1][0], f - i), lerp(l.pts[i][1], l.pts[i + 1][1], f - i), 9, c); break; } d -= l.d; } }
    });
    // names: each one takes the clearest spot round its place, worked out once for the final view
    const L = E.memo('L', () => {
      const kk = M.k1, px = lon => R.x + R.w / 2 + (M.lon(lon) - M.c1[0]) * kk, py = lat => R.y + R.h / 2 - (my(lat) - M.c1[1]) * kk, busy = I.length > 7 ? .85 : 1, box = [], pt = I.filter(q => q.kind === 'spot').map(q => [px(q.at[0]), py(q.at[1])]), out = [];
      for (const r of s.R) for (let a = 1; a < r.w.length; a++) { const p = [px(I[r.w[a - 1]].at[0]), py(I[r.w[a - 1]].at[1])], q = [px(I[r.w[a]].at[0]), py(I[r.w[a]].at[1])], d = Math.hypot(q[0] - p[0], q[1] - p[1]), b = Math.min(.24, 90 / (d + 1) + .1) * (q[0] >= p[0] ? 1 : -1); for (let t = .06; t < 1; t += .06) { const o = 2 * t * (1 - t) * b; pt.push([lerp(p[0], q[0], t) + (q[1] - p[1]) * o, lerp(p[1], q[1], t) - (q[0] - p[0]) * o]); } }
      const order = I.map((q, n) => n).sort((a, b) => 'spot area stream water'.indexOf(I[a].kind) - 'spot area stream water'.indexOf(I[b].kind));
      for (const n of order) {
        const q = I[n], size = Math.round((q.kind === 'area' ? 40 : 34) * busy), T = lay(q.n, size, { weight: q.kind === 'water' ? 500 : 600, words: true }), nw = q.note ? lay(q.note, 28, { words: true }).w : 0, w = Math.max(T.w, nw) + 14, h = size * 1.12 + (q.note ? 34 : 0), x = px(q.at[0]), y = py(q.at[1]), C = []; let aw = 0;
        if (q.kind === 'area') { const xs = q.L[0].map(v => v[0]), ys = q.L[0].map(v => my(v[1])); aw = (Math.max(...xs) - Math.min(...xs)) * kk; const ah = (Math.max(...ys) - Math.min(...ys)) * kk, dx = Math.max(aw / 4, 30), dy = Math.max(ah / 4, 26); for (const [a, b, c] of [[0, 0, 0], [0, -1, 6], [0, 1, 6], [-1, 0, 6], [1, 0, 6], [1, -1, 10], [-1, 1, 10], [1, 1, 10], [-1, -1, 10]]) C.push([x + a * dx, y + b * dy, c]); if (aw < w) for (const a of [-1, 1]) for (const b of [0, -1, 1]) C.push([x + a * (aw / 2 + w / 2 + 4), y + b * ah / 3, 14]); }
        else if (q.kind === 'water') for (const a of [0, -1, 1, -2, 2]) for (const b of [0, -1, 1]) C.push([x + a * 60, y + b * 44, Math.abs(a) * 5 + Math.abs(b) * 4]);
        else { const r = 20; for (const [a, b, c] of [[1, -1, 0], [1, 0, 1], [1, 1, 2], [-1, -1, 3], [-1, 0, 4], [-1, 1, 5], [0, -1, 2], [0, 1, 3]]) C.push([x + a * (w / 2 + r * (b ? .55 : 1)), y + b * (h / 2 + r * (a ? .35 : 1)), c]); if (q.kind === 'stream') for (const p of q.L) C.push([px(p[0]) + w / 2 + 14, py(p[1]), 8]); }
        let best = null; for (const [cx, cy, c] of C) { const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2; let v = c; for (const b of box) { const ox = Math.min(x1, b[2]) - Math.max(x0, b[0]), oy = Math.min(y1, b[3]) - Math.max(y0, b[1]); if (ox > 0 && oy > 0) v += 60 + ox * oy / 40; } for (const p of pt) if (p[0] > x0 - 6 && p[0] < x1 + 6 && p[1] > y0 - 4 && p[1] < y1 + 4) v += 26; v += 3 * (Math.max(0, R.x + 14 - x0) + Math.max(0, x1 - R.x - R.w + 14) + Math.max(0, R.y + 14 - y0) + Math.max(0, y1 - R.y - R.h + 14)); if (!best || v < best[0]) best = [v, cx, cy, x0, y0, x1, y1]; }
        box.push(best.slice(3)); out[n] = { x: best[1], y: best[2] - (q.note ? 17 : 0), size, T };
      }
      return out;
    });
    I.forEach((q, i) => {
      const u = up(i, .6), x = X(q.at[0]), y = Y(q.at[1]), on = E.said(q.n); if (u <= 0 || z < .98) return;
      if (q.kind === 'spot') { ring(g, x, y, 12 + 10 * on, tint(P.blue, .35 * u), 3); dot(g, x, y, 9 * u, P.blue); dot(g, x, y, 3.4 * u, PAPER); }
      const l = L[i]; halo(g, l.T, l.x, l.y, { align: 'center', valign: 'mid', color: q.kind === 'spot' ? INK : q.kind === 'area' ? mix(colr(i), '#000000', .2) : /road|wall/i.test(q.n) ? P.coral : P.cyan, reveal: u });
      if (q.note) W(g, q.note, l.x, l.y + l.size * .56 + 18, { size: 28, color: BODY, u: clamp(u * 2 - 1) });
    });
    g.restore();
  },
});
function smooth(L) { if (L.s) return L.s; const o = []; for (let i = 0; i < L.length - 1; i++) { const a = L[i - 1] || L[i], b = L[i], c = L[i + 1], d = L[i + 2] || c; for (let q = 0; q < 6; q++) { const t = q / 6; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } o.push(L[L.length - 1]); return (L.s = o); }
void GREY; void MUTE; void TAU; void eo;
export const slab = (g, x, y, w, h, c, u, on = 0) => { if (u <= 0) return; const k = lerp(.95, 1, eo(u)); g.save(); g.globalAlpha *= clamp(u * 1.6); rrect(g, x - w * k / 2, y - h * k / 2, w * k, h * k, Math.min(22, h * .2)); g.fillStyle = tint(c, .085 + .07 * on); g.fill(); if (on > 0) { g.lineWidth = 2.6; g.strokeStyle = tint(c, .8 * on); g.stroke(); } g.restore(); };
export const mono = (g, s, x, y, size, c = INK, w = 500, al = 'left') => { g.save(); g.font = `${w} ${size}px "Geist Mono",Consolas,monospace`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); g.restore(); };
