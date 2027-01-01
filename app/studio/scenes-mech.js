/* Mechanics, waves, heat: simulations driven by the real equations.
   The physics sits in small exported functions, so tests/sums-mech.mjs can hold them to closed-form answers. */
import { coilSpring, scene, P, INK, MUTE, GREY, FAINT, TAU, PI, clamp, lerp, eo, eio, tint, mix, stroke, line, dot, arrow, polyline, arc, rrect, ball, fillPoly, txt, lay, nums, nice, hash1 } from './kit.js';

const RAD = PI / 180, G0 = 9.8, GAS = 8.314;
const W = (g, s, x, y, o = {}) => txt(g, s, x, y, { words: true, halo: true, size: 32, ...o });
const val = (raw, re, d) => { const m = new RegExp(`\\b(?:${re})\\s*(?:=|of|is|:)?\\s*(-?\\d*\\.?\\d+)`, 'i').exec(raw); return m ? parseFloat(m[1]) : d; };
/* no words inside a picture: symbols sit in it, names and readings are written in the lines below, one after another */
const sym = (g, s, x, y, o = {}) => txt(g, s, x, y, { halo: true, size: 34, ...o });
/* never more than two lines at once: with three, the oldest lifts away as the newest arrives */
const below = (g, B, rows) => rows.forEach((row, i) => { const on = q => Math.max(0, ...q.map(z => z[2] ?? 1)), later = rows.length > 2 ? rows.slice(i + 1).reduce((a, q) => a + on(q), 0) : rows.length - 1 - i, out = rows.length > 2 ? clamp(2 - later) : 1; if (out <= 0) return; const y = B.y + B.h - 24 - later * 50, gap = 46; let size = 30, L = row.map(q => lay(q[0], size, { words: !q[3] })), wide = () => L.reduce((a, l) => a + l.w, gap * (L.length - 1)); if (wide() > B.w - 20) { size = Math.floor(size * (B.w - 20) / wide()); L = row.map(q => lay(q[0], size, { words: !q[3] })); } let x = B.x + (B.w - wide()) / 2; row.forEach((q, j) => { if ((q[2] ?? 1) > 0) txt(g, L[j], x, y, { align: 'left', color: q[1] || INK, u: q[2] ?? 1, alpha: out }); x += L[j].w + gap; }); });
const vec = (g, x, y, dx, dy, c, w = 6) => { const l = Math.hypot(dx, dy); if (l > 6) arrow(g, x, y, x + dx, y + dy, c, w, { head: Math.min(22, l * .45) }); };
const fill = (g, x, y, w, h, c, r = 8) => { if (w <= 0 || h <= 0) return; rrect(g, x, y, w, h, Math.min(r, w / 2, h / 2)); g.fillStyle = c; g.fill(); };
const frame = (g, x0, y0, x1, y1, u, xl, yl) => { line(g, x0, y1, lerp(x0, x1, u), y1, GREY, 2.4); line(g, x0, y1, x0, lerp(y1, y0, u), GREY, 2.4); if (xl) W(g, xl, x1, y1 + 30, { size: 27, color: MUTE, align: 'right', u }); if (yl) W(g, yl, x0, y0 - 24, { size: 27, color: MUTE, align: 'left', u }); };

/* ---------- a thrown ball in air ---------- */
export function flight(v, deg, k, g = G0, dt = .004) {   // drag k|v|v per unit mass, fourth order Runge-Kutta
  const f = s => { const q = k * Math.hypot(s[2], s[3]); return [s[2], s[3], -q * s[2], -g - q * s[3]]; }, add = (s, d, h) => s.map((z, i) => z + d[i] * h);
  let s = [0, 0, v * Math.cos(deg * RAD), v * Math.sin(deg * RAD)], t = 0; const L = [[0, ...s]];
  while (t < 200) { const a = f(s), b = f(add(s, a, dt / 2)), c = f(add(s, b, dt / 2)), d = f(add(s, c, dt)), n = s.map((z, i) => z + dt / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i])); if (n[1] < 0) { const q = s[1] / (s[1] - n[1]); L.push([t + dt * q, ...s.map((z, i) => lerp(z, n[i], q))]); break; } s = n; t += dt; L.push([t, ...s]); }
  return L;
}
const atT = (L, t) => { let lo = 0, hi = L.length - 1; if (t >= L[hi][0]) return L[hi]; while (hi - lo > 1) { const m = lo + hi >> 1; if (L[m][0] > t) hi = m; else lo = m; } const q = (t - L[lo][0]) / (L[hi][0] - L[lo][0] || 1); return L[lo].map((z, i) => lerp(z, L[hi][i], q)); };
scene('dragshot', {
  span: 8, wide: true, as: ['airresistance', 'airdrag', 'projectilewithdrag', 'dragforce'], sig: 'dragshot speed 40 angle 45      (a baseball with and without air; also: mass 0.145 diameter 0.073 cd 0.35)', words: ['air resistance', 'drag', 'terminal velocity', 'thrown', 'projectile', 'baseball'],
  read: raw => { const n = nums(raw); return { v: clamp(val(raw, 'speed|velocity|v', n[0] ?? 40), 3, 200), a: clamp(val(raw, 'angle', n[1] ?? 45), 8, 82), m: val(raw, 'mass', .145) || .145, d: val(raw, 'diameter', .073) || .073, cd: val(raw, 'cd|coefficient', .35) }; },
  draw(g, E) {
    const s = E.st, R = { ...E.R, h: E.R.h - 110 }, v = E.knob('speed', s.v, s.v * .3, s.v * 1.5, 'speed (m/s)', 0), a = E.knob('angle', s.a, 8, 82, 'launch angle (°)', 0), k = .5 * 1.2 * s.cd * PI * s.d * s.d / 4 / s.m;
    const A = E.memo(`dA${v}|${a}`, () => flight(v, a, 0)), B = E.memo(`dB${v}|${a}|${k}`, () => flight(v, a, k));
    const xm = A.at(-1)[1], ym = Math.max(...A.map(q => q[2])), px = R.w - 90, py = R.h - 170, sc = Math.min(px / xm, py / ym), x0 = R.x + (R.w - xm * sc) / 2, y0 = R.y + R.h - 90, X = x => x0 + x * sc, Y = y => y0 - y * sc, u = E.p(0, .7);
    const T = A.at(-1)[0], t = T * clamp((E.t - 1) / 5), path = (L, c, w, dash) => { const p = []; for (const q of L) { if (q[0] > t) break; p.push([X(q[1]), Y(q[2])]); } const e = atT(L, t); p.push([X(e[1]), Y(e[2])]); polyline(g, p, c, w, dash ? { dash } : {}); return e; };
    line(g, R.x + 10, y0, lerp(R.x + 10, R.x + R.w - 10, u), y0, INK, 3.4); arc(g, X(0), Y(0), 66, 0, a * RAD, MUTE, 3, { u }); sym(g, `${nice(a, 0)}°`, x0 + 104 * Math.cos(a * RAD / 2), y0 - 104 * Math.sin(a * RAD / 2), { size: 28, color: MUTE, u });
    const p = path(A, tint(P.blue, .6), 4, [12, 10]), q = path(B, P.coral, 6);
    ball(g, X(p[1]), Y(p[2]), 15, '#7E97C9'); ball(g, X(q[1]), Y(q[2]), 19, P.coral);
    const Fv = 140 / (s.m * G0), sp = Math.hypot(q[3], q[4]), F = s.m * k * sp * sp;
    if (t < B.at(-1)[0] && E.t > 1.2) { vec(g, X(q[1]), Y(q[2]), 0, s.m * G0 * Fv, P.violet, 5); sym(g, 'mg', X(q[1]) + 34, Y(q[2]) + s.m * G0 * Fv - 12, { color: P.violet, size: 30 }); const l = Math.min(F * Fv, 260); if (sp > 1) { vec(g, X(q[1]), Y(q[2]), -q[3] / sp * l, q[4] / sp * l, P.green, 5); if (l > 40) sym(g, 'F_d', X(q[1]) - q[3] / sp * (l + 34), Y(q[2]) + q[4] / sp * (l + 34), { color: P.green, size: 30 }); } }
    const done = eio(clamp((E.t - 6) / .9)), end = B.at(-1), lost = .5 * s.m * v * v - (.5 * s.m * sp * sp + s.m * G0 * q[2]);
    if (done > 0) { line(g, X(0), y0 + 24, X(end[1] * done), y0 + 24, P.coral, 6); line(g, X(0), y0 + 48, X(xm * done), y0 + 48, tint(P.blue, .9), 6); [[end[1], 24, P.coral], [xm, 48, P.blue]].forEach(([d, dy, c]) => line(g, X(d * done), y0 + dy - 10, X(d * done), y0 + dy + 10, c, 4)); }
    below(g, E.R, [[[`dashed, no air: ${nice(xm, 1)} m`, P.blue, E.p(6.6)], [`solid, with air: ${nice(end[1], 1)} m`, P.coral, E.p(7.1)], [`launched at ${nice(v, 0)} m/s`, MUTE, E.p(1)]], [...(t < B.at(-1)[0] ? [['mg: weight', P.violet, E.p(1.4)], ['$F_d$: air drag, same scale', P.green, E.p(1.8)]] : []), [`energy given to the air ${nice(Math.max(0, lost), 0)} of ${nice(.5 * s.m * v * v, 0)} J`, MUTE, E.p(2.2)]]]);
  },
});

