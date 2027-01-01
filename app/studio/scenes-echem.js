/* Cells: galvanic (metals drive the current) and electrolytic (a battery drives it).
   Voltage from standard potentials and the Nernst equation, mass from Faraday's law; which plate is the anode is worked out, never typed. */
import { scene, P, INK, MUTE, TAU, clamp, lerp, eio, tint, mix, dot, line, polyline, fillPoly, nice, rng } from './kit.js';
import { tex, faded, box, under, W } from './bits.js';
// name, E0 (V), charge, molar mass, metal colour, colour of the ion in water
const EL = { Li: ['lithium', -3.04, 1, 6.94, '#B9BEC8'], Mg: ['magnesium', -2.37, 2, 24.305, '#BFC4CC'], Al: ['aluminium', -1.66, 3, 26.982, '#C3C8D0'], Zn: ['zinc', -.76, 2, 65.38, '#A3ABB9'], Cr: ['chromium', -.74, 3, 51.996, '#AEB9C6', '#5C7F8E'], Fe: ['iron', -.44, 2, 55.845, '#8D929C', '#A9CDA0'], Cd: ['cadmium', -.4, 2, 112.41, '#B0B6BE'], Co: ['cobalt', -.28, 2, 58.933, '#939BAB', '#E58C9C'], Ni: ['nickel', -.25, 2, 58.693, '#B5B3A6', '#58B481'], Sn: ['tin', -.14, 2, 118.71, '#C0C4C9'], Pb: ['lead', -.13, 2, 207.2, '#7F8693'], Cu: ['copper', .34, 2, 63.546, '#C9763F', '#2F86D8'], Ag: ['silver', .8, 1, 107.87, '#CDD1D8'], Pt: ['platinum', 1.18, 2, 195.08, '#BFC3C7'], Au: ['gold', 1.5, 3, 196.97, '#DDAE3C', '#E2C25A'] };
const KEY = Object.fromEntries(Object.entries(EL).flatMap(([s, v]) => [[s.toLowerCase(), s], [v[0], s]])); KEY.aluminum = 'Al';
const metals = raw => [...String(raw).matchAll(/[A-Za-z]+/g)].map(m => (m[0].length < 3 ? (EL[m[0]] ? m[0] : null) : KEY[m[0].toLowerCase()])).filter(Boolean);
const ion = s => `\\mathrm{${s}}^{${EL[s][2] > 1 ? EL[s][2] : ''}+}`, el = n => `${n > 1 ? n : ''}\\mathrm{e}^{-}`, lose = s => `\\mathrm{${s}} \\to ${ion(s)} + ${el(EL[s][2])}`, gain = s => `${ion(s)} + ${el(EL[s][2])} \\to \\mathrm{${s}}`;
const sea = s => EL[s][5] || '#9FC3E6', RTF = 8.314462 * 298.15 / 96485.33;
export const pot = (s, c) => EL[s][1] + RTF / EL[s][2] * Math.log(c);
export function cellOf(raw) {
  const M = metals(raw), C = [...String(raw).matchAll(/(\d*\.?\d+)\s*M\b/g)].map(m => +m[1]).filter(c => c > 0); let a = M[0] || 'Zn', b = M[1] || (M[0] ? (M[0] === 'Cu' ? 'Zn' : 'Cu') : 'Cu'), ca = C[0] || 1, cb = C[1] || 1;
  if (pot(a, ca) > pot(b, cb)) [a, b, ca, cb] = [b, a, cb, ca]; return { a, b, ca, cb, E: pot(b, cb) - pot(a, ca) };
}
export const plated = (s, I, sec) => I * sec * EL[s][3] / (EL[s][2] * 96485.33);
export const read2 = raw => { const s = metals(raw)[0] || 'Cu', I = +(/(\d*\.?\d+)\s*(?:A\b|amps?)/.exec(raw) || [])[1] || 2, h = +(/(\d*\.?\d+)\s*h/.exec(raw) || [])[1], m = +(/(\d*\.?\d+)\s*min/.exec(raw) || [])[1], q = +(/(\d*\.?\d+)\s*s(?:ec|\b)/.exec(raw) || [])[1]; return { s, I, min: (h || 0) * 60 + (m || 0) + (q || 0) / 60 || 30 }; };

