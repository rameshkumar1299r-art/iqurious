/* How one picture is treated, and how a whole lesson is directed.
   A line starting with ~ dresses the picture above it in plain words, any number, any order:
     ~ coral and gold, on rings, rises, left, huge
   The teacher says what it wants; where things go and whether they can be read is never its problem.                              */
import { P, tint, clamp, eo, lerp } from './kit.js';
import { coloursIn, look, lab } from './look.js';

/* ---------- the words ---------- */
const word = L => new RegExp('\\b(?:' + L + ')\\b');
const BACK = { disc: 'disc|circle|spot|sun|moon|coin', blob: 'blobs?|cloud|pebble|splash', panel: 'panel|card|tile|frame|slab', rings: 'rings?|ripples?|target|orbits?|echo', rays: 'rays?|beams?|sunburst|burst|sunrise', mesh: 'mesh|net|web|lattice|triangles', dots: 'dots?|dotted|halftone|points', waves: 'waves?|ocean|sea|flow|flowing|current', hills: 'hills?|mountains?|landscape|dunes|ground', contour: 'contours?|map|terrain|topographic', sparks: 'sparks?|stars?|starry|dust|confetti|snow', halo: 'halo|glow|glowing|aura|light|lit', stripes: 'stripes?|striped|lines|hatched|hatching', arcs: 'arcs?|rainbow|arch|arches', squares: 'squares?|checks?|chequered|checkered|blocks|mosaic|tiles', spiral: 'spiral|swirl|vortex|whirl|galaxy', petals: 'petals?|flower|bloom|rosette', steps: 'steps|stairs|terrace|skyline|city' };
const ENTER = { grow: 'grows?|growing|zooms?|swells?|appears?', rise: 'rises?|rising|floats?|floating|lifts?|up', fall: 'falls?|falling|drops?|settles?|lands?|down', slide: 'slides?|sliding|glides?|enters?', wipe: 'wipes?|draws?|drawn|unrolls?|reveals?|revealed|sweeps?', iris: 'iris|opens?|opening|spotlight|peephole', unfold: 'unfolds?|unfolding|curtain|parts', turn: 'turns?|tilts?|swings?|spins?|twists?', fade: 'fades?|fading|gently|soft(?:ly)?|quiet(?:ly)?' };
const SIZE = { huge: 'huge|giant|enormous|massive|biggest|big|large|dominant', small: 'small|tiny|little|modest' }, SIDE = { left: 'left', right: 'right' };
const find = (T, w) => { for (const k in T) { const m = word(T[k]).exec(w); if (m) return [k, m[0]]; } return null; };
export const BACKS = Object.keys(BACK), ENTERS = Object.keys(ENTER);
export function treat(words) {
  let w = String(words || '').toLowerCase().replace(/[^a-z0-9#&, .-]/g, ' '); const o = {}; const L = /\blook\s+(.*)$/.exec(w); if (L) { o.look = L[1]; w = w.slice(0, L.index); }
  const take = (k, T) => { const m = find(T, w); if (m) { o[k] = m[0]; w = w.replace(word(m[1]), ' '); } };
  const on = /\b(?:on|over|against|with|in|among)\s+(?:an?\s+|the\s+)?([a-z]+(?:\s+[a-z]+)?)/.exec(w); if (on) { const m = find(BACK, on[1]); if (m) { o.back = m[0]; const c = coloursIn(on[1].replace(word(m[1]), ' ')); if (c.length) o.ground = c[0]; w = w.replace(on[0], ' '); } }
  if (!o.back) take('back', BACK); take('enter', ENTER); take('size', SIZE); take('side', SIDE); const c = coloursIn(w); if (c.length) o.ink = c; if (/\b(?:plain|bare|clean|no backdrop|nothing)\b/.test(w)) o.back = 'none'; if (!Object.keys(o).length) { const q = look(w); if (q) o.look = w; }
  return o;
}
// ink for one picture: its first colour becomes the teacher's; whatever else in it looked like that colour steps aside
const BASE = [P.blue, P.green, P.violet, P.coral, P.cyan, P.gold], LEAD = [0, 3, 1, 2, 5, 4];
export function toneOf(ink, L) {
  if (!ink || !ink.length) return null; const pal = (L && !L.plain && !L.same ? L.acc : BASE.map(c => coloursIn(c)[0])).slice(), to = pal.slice(), far = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot((p[0] - q[0]) * .5, p[1] - q[1], p[2] - q[2]); };
  ink.slice(0, 6).forEach((c, i) => { const k = LEAD[i], old = to[k]; for (let j = 0; j < 6; j++) if (j !== k && LEAD.indexOf(j) > i && far(to[j], c) < .09) to[j] = far(old, c) < .09 ? pal[(j + 3) % 6] : old; to[k] = c; });
  return { k: to.map(c => c.join()).join('|'), to };
}

/* ---------- what stands behind a picture: large, faint, slow, and never the same twice ---------- */
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const dice = s => { let a = hash(s); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const TAU = Math.PI * 2;
export function backdrop(g, kind, R, t, seed, o = {}) {
  if (!kind || kind === 'none' || g.iqDry) return; const r = dice(seed + kind), col = o.color || P.blue, a = .058 * clamp(t / 1.2), cx = R.x + R.w * (.44 + .12 * r()), cy = R.y + R.h * (.44 + .1 * r()), S = Math.min(R.w, R.h) * .5, ph = r() * TAU, f = k => { g.fillStyle = tint(col, a * k); }, s = (k, w) => { g.strokeStyle = tint(col, a * k); g.lineWidth = w; };
  g.save(); g.lineCap = 'round'; const e = eo(clamp(t / 1.6)), path = (n, fn) => { g.beginPath(); for (let i = 0; i <= n; i++) { const q = fn(i / n); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } }, clip = () => { g.beginPath(); g.roundRect(R.x - 14, R.y - 10, R.w + 28, R.h + 20, 34); g.clip(); };
  switch (kind) {
    case 'disc': f(1.1); g.beginPath(); g.arc(cx, cy, S * 1.02 * lerp(.9, 1, e), 0, TAU); g.fill(); break;
    case 'blob': for (let j = 0; j < 2; j++) { const w = [r(), r(), r(), r()], q = [r() * TAU, r() * TAU, r() * TAU]; f(j ? .75 : .8); path(120, u => { const v = u * TAU, k = S * (j ? .86 : 1.08) * (1 + .13 * w[0] * Math.sin(2 * v + q[0] + t * .1) + .1 * w[1] * Math.sin(3 * v + q[1] - t * .13) + .05 * w[2] * Math.sin(5 * v + q[2])); return [cx + 1.22 * k * Math.cos(v), cy + .94 * k * Math.sin(v)]; }); g.fill(); } break;
    case 'panel': f(1); g.beginPath(); g.roundRect(R.x - 14, R.y - 10, R.w + 28, (R.h + 20) * lerp(.96, 1, e), 34); g.fill(); break;
    case 'rings': { clip(); const n = 6 + Math.floor(r() * 4), d = S * 1.25 / n; for (let i = 1; i <= n; i++) { s(2.1 - i / n, 2 + 6 * r()); g.beginPath(); g.arc(cx, cy, d * (i - .5 + ((t * .06 + ph) % 1)), 0, TAU); g.stroke(); } break; }
    case 'rays': { clip(); const n = 12 + 2 * Math.floor(r() * 6), y = r() < .5 ? cy : R.y + R.h, L = R.w + R.h; f(.95); for (let i = 0; i < n; i++) { const b = ph + i * TAU / n + t * .012, w = TAU / n * .5; g.beginPath(); g.moveTo(cx, y); g.lineTo(cx + L * Math.cos(b), y + L * Math.sin(b)); g.lineTo(cx + L * Math.cos(b + w), y + L * Math.sin(b + w)); g.fill(); } break; }
    case 'mesh': { clip(); const n = Math.ceil(R.w / 120), m = Math.ceil(R.h / 104), W = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n + 1; i++) { const z = r() * TAU; W.push([R.x + (i - (j % 2) * .5) * 120 + 18 * Math.cos(z + t * .25), R.y + j * 104 + 18 * Math.sin(z + t * .2)]); } const at = (i, j) => W[j * (n + 2) + i]; s(1.7, 1.5); g.beginPath(); for (let j = 0; j <= m; j++) for (let i = 0; i <= n + 1; i++) { const p = at(i, j); if (i <= n) { const q = at(i + 1, j); g.moveTo(...p); g.lineTo(...q); } if (j < m) { const q = at(i, j + 1), k = i + (j % 2 ? -1 : 1); g.moveTo(...p); g.lineTo(...q); if (k >= 0 && k <= n + 1) { g.moveTo(...p); g.lineTo(...at(k, j + 1)); } } } g.stroke(); break; }
    case 'dots': { clip(); const d = 34 + 12 * r(); f(2.1); g.beginPath(); for (let y = R.y; y < R.y + R.h + 20; y += d) for (let x = R.x; x < R.x + R.w + 20; x += d) { const k = 1 - Math.hypot((x - cx) / R.w, (y - cy) / R.h) * 1.25 + .12 * Math.sin(x * .012 + y * .009 + t * .5); if (k > .08) { const q = Math.min(8.5, 9 * k); g.moveTo(x + q, y); g.arc(x, y, q, 0, TAU); } } g.fill(); break; }
    case 'waves': { clip(); for (let i = 0; i < 5; i++) { const y0 = R.y + R.h * (.5 + i * .11), A = 16 + 22 * r(), k = TAU / (300 + 380 * r()), v = (.25 + .3 * r()) * (i % 2 ? 1 : -1), q = r() * 9; f(.62); path(60, u => { const x = R.x - 20 + u * (R.w + 40); return [x, y0 + A * Math.sin(k * x + q + v * t) + A * .4 * Math.sin(k * 2.3 * x - v * t)]; }); g.lineTo(R.x + R.w + 20, R.y + R.h + 20); g.lineTo(R.x - 20, R.y + R.h + 20); g.fill(); } break; }
    case 'hills': { clip(); for (let i = 0; i < 4; i++) { const y0 = R.y + R.h * (.52 + i * .13), A = 90 - 16 * i, q = r() * 9, k = .0022 + .0016 * r(); f(.72); path(80, u => { const x = R.x - 20 + u * (R.w + 40); return [x, y0 - A * (.5 * Math.sin(k * x + q) + .32 * Math.sin(k * 2.7 * x + 2 * q) + .1 * Math.sin(k * 7 * x + q)) * e]; }); g.lineTo(R.x + R.w + 20, R.y + R.h + 20); g.lineTo(R.x - 20, R.y + R.h + 20); g.fill(); } break; }
    case 'contour': { clip(); const q = [r() * 9, r() * 9, r() * 9]; for (let i = 1; i < 11; i++) { s(i % 5 ? 1.35 : 2.2, i % 5 ? 1.5 : 2.5); path(130, u => { const v = u * TAU, k = i * S * .15 * (1 + .2 * Math.sin(2 * v + q[0] + i * .1) + .12 * Math.sin(3 * v + q[1] - i * .14) + .05 * Math.sin(5 * v + q[2] + t * .1)); return [cx + 1.35 * k * Math.cos(v), cy + k * Math.sin(v)]; }); g.stroke(); } break; }
    case 'sparks': { clip(); for (let i = 0; i < 90; i++) { const x = R.x + r() * R.w, y = R.y + ((r() * R.h + t * (3 + 6 * r())) % R.h), z = 1.5 + 5 * r() ** 3; f(2 + 1.4 * Math.sin(t * .7 + i)); g.beginPath(); g.arc(x, y, z, 0, TAU); g.fill(); } break; }
    case 'halo': { const G = g.createRadialGradient(cx, cy, 0, cx, cy, S * 1.3); G.addColorStop(0, tint(col, a * 2.6)); G.addColorStop(.55, tint(col, a)); G.addColorStop(1, tint(col, 0)); g.fillStyle = G; g.fillRect(cx - S * 1.3, cy - S * 1.3, S * 2.6, S * 2.6); break; }
    case 'stripes': { clip(); const b = (r() < .5 ? 1 : -1) * (.35 + .5 * r()), d = 26 + 30 * r(); g.translate(cx, cy); g.rotate(b); f(.95); const L = R.w + R.h; for (let y = -L; y < L; y += d * 2) g.fillRect(-L, y + (t * 3) % (d * 2), 2 * L, d * (.35 + .4 * (y + L) / 2 / L)); break; }
    case 'arcs': { clip(); const y = R.y + R.h + 10, n = 7, d = Math.min(R.w * .56, R.h) / n; for (let i = 1; i <= n; i++) { s(.7 + .16 * i, d * .52); g.beginPath(); g.arc(cx, y, d * i, Math.PI, Math.PI + Math.PI * eo(clamp(t / 1.6 - i * .05))); g.stroke(); } break; }
    case 'squares': { clip(); const d = 74 + 40 * r(); for (let y = R.y - 10; y < R.y + R.h + d; y += d) for (let x = R.x - 14; x < R.x + R.w + d; x += d) { const k = r(), z = r() * TAU; if (k > .52) { f(k * (.85 + .35 * Math.sin(t * .4 + z))); g.fillRect(x + 3, y + 3, d - 6, d - 6); } } break; }
    case 'spiral': { clip(); const n = 2 + Math.floor(r() * 3), w = r() < .5 ? 1 : -1; for (let j = 0; j < n; j++) { s(1.25, 9); path(110, u => { const v = w * u * TAU * 1.5 + ph + j * TAU / n + t * .035, k = S * 1.12 * Math.sqrt(u) * e; return [cx + k * Math.cos(v) * 1.15, cy + k * Math.sin(v)]; }); g.stroke(); } break; }
    case 'petals': { clip(); const n = 5 + Math.floor(r() * 6); f(.72); for (let i = 0; i < n; i++) { g.save(); g.translate(cx, cy); g.rotate(ph + i * TAU / n + t * .012); g.beginPath(); g.ellipse(0, -S * .56 * e, S * 1.55 / n + 20, S * .56 * e, 0, 0, TAU); g.fill(); g.restore(); } break; }
    case 'steps': { clip(); let x = R.x - 14; while (x < R.x + R.w + 14) { const w = 46 + 90 * r(), h = R.h * (.14 + .42 * r()) * eo(clamp(t / 1.4 - (x - R.x) / R.w * .4)); f(.6 + .7 * r()); g.fillRect(x, R.y + R.h + 10 - h, w - 5, h); x += w; } break; }
  }
  g.restore();
}

/* ---------- how a picture arrives ---------- */
export function arrive(g, how, R, d) {
  const u = clamp(d / .95); if (!how || u >= 1 || g.iqDry) return; const e = eo(u), i = 1 - e, cx = R.x + R.w / 2, cy = R.y + R.h / 2, M = 40; g.globalAlpha *= clamp(d / .4);
  if (how === 'grow') { g.translate(cx, cy); g.scale(1 - .12 * i, 1 - .12 * i); g.translate(-cx, -cy); } else if (how === 'rise') g.translate(0, 54 * i); else if (how === 'fall') g.translate(0, -54 * i); else if (how === 'slide') g.translate(90 * i, 0);
  else if (how === 'turn') { g.translate(cx, cy); g.rotate(-.05 * i); g.scale(1 - .06 * i, 1 - .06 * i); g.translate(-cx, -cy); }
  else { g.beginPath(); if (how === 'wipe') g.rect(R.x - M, R.y - M, (R.w + 2 * M) * e, R.h + 2 * M); else if (how === 'iris') g.arc(cx, cy, Math.hypot(R.w / 2 + M, R.h / 2 + M) * e, 0, TAU); else if (how === 'unfold') g.rect(R.x - M, cy - (R.h / 2 + M) * e, R.w + 2 * M, (R.h + 2 * M) * e); else return; g.clip(); }
}

/* ---------- the director ---------- */
const MOOD = [[/\b(space|star|planet|galax|cosmo|astronom|orbit|black hole|universe|moon|solar|nebula|telescope|big bang)/, 'space night aurora'], [/\b(ocean|sea|marine|fish|water|wave|tide|coral|current|fluid)/, 'sea mist mint'], [/\b(histor|empire|war|revolution|ancient|medieval|roman|greek|century|king|treaty|philosoph|plato|kant|ethic|religio|manuscript|poem|novel|shakespeare)/, 'vellum gallery press'], [/\b(engineer|bridge|engine|machine|circuit|building|structure|architect|beam|gear|turbine|rocket)/, 'blueprint mist slate'], [/\b(plant|leaf|forest|ecolog|soil|farm|animal|evolution|species|photosynth|botan)/, 'moss mint watercolour'], [/\b(cell|blood|heart|brain|nerve|body|dna|protein|disease|medic|virus|bacteria|kidney|lung)/, 'dawn mint lilac'], [/\b(paint|art|music|design|colou?r|sculpt|film|dance|theatre)/, 'watercolour gallery press'], [/\b(comput|algorithm|code|program|network|data|neural|machine learning|software|crypto|binary)/, 'slate paper lilac'], [/\b(volcano|fire|heat|combust|flame|lava|thermo|sun\b)/, 'ember clay dawn'], [/\b(market|econom|money|bank|trade|price|tax|inflation|business|law)/, 'mist gallery paper'], [/\b(quantum|electric|magnet|light|laser|particle|photon|plasma|relativ)/, 'night dusk paper'], [/\b(rock|earthquake|desert|geolog|mountain|river|climate|weather|map)/, 'clay moss mist']];
const ANY = 'paper mist dawn mint lilac clay gallery paper'.split(' '), TURN = { paper: 'night', mist: 'sea', dawn: 'dusk', mint: 'sea', lilac: 'dusk', clay: 'ember', gallery: 'slate', moss: 'chalk', vellum: 'dusk', press: 'slate', watercolour: 'dusk', blueprint: 'paper', slate: 'paper', night: 'mist', space: 'mist', aurora: 'mint', sea: 'mist', ember: 'dawn', dusk: 'dawn', chalk: 'paper', pencil: 'slate', mono: 'slate', neon: 'mono' };
const KIN = [['disc', 'rings', 'halo'], ['blob', 'petals', 'halo'], ['panel', 'dots', 'squares'], ['waves', 'arcs', 'disc'], ['contour', 'blob', 'hills'], ['mesh', 'panel', 'sparks'], ['rays', 'disc', 'stripes'], ['spiral', 'rings', 'sparks']];
/* Fills in only what the teacher left open. One lesson keeps one voice (a look, a small family of grounds, a few ways to arrive);
   the next lesson gets another, because what this learner has seen lately is passed over.  seen = { looks: [], kin: [] } */
export function direct(S, o = {}) {
  const B = S.boards; if (!B.length) return S; const text = (B.slice(0, 6).map(b => b.title + ' ' + b.says.map(s => s.text).join(' ')).join(' ') + ' ').toLowerCase().slice(0, 1500), r = dice((o.seed ?? '') + text), seen = o.seen || {}, stale = (L, k) => { const i = (L || []).lastIndexOf(k); return i < 0 ? 0 : 1 / ((L || []).length - i); }, pick = (A, L) => A.map((k, i) => [k, stale(L, k) * 3 + i * .12 + r() * .5]).sort((a, b) => a[1] - b[1])[0][0];
  let name = S.look || o.look; if (!name || name === 'auto') { let best = null; for (const [q, l] of MOOD) { const n = (text.match(new RegExp(q.source, 'g')) || []).length; if (n > 1 && (!best || n > best[0])) best = [n, l]; } name = pick(best ? best[1].split(' ') : ANY, seen.looks); }
  const base = look(name) || look('paper'), kin = KIN[+pick(KIN.map((_, i) => String(i)), seen.kin)], ways = ENTERS.filter(k => k !== 'fade').sort(() => r() - .5).slice(0, 4); let lastK = '', lastE = '', n = 0;
  S.look = name; S.kin = KIN.indexOf(kin); let cur = base;
  B.forEach((b, i) => {
    if (b.look) cur = look(b.look) || cur; const Sc = b.els.filter(e => e.scene), rows = b.els.length - Sc.length; b.L = cur;
    if (!b.look && !Sc.length && rows === 1 && b.els[0].k === 'big' && i && i < B.length - 1 && TURN[cur.name]) b.L = look(TURN[cur.name]);   // the one sentence that matters gets the lights changed
    Sc.forEach((e, j) => { const a = e.art = { ...(e.art || {}) }; if (!a.enter) { a.enter = ways.filter(k => k !== lastE)[Math.floor(r() * 3)]; a.auto = 1; } lastE = a.enter; n++; if (!a.back) { a.back = r() < .56 || j ? 'none' : kin.filter(k => k !== lastK)[Math.floor(r() * 2)]; } if (a.back !== 'none') lastK = a.back; a.seed = b.title + i + j; });
    const f = Sc[0]; if (f && rows && Sc.length === 1) { b.side = f.art.side || (n % 4 === 3 && !b.cont ? 'left' : 'right'); if (b.cont && B[i - 1]) b.side = B[i - 1].side || b.side; b.size = f.art.size; }
  });
  return S;
}