/* ---------- a pendulum swung small and wide ---------- */
export const agm = (a, b) => { for (let i = 0; i < 30; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return a; };
export const swingPeriod = (L, deg, g = G0) => TAU * Math.sqrt(L / g) / agm(1, Math.cos(deg * RAD / 2));
export function swing(th0, om0, T, dt = .004) { const L = [th0]; let th = th0, w = 0; for (let t = dt; t <= T + dt; t += dt) { w -= om0 * om0 * Math.sin(th) * dt / 2; th += w * dt; w -= om0 * om0 * Math.sin(th) * dt / 2; L.push(th); } return L; }
scene('bigswing', {
  span: 10, wide: true, as: ['largeamplitude', 'largeswing', 'nonlinearpendulum', 'largeanglependulum'], sig: 'bigswing 120      (two pendulums, a small swing and this wide one: the wide one is slower; length 1)', words: ['large amplitude', 'small angle', 'pendulum', 'nonlinear', 'period'],
  read: raw => { const n = nums(raw); return { a: clamp(val(raw, 'angle', n[0] ?? 120), 20, 170), L: val(raw, 'length', 1) || 1 }; },
  draw(g, E) {
    const s = E.st, R = { ...E.R, h: E.R.h - 110 }, a = E.knob('angle', s.a, 20, 170, 'wide swing (°)', 0), a0 = 10, om = Math.sqrt(G0 / s.L), T0 = swingPeriod(s.L, a0), T1 = swingPeriod(s.L, a), span = 4.2 * T0;
    const S = E.memo('s0' + s.L, () => swing(a0 * RAD, om, span)), B = E.memo('s1' + a + '|' + s.L, () => swing(a * RAD, om, span)), t = clamp((E.t - 1) * span / 8.5, 0, span), at = L => { const i = t / .004, j = Math.floor(i); return lerp(L[j], L[Math.min(L.length - 1, j + 1)], i - j); };
    const u = E.p(0, .7), len = Math.min(R.h * .33, R.w * .14), px = R.x + len + 70, py = R.y + R.h * .46, bob = (th, c, r) => { const x = px + len * Math.sin(th), y = py + len * Math.cos(th); line(g, px, py, lerp(px, x, u), lerp(py, y, u), INK, 3.2); ball(g, x, y, r * u, c); };
    arc(g, px, py, len, -PI / 2 - a * RAD, -PI / 2 + a * RAD, GREY, 2.4, { u, dash: [8, 9] }); line(g, px - 60, py, px + 60, py, INK, 5, { u }); bob(at(B), P.coral, 24); bob(at(S), P.blue, 20);
    const x0 = px + len + 130, x1 = R.x + R.w - 30, ym = py, A = Math.min(150, R.h * .26), X = z => lerp(x0, x1, z / span);
    line(g, x0, ym, lerp(x0, x1, u), ym, GREY, 2); line(g, x0, ym - A - 20, x0, ym + A + 20, GREY, 2, { u }); sym(g, '\\theta/\\theta_0', x0, ym - A - 46, { align: 'left', size: 28, color: MUTE, u }); sym(g, 't', x1, ym + A + 26, { align: 'right', size: 28, color: MUTE, u });
    [[S, a0, P.blue], [B, a, P.coral]].forEach(([L, amp, c]) => { const p = []; for (let z = 0; z <= t; z += span / 400) p.push([X(z), ym - A * L[Math.round(z / .004)] / (amp * RAD)]); polyline(g, p, c, 4.6); if (p.length) dot(g, ...p.at(-1), 9, c); });
    const mark = (T, amp, c, yy, v) => { if (v <= 0) return; line(g, X(0), yy, X(T * v), yy, c, 5); line(g, X(T), yy - 9, X(T), yy + 9, c, 4, { u: v }); sym(g, amp === a0 ? 'T_0' : 'T', X(T) + 16, yy, { align: 'left', color: c, size: 30, u: v }); };
    mark(T0, a0, P.blue, ym + A + 70, clamp((t - T0) / .5)); mark(T1, a, P.coral, ym + A + 122, clamp((t - T1) / .5));
    below(g, E.R, [[[`blue, ${nice(a0, 0)}° swing: $T_0$ = ${nice(T0)} s`, P.blue, clamp((t - T0) / .5)], [`coral, ${nice(a, 0)}° swing: $T$ = ${nice(T1)} s`, P.coral, clamp((t - T1) / .5)]], [[`same length, same gravity: the wide swing takes ${nice((T1 / T0 - 1) * 100, 0)}% longer`, P.violet, clamp((t - T1 - .5) / .8)]]]);
  },
});

/* ---------- a driven, damped oscillator and its resonance curve ---------- */
export const response = (r, z) => ({ A: 1 / Math.hypot(1 - r * r, 2 * z * r), phi: Math.atan2(2 * z * r, 1 - r * r) });
scene('resonancecurve', {
  span: 11, wide: true, as: ['forcedoscillation', 'drivenoscillation', 'drivendamped', 'forcedvibration', 'qfactor'], sig: 'resonancecurve 0.1      (damping ratio: shake a mass slowly, then faster, and draw how far it swings and how late)', words: ['resonance', 'driven', 'forced oscillation', 'damping', 'amplitude', 'natural frequency', 'phase lag'],
  read: raw => ({ z: clamp(val(raw, 'damping|zeta|ratio', nums(raw)[0] ?? .1), .04, .9) }),
  draw(g, E) {
    const s = E.st, R = { ...E.R, h: E.R.h - 110 }, z = E.knob('zeta', s.z, .04, .9, 'damping ratio'), u = E.p(0, .7), W0 = 5.2, lo = .15, hi = 2.2;
    const f = clamp((E.t - 1) / 9), r = lerp(lo, hi, f), ph = E.memo('ph', () => { const L = [0]; for (let i = 1; i <= 1200; i++) { const t = i / 100; L.push(L[i - 1] + W0 * lerp(lo, hi, clamp((t - 1) / 9)) / 100); } return L; }), i = clamp(E.t * 100, 0, 1199), drive = lerp(ph[Math.floor(i)], ph[Math.floor(i) + 1], i % 1);
    const q = response(r, z), peak = 1 / (2 * z * Math.sqrt(1 - z * z)), top = Math.max(2.4, z < .7 ? peak : 1);
    const mx = R.x + 150, hy = R.y + 90, rest = R.y + R.h * .55, amp = Math.min(R.h * .25 / top, 34), yd = hy + amp * Math.cos(drive), ym = rest + amp * q.A * Math.cos(drive - q.phi);
    line(g, mx - 90, hy - amp - 14, mx + 90, hy - amp - 14, INK, 5, { u }); line(g, mx, hy - amp - 14, mx, yd, P.violet, 7, { u }); line(g, mx - 34, yd, mx + 34, yd, P.violet, 8, { u });
    g.save(); g.globalAlpha *= u; coilSpring(g, mx, yd, mx, ym - 40, { n: 9, r: 28, w: 6 }); rrect(g, mx - 52, ym - 40, 104, 80, 12); g.fillStyle = mix(P.blue, '#FFFFFF', .8); g.fill(); stroke(g, P.blue, 4); g.restore();
    line(g, mx - 100, rest, mx + 100, rest, GREY, 2, { u, dash: [7, 8] });
    const x0 = R.x + 420, x1 = R.x + R.w - 40, y1 = R.y + R.h * .56, y0 = R.y + 60, X = v => lerp(x0, x1, v / hi), Y = v => lerp(y1, y0, v / (top * 1.08));
    frame(g, x0, y0, x1, y1, u); sym(g, 'A/X', x0, y0 - 24, { align: 'left', size: 28, color: MUTE, u });
    for (const zz of [.05, .2, .7]) { const P2 = [[], []]; for (let k = 0; k <= 440; k++) { const v = k / 200, A = response(v, zz).A; if (A <= top * 1.08) P2[v < 1 ? 0 : 1].push([X(v), Y(A)]); } const cut = response(1, zz).A > top * 1.08; (cut ? P2 : [[...P2[0], ...P2[1]]]).forEach(p => polyline(g, p, tint(GREY, .55), 2.4, { u: E.p(.4) })); }
    const c = []; for (let k = 0; k <= 300; k++) { const v = lerp(0, r, k / 300); c.push([X(v), Y(response(v, z).A)]); } polyline(g, c, P.blue, 5); dot(g, X(r), Y(q.A), 12, P.coral);
    line(g, x0, Y(1), x1, Y(1), GREY, 1.8, { dash: [6, 9], u }); W(g, '1', x0 - 16, Y(1), { size: 27, color: MUTE, u });
    const py1 = R.y + R.h - 46, py0 = y1 + 76, PY = v => lerp(py1, py0, v / PI);
    frame(g, x0, py0, x1, py1, u); sym(g, '\\phi', x0 + 6, py0 - 24, { align: 'left', size: 30, color: MUTE, u }); sym(g, '\\omega/\\omega_0', x1, py1 + 30, { align: 'right', size: 28, color: MUTE, u }); W(g, '0°', x0 - 16, py1, { size: 27, color: MUTE, align: 'right', u }); W(g, '180°', x0 - 16, py0, { size: 27, color: MUTE, align: 'right', u });
    const pp = []; for (let k = 0; k <= 300; k++) { const v = lerp(0, r, k / 300); pp.push([X(v), PY(response(v, z).phi)]); } polyline(g, pp, P.violet, 4.4); dot(g, X(r), PY(q.phi), 10, P.violet);
    line(g, X(1), y0, X(1), py1, tint(P.coral, .7), 2.4, { u: E.p(.8), dash: [9, 9] }); [0, 1, 2].forEach(v => W(g, `${v}`, X(v), py1 + 28, { size: 27, color: MUTE, u }));
    below(g, E.R, [[['violet bar: the hand that shakes, swing X', P.violet, E.p(.8)], ['block: the mass, swing A', P.blue, E.p(1.2)], ['\u03c6: how late the mass is', MUTE, E.p(1.6)]], [[`now \u00d7${nice(q.A, 1)}, ${nice(q.phi / RAD, 0)}° late`, INK, E.p(2)], ...(z < .7 ? [[`at most \u00d7${nice(peak, 1)}, near the natural speed`, P.coral, clamp((r - 1) * 6)]] : [])]]);
  },
});

/* ---------- one collision seen from the floor and from the centre of mass ---------- */
export function collide(m, n, a, b, e = 1) { const M = m + n, V = (m * a + n * b) / M, u1 = a - V, u2 = b - V; return { V, u1, u2, v1: V - e * u1, v2: V - e * u2 }; }
scene('comframe', {
  span: 8, wide: true, as: ['centreofmassframe', 'centerofmassframe', 'zeromomentumframe', 'centreofmass'], sig: 'comframe 3 kg at 2; 1 kg at -2      (the same crash seen from the floor and from the centre of mass; add: e 0.5, or stick)', words: ['centre of mass', 'center of mass', 'frame of reference', 'collision', 'momentum', 'kinetic energy'],
  read(raw) { const p = String(raw).split(/\s*[;|]\s*/).map(z => nums(z)).filter(z => z.length > 1), a = p[0] || [3, 2], b = p[1] || [1, -1]; return { m: Math.abs(a[0]) || 1, n: Math.abs(b[0]) || 1, a: a[1] <= b[1] ? b[1] + 2 : a[1], b: b[1], e: /stick|together|perfectly inelastic/i.test(raw) ? 0 : clamp(val(raw, 'e|restitution', 1), 0, 1) }; },
  draw(g, E) {
    const s = E.st, R = { ...E.R, h: E.R.h - 150 }, m = E.knob('m1', s.m, .2, s.m * 4, 'mass 1 (kg)', 1), n = E.knob('m2', s.n, .2, s.n * 4, 'mass 2 (kg)', 1), e = E.knob('e', s.e, 0, 1, 'bounciness'), c = collide(m, n, s.a, s.b, e), M = m + n;
    const r = z => 26 + 30 * Math.cbrt(z / Math.max(m, n)), r1 = r(m), r2 = r(n), d = r1 + r2, t = clamp((E.t - 1) * .8, 0, 4) - 2, u = E.p(0, .7), cx = R.x + R.w / 2;
    let k = 260; for (const tt of [-2, 2]) for (const [o, v, w, rr] of [[-n / M * d, s.a, c.v1, r1], [m / M * d, s.b, c.v2, r2]]) for (const sh of [c.V, 0]) { const vel = (tt < 0 ? v : w) - c.V + sh; if (Math.abs(vel * tt) > 1e-6) k = Math.min(k, (R.w / 2 - 20 - rr - Math.sign(vel * tt) * o) / Math.abs(vel * tt)); }
    const row = (y, shift) => {
      line(g, R.x + 10, y + Math.max(r1, r2), lerp(R.x + 10, R.x + R.w - 10, u), y + Math.max(r1, r2), tint(INK, .5), 2.4);
      const base = y + Math.max(r1, r2), xc = cx + k * shift * t, x1 = cx - n / M * d + k * (shift + (t < 0 ? c.u1 : c.v1 - c.V)) * t, x2 = cx + m / M * d + k * (shift + (t < 0 ? c.u2 : c.v2 - c.V)) * t, v1 = (t < 0 ? s.a : c.v1) - c.V + shift, v2 = (t < 0 ? s.b : c.v2) - c.V + shift;
      [[x1, r1, v1, m, P.blue], [x2, r2, v2, n, P.coral]].forEach(([x, rr, v, mass, col]) => { ball(g, x, base - rr, rr * u, col); if (Math.abs(v) > .02) { vec(g, x, base - 2 * rr - 16, clamp(v * 30, E.R.x + 10 - x, E.R.x + E.R.w - 10 - x), 0, col, 5.5); } sym(g, mass === m && col === P.blue ? 'm_1' : 'm_2', x, base + 30, { color: col, size: 28, u }); });
      line(g, xc, y - 74, xc, base + 6, P.violet, 2.6, { u, dash: [7, 8] }); dot(g, xc, base, 9 * u, P.violet);
    };
    const y1 = R.y + 120, y2 = R.y + R.h * .62;
    row(y1, c.V); row(y2, 0);
    const Kc = .5 * M * c.V * c.V, Kr = .5 * m * c.u1 * c.u1 + .5 * n * c.u2 * c.u2, now = Kr * (t < 0 ? 1 : e * e), tot = Kc + Kr, bw = R.w - 20, by = R.y + R.h - 34, v = E.p(.8);
    fill(g, R.x + 10, by, bw * Kc / tot * v, 30, P.violet); fill(g, R.x + 10 + bw * Kc / tot + 3, by, bw * now / tot * v - 3, 30, P.green);
    if (now < Kr - 1e-9) fill(g, R.x + 10 + bw * (Kc + now) / tot + 3, by, bw * (Kr - now) / tot - 3, 30, FAINT);
    const sp = (p, q) => `${nice(p, 2)} and ${nice(q, 2)} m/s`, hit = t >= 0;
    below(g, E.R, [[[`upper track, from the floor: ${sp(hit ? c.v1 : s.a, hit ? c.v2 : s.b)}`, INK, E.p(1)], [`lower, riding with the centre of mass (violet): ${sp((hit ? c.v1 : s.a) - c.V, (hit ? c.v2 : s.b) - c.V)}`, P.violet, E.p(1.5)]], [[`seen from the balance point the momenta are equal and opposite, ${nice(m * Math.abs(c.u1) * (hit ? e : 1), 2)} kg\u00b7m/s each`, MUTE, E.p(2)]], [[`violet bar, the drift: ${nice(Kc, 2)} J, never changes`, P.violet, E.p(2.5)], [hit && e < 1 ? `green, relative motion: ${nice(now, 2)} J; ${nice(Kr - now, 2)} J became heat` : `green, relative motion: ${nice(now, 2)} J`, P.green, E.p(3)]]]);
  },
});

/* ---------- Hohmann transfer ---------- */
export function hohmann(mu, r1, r2) { const a = (r1 + r2) / 2, v1 = Math.sqrt(mu / r1), v2 = Math.sqrt(mu / r2), p = Math.sqrt(mu * (2 / r1 - 1 / a)), q = Math.sqrt(mu * (2 / r2 - 1 / a)); return { a, e: Math.abs(r2 - r1) / (r1 + r2), v1, v2, p, q, d1: p - v1, d2: v2 - q, T: PI * Math.sqrt(a * a * a / mu) }; }
export const kepler = (M, e) => { let z = M + e * Math.sin(M); for (let i = 0; i < 12; i++) z -= (z - e * Math.sin(z) - M) / (1 - e * Math.cos(z)); return z; };
scene('transfer', {
  span: 12, wide: true, as: ['hohmann', 'orbittransfer', 'visviva'], sig: 'transfer 6771 42164      (two circular orbit radii in km round the Earth; or: transfer mars)', words: ['transfer orbit', 'Hohmann', 'delta v', 'geostationary', 'spacecraft', 'orbit'],
  read(raw) { const mars = /mars/i.test(raw), n = nums(raw).filter(z => z > 6400); if (mars) return { mu: 1.32712e11, r1: 149.6e6, r2: 227.9e6, sun: true }; const r1 = n[0] || 6771, r2 = n[1] || 42164; return { mu: 398600, r1: Math.min(r1, r2), r2: Math.max(r1, r2) === Math.min(r1, r2) ? r1 * 2 : Math.max(r1, r2) }; },
  draw(g, E) {
    const s = E.st, R = { ...E.R, h: E.R.h - 150 }, h = hohmann(s.mu, s.r1, s.r2), u = E.p(0, .8), rad = Math.min(R.h * .46, R.w * .25), cx = R.x + rad + 40, cy = R.y + R.h / 2, k = rad / s.r2, rate = h.T / 5.2;
    const t1 = 2.4 * rate, t = Math.max(0, E.t - .8) * rate, n1 = Math.sqrt(s.mu / s.r1 ** 3), n2 = Math.sqrt(s.mu / s.r2 ** 3), phase = t < t1 ? 0 : t < t1 + h.T ? 1 : 2;
    const where = tt => { if (tt < t1) { const a = PI + n1 * (tt - t1); return [s.r1, a, h.v1]; } if (tt < t1 + h.T) { const z = kepler(PI * (tt - t1) / h.T, h.e), r = h.a * (1 - h.e * Math.cos(z)), nu = 2 * Math.atan2(Math.sqrt(1 + h.e) * Math.sin(z / 2), Math.sqrt(1 - h.e) * Math.cos(z / 2)); return [r, PI + nu, Math.sqrt(s.mu * (2 / r - 1 / h.a))]; } return [s.r2, n2 * (tt - t1 - h.T), h.v2]; };
    const XY = (r, a) => [cx + r * k * Math.cos(a), cy - r * k * Math.sin(a)], circ = (r, c, w, dash) => polyline(g, Array.from({ length: 121 }, (_, i) => XY(r, PI + i * TAU / 120)), c, w, { u, dash });
    const body = s.sun ? 14 : Math.max(9, 6371 * k); ball(g, cx, cy, body * u, s.sun ? '#E9A23B' : P.blue);
    circ(s.r1, tint(P.green, .75), 3); circ(s.r2, tint(P.violet, .75), 3);
    const half = Array.from({ length: 121 }, (_, i) => { const nu = PI * i / 120; return XY(h.a * (1 - h.e * h.e) / (1 + h.e * Math.cos(nu)), PI + nu); }); polyline(g, half, tint(GREY, .7), 2.6, { u, dash: [9, 9] });
    if (phase > 0) { const p = [], end = Math.min(t, t1 + h.T); for (let i = 0; i <= 120; i++) { const w = where(lerp(t1, end - 1e-6 * rate, i / 120)); p.push(XY(w[0], w[1])); } polyline(g, p, P.coral, 5.5); }
    const w = where(t), at = XY(w[0], w[1]); ball(g, at[0], at[1], 14 * u, INK);
    const burn = (tt, a, r, dv) => { const q = (t - tt) / rate; if (q < 0 || q > 1.3) return; const p = XY(r, a), o = clamp(1.3 - q) / 1; g.save(); g.globalAlpha *= clamp(o * 2); const tx = -Math.sin(a), ty = -Math.cos(a); vec(g, p[0], p[1], tx * 90 * eo(q * 3), ty * 90 * eo(q * 3), P.coral, 8); g.restore(); };
    burn(t1, PI, s.r1, h.d1); burn(t1 + h.T, 0, s.r2, h.d2);
    const x0 = cx + rad + 150, x1 = R.x + R.w - 30, y0 = R.y + 80, y1 = R.y + R.h - 60, tot = t1 + h.T + 2.4 * rate, X = tt => lerp(x0, x1, tt / tot), Y = v => lerp(y1, y0, v / (h.p * 1.12));
    frame(g, x0, y0 - 16, x1, y1, u); sym(g, 'v', x0, y0 - 40, { align: 'left', size: 30, color: MUTE, u }); sym(g, 't', x1, y1 + 30, { align: 'right', size: 30, color: MUTE, u });
    const pts = []; for (let i = 0; i <= 400; i++) { const tt = tot * i / 400; if (tt > t) break; pts.push([X(tt), Y(where(tt)[2])]); } polyline(g, pts, INK, 4.4); if (pts.length) dot(g, ...pts.at(-1), 9, INK);
    const tick = (v, c, v0) => { if (v0 > 0) { line(g, x0 - 8, Y(v), x0 + 8, Y(v), c, 5); sym(g, nice(v, 2), x0 - 16, Y(v), { align: 'right', size: 27, color: c, u: v0 }); } };
    tick(h.v1, P.green, u); tick(h.v2, P.violet, clamp((t - t1 - h.T) / rate * 2)); tick(h.p, P.coral, clamp((t - t1) / rate * 2));
    const hours = h.T / 3600, b1 = clamp((t - t1) / rate * 2), b2 = clamp((t - t1 - h.T) / rate * 2);
    below(g, E.R, [[[`round the ${s.sun ? 'Sun' : 'Earth'}: green orbit ${nice(h.v1, 2)} km/s, violet orbit ${nice(h.v2, 2)} km/s`, INK, E.p(1)]], [[`first burn +${nice(h.d1, 2)} km/s, up to ${nice(h.p, 2)}`, P.coral, b1], [`coast half an ellipse, ${hours > 72 ? nice(hours / 24, 0) + ' days' : nice(hours, 2) + ' hours'}, slowing to ${nice(h.q, 2)}`, MUTE, clamp((t - t1) / rate - .8)], [`second burn +${nice(h.d2, 2)}`, P.coral, b2]], [[`${nice(h.d1 + h.d2, 2)} km/s in all: pushed forward twice, yet it ends up slower`, P.violet, clamp((t - t1 - h.T) / rate - .8)]]]);
  },
});

/* ---------- a packet of waves: crests and group at different speeds ---------- */
export const MEDIA = {
  water: { name: 'deep water', lam: 10, w: k => Math.sqrt(G0 * k), ratio: .5, law: '\\omega = \\sqrt{gk}' },
  ripple: { name: 'tiny ripples', lam: .005, w: k => Math.sqrt(.072 / 1000 * k * k * k), ratio: 1.5, law: '\\omega = \\sqrt{\\sigma k^3/\\rho}' },
  light: { name: 'light in empty space', lam: 5e-7, w: k => 2.998e8 * k, ratio: 1, law: '\\omega = ck' },
};
export function packet(m, lam = m.lam, N = 41) { const k0 = TAU / lam, sx = 1.3 * lam, C = []; let sum = 0; for (let j = 0; j < N; j++) { const dk = (j / (N - 1) - .5) * 6 / sx, a = Math.exp(-dk * dk * sx * sx / 2); C.push([k0 + dk, m.w(k0 + dk), a]); sum += a; } C.forEach(c => { c[2] /= sum; }); const vp = m.w(k0) / k0; return { k0, C, vp, vg: (m.w(k0 * 1.0001) - m.w(k0 * .9999)) / (k0 * .0002), at(x, t) { let c = 0, s = 0; for (const [k, w, a] of C) { const q = k * x - w * t; c += a * Math.cos(q); s += a * Math.sin(q); } return [c, Math.hypot(c, s)]; } }; }
scene('wavegroup', {
  span: 11, wide: true, as: ['groupvelocity', 'groupspeed', 'phasevelocity', 'phasespeed', 'dispersionrelation', 'dispersivewaves'], sig: 'wavegroup water      (or: ripples / light: a bunch of waves, one crest against the whole group)', words: ['group velocity', 'group speed', 'phase velocity', 'wave packet', 'dispersion relation', 'water waves'],
  read: raw => ({ k: /ripple|capillar/i.test(raw) ? 'ripple' : /light|vacuum|sound|string/i.test(raw) ? 'light' : 'water' }),
  draw(g, E) {
    const M = MEDIA[E.st.k], R = { ...E.R, h: E.R.h - 150 }, Q = E.memo('pk' + E.st.k, () => packet(M)), lam = M.lam, u = E.p(0, .7);
    const L = 14 * lam, x0 = R.x + 20, x1 = R.x + R.w - 20, X = x => lerp(x0, x1, x / L), ym = R.y + R.h * .3, H = Math.min(130, R.h * .2), t = clamp((E.t - 1) / 9) * 7.4 * lam / Q.vg, c = 3 * lam + Q.vg * t;
    const top = [], bot = [], wave = []; for (let i = 0; i <= 700; i++) { const x = L * i / 700, [y, env] = Q.at(x - 3 * lam, t); wave.push([X(x), ym - H * y]); if (i % 5 === 0) { top.push([X(x), ym - H * env]); bot.push([X(x), ym + H * env]); } }
    line(g, x0, ym, lerp(x0, x1, u), ym, tint(GREY, .5), 2); polyline(g, top, tint(P.violet, .65), 3, { u, dash: [10, 9] }); polyline(g, bot, tint(P.violet, .65), 3, { u, dash: [10, 9] }); polyline(g, wave, P.blue, 5, { u });
    const half = 2.2 * lam, rel = (((Q.vp - Q.vg) * t + half) % (2 * half) + 2 * half) % (2 * half) - half, n = Math.round((c + rel - 3 * lam - Q.vp * t) / lam), xd = 3 * lam + Q.vp * t + n * lam;
    const yd = Q.at(xd - 3 * lam, t)[0]; if (E.t > 1) dot(g, X(xd), ym - H * yd, 14, P.coral);
    const ye = ym + H + 40; dot(g, X(c), ye, 11, P.violet); line(g, X(3 * lam), ye, X(c), ye, P.violet, 4);
    const sp = v => (v > 1e6 ? '3 × 10^8 m/s' : v < 1 ? nice(v * 100, 1) + ' cm/s' : nice(v, 2) + ' m/s'), y2 = R.y + R.h * .72;
    const gx0 = R.x + R.w * .3, gx1 = R.x + R.w * .7, gy0 = R.y + R.h * .66, gy1 = R.y + R.h - 16, km = Q.k0 * 2, wm = M.w(km), GX = k => lerp(gx0, gx1, k / km), GY = w => lerp(gy1, gy0, w / wm);
    frame(g, gx0, gy0, gx1, gy1, u); sym(g, '\\omega', gx0 - 26, gy0 + 8, { size: 32, color: MUTE, u }); sym(g, 'k', gx1 + 26, gy1, { size: 32, color: MUTE, u }); polyline(g, Array.from({ length: 101 }, (_, i) => [GX(km * i / 100), GY(M.w(km * i / 100))]), P.blue, 4, { u: E.p(.5) });
    const w0 = M.w(Q.k0), v1 = E.p(1.8), v2 = E.p(2.4); line(g, GX(0), GY(0), GX(Q.k0 * 1.5), GY(w0 * 1.5), P.coral, 3, { u: v1 }); const d = Q.k0 * .55; line(g, GX(Q.k0 - d), GY(w0 - Q.vg * d), GX(Q.k0 + d), GY(w0 + Q.vg * d), P.violet, 5, { u: v2 }); dot(g, GX(Q.k0), GY(w0), 9 * u, INK);
    const y2sp = v => (v > 1e6 ? '3 \u00d7 10^8 m/s' : v < 1 ? nice(v * 100, 1) + ' cm/s' : nice(v, 2) + ' m/s');
    below(g, E.R, [[[`${M.name}, wavelength ${lam >= 1 ? nice(lam) + ' m' : lam >= .001 ? nice(lam * 1000) + ' mm' : nice(lam * 1e9, 0) + ' nm'}`, MUTE, E.p(.8)], [E.st.k === 'light' ? 'one speed for all: the shape never changes' : M.ratio < 1 ? 'crests run through the group and die at the front' : 'the group overtakes its own crests', INK, E.p(3)]], [[`dot: one crest, ${y2sp(Q.vp)}`, P.coral, E.p(1.4)], [`violet: the whole group, ${y2sp(Q.vg)}`, P.violet, E.p(2)]], [['slope of the thin chord gives the crest speed', P.coral, v1], ['slope of the tangent gives the group speed', P.violet, v2]]]);
  },
});

/* ---------- hard discs: equal speeds relax to the Maxwell spread ---------- */
export function discs(N = 220, frames = 600, sub = 3) {   // unit square, unit speed, equal masses
  const r = .016, p = [], v = [], side = Math.ceil(Math.sqrt(N)), F = [], dt = 1 / 60 * .22 / sub;
  for (let i = 0; i < N; i++) { p.push([(i % side + .5) / side, (Math.floor(i / side) + .5) / side]); const a = hash1(i * 3.17 + 1) * TAU; v.push([Math.cos(a), Math.sin(a)]); }
  for (let f = 0; f < frames; f++) {
    F.push(Float32Array.from({ length: 3 * N }, (_, i) => (i % 3 === 2 ? Math.hypot(...v[i / 3 | 0]) : p[i / 3 | 0][i % 3])));
    for (let s = 0; s < sub; s++) {
      for (let i = 0; i < N; i++) for (let d = 0; d < 2; d++) { p[i][d] += v[i][d] * dt; if (p[i][d] < r && v[i][d] < 0) v[i][d] *= -1; if (p[i][d] > 1 - r && v[i][d] > 0) v[i][d] *= -1; }
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const dx = p[j][0] - p[i][0]; if (dx > 2 * r || dx < -2 * r) continue; const dy = p[j][1] - p[i][1], q = dx * dx + dy * dy; if (q > 4 * r * r) continue; const a = ((v[j][0] - v[i][0]) * dx + (v[j][1] - v[i][1]) * dy) / q; if (a >= 0) continue; v[i][0] += a * dx; v[i][1] += a * dy; v[j][0] -= a * dx; v[j][1] -= a * dy; }
    }
  }
  return { F, N, r };
}
export const flat = (v, ms) => 2 * v / ms * Math.exp(-v * v / ms);   // Maxwell's spread for a gas moving in a plane, <v²> = ms
scene('speeds', {
  span: 11, wide: true, as: ['speeddistribution', 'molecularspeeds', 'maxwellspeeds', 'thermalequilibrium', 'equipartition'], sig: 'speeds 300      (nitrogen at this many kelvin: all start equally fast, collisions make the Maxwell spread)', words: ['speed distribution', 'molecular speeds', 'equilibrium', 'collisions', 'Maxwell', 'kinetic theory'],
  read: raw => ({ T: clamp(nums(raw)[0] || 300, 20, 5000) }),
  draw(g, E) {
    const R = { ...E.R, h: E.R.h - 110 }, S = E.memo('discs', () => discs()), rms = Math.sqrt(2 * 1.381e-23 * E.st.T / 4.652e-26), u = E.p(0, .7), side = Math.min(R.h - 10, R.w * .4), bx = R.x + 20, by = R.y + 10, f = clamp(Math.floor((E.t - 1) * 60), 0, S.F.length - 1), F = S.F[f];
    g.save(); g.globalAlpha *= u; rrect(g, bx, by, side, side, 6); stroke(g, INK, 3.4); for (let i = 0; i < S.N; i++) { const c = mix(P.blue, P.coral, clamp((F[3 * i + 2] - .4) / 1.4)); dot(g, bx + F[3 * i] * side, by + F[3 * i + 1] * side, S.r * side, c); } g.restore();
    const x0 = bx + side + 110, x1 = R.x + R.w - 30, y1 = by + side - 40, y0 = by + 60, vm = 2.6, nb = 20, X = v => lerp(x0, x1, v / vm), Y = d => lerp(y1, y0, d / 1.55), h = new Array(nb).fill(0), from = Math.max(0, f - 45);
    for (let j = from; j <= f; j++) for (let i = 0; i < S.N; i++) { const b = Math.min(nb - 1, Math.floor(S.F[j][3 * i + 2] / vm * nb + 1e-4)); h[b]++; }
    const norm = (f - from + 1) * S.N * vm / nb; frame(g, x0, y0 - 16, x1, y1, u); sym(g, 'f(v)', x0, y0 - 42, { align: 'left', size: 30, color: MUTE, u });
    h.forEach((n, b) => { const d = n / norm, top = Math.max(y0 - 44, Y(d)); fill(g, X(b * vm / nb) + 2, top, (x1 - x0) / nb - 4, (y1 - top) * u, tint(P.blue, .42), 4); });
    const v = clamp((E.t - 4) / 2); polyline(g, Array.from({ length: 121 }, (_, i) => [X(vm * i / 120), Y(flat(vm * i / 120, 1))]), P.coral, 5, { u: v });
    [0, .5, 1, 1.5, 2, 2.5].forEach(z => W(g, nice(z * rms, 0), X(z), y1 + 26, { size: 26, color: MUTE, u })); sym(g, 'v', x1 + 14, y1 - 22, { size: 30, color: MUTE, u });
    below(g, E.R, [[[f < 2 ? `${S.N} molecules, all starting at ${nice(rms, 0)} m/s` : `nitrogen at ${nice(E.st.T, 0)} K: ${S.N} molecules in a flat box, slowed down`, INK, E.p(.6)], [`speed in m/s; root mean square stays ${nice(rms, 0)}`, MUTE, E.p(1.4)]], [['bars: how many have each speed', P.blue, E.p(2)], ['curve: Maxwell\u2019s spread, what collisions lead to', P.coral, v]]]);
  },
});