const conc = (m, c) => mix('#D6E4F2', sea(m), clamp(.67 + .32 * Math.log10(c), .06, 1));   // a dilute solution is paler
const GLASS = '#93A0B5';
const path = pts => { const D = [0]; for (let i = 1; i < pts.length; i++) D.push(D[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const n = D[D.length - 1]; return u => { const d = clamp(u) * n; let i = 1; while (i < D.length - 1 && D[i] < d) i++; const k = (d - D[i - 1]) / (D[i] - D[i - 1] || 1); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; }; };
const curve = (p0, c1, c2, p1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, q = 1 - t; return [0, 1].map(j => q ** 3 * p0[j] + 3 * q * q * t * c1[j] + 3 * q * t * t * c2[j] + t ** 3 * p1[j]); });
const bead = (g, x, y, r, c, a = 1) => { if (a <= 0 || r < .5) return; g.save(); g.globalAlpha *= a; const G = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); G.addColorStop(0, mix(c, '#FFFFFF', .7)); G.addColorStop(.55, c); G.addColorStop(1, mix(c, '#1C2333', .28)); g.fillStyle = G; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); };
const sign = (g, x, y, r, plus, c = '#FFFFFF') => { line(g, x - r, y, x + r, y, c, r * .5); if (plus) line(g, x, y - r, x, y + r, c, r * .5); };
const fadeEnds = q => clamp(q / .12) * clamp((1 - q) / .12);
function beaker(g, x, y, w, h, lv, c, s) {
  const r = 26 * s, L = g.createLinearGradient(0, y + h - lv, 0, y + h); L.addColorStop(0, tint(c, .26)); L.addColorStop(1, tint(c, .5)); const d = 9 * s;
  g.beginPath(); g.moveTo(x, y + h - lv); g.lineTo(x, y + h - r); g.quadraticCurveTo(x, y + h, x + r, y + h); g.lineTo(x + w - r, y + h); g.quadraticCurveTo(x + w, y + h, x + w, y + h - r); g.lineTo(x + w, y + h - lv); g.ellipse(x + w / 2, y + h - lv, w / 2, d, 0, 0, Math.PI, true); g.fillStyle = L; g.fill();
  g.beginPath(); g.ellipse(x + w / 2, y + h - lv, w / 2, d, 0, 0, TAU); g.fillStyle = tint(c, .22); g.fill(); g.strokeStyle = tint(c, .75); g.lineWidth = 2 * s; g.stroke();
}
function glass(g, x, y, w, h, s) { const r = 26 * s; g.beginPath(); g.moveTo(x - 9 * s, y - 5 * s); g.quadraticCurveTo(x, y - 3 * s, x, y + 12 * s); g.lineTo(x, y + h - r); g.quadraticCurveTo(x, y + h, x + r, y + h); g.lineTo(x + w - r, y + h); g.quadraticCurveTo(x + w, y + h, x + w, y + h - r); g.lineTo(x + w, y + 12 * s); g.quadraticCurveTo(x + w, y - 3 * s, x + w + 9 * s, y - 5 * s); g.strokeStyle = GLASS; g.lineWidth = 4.5 * s; g.lineJoin = g.lineCap = 'round'; g.stroke(); line(g, x + 13 * s, y + 34 * s, x + 13 * s, y + h - 60 * s, 'rgba(255,255,255,.75)', 5 * s); }
/* a metal plate; below the liquid it is eaten away (k < 0) or grows a crystal coat (k > 0) */
function plate(g, x, y, w, h, lq, c, coat, k, s, seed) {
  const R = rng(seed), n = 26, L = [], Q = [], top = Math.max(y, lq), eat = Math.max(0, -k) * w * .3; for (let i = 0; i <= n; i++) { const yy = lerp(top + 6 * s, y + h, i / n), e = i ? eat * (.45 + .55 * R()) : 0, f = i ? eat * (.45 + .55 * R()) : 0; L.push([x - w / 2 + e, yy]); Q.push([x + w / 2 - f, yy]); }
  if (k > 0) for (const sd of [-1, 1]) for (let i = 0; i < 46; i++) { const yy = lerp(top + 14 * s, y + h - 2 * s, R()), r = (5 + 9 * R()) * s * clamp(k * 1.6 - R() * .6); if (r > .6) bead(g, x + sd * (w / 2 + r * .35), yy, r, coat); }
  const G = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); G.addColorStop(0, mix(c, '#1C2333', .24)); G.addColorStop(.22, mix(c, '#FFFFFF', .42)); G.addColorStop(.5, c); G.addColorStop(1, mix(c, '#1C2333', .3)); g.beginPath(); g.moveTo(x - w / 2, y); L.forEach(p => g.lineTo(...p)); [...Q].reverse().forEach(p => g.lineTo(...p)); g.lineTo(x + w / 2, y); g.closePath(); g.fillStyle = G; g.fill(); g.strokeStyle = mix(c, '#1C2333', .45); g.lineWidth = 2 * s; g.stroke();
  if (k > 0) for (let i = 0; i < 60; i++) { const r = (3 + 5 * R()) * s * clamp(k * 1.7 - R() * .7), xx = x + (R() - .5) * w * .86, yy = lerp(top + 14 * s, y + h - 6 * s, R()); if (r > .6) bead(g, xx, yy, r, coat, .9); }
}
const wire = (g, pts, s, u) => { polyline(g, pts, '#3A4152', 7 * s, { u }); };
const rush = (g, at, t, n, s, u) => { for (let i = 0; i < n; i++) { const q = (t * .11 + i / n) % 1, [x, y] = at(q); bead(g, x, y, 10 * s, P.blue, u * clamp(q / .04) * clamp((1 - q) / .04)); } };
const leaves = (g, x, y0, y1, dir, t, c, s, u, n, reach, out, z) => { for (let i = 0; i < n; i++) { const R = rng(i * 17 + z), q0 = (t * .1 + i / n) % 1, q = out ? q0 : 1 - q0, sd = dir || (R() < .5 ? -1 : 1), y = lerp(y0, y1, ((i * 2 % n) + .3 + .4 * R()) / n), far = reach * (.55 + .45 * R()), e = Math.sin(q * 5 + i) * 13 * s; bead(g, x + sd * far * q, y + e * q, 13 * s, c, u * fadeEnds(q0)); if (u * fadeEnds(q0) > .4) sign(g, x + sd * far * q, y + e * q, 5.5 * s, true); } };

