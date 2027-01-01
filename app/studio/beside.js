/* A drawing beside the book's own page. Two jobs:
   1. picks(board): which pictures of a score are worth leaving the page for. The page already holds the words, so nothing made of words comes;
      a ready-made drawing must show exactly what the sentence says (its own formula, or a thing it names and explains), otherwise the page stays alone.
   2. Beside: the picture as a small board of its own, on the page's clock, laid out for the room it gets. */
import { Board } from './board.js'; import { guardSlowly } from './guard.js'; import { tryParse, fn } from './expr.js';
const esc = c => (/[-−]/.test(c) ? '[-−]' : c.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')), loose = s => [...s.replace(/[\s*]/g, '')].map(esc).join('[\\s*]*');
// is this formula, whole, in these words? "2x" is not in "2x sin x"
export function holds(text, f) {
  f = String(f).split(/;|\s(?:from|to|at)\s/)[0].trim(); const m = /^(?:[yzw]|[a-zA-Z]\(\w(?:,\s*\w)?\))\s*=\s*(.+)$/.exec(f), r = m ? m[1].trim() : f; if (!r || !/[a-z]/i.test(r)) return false;
  const end = '(?!\\w)(?!\\s*(?:[-−+*/^(·|=]|sin|cos|tan|sec|ln|log|sqrt|e\\^))', sure = r.replace(/\s/g, '').length > 3; return new RegExp(`${sure ? '(?<![\\w)^.])' : '(?:\\by|[a-zA-Z]\\s*\\(\\s*\\w\\s*\\))\\s*=\\s*'}${loose(r)}${end}`).test(text);
}
const OWN = new Set('graph implicit surface contour vectorfield accumulate riemann tangent solid taylor arclength columnsum'.split(' ')), SPACE = /ℝ\^?3|R\^3|three-dimensional|\bsurface\b/;
const NAMED = { spring: /Hooke|\bspring\b/, orbit: /Kepler|ellip\w+ orbit/, refraction: /Snell|refract/, projectile: /\bprojectile/, domino: /\binduction\b/, damped: /\bdamp/, unitcircle: /unit circle/, riemann: /Riemann sum/, tangent: /tangent line/, solid: /solids? of revolution/, vectorfield: /vector field/, twocharges: /electric charges|two charges/, contour: /level curves/, slopefield: /direction field|slope field/, keynes: /Keynesian cross/, market: /supply curve|demand curve|supply and demand|demand and supply/, diminishing: /diminishing marginal/, businesscycle: /(?<!political )business cycles?\b/ };
const CURVES = [[/IS\*/, /Mundell|IS\s?[*∗]/], [/IS down, LM/, /IS\s?[–-]\s?LM|\bIS curve|\bLM curve/], [/Money:/, /money supply|liquidity preference|real money balances/], [/AD down/, /aggregate[- ](?:demand|supply)/], [/Unemployment:/, /Phillips curve/], [/Net exports/, /real exchange rate/]];
const TELLS = /\b(?:called|means?|states?|says?|shows?|laws?|model|theorem|known as|describes?|determines?|is (?:the|a|an)|are (?:the|a)|shifts?|recogni[sz]e)\b/, UP = /\bright(?:ward)?\b|\bexpan|\bincreas|\brais|\brises?\b|\bboost|\bstimulat/, DOWN = /\bleft(?:ward)?\b|\bcontract|\bdecreas|\breduc|\bfalls?\b|\btight|\blower/;
const TASK = /^\W{0,2}\d{1,3}\.\s*[a-z(]|^\W{0,2}(?:\d{1,3}(?:[–-]\d{1,3})?[.)]|\d{1,3}[–-]\d{1,3})\s/, AWAY = /exercis|problems?\b|review|contents|index|preface|glossary|answers|references|credits/i;
const WORDY = new Set('flow argument tree stage compare table timeline person stat cycle atoms list steps quote truth code dialog talk mindmap venn3 columns define photos film page'.split(' '));
const ECON = new Set(['shift', 'market', 'keynes']);
// "the IS curve shifted to the left", "aggregate demand shifts to the right": the curve that moves, and which way, in the sentence's own words
const LONG = { AD: 'aggregate[- ]demand', SRAS: 'short-run aggregate[- ]supply', LRAS: 'long-run aggregate[- ]supply', Supply: 'money supply', Demand: 'money demand', 'Short run': '(?:short-run )?Phillips' };
function moved(base, text) { for (const n of (base.split(':')[1] || '').split(',').map(q => q.trim().replace(/\s+(?:down|up|flat|vertical)$/, ''))) { const N = `(?<![A-Za-z])(?:${n.replace(/\*/g, '\\s?[*∗]')}${LONG[n] ? '|' + LONG[n] : ''})`, m = new RegExp(`${N}(?: \\(\\w+\\))?(?: curves?| schedules?)?(?: (?:will|to|then|also))? (?:shift|move)s?(?:ed)? (?:to the )?(left|right|outward|inward|up|down)|shifts? the ${N}(?: curves?| schedules?)?(?: to the)? (left|right|outward|inward)`, 'i').exec(text); if (m) return `${n} ${{ outward: 'right', inward: 'left' }[(m[1] || m[2]).toLowerCase()] || (m[1] || m[2]).toLowerCase()}`; } return ''; }
// a mark on a curve only where its sentence really gives that place: "(4, −2)" on this very curve, "at x = 4"; its slope or zeros only where they are the subject
function sure(e, z, b) {
  const t = (b.says[z.s] || { text: '' }).text.replace(/−/g, '-'), m = /^(point|tangent)\s+(-?[\d.]+)$/.exec(z.raw), near = Math.abs((z.s ?? e.s) - e.s); if (e.k !== 'graph') return true;
  if (m) { const v = +m[2], p = new RegExp(`\\(\\s*${m[2].replace('.', '\\.')}\\s*,\\s*(-?[\\d.]+)\\s*\\)`).exec(t); if (p) { try { const q = tryParse(String(e.raw).replace(/^[^=]*=/, '').split(';')[0].replace(/−/g, '-')); return !!q && Math.abs(fn(q)(v) - +p[1]) < .02; } catch (x) { return false; } } return m[1] === 'tangent' && new RegExp(`(?<![\\w/])x\\s*=\\s*${m[2].replace('.', '\\.')}(?![\\d.])`).test(t) && near < 3; }
  if (/^roots?$/.test(z.raw)) return near < 3 && holds(t, e.raw) && !/square root|cube root|quadratic formula|\broot\d?\(/.test(t); if (/^derivative$/.test(z.raw)) return near < 3 && /derivative of|f'\(x\)/.test(t) && !/log_/.test(t); return true;
}
/* pictures of one board: { e, b, s0, s1 }, sentence numbers inside the board. o.trust: the score was written for this passage by the teacher, so only wordy pictures are left out */
export function picks(b, o = {}) {
  const out = [], Sc = b.els.filter(e => e.scene); if (o.head && AWAY.test(o.head)) return out;
  Sc.forEach((e, i) => {
    if (WORDY.has(e.k)) return; const text = (b.says[e.s] || { text: '' }).text, near = b.says.slice(Math.max(0, e.s - 1), e.s + 2).map(s => s.text).join(' '), raw = e.raw || ''; let keep = !!o.trust, x = e;
    if (!keep) {
      if (TASK.test(text) || /\?\s*$/.test(text) || text.length > 700) return;
      if (OWN.has(e.k) && !/_/.test(raw) && holds(near, raw)) keep = !(e.k === 'graph' && (SPACE.test(near) || raw.replace(/^.*?=|\s/g, '').length < 3 && !/graph|curve|\blines?\b|parabola/.test(near)));
      else if (/\bChapters? \d|\b[xvi]{2,} \| |\| [xvi]{2,}\b|[—–] ?[A-Z][a-z]+ (?:[A-Z][a-z]+ )+/.test(text) || e.k === 'plate' && /\b(?:like|as if|metaphor|assuming away|just as)\b/.test(text) || ECON.has(e.k) && /Mundell|stock market|accumulation of capital/i.test(text) || ECON.has(e.k) && /dynamic (?:aggregate|AD|model)/i.test(text)) return;
      else if (e.k === 'shift') { const c = CURVES.find(c => c[0].test(raw)); if (c && c[1].test(text) && TELLS.test(text) && !(/SRAS flat/.test(raw) && /upward/.test(text))) { keep = true; const base = raw.split(';')[0], say = moved(base, text), u = UP.test(text), d = DOWN.test(text), way = /\b(right|left|up|down)\s*$/.exec(raw.split(';')[1] || ''); if (say) x = { ...e, raw: `${base}; ${say}`, still: true }; else if (raw.includes(';') && !(way && u !== d && (/right|up/.test(way[1]) ? u : d))) x = { ...e, raw: base, still: true }; } }
      else if (e.k === 'plate') { const W = raw.toLowerCase().split(/[;,|]/)[0].match(/[a-z]{3,}/g) || []; keep = W.length > 0 && new RegExp('\\b' + W.map(w => w.replace(/s$/, '') + '(?:e?s)?').join('[\\s-]+') + '\\b', 'i').test(text) && (W.length > 1 || W[0].length > 6 || TELLS.test(text)); }
      else if (NAMED[e.k]) keep = NAMED[e.k].test(text) && TELLS.test(text) && !(e.k === 'market' && /aggregate/i.test(text));
    }
    if (keep && !o.trust && (e.beats || []).length) { const B = e.beats.filter(z => sure(e, z, b)); if (B.length !== e.beats.length) x = { ...x, beats: B, still: true }; }
    if (keep) out.push({ e: x, b, s0: e.s, s1: Math.max(e.s, Sc[i + 1] ? Sc[i + 1].s - 1 : b.says.length - 1) });
  });
  return out;
}
const SCALE = { strip: 1.25, wide: 1, tall: 1.45, phone: 2.15 };
export class Beside {
  /* q: one pick; at(i) = the page line of the board's sentence i; lines = the page's lines; read = a scene's own reader, for a line that was changed */
  constructor(q, at, lines, read) {
    this.q = q; this.t0 = lines[at(q.s0)].t0 - .55; const a = at(q.s0), z = at(q.s1); this.says = lines.slice(a, z + 1).map(l => ({ text: l.text }));
    this.lines = lines.slice(a, z + 1).map(l => ({ ...l, t0: l.t0 - this.t0, t1: l.t1 - this.t0, words: l.words.map(w => ({ ...w, t0: w.t0 - this.t0, t1: w.t1 - this.t0 })) })); this.seat = i => at(Math.min(i, q.s1)) - a; this.made = new Map(); this.read = read;
  }
  room(L, kind) { const k = SCALE[kind], w = Math.round(L.w / k), h = Math.round(Math.min(L.h / k, w * 1.06)); return { k, w, h }; }
  board(L, kind) {
    const { w, h } = this.room(L, kind), id = w + 'x' + h; if (this.made.has(id)) return this.made.get(id); const { e, b } = this.q, one = { ...e, s: 0, i: undefined, at: undefined, plan: null, S0: 0, beats: (e.beats || []).map(z => ({ ...z, s: this.seat(z.s) })) }; if (e.still && this.read) one.st = this.read(e);
    const B = new Board({ says: this.says, els: [one], title: '', links: b.links, seed: b.seed }, { box: { w, h }, clock: { lines: this.lines, dur: this.lines[this.lines.length - 1].t1 + 1.2 }, late: 1 }); this.made.set(id, B); return B;
  }
  job(L, kind) { const B = this.board(L, kind); return B.G === undefined && !B.sent ? (B.sent = true, guardSlowly(B)) : null; }
}