/* ---------- Carnot cycle in a cylinder, work as area ---------- */
export function carnotLegs(Th = 600, Tc = 300, V1 = .005, ratio = 2, n = 1, gam = 5 / 3) {
  const V2 = V1 * ratio, k = (Th / Tc) ** (1 / (gam - 1)), V3 = V2 * k, V4 = V1 * k, iso = (T, a, b) => q => { const V = a * (b / a) ** q; return { V, T, p: n * GAS * T / V, W: n * GAS * T * Math.log(V / a), Q: n * GAS * T * Math.log(V / a) }; }, adi = (T, a, b) => q => { const V = a * (b / a) ** q, Tn = T * (a / V) ** (gam - 1); return { V, T: Tn, p: n * GAS * Tn / V, W: n * GAS / (gam - 1) * (T - Tn), Q: 0 }; };
  return { V1, V2, V3, V4, legs: [iso(Th, V1, V2), adi(Th, V2, V3), iso(Tc, V3, V4), adi(Tc, V4, V1)], Qh: n * GAS * Th * Math.log(ratio), Qc: n * GAS * Tc * Math.log(ratio) };
}
scene('pistoncycle', {
  span: 13, wide: true, as: ['carnotcycle', 'workfromheat', 'areaiswork', 'pvwork'], sig: 'pistoncycle 600 300      (one mole in a cylinder round the Carnot cycle: hot and cold in kelvin, work is the area)', words: ['Carnot cycle', 'work done by gas', 'area under the curve', 'isothermal', 'adiabatic', 'efficiency', 'piston'],
  read: raw => { const n = nums(raw), a = n[0] || 600, b = n[1] || 300; return { h: Math.max(a, b), c: Math.max(50, Math.min(a, b) === Math.max(a, b) ? a / 2 : Math.min(a, b)) }; },
  draw(g, E) {
    const R = { ...E.R, h: E.R.h - 110 }, Th = E.st.h, Tc = Math.max(E.st.c, Th / 3), C = E.memo('cy', () => carnotLegs(Th, Tc)), u = E.p(0, .7), pos = clamp((E.t - 1.2) / 2.6, 0, 3.999), leg = Math.floor(pos), q = eio(clamp((pos - leg) / .92)), now = C.legs[leg](q);
    const x0 = R.x + 110, x1 = R.x + R.w * .62, y0 = R.y + 60, y1 = R.y + R.h - 46, vm = C.V3 * 1.07, pm = C.legs[0](0).p * 1.08, X = V => lerp(x0, x1, V / vm), Y = p => lerp(y1, y0, p / pm);
    const path = (i, to, m = 60) => Array.from({ length: m + 1 }, (_, j) => { const z = C.legs[i](to * j / m); return [X(z.V), Y(z.p)]; });
    if (E.t > 1.2) { const hiP = [...path(0, leg === 0 ? q : 1), ...(leg >= 1 ? path(1, leg === 1 ? q : 1) : [])]; if (leg < 2) fillPoly(g, [...hiP, [hiP.at(-1)[0], y1], [X(C.V1), y1]], tint(P.green, .22)); else { const lo = [...path(2, leg === 2 ? q : 1), ...(leg === 3 ? path(3, q) : [])], end = lo.at(-1)[0]; fillPoly(g, [...hiP, ...lo, [end, y1], [X(C.V1), y1]], tint(P.green, .22)); if (pos > 3.9) fillPoly(g, [...hiP, ...lo], tint(P.green, .2)); } }
    frame(g, x0, y0, x1, y1, u); sym(g, 'p', x0, y0 - 26, { align: 'left', size: 32, color: MUTE, u }); sym(g, 'V', x1, y1 + 32, { align: 'right', size: 32, color: MUTE, u });
    [.005, .01, .015, .02, .025, .03].filter(v => v < vm * .72).forEach(v => W(g, nice(v * 1000, 0), X(v), y1 + 26, { size: 26, color: MUTE, u })); [250, 500, 750, 1000, 1500, 2000].filter(v => v * 1000 < pm && v * 1000 > pm / 9).forEach(v => W(g, nice(v, 0), x0 - 12, Y(v * 1000), { align: 'right', size: 26, color: MUTE, u }));
    const col = [P.coral, P.violet, P.blue, P.cyan]; for (let i = 0; i < 4; i++) { polyline(g, path(i, 1), tint(GREY, .55), 2.4, { u: E.p(.4), dash: [8, 8] }); if (E.t > 1.2 && i <= leg) polyline(g, path(i, i < leg ? 1 : q), col[i], 6); }
    dot(g, X(now.V), Y(now.p), 14 * u, INK);
    let Wn = now.W; for (let i = 0; i < leg; i++) Wn += C.legs[i](1).W;
    const cx0 = R.x + R.w * .69, cw = R.w * .29, hot = mix(P.blue, P.coral, clamp((now.T - Tc) / (Th - Tc))), cy = R.y + 60, ch = Math.min(300, R.h * .5), px = cx0 + cw * now.V / C.V3 * .9;
    g.save(); g.globalAlpha *= u; fill(g, cx0, cy, px - cx0, ch, tint(hot, .3), 4); for (let i = 0; i < 36; i++) { const a = hash1(i * 2.3), b = hash1(i * 5.9 + 4), w = now.T / Th, zig = z => { const m = ((z % 2) + 2) % 2; return m < 1 ? m : 2 - m; }; dot(g, cx0 + 10 + (px - cx0 - 20) * zig(a * 2 + E.t * (b - .5) * 2.4 * w), cy + 10 + (ch - 20) * zig(b * 2 + E.t * (a - .5) * 2.4 * w), 6, hot); }
    line(g, cx0, cy, cx0 + cw, cy, INK, 5); line(g, cx0, cy + ch, cx0 + cw, cy + ch, INK, 5); line(g, cx0, cy, cx0, cy + ch, INK, 5); fill(g, px, cy + 3, 20, ch - 6, INK, 4); line(g, px + 20, cy + ch / 2, px + 80, cy + ch / 2, INK, 10); g.restore();
    const moving = E.t > 1.2 && pos < 3.92; if (moving && (leg === 0 || leg === 2)) { const c = leg ? P.blue : P.coral, ax = cx0 + 54; fill(g, cx0, cy + ch + 62, 190, 34, tint(c, .3)); sym(g, leg ? 'T_c' : 'T_h', cx0 + 95, cy + ch + 80, { size: 30, color: c, halo: false }); vec(g, ax, leg ? cy + ch + 8 : cy + ch + 58, 0, leg ? 50 : -50, c, 8); }
    const names = ['1. hot and expanding: heat flows in', '2. no heat: it expands and cools', '3. cold and squeezed: heat flows out', '4. no heat: squeezed, it warms'], d = clamp((E.t - 1.2 - 3.95 * 2.6) / .7);
    below(g, E.R, [[[pos < 3.92 ? names[leg] : 'the shaded loop is the work', pos < 3.92 ? col[leg] : P.green, E.p(1.2)], [`gas at ${nice(now.T, 0)} K`, hot, u], [`work so far ${nice(Wn, 0)} J`, P.green, E.p(1.2)]], [[d > 0 ? `${nice(C.Qh - C.Qc, 0)} J of work from ${nice(C.Qh, 0)} J of heat: ${nice((1 - Tc / Th) * 100, 0)}% = 1 \u2212 ${nice(Tc, 0)}/${nice(Th, 0)}` : `one mole of gas; p in kPa, V in litres; $T_h$ = ${nice(Th, 0)} K, $T_c$ = ${nice(Tc, 0)} K`, MUTE, d > 0 ? d : E.p(1.6)]]]);
  },
});