scene('galvanic', { span: 8, as: ['galvaniccell', 'voltaic', 'voltaiccell', 'daniell', 'daniellcell', 'electrochemicalcell', 'saltbridge', 'concentrationcell'], sig: 'galvanic zinc copper; 1 M; 0.1 M      (any two metals; the voltage and which plate dissolves are worked out)', words: ['galvanic', 'voltaic', 'salt bridge', 'anode', 'cathode', 'cell potential', 'half cell', 'nernst'],
  read: raw => cellOf(raw),
  draw(g, E) {
    const st = E.st, R = E.R, s = Math.min(R.w / 1200, (R.h - 60) / 700), ox = R.x + (R.w - 1200 * s) / 2, oy = R.y + Math.max(0, (R.h - 60 - 700 * s) / 2), X = x => ox + x * s, Y = y => oy + y * s, { a, b, ca } = st, cb = E.knob('c', st.cb, .001, 2, `${EL[b][0]} ions, mol/L`, 3), V = pot(b, cb) - pot(a, ca), on = V > 1e-4, t = Math.max(0, E.t - 2.2), run = on ? clamp((E.t - 2.2) / 1) : 0, k = on ? eio(clamp((E.t - 2.4) / 9)) : 0, u = E.p(0, .7), lq = 350, A = 270, B = 930;
    const wA = [[X(A), Y(150)], [X(A), Y(60)], [X(540), Y(60)]], wB = [[X(660), Y(60)], [X(B), Y(60)], [X(B), Y(150)]];
    faded(g, u, () => { beaker(g, X(100), Y(270), 400 * s, 300 * s, 220 * s, conc(a, ca), s); beaker(g, X(700), Y(270), 400 * s, 300 * s, 220 * s, conc(b, cb), s); });
    /* the salt bridge: a filled U tube between the two solutions */
    const sb = [[X(430), Y(500)], [X(430), Y(270)], ...curve([X(430), Y(270)], [X(430), Y(200)], [X(450), Y(190)], [X(500), Y(190)]).slice(1), [X(700), Y(190)], ...curve([X(700), Y(190)], [X(750), Y(190)], [X(770), Y(200)], [X(770), Y(270)]).slice(1), [X(770), Y(500)]], v = E.p(.7, .7), at = path(sb);
    faded(g, v, () => { polyline(g, sb, GLASS, 50 * s); polyline(g, sb, '#FBF3DC', 42 * s); if (run) for (let i = 0; i < 12; i++) { const an = i % 2, q = (t * .05 + i / 12) % 1, [x, y] = at(an ? 1 - (.5 + q * .5) : .5 + q * .5), al = run * fadeEnds(q); bead(g, x, y, 11 * s, an ? P.coral : P.violet, al); if (al > .4) sign(g, x, y, 5 * s, !an); } });
    faded(g, u, () => { plate(g, X(A), Y(150), 74 * s, 380 * s, Y(lq), EL[a][4], EL[a][4], -k, s, 5); plate(g, X(B), Y(150), 74 * s, 380 * s, Y(lq), EL[b][4], EL[b][4], k, s, 9); });
    if (run) { leaves(g, X(A) - 30 * s, Y(lq + 20), Y(520), -1, t, EL[a][5] || EL[a][4], s, run, 5, 105 * s, true, 3); leaves(g, X(B) + 40 * s, Y(lq + 20), Y(520), 1, t, EL[b][5] || EL[b][4], s, run, 5, 95 * s, false, 40); }
    faded(g, u, () => { glass(g, X(100), Y(270), 400 * s, 300 * s, s); glass(g, X(700), Y(270), 400 * s, 300 * s, s); });
    wire(g, wA, s, E.p(1.2, .6)); wire(g, wB, s, E.p(1.2, .6)); if (run) { rush(g, path(wA), t, 6, s, run); rush(g, path(wB), t, 6, s, run); }
    faded(g, E.p(1.4, .6), () => { box(g, X(540), Y(18), 120 * s, 84 * s, '#FFFFFF', '#3A4152', 16 * s, 5 * s); });
    W(g, `${(V * run).toFixed(2)} V`, X(600), Y(60), { size: 34 * s, weight: 600, color: INK, halo: false, u: E.p(1.6) });
    W(g, '−', X(A - 74), Y(180), { size: 54 * s, weight: 600, color: P.blue, u: E.p(2.4) }); W(g, '+', X(B + 74), Y(180), { size: 50 * s, weight: 600, color: P.coral, u: E.p(2.4) });
    tex(g, lose(a), X(300), Y(620), 42 * s, { u: E.p(3) }); W(g, `${EL[a][0]} dissolves (anode)`, X(300), Y(674), { size: 32 * s, weight: 500, color: MUTE, u: E.p(3.2) });
    tex(g, gain(b), X(900), Y(620), 42 * s, { u: E.p(4) }); W(g, `${EL[b][0]} builds up (cathode)`, X(900), Y(674), { size: 32 * s, weight: 500, color: MUTE, u: E.p(4.2) });
    under(g, R, !on ? 'both sides pull equally: no current' : a === b ? 'the same metal: only the difference in concentration drives it' : `${EL[a][0]} gives up electrons more easily, so they flow to the ${EL[b][0]}`, E.p(5.2), P.violet, 34);
  } });

