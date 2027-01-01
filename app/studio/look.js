import { STAGE } from './screens.js';
/* The look of a lesson: paper, ink, colours, grain, light. One word or any mixture of words, laid over every drawing at once.
   The drawings never know. Colours are translated as they reach the canvas, in a space where equal steps look equal, and every
   colour that carries words is pushed until it can be read. So a teacher may ask for anything, and nothing becomes unreadable.
     look night · look chalk · look cream paper, navy, rust, grainy · look #0b1d2a with amber and rose, glowing                       */

/* ---------- colour, as the eye sees it ---------- */
const c01 = v => Math.max(0, Math.min(1, v)), lin = v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), gam = v => (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
export const lab = ([r, g, b]) => { r = lin(r / 255); g = lin(g / 255); b = lin(b / 255); const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
const raw = ([L, a, b]) => { const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
// back to the screen; a colour no screen can show loses strength, never its hue or lightness
export const rgb = ([L, a, b]) => { L = c01(L); let k = 1, q = raw([L, a, b]); for (let i = 0; i < 14 && q.some(v => v < -.002 || v > 1.002); i++) { k -= .07; q = raw([L, a * k, b * k]); } return q.map(v => Math.round(255 * gam(c01(v)))); };
const lch = q => { const [L, a, b] = lab(q); return [L, Math.hypot(a, b), Math.atan2(b, a)]; }, un = ([L, C, h]) => rgb([L, C * Math.cos(h), C * Math.sin(h)]), hex = q => '#' + q.map(v => v.toString(16).padStart(2, '0')).join('');
const Y = q => .2126 * lin(q[0] / 255) + .7152 * lin(q[1] / 255) + .0722 * lin(q[2] / 255); export const contrast = (a, b) => { const x = Y(a), y = Y(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
export const parseC = s => { let m; if ((m = /^#([0-9a-f]{3})$/i.exec(s))) s = '#' + [...m[1]].map(c => c + c).join(''); if ((m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(s))) { const v = parseInt(m[1], 16); return [v >> 16, v >> 8 & 255, v & 255, m[2] ? parseInt(m[2], 16) / 255 : 1]; } if ((m = /^rgba?\(([^)]+)\)$/.exec(s))) { const q = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [q[0], q[1], q[2], q[3] ?? 1]; } return null; };
// move a colour's lightness until words in it can be read on this paper
const legible = (q, bg, want = 4.6) => { let [L, C, h] = lch(q); const up = Y(bg) < .18; for (let i = 0; i < 40 && contrast(un([L, C, h]), bg) < want; i++) L += up ? .015 : -.015; return un([L, C, h]); };

/* ---------- words → colours ---------- */
const NAMES = { black: '101014', white: 'ffffff', grey: '8e8e93', gray: '8e8e93', silver: 'b8bcc4', graphite: '3a3a40', charcoal: '26262b', ink: '1d1d1f', red: 'd92d3a', crimson: 'b3123b', scarlet: 'e0301e', ruby: '9b1140', rose: 'e0567f', pink: 'ec6fa5', blush: 'f3c9c9', magenta: 'c4258f', fuchsia: 'd02690', plum: '6b2a5b', wine: '6a1530', maroon: '6b1a24', coral: 'e8694a', salmon: 'f08b74', orange: 'ee7d1b', tangerine: 'f28500', peach: 'f7b58b', apricot: 'f4a65f', rust: 'a8451f', terracotta: 'c15b3a', clay: 'b5694a', copper: 'b3622f', bronze: '8f6a2c', brown: '6b4526', chocolate: '4a2c1a', coffee: '4b3426', sepia: '6d4c2f', tan: 'c9a57b', sand: 'e6d3ae', beige: 'f0e6d2', cream: 'faf3e3', ivory: 'fbf8ee', parchment: 'f3e7cb', gold: 'c8961e', amber: 'f0a11c', mustard: 'c99a16', honey: 'e2a228', yellow: 'f2c811', lemon: 'f6e04a', lime: '9ac71d', olive: '6f7424', moss: '5d7336', sage: '9caf88', green: '1f8f4e', forest: '1f5135', emerald: '0f8a5f', jade: '1f9e78', mint: '9fe0c1', pine: '17463a', teal: '0f7f83', turquoise: '1fb5ad', cyan: '14a5c4', aqua: '3fc3cf', sky: '5fb2ea', azure: '2a8de0', blue: '2360d8', cobalt: '1b46b8', sapphire: '143d95', navy: '11224d', midnight: '0c1430', indigo: '3a2f9b', violet: '7238d6', purple: '7b2fa8', lavender: 'b9a5e6', lilac: 'c9b0e0', slate: '46566b', steel: '5d7a95', storm: '3c4a5a', smoke: 'dcdde0', fog: 'e8ebee', mist: 'e6edf0', snow: 'fafcff', bone: 'efe9dc', pearl: 'f4f2ee', space: '080b18', ocean: '0b3a5a', sea: '1a7f8e', wood: '7a5230', leaf: '4a9438', blood: '9c1420', fire: 'ef5a1a', sun: 'f7b51c', sunset: 'f0703c', dusk: '2b1f3d', dawn: 'fbe3d6', night: '0a0f1f', chalk: 'f1f1ea', stone: 'c9c4ba', ice: 'e3f2f8' };
const HOW = { deep: q => [q[0] * .62, q[1] * .95, q[2]], dark: q => [q[0] * .6, q[1] * .85, q[2]], pale: q => [.94, Math.min(q[1], .035), q[2]], light: q => [Math.max(q[0], .88), q[1] * .5, q[2]], soft: q => [q[0] * .5 + .4, q[1] * .6, q[2]], bright: q => [Math.max(q[0], .68), q[1] * 1.25, q[2]], vivid: q => [q[0], q[1] * 1.4, q[2]], dusty: q => [q[0], q[1] * .5, q[2]], muted: q => [q[0], q[1] * .5, q[2]], hot: q => [Math.max(.62, q[0]), q[1] * 1.35, q[2]], burnt: q => [q[0] * .75, q[1], q[2]], electric: q => [Math.max(.7, q[0]), Math.max(q[1], .2), q[2]] };
// every colour in a piece of text, in order: "deep teal with amber and #ff8800"
export function coloursIn(text) { const out = []; let how = null; for (const w of String(text).toLowerCase().match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|[a-z]+/g) || []) { if (w[0] === '#') { out.push(parseC(w).slice(0, 3)); how = null; } else if (HOW[w] && w !== 'chalk') how = HOW[w]; else if (Object.hasOwn(NAMES, w)) { const q = parseC('#' + NAMES[w]).slice(0, 3); out.push(how ? un(how(lch(q))) : q); how = null; } } return out; }

/* ---------- looks ---------- */
// paper first, then its colours. hand = how much the line wavers, grain = tooth of the paper, glow = light that spills
const SET = {
  paper: { c: '' }, night: { c: '#0a0f1f #7db4ff #5fe0a5 #b79bff #ff9a7a #5fd6ea #f5c451', glow: .55 }, space: { c: '#05060f #8fb8ff #7fe3c4 #c3a4ff #ff9f86 #74d8f0 #ffd27a', glow: .7, stars: 1 }, chalk: { c: '#1c3a30 #ffe08a #a6e3b0 #d6c2ff #ffb9a0 #a5e6ea #a9d4ff', hand: 1.7, grain: .5 }, slate: { c: '#2a2e36 #9cc4ff #9fe0b2 #cbb8ff #ffb099 #97dfe8 #f4d27c', hand: 1.2, grain: .32 },
  blueprint: { c: '#12408a #ffffff #bfe6ff #ffe08a #ffc4b0 #a9f0ff #ffe9a8', grid: 1, hand: .5 }, vellum: { c: '#f4e9d0 #7a2a1c #46603a #6a3d6b #a34a14 #2c6468 #86600f', hand: .9, grain: .4 }, press: { c: '#f3efe6 #1b3a6b #1b3a6b #1b3a6b #d6452b #1b3a6b #d6452b', grain: .55, hand: .4 }, watercolour: { c: '#fbf9f3 #2d6a9f #4b8f5a #7d5ba6 #d9694f #2f8f9a #d39a2a', hand: 1.5, grain: .3, wash: .8 }, pencil: { c: '#f8f7f3 #3a3a40 #55555c #44444c #6a4a42 #4a565a #6b6250', hand: 1.6, grain: .5 },
  dusk: { c: '#231a35 #d9a8ff #8fe0c0 #a9b8ff #ff9d85 #86d6ef #ffcf7a', glow: .5 }, aurora: { c: '#07161c #5cf0b0 #b8f07a #b592ff #ff8fa8 #4fe6e0 #f2e07a', glow: .75, sky: 1 }, ember: { c: '#1c1210 #ffb38a #ffd08a #ff9ab0 #ff7a4d #ffc6a0 #ffcf5c', glow: .6 }, sea: { c: '#062a3d #62e0f0 #7fe8b8 #b7b5ff #ffb08f #8fc4ff #ffdc8a', glow: .4, sky: 1 },
  mist: { c: '#dfe9ef #17456f #2e6b57 #5a4b8a #a84f30 #1e6a7a #7d5d14' }, moss: { c: '#e6ebd0 #3b5f1c #1f6a56 #6a4a80 #a0501f #2a6674 #785f10', grain: .2 }, clay: { c: '#f8e2d6 #97371a #4a6430 #74406f #b03a4a #2a626b #85570c', grain: .18 }, dawn: { c: '#fdeeee #a83262 #3a7058 #7a4aa8 #c04a24 #2c7088 #946012', sky: .6 }, mint: { c: '#dcf2e6 #0b6a58 #3d6a1e #6a4a9e #b04c32 #1c5f94 #7c5c0c' }, lilac: { c: '#ebe3fb #5b2bb0 #2a6a5a #a8307c #b04438 #2a5c96 #7c5a10' }, mono: { c: '#ffffff #1d1d1f #48484d #2c2c30 #d0402b #5a5a60 #8a6a20' }, neon: { c: '#150720 #ff4f9b #35f29a #b05cff #ff8a3c #26e7f5 #ffe14d', glow: 1 }, gallery: { c: '#e9e3d6 #a02c22 #345a44 #5a3568 #8a4a10 #2a5a62 #6f5410' },
};
const AS = { white: 'paper', plain: 'paper', default: 'paper', dark: 'night', galaxy: 'space', cosmos: 'space', starry: 'space', blackboard: 'chalk', chalkboard: 'chalk', board: 'chalk', blueprints: 'blueprint', drafting: 'blueprint', parchment: 'vellum', old: 'vellum', antique: 'vellum', manuscript: 'vellum', print: 'press', riso: 'press', newspaper: 'press', poster: 'press', watercolor: 'watercolour', painted: 'watercolour', paint: 'watercolour', sketch: 'pencil', sketchy: 'pencil', graphite: 'pencil', evening: 'dusk', twilight: 'dusk', northern: 'aurora', fire: 'ember', candle: 'ember', ocean: 'sea', underwater: 'sea', deep: null, fog: 'mist', forest: 'moss', earth: 'clay', terracotta: 'clay', morning: 'dawn', sunrise: 'dawn', fresh: 'mint', monochrome: 'mono', museum: 'gallery', arcade: 'neon' };
const FEEL = [[/\b(grainy|grain|textured|rough|gritty)\b/, 'grain', .5], [/\b(glow|glowing|luminous|lit|shining)\b/, 'glow', .8], [/\b(hand[- ]?drawn|hand|wobbly|sketchy|loose)\b/, 'hand', 1.6], [/\b(stars|starry)\b/, 'stars', 1], [/\b(grid|squared|graph paper)\b/, 'grid', 1], [/\b(sky|gradient|hazy|haze)\b/, 'sky', 1], [/\b(wash|washed|watery|painted)\b/, 'wash', .8], [/\b(clean|crisp|flat|smooth)\b/, 'clean', 1]];
export const LOOKS = Object.keys(SET);
// what a teacher typed after "look": put right if a letter is wrong, '' if it means no look we know, null if it was not about looks at all
const near = (w, D) => { const n = w.length; if (n < 4) return null; let best = null, min = n > 6 ? 2.5 : 1.5; for (const z of D) { if (Math.abs(z.length - n) > 2 || z.length < 4) continue; let p = [], q = Array.from({ length: z.length + 1 }, (_, i) => i), o; for (let i = 1; i <= n; i++) { o = p; p = q; q = [i]; for (let j = 1; j <= z.length; j++) { q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (w[i - 1] !== z[j - 1])); if (i > 1 && j > 1 && w[i - 1] === z[j - 2] && w[i - 2] === z[j - 1]) q[j] = Math.min(q[j], o[j - 2] + 1); } } const d = q[z.length] + (w[0] === z[0] ? 0 : .6); if (d < min) { min = d; best = z; } } return best; };
export const mend = (words, more = [], known = () => false) => { const D = [...Object.keys(SET), ...Object.keys(AS), ...Object.keys(NAMES), ...more], K = new Set([...D, ...Object.keys(HOW)]); return String(words).toLowerCase().replace(/#?[a-z0-9]+/g, w => (w[0] === '#' || /\d/.test(w) || K.has(w) || /^(with|paper|glow|glowing|look|grainy|rough|light|like|from|that|over|this|textured|gritty|luminous|shining|drawn|wobbly|loose|squared|graph|gradient|hazy|haze|wash|washed|watery|clean|crisp|flat|smooth|hand|grain|stars)$/.test(w) || known(w) ? w : near(w, D) || w)); };
export function wish(words, sure) {
  const w = String(words).trim(); if (/^(?:at|for|into|up|out|how|again|back|around|closely|carefully|what|over|inside|here|ahead|away|down|through|to|after|if|where|who|and)\b/i.test(w) || /[?!]$|\.$/.test(w)) return null;
  const m = mend(w); if (m === w.toLowerCase() && look(w)) return w; return look(m) ? m : sure && w.split(/\s+/).length < 4 ? '' : null;
}
const OLD = { blue: '0b3d91', green: '15803d', violet: '7c3aed', coral: 'c96f4f', cyan: '0e7490', gold: 'b7791f' }, INK = [29, 29, 31], MADE = new Map();
// any words → a finished look, or null when the words are not about looks
export function look(words) {
  const w = String(words || '').toLowerCase().trim(); if (MADE.has(w)) return MADE.get(w); const L = make(w); MADE.set(w, L); return L;
}
function make(w) {
  const T = w.match(/#[0-9a-f]{3,6}\b|[a-z]+/g) || []; let base = null, f = {}; for (const t of T) { const n = Object.hasOwn(SET, t) ? t : Object.hasOwn(AS, t) ? AS[t] : null; if (n && !base) { base = n; break; } } for (const [r, k, v] of FEEL) if (r.test(w)) f[k] = v;
  const own = coloursIn(T.filter(t => !(base && (t === base || AS[t] === base))).join(' ')); if (!base && !own.length && !Object.keys(f).length) return null;
  let q = base && SET[base].c ? coloursIn(SET[base].c) : null, o = { ...(base ? SET[base] : {}), ...f }; if (f.clean) o.hand = o.grain = o.wash = 0;
  if (own.length) { // the first colour is the paper, unless it can only be an ink ("paper, red and blue")
    let bg = q ? q[0] : null, ink = own; if (!q) { const on = /\bon\s+(?:an?\s+)?((?:#?\w+\s+){0,1}#?\w+)/.exec(w), z = on && coloursIn(on[1])[0]; if (z) { bg = z; ink = own.filter(c => c.join() !== z.join()); } else { const l = lch(own[0])[0]; if (base === 'paper' || (l > .42 && l < .86 && own.length < 3)) bg = [255, 255, 255]; else { bg = own[0]; ink = own.slice(1); } } }
    { const l = lch(bg); if (l[0] > .36 && l[0] < .9) l[0] = l[0] > .62 ? .93 : .3; if (l[0] >= .9) l[1] = Math.min(l[1], .05); else l[1] = Math.min(l[1], .09); bg = un(l); }
    q = [bg, ...series(ink, bg, q)];
  }
  const plain = !q; if (plain) q = [[255, 255, 255], ...Object.values(OLD).map(c => parseC('#' + c).slice(0, 3))]; const bg = q[0], dark = lch(bg)[0] < .5, hue = lch(bg), ink = dark ? un([.955, .012, hue[2]]) : plain ? INK : un([.24, Math.min(.03, hue[1]), hue[2]]);
  const acc = q.slice(1, 7).map(c => (plain ? c : legible(c, bg, dark ? 5.5 : 4.6))), key = [bg, ...acc].map(hex).join('') + JSON.stringify([o.hand, o.grain, o.glow, o.grid, o.stars, o.sky, o.wash]);
  if (plain && !['hand', 'grain', 'glow', 'grid', 'stars', 'sky', 'wash'].some(k => o[k])) return { name: 'paper', plain: true };
  return { name: base || 'own', words: w, bg, ink, dark, acc, hand: o.hand || 0, grain: o.grain || 0, glow: dark ? o.glow || 0 : 0, grid: o.grid || 0, stars: dark ? o.stars || 0 : 0, sky: o.sky || 0, wash: o.wash || 0, key, same: plain, map: new Map() };
}
// six inks from however many were asked for: the asked ones first, the rest spread round the wheel but kin to them
function series(ink, bg, q) { const D = lch(bg)[0] < .5, old = Object.values(OLD).map(c => lch(parseC('#' + c))); if (!ink.length) return q ? q.slice(1) : old.map(c => un([D ? .78 : .45, D ? .11 : .13, c[2]])); const A = ink.map(lch), out = A.slice(0, 6), C = Math.max(.07, A.reduce((s, a) => s + a[1], 0) / A.length), L = A.reduce((s, a) => s + a[0], 0) / A.length; for (let i = 1; out.length < 6 && i < 60; i++) { const h = A[0][2] + i * 2.399963; if (out.every(o => o[1] < .03 || Math.abs(Math.atan2(Math.sin(h - o[2]), Math.cos(h - o[2]))) > (i < 30 ? .62 : .4))) out.push([L, C * .9, h]); } while (out.length < 6) out.push(A[out.length % A.length]); return out.map(un); }

/* ---------- one colour through a look ---------- */
const KEY = Object.fromEntries(Object.values(OLD).map((c, i) => [parseC('#' + c).slice(0, 3).join(), i])), mixLab = (a, b, u) => { const p = lab(a), q = lab(b); return rgb(p.map((v, i) => v + (q[i] - v) * u)); };
const out = (q, a) => (a >= 1 ? hex(q) : `rgba(${q[0]},${q[1]},${q[2]},${a})`);
// shade: 0 a flat colour, 1 part of a picture (a gradient, a plate, a solid), 2 a line in a picture
export const HOLE = '#fffffe';   // white that means "nothing here": always the paper
const MONO = /^(press|pencil|mono|blueprint)$/;
export function through(L, s, acc, shade) {
  const k = (shade ? '~' + +shade : '') + (acc ? s + '|' + acc.k : s); let v = L.map.get(k); if (v) return v; const q = parseC(s); if (!q) return s; const a = q[3], c = q.slice(0, 3), id = KEY[c.join()]; let r;
  if (id !== undefined) r = acc && acc.to[id] ? legible(acc.to[id], L.bg || [255, 255, 255], 4.5) : L.same || L.plain ? c : L.acc[id];
  else if (L.same || L.plain) r = c;
  else if (s === HOLE) r = L.bg;
  else if (L.name === 'press' || !shade || MONO.test(L.name)) r = flat(L, c, a, shade);
  else r = L.dark ? seen(L, c, shade, a) : c[0] + c[1] + c[2] > 755 && shade < 2 ? c : flat(L, c, a, shade);
  v = out(r, a); if (L.map.size > 6000) L.map.clear(); L.map.set(k, v); L.map.set(v + '←', s); return v;
}
// a picture on dark paper keeps its true colours; only what the dark would swallow is lifted a little
function seen(L, c, shade, a) { if (c[0] + c[1] + c[2] < 20 && a < .7) return c; let [l, C, h] = lch(c); if (c[0] + c[1] + c[2] > 755) return [250, 251, 253]; if (shade === 2) l = C < .03 ? Math.max(.66, l) : Math.max(.56, l); else if (l < .56) l = .38 + .32 * l; else if (L.glow && C > .015 && l > .87) l = .87 + (l - .87) * .4;   // the light laid over it later would wash it white
  return un([l, C, h]); }
function flat(L, c, a, shade) { const [l, C, h] = lch(c); let r; {
    if (c[0] + c[1] + c[2] < 20 && a < .7) r = c;                                    // a shadow stays a shadow
    else if (c[0] + c[1] + c[2] > 755 && (shade || a < .5)) r = L.dark ? mixLab(L.bg, [255, 255, 255], .8) : c;   // a gleam stays a gleam
    else if (C < .022 || (l > .945 && C < .04)) { const want = Math.min(contrast(c, [255, 255, 255]) * (L.dark ? 1.25 : 1.05), 15); let lo = 0, hi = 1; for (let i = 0; i < 12; i++) { const u = (lo + hi) / 2; if (contrast(mixLab(L.bg, L.ink, u), L.bg) < want) lo = u; else hi = u; } r = mixLab(L.bg, L.ink, hi); }
    else { const pal = L.acc.map(lch), near = pal.reduce((p, z) => (Math.abs(Math.atan2(Math.sin(z[2] - h), Math.cos(z[2] - h))) < Math.abs(Math.atan2(Math.sin(p[2] - h), Math.cos(p[2] - h))) ? z : p)), pull = L.name === 'press' || L.name === 'pencil' || L.name === 'mono' || L.name === 'blueprint' || L.name === 'neon' ? .85 : shade ? .1 : .22, dh = Math.atan2(Math.sin(near[2] - h), Math.cos(near[2] - h)); const l2 = L.dark ? (l > .72 && C >= .04 && !MONO.test(L.name) ? Math.max(l, .776) : l > .72 && C < .11 ? lch(L.bg)[0] + .1 + (1 - l) * 1.25 : Math.max(.5, Math.min(.86, l * .8 + .2))) : l; r = un([l2, C * (1 - pull) + Math.min(C, near[1]) * pull, h + dh * pull]); } }
  return r;
}
// words: the colour asked for, moved until it can be read on whatever is really behind it
// white words on pale ground can only be the clear rim round other words: they take the colour of the ground
export function wordsOn(L, raw, under, acc, pale = !under) {
  const k = 'w' + (acc ? acc.k : '') + raw + (under || '') + (pale ? '' : '-'); let v = L.map.get(k); if (v) return v; const q = parseC(raw); if (!q) return raw; const bg = under ? parseC(under).slice(0, 3) : L.bg || [255, 255, 255], c = q.slice(0, 3); let r = parseC(through(L, raw, acc)).slice(0, 3);
  if (Math.min(...c) > 250 && !L.plain && pale) { v = out(bg, q[3]); L.map.set(k, v); return v; }
  if (Math.min(...c) > 235 && !L.plain) r = contrast([255, 255, 255], bg) >= 3.6 ? [255, 255, 255] : [24, 24, 28]; else if (under && !L.plain && contrast(r, bg) < 4.5 && contrast(c, bg) >= 4.5) r = c;
  if (Math.min(...c) > 235 && L.plain) return raw; if (contrast(r, bg) < 4.5) { const d = legible(r, bg, 4.55); r = contrast(d, bg) >= 4.5 ? d : contrast([255, 255, 255], bg) >= 4.5 ? [255, 255, 255] : contrast([24, 24, 28], bg) >= 4.5 ? [24, 24, 28] : [0, 0, 0]; }
  v = out(r, q[3]); L.map.set(k, v); return v;
}

/* ---------- on the canvas ---------- */
const PROTO = typeof CanvasRenderingContext2D !== 'undefined' ? CanvasRenderingContext2D.prototype : null, desc = k => Object.getOwnPropertyDescriptor(PROTO, k);
const wave = (x, y, a) => [a * (Math.sin(y * .021 + x * .0063) + .6 * Math.sin(y * .057 + 1.7) + .35 * Math.sin(x * .11 + y * .09)), a * (Math.sin(x * .019 + 2.1 + y * .0071) + .6 * Math.sin(x * .061 + .4) + .35 * Math.sin(y * .12 - x * .08))];
/* wear(g, L, acc) → a function that takes it off again. acc: { k, to: [ink for blue, green, …] } recolours one drawing */
export function wear(g, L, acc = null, any = false) {
  if (!PROTO || !L) return Object.assign(() => {}, { tone() {} }); if (!L.map) L.map = new Map(); const st = { acc, pic: 0 }, undo = [], had = k => { const d = Object.getOwnPropertyDescriptor(g, k); return () => { if (d) Object.defineProperty(g, k, d); else delete g[k]; }; };
  const F = desc('fillStyle'), T0 = g.fillText, words = (under) => { undo.push(had('fillText')); g.fillText = function (...a) { const now = F.get.call(this); if (typeof now !== 'string' || this.iqRim) return T0.apply(this, a); /* the air round a word is never made darker */ const [on, was] = under(a), v = wordsOn(L, L.map.get(now + '←') || now, on, st.acc, !on || contrast(was, [255, 255, 255]) < 1.7); if (v === now) return T0.apply(this, a); F.set.call(this, v); T0.apply(this, a); F.set.call(this, now); }; };
  if (L.plain && !acc && !any) { words(beneath(g, L, had, undo, F)); return Object.assign(() => undo.reverse().forEach(f => f()), { tone: null }); }
  for (const k of ['fillStyle', 'strokeStyle', 'shadowColor']) { const d = desc(k); if (!d) continue; const back = had(k); Object.defineProperty(g, k, { configurable: true, get() { const v = d.get.call(this); return typeof v === 'string' ? L.map.get(v + '←') || v : v; }, set(v) { d.set.call(this, typeof v === 'string' ? through(L, v, st.acc, st.pic && (k === 'strokeStyle' ? 2 : 1)) : v); } }); undo.push(back); }
  for (const k of ['createLinearGradient', 'createRadialGradient', 'createConicGradient']) { const f = g[k]; if (!f) continue; undo.push(had(k)); g[k] = function (...a) { const G = f.apply(g, a), add = G.addColorStop.bind(G); G.addColorStop = (p, c) => { const v = through(L, c, st.acc, 1); (G.mid || (G.mid = [])).push([p, v]); add(p, v); if (G.iq) G.iq.s[G.iq.s.length - 1][1] = c; }; return G; }; }
  if (L.hand) { const A = L.hand, P = {}; for (const k of ['beginPath', 'moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'arc', 'closePath']) P[k] = g[k]; let at = null; const to = (x, y) => { const w = wave(x, y, A); return [x + w[0], y + w[1]]; };
    const put = (k, f) => { undo.push(had(k)); g[k] = f; };
    put('beginPath', function () { at = null; P.beginPath.call(this); }); put('moveTo', function (x, y) { at = [x, y]; P.moveTo.call(this, ...to(x, y)); });
    put('lineTo', function (x, y) { if (at) { const d = Math.hypot(x - at[0], y - at[1]), n = Math.min(40, Math.floor(d / 26)); for (let i = 1; i < n; i++) P.lineTo.call(this, ...to(at[0] + (x - at[0]) * i / n, at[1] + (y - at[1]) * i / n)); } at = [x, y]; P.lineTo.call(this, ...to(x, y)); });
    put('bezierCurveTo', function (a, b, c, d, x, y) { at = [x, y]; P.bezierCurveTo.call(this, ...to(a, b), ...to(c, d), ...to(x, y)); }); put('quadraticCurveTo', function (a, b, x, y) { at = [x, y]; P.quadraticCurveTo.call(this, ...to(a, b), ...to(x, y)); });
    put('arc', function (x, y, r, a, b, c) { if (r < 14) { at = null; return P.arc.call(this, x, y, r, a, b, c); } let d = b - a; const T = Math.PI * 2; if (!c) d = d >= T ? T : ((d % T) + T) % T; else d = d <= -T ? -T : -(((-d % T) + T) % T); const n = Math.max(6, Math.min(90, Math.ceil(Math.abs(d) * r / 16))), k = A * Math.min(1, r / 60); for (let i = 0; i <= n; i++) { const u = a + d * i / n, X = x + r * Math.cos(u), Z = y + r * Math.sin(u), w = wave(X, Z, k), full = Math.abs(d) === T && i === n; if (full) P.closePath.call(this); else if (i || at) P.lineTo.call(this, X + w[0], Z + w[1]); else P.moveTo.call(this, X + w[0], Z + w[1]); at = [X, Z]; } });
  }
  words(beneath(g, L, had, undo, F));
  NOW = { L, st }; const off = () => { NOW = null; undo.reverse().forEach(f => f()); }; off.tone = a => { st.acc = a; }; return off;
}

// remembers the filled shapes of this frame, so that words can ask what they stand on. No pixels are read back
function beneath(g, L, had, undo, F) {
  const Z = []; let ops = [], b = null, M = null, cut = null; const put = (k, f) => { undo.push(had(k)); g[k] = f; }, see = (x, y) => { if (!b) b = [x, y, x, y]; else { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; } };
  const keep = (box, m, path) => { if (!box) return; const X = [box[0], box[2]], Y = [box[1], box[3]], P = X.flatMap(x => Y.map(y => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f])), D = [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]; if (cut) { D[0] = Math.max(D[0], cut[0]); D[1] = Math.max(D[1], cut[1]); D[2] = Math.min(D[2], cut[2]); D[3] = Math.min(D[3], cut[3]); } const s = g.canvas.width / 1920; if (D[2] - D[0] < 16 * s || D[3] - D[1] < 16 * s) return; let c = F.get.call(g), a = g.globalAlpha; if (typeof c !== 'string') { if (!c.mid) return; c = c.mid[c.mid.length >> 1][1]; } const q = parseC(c); if (!q || (a *= q[3]) < .06) return; if (Z.length > 500) Z.splice(0, 250); Z.push({ D, m, path, q, a, w: parseC(L.map.get(c + '←') || c) || q }); };
  const of = { beginPath() { ops = []; b = null; M = null; }, moveTo: see, lineTo: see, bezierCurveTo(a, c, d, e, x, y) { see(a, c); see(d, e); see(x, y); }, quadraticCurveTo(a, c, x, y) { see(a, c); see(x, y); }, arc(x, y, r) { see(x - r, y - r); see(x + r, y + r); }, arcTo(a, c, x, y) { see(a, c); see(x, y); }, ellipse(x, y, a, c, t) { const r = t ? Math.max(a, c) : 0; see(x - (r || a), y - (r || c)); see(x + (r || a), y + (r || c)); }, rect(x, y, w, h) { see(x, y); see(x + w, y + h); }, roundRect(x, y, w, h) { see(x, y); see(x + w, y + h); }, closePath() {} };
  for (const k in of) { const f = g[k]; if (!f) continue; put(k, function (...a) { if (k !== 'beginPath') { if (!M) M = g.getTransform(); if (ops.length < 1500) ops.push([k, a]); } of[k](...a); return f.apply(this, a); }); }
  // what a clip hides is not under a word
  const held = [], S0 = g.save, R0 = g.restore, C0 = g.clip; put('save', function () { held.push(cut); return S0.call(this); }); put('restore', function () { if (held.length) cut = held.pop(); return R0.call(this); });
  put('clip', function (...a) { if (b && M && !(a[0] && typeof a[0] === 'object')) { const m = M, P = [b[0], b[2]].flatMap(x => [b[1], b[3]].map(y => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f])), X = P.map(p => p[0]), Y = P.map(p => p[1]), c = cut || [-1e9, -1e9, 1e9, 1e9]; cut = [Math.max(c[0], Math.min(...X)), Math.max(c[1], Math.min(...Y)), Math.min(c[2], Math.max(...X)), Math.min(c[3], Math.max(...Y))]; } return C0.apply(this, a); });
  const fill = g.fill, rect = g.fillRect; put('fill', function (...a) { if (a[0] && typeof a[0] === 'object') { /* a ready path: its size is not known */ } else if (ops.length) keep(b, M, { ops: ops.slice(), rule: a[0] }); return fill.apply(this, a); }); put('fillRect', function (x, y, w, h) { keep([Math.min(x, x + w), Math.min(y, y + h), Math.max(x, x + w), Math.max(y, y + h)], g.getTransform(), null); return rect.call(this, x, y, w, h); });
  const pen = PEN || (PEN = make2(4, 4).getContext('2d'));
  return a => { if (!Z.length) return ['']; const w = g.measureText(a[0]), t = g.getTransform(), lx = a[1] + (w.actualBoundingBoxRight - w.actualBoundingBoxLeft) / 2, ly = a[2] - (w.actualBoundingBoxAscent - w.actualBoundingBoxDescent) / 2, x = t.a * lx + t.c * ly + t.e, y = t.b * lx + t.d * ly + t.f, On = [];
    for (let i = Z.length - 1; i >= 0; i--) { const z = Z[i], D = z.D; if (x < D[0] || x > D[2] || y < D[1] || y > D[3]) continue; if (z.path) { if (!z.path.p) { const p = z.path.p = new Path2D(); for (const [k, v] of z.path.ops) p[k](...v); } const m = z.m, d = m.a * m.d - m.b * m.c; if (!d) continue; const u = x - m.e, v = y - m.f; if (!pen.isPointInPath(z.path.p, (m.d * u - m.c * v) / d, (m.a * v - m.b * u) / d, z.path.rule === 'evenodd' ? 'evenodd' : 'nonzero')) continue; } On.push(z); if (z.a > .95) break; }
    if (!On.length) return ['']; let c = L.bg || [255, 255, 255], r = [255, 255, 255]; for (const z of On.reverse()) { const a = Math.min(1, z.a); c = c.map((v, i) => Math.round(v + (z.q[i] - v) * a)); r = r.map((v, i) => v + (z.w[i] - v) * a); } return [hex(c.map(v => v >> 2 << 2)), r]; };
}
let PEN = null;

/* ---------- paper and light ---------- */
const TILE = new Map(), rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const make2 = (w, h) => (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
function tile(L) { let t = TILE.get(L.key); if (t) return t; const n = 420; t = make2(n, n); const x = t.getContext('2d'), I = x.createImageData(n, n), c = L.bg; for (let i = 0; i < n * n; i++) { const a = rnd(i), b = rnd(i + 9e5 + (i / n | 0) % 7 * 31); I.data[i * 4] = c[0]; I.data[i * 4 + 1] = c[1]; I.data[i * 4 + 2] = c[2]; I.data[i * 4 + 3] = a * b > .42 ? 120 * L.grain * (a * b) : 0; } x.putImageData(I, 0, 0); if (TILE.size > 12) TILE.clear(); TILE.set(L.key, t); return t; }
export function ground(g, L, t = 0) {
  if (!L || L.plain) return; g.save(); g.fillStyle = hex(L.bg); g.fillRect(0, 0, 1920, STAGE.H);
  if (L.sky || L.glow) { const k = L.sky || .5, G = g.createRadialGradient(1290, 330, 60, 1290, 330, 1500), up = L.dark ? .1 * k : .03 * k, a = lch(L.bg); G.addColorStop(0, hex(un([Math.min(.985, a[0] + up), Math.min(a[1] + .015 * k, .09), a[2] + .25 * k]))); G.addColorStop(1, hex(L.bg)); g.fillStyle = G; g.fillRect(0, 0, 1920, STAGE.H); }
  if (L.name === 'neon') for (const [x, y, r, c, a] of [[140, 1040, 1050, '255,47,150', .3], [1850, 60, 1050, '38,210,245', .2]]) { const G = g.createRadialGradient(x, y, 20, x, y, r); for (let i = 0; i <= 6; i++) G.addColorStop(i / 6, `rgba(${c},${(a * (1 - i / 6) ** 2).toFixed(3)})`); g.fillStyle = G; g.fillRect(0, 0, 1920, STAGE.H); }   // two signs light the wall
  if (L.grid) { g.strokeStyle = out(L.ink, L.dark ? .09 : .07); g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= 1920; x += 40) { g.moveTo(x, 0); g.lineTo(x, STAGE.H); } for (let y = 20; y <= STAGE.H; y += 40) { g.moveTo(0, y); g.lineTo(1920, y); } g.stroke(); }
  if (L.stars) for (let i = 0; i < 170; i++) { const x = rnd(i) * 1920, y = rnd(i + 500) * STAGE.H, r = .5 + 1.3 * rnd(i + 900) ** 4, tw = .16 + .22 * rnd(i + 70) + .1 * Math.sin(t * (.5 + rnd(i + 33)) + i); g.fillStyle = `rgba(255,255,255,${c01(tw).toFixed(3)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.restore();
}
// the look being worn right now, for anything that mixes its own light (solid models)
let NOW = null; export const skin = c => { if (!NOW || typeof c !== 'string') return c; const v = through(NOW.L, c, NOW.st.acc, 1); return v[0] === '#' ? v : c; };
// between picture(1) and picture(-1) everything drawn is a picture of something and keeps its true colours
export const picture = d => { if (NOW) NOW.st.pic = Math.max(0, NOW.st.pic + d); }; export const skinKey = () => (NOW ? (NOW.L.key || '') + (NOW.st.acc ? NOW.st.acc.k : '') : '');
let small = null;
export function finish(g, L) {
  if (!L || L.plain) return; g.save(); const cv = g.canvas;
  // light spills: the picture, very small, laid back over itself
  if (L.glow && cv) { const w = 240, h = Math.round(STAGE.H / 8); small = small || make2(w, h); const x = small.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.drawImage(cv, 0, 0, w, h); x.globalCompositeOperation = 'difference'; x.fillStyle = hex(L.bg); x.fillRect(0, 0, w, h); g.globalCompositeOperation = 'screen'; g.globalAlpha = .34 * L.glow; g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, w, h, 0, 0, 1920, 1080); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  if (L.grain) { const p = g.createPattern(tile(L), 'repeat'); g.fillStyle = p; g.fillRect(0, 0, 1920, STAGE.H); }
  g.restore();
}