/* ---------- entropy of mixing ---------- */
export const mixS = (na, nb) => -GAS * [na, nb].reduce((s, n) => (n > 0 ? s + n * Math.log(n / (na + nb)) : s), 0);
scene('mixentropy', {
  span: 11, wide: true, as: ['entropyofmixing', 'mixingentropy', 'gasmixing'], sig: 'mixentropy 1 1      (moles of two gases: lift the wall, watch them mix and the entropy climb to its value)', words: ['entropy of mixing', 'mole fraction', 'two gases', 'mix', 'partition'],
  read: raw => { const n = nums(raw); return { a: clamp(n[0] || 1, .1, 20), b: clamp(n[1] || 1, .1, 20) }; },
  draw(g, E) {
    const R = E.R, { a, b } = E.st, x = a / (a + b), N = 240, na = Math.round(N * x), u = E.p(0, .7), bw = R.w * .5, bh = R.h - 180, bx = R.x + 20, by = R.y + 56, open = 2, Smax = mixS(a, b);
    const zig = z => { const m = ((z % 2) + 2) % 2; return m < 1 ? m : 2 - m; };
    const where = (i, t) => { const A = i < na, lo = A ? 0 : x, w = A ? x : 1 - x, vx = (hash1(i * 7.7 + 1) - .5) * .52, vy = (hash1(i * 3.1 + 2) - .5) * .7, px = hash1(i * 1.9 + 3), py = hash1(i * 4.3 + 5), y = zig(py + vy * t); if (t <= open) return [lo + w * zig(px + vx * t / w), y]; const x0 = lo + w * zig(px + vx * open / w); return [zig(x0 + vx * (t - open)), y]; };
    const S = t => { let la = 0, lb = 0; for (let i = 0; i < N; i++) if (where(i, t)[0] < x) { if (i < na) la++; else lb++; } const k = (a + b) / N; return clamp((mixS(la * k, lb * k) + mixS((na - la) * k, (N - na - lb) * k)) / Smax, 0, 1) * Smax; };
    const t = E.t, wall = eio(clamp((t - open) / .6));
    g.save(); g.globalAlpha *= u; for (let i = 0; i < N; i++) { const p = where(i, t); dot(g, bx + 8 + (bw - 16) * p[0], by + 8 + (bh - 16) * p[1], 6.5, i < na ? P.blue : P.coral); } rrect(g, bx, by, bw, bh, 6); stroke(g, INK, 3.4); line(g, bx + bw * x, by - 40 * wall, bx + bw * x, by + bh * (1 - wall) - 40 * wall, INK, 7); g.restore();
    sym(g, 'n_A', bx + 8, R.y + 20, { align: 'left', color: P.blue, u }); sym(g, 'n_B', bx + bw - 8, R.y + 20, { align: 'right', color: P.coral, u });
    const gx0 = bx + bw + 120, gx1 = R.x + R.w - 30, gy0 = by + 40, gy1 = by + bh - 20, end = 10.5, X = z => lerp(gx0, gx1, z / end), Y = s => lerp(gy1, gy0, s / (Smax * 1.12));
    frame(g, gx0, gy0 - 20, gx1, gy1, u); sym(g, '$\\Delta S$', gx0, gy0 - 46, { align: 'left', size: 30, color: MUTE, u }); sym(g, 't', gx1, gy1 + 30, { align: 'right', size: 30, color: MUTE, u });
    line(g, gx0, Y(Smax), gx1, Y(Smax), P.green, 2.6, { dash: [9, 9], u: E.p(.8) }); W(g, nice(Smax, 2), gx0 - 12, Y(Smax), { align: 'right', size: 28, color: P.green, u: E.p(.8) });
    const vals = E.memo('S', () => Array.from({ length: 211 }, (_, i) => S(i * .05))), p = []; for (let i = 0; i <= 210 && i * .05 <= t; i++) p.push([X(i * .05), Y(vals[i])]); polyline(g, p, P.violet, 5); if (p.length) dot(g, ...p.at(-1), 9, P.violet);
    below(g, E.R, [[[`blue: ${nice(a)} mol of gas A`, P.blue, E.p(.6)], [`coral: ${nice(b)} mol of gas B`, P.coral, E.p(1)], [t < open ? 'a wall keeps them apart' : 'wall lifted: chance alone mixes them', MUTE, E.p(1.4)]], [['\\Delta S = -R(n_A \\ln x_A + n_B \\ln x_B)', INK, E.p(3.5), 1], [`= ${nice(Smax, 2)} J/K`, P.green, E.p(5)]]]);
  },
});
export {};