scene('electrolytic', { span: 8, as: ['electrolyticcell', 'electroplating', 'electroplate', 'electrorefining', 'faradayslaws', 'faradaylaw', 'copperplating', 'silverplating'], sig: 'electrolytic copper; 2 A; 30 min      (a battery moves metal from one plate to the other; the mass is worked out)', words: ['electrolytic', 'electroplating', 'plating', 'refining', 'deposited', 'faraday constant'],
  read: raw => read2(raw),
  draw(g, E) {
    const { s: m, min } = E.st, R = E.R, s = Math.min(R.w / 1000, (R.h - 60) / 700), ox = R.x + (R.w - 1000 * s) / 2, oy = R.y + Math.max(0, (R.h - 60 - 700 * s) / 2), X = x => ox + x * s, Y = y => oy + y * s, I = E.knob('i', E.st.I, .1, Math.max(10, E.st.I * 2), 'current, A', 1), t = Math.max(0, E.t - 2), run = clamp((E.t - 2) / 1), k = eio(clamp((E.t - 2.2) / 7)), u = E.p(0, .7), A = 320, B = 680, lq = 330, all = plated(m, I, min * 60), c = EL[m][4], fe = m === 'Fe' ? '#C9763F' : '#8D929C';
    faded(g, u, () => { beaker(g, X(160), Y(250), 680 * s, 320 * s, 240 * s, sea(m), s); plate(g, X(A), Y(150), 80 * s, 380 * s, Y(lq), c, c, -k, s, 5); plate(g, X(B), Y(150), 80 * s, 380 * s, Y(lq), fe, c, k * 1.25, s, 9); });
    if (run) for (let i = 0; i < 9; i++) { const Z = rng(i * 13 + 2), q = (t * .085 * (.7 + .1 * Math.min(6, I)) + i / 9) % 1, x = lerp(X(A + 52), X(B - 56), q), y = lerp(Y(lq + 34), Y(505), (i * 4 % 9 + .5) / 9) + Math.sin(q * 6 + i) * 7 * s, al = run * fadeEnds(q); bead(g, x, y, 14 * s, EL[m][5] || c, al); if (al > .4) sign(g, x, y, 6 * s, true); }
    faded(g, u, () => glass(g, X(160), Y(250), 680 * s, 320 * s, s));
    const w1 = [[X(A), Y(150)], [X(A), Y(60)], [X(420), Y(60)]], w2 = [[X(580), Y(60)], [X(B), Y(60)], [X(B), Y(150)]]; wire(g, w1, s, E.p(1, .6)); wire(g, w2, s, E.p(1, .6)); if (run) { rush(g, path(w1), t, 5, s, run); rush(g, path(w2), t, 5, s, run); }
    faded(g, E.p(1.2, .6), () => { box(g, X(430), Y(24), 100 * s, 72 * s, '#D9674E', null, 10 * s); box(g, X(500), Y(24), 80 * s, 72 * s, '#39445A', null, 10 * s); box(g, X(490), Y(24), 30 * s, 72 * s, '#39445A', null, 0); box(g, X(418), Y(44), 14 * s, 32 * s, '#8B93A3', null, 4 * s); sign(g, X(460), Y(60), 13 * s, true); sign(g, X(548), Y(60), 13 * s, false); });
    W(g, '+', X(A - 78), Y(180), { size: 50 * s, weight: 600, color: P.coral, u: E.p(2.2) }); W(g, '−', X(B + 78), Y(180), { size: 54 * s, weight: 600, color: P.blue, u: E.p(2.2) });
    tex(g, lose(m), X(260), Y(620), 42 * s, { u: E.p(2.8) }); W(g, 'dissolves (anode)', X(260), Y(674), { size: 32 * s, weight: 500, color: MUTE, u: E.p(3) });
    tex(g, gain(m), X(740), Y(620), 42 * s, { u: E.p(3.6) }); W(g, 'gets coated (cathode)', X(740), Y(674), { size: 32 * s, weight: 500, color: MUTE, u: E.p(3.8) });
    under(g, R, `${nice(I, 1)} A for ${nice(min, 1)} min moves ${nice(all, all < 1 ? 3 : 2)} g of ${EL[m][0]}`, E.p(4.8), P.violet, 36);
  } });
