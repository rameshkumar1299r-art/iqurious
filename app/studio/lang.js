/* The score: the few lines a small model writes (or that the rules write for free).

   # The Power Rule | a pattern, then a claim      a new board: claim | grey qualifier
   > The derivative of x squared is two x.          a spoken sentence (in book mode: just its number in front)
   = f(x) = x^2                                     maths; each line grows out of the line above
   = f'(x) = 2x // bring the power down             // the reason, in grey
   ! f'(x) = 2x                                     the result, boxed
   - only the exponent changes                      a short note
   graph y=x^2 from -2 to 2                         a scene
   + tangent 1                                      one more thing in the scene, on the sentence above
   solve 2x+3=11 · derive x^2 sin x · balance H2 + O2 -> H2O · reduce [1 2 3; 4 5 6]   the engine does the working
   integrate x e^x from 0 to 1 · factor x^2 - 5x + 6 · limit sin(x)/x as x -> 0 · 24 * 17 · convert 72 km/h to m/s   also worked for you

   parse() never throws, never drops a line silently, and repairs what small models usually get wrong. */
import { SCREEN, SIZES, screenLine, fitTo, cost, STAGE } from './screens.js';
import { look, wish, mend } from './look.js'; import { treat, BACKS, ENTERS } from './art.js';
import { SER, roots, fn, SCENES, ALIAS, solve, derive, balance, eliminate, isChem, toTeX, tryParse, vecs } from './kit.js';
import { Guard } from './expr.js';
import { sentences, speak, aloud, stem, content } from './say.js';
import { shotOf } from './drawshots.js';
import { platesFor, PLATES, drawingFor, findPlate } from './plate.js'; import { THINGS } from './things.js';
import { plain, demoOf } from './plain.js';
import { topic, fromTitle } from './topics.js';
import { sure } from './seek.js';
import { worked, deriveMore, VERBS } from './worked.js';
import { whole as sum } from './worked2.js';
import { isDraw, linkOf } from './draw.js';

const DOES = { solve: 1, system: 'solve', simultaneous: 'solve', derive: 1, differentiate: 'derive', balance: 1, reduce: 1, rref: 'reduce', eliminate: 'reduce' };
const TEXTK = { eq: 'eq', equation: 'eq', formula: 'eq', math: 'eq', step: 'eq', result: 'box', answer: 'box', box: 'box', key: 'box', note: 'note', text: 'note', point: 'note', big: 'big', quote: 'big', statement: 'big', def: 'def', define: 'def', definition: 'def', term: 'def', chem: 'eq' };
const near = (a, b) => { for (let i = 0; i < a.length - 1; i++) if (a.slice(0, i) + a[i + 1] + a[i] + a.slice(i + 2) === b) return 1; if (Math.abs(a.length - b.length) > 2) return 9; const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const q = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } } return d[b.length]; };
// a line that is exactly a picture's name, in however many words
const kindOfPlate = l => { const k = l.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, ''); return l.length < 60 && SCENES[k] && SCENES[k].plate ? k : null; };
/* A bare name ("heart attack", "bending moment") must not land on a neighbour's picture. A slip of the pen is forgiven only
   when it is clearly one; a first word that is a picture counts only if the words after it mean something to that picture. */
const GENERIC = /^(motion|laws?|theorems?|principles?|rules?|effects?|cycles?|diagrams?|models?|curves?|methods?|experiments?|equations?|sequences?|series|sets?|tests?|process|theory|functions?|distributions?|graphs?|systems?|structures?|growth|oscillators?|transforms?|bond|bonding|synthesis|response|grating|lattice|numbers?|plane|algorithm|problem|pattern|picture|drawing|chart|table|formation|movement|example|basics|swinging|moving|working|explained|works?|parts?|anatomy|today|steps?)$/;
export function strays(l, w, rest, k) {
  if (!/^[A-Za-z][A-Za-z'’ -]*$/.test(l) || l.split(/\s+/).length > 5) return false; const c = w.replace(/[^a-z0-9]/g, ''), z = c.replace(/s$/, '');
  if (ALIAS[c] === c && c.length > 11) return false;
  if (!ALIAS[c] && !ALIAS[z] && !ALIAS[c + 's']) { const a = Object.keys(ALIAS).filter(a => a.length > 4 && ALIAS[a] === k && near(c, a) <= 1); if (!a.some(a => a[0] === c[0] && c.length > 6)) return true; }
  const x = rest.toLowerCase().replace(/^['’]?s\s+/, '').split(/\s+/).filter(Boolean); if (!x.length || GENERIC.test(x[x.length - 1]) || x.every(q => q.length < 3) || /\b[A-Z]{3,}\b/.test(rest) || ALIAS[x.join('') + c] === k || ALIAS[c + x.join('')] === k) return false;
  const s = SCENES[k] || {}, V = [s.sig, ...(s.words || []), ...(s.as || []), k].join(' ').toLowerCase(); if (x.some(q => q.length > 2 && V.includes(q.replace(/s$/, '')))) return false;
  try { const a = JSON.stringify(s.read(rest, [], { word: w })), b = JSON.stringify(s.read('', [], { word: w })); return a === b || a === 'null'; } catch (e) { return false; }
}
export function kindOf(w) { w = w.toLowerCase().replace(/[^a-z0-9]/g, ''); if (ALIAS[w]) return ALIAS[w]; if (w.length > 4) for (const a in ALIAS) if (a.length > 4 && near(w, a) <= 1) return ALIAS[a]; return null; }

const spoken = s => (s.replace(/\$[^$]*\$/g, '').replace(/\\(?:text|mathrm)\{[^{}]*\}|\\[a-z]+/gi, ' ').match(/[A-Za-z]{3,}/g) || []).filter(w => !/^(?:sin|cos|tan|sec|csc|cot|log|exp|lim|max|min|mod|det|sqrt|cbrt|arc\w+|sinh|cosh|tanh|theta|alpha|beta|gamma|delta|lambda|omega|sigma|rho|tau|phi|psi|infinity)$/.test(w)).length;
// a second "draw" on the same board goes on with the picture, unless it starts the same names again or the picture is full
const joins = (f, r) => { const names = t => (t.match(/(?:^|;)\s*[a-z]+(?: [a-z]+)* ([A-Z])\b/g) || []).filter(q => !/\b(arrow|line|link|wire|rope|above|below|under|over|of|to|from|in|inside|on|beside|between|around|by|and)\b/.test(q)).map(q => q.slice(-1)), had = names(f.raw + ';' + f.beats.map(q => q.raw).join(';')), n = (f.raw + ';' + r).split(';').length; return n < 12 && !names(r).some(q => had.includes(q)) && !/=/.test(r + f.raw); };
const mathy = s => /[=<>≤≥≈→]|->/.test(s) && (/\\[a-z]/.test(s) || isChem(s) || (s.replace(/\\\w+/g, '').match(/[A-Za-z]{4,}/g) || []).filter(w => !/^(sqrt|theta|alpha|beta|gamma|delta|lambda|omega|sigma|infinity|sinh|cosh|tanh|when)$/.test(w)).length <= (/=/.test(s) ? 3 : 0)) && s.length < 110;

// a title typed as "Cpu" or "tcp handshake" gets its proper capitals
const CAPS = /\b(gan|cap(?= theorem)|cpu|gpu|ram|rom|api|sql|html|css|xml|json|http|https|ftp|smtp|tcp|udp|dns|url|usb|bfs|dfs|dna|rna|mrna|atp|gdp|gnp|cpi|mri|ecg|hiv|uv|ac|dc|emf|rsa|aes|lru|fifo|lifo|bst|dfa|nfa|crud|oop|osi|avl|xor|nand|xnor|jpeg|png|mosfet|led|lcd|pde|ode|svd|pca|cnn|rnn|lstm|llm|nlp|iot|pcr|crispr|mrsa|swot|usa|uk|nato|bjt|cdma|vpn|tls|ssl|ssh|ssd|hdd|cmos|fft|gcd|lcm|pmf|cdf|anova|csma|dhcp|nat|ip|jwt)\b/gi;
const caps = t => t.replace(/^(is|lm|ad|as|sras|lras)(?= curve)/i, z => z.toUpperCase()).replace(/-(fleming|douglas|tobin|laplace|schmidt|jordan|hamilton|dirac|einstein|schwarz|stokes|boltzmann|gordon|rubin|darwin|weinberg|saxon|roman)\b/g, (z, w) => '-' + w[0].toUpperCase() + w.slice(1)).replace(CAPS, (z, w, i) => (z === z.toUpperCase() || /[-/.]/.test(t[i - 1] || '') && z.length < 3 ? z : /^mrna$/i.test(z) ? 'mRNA' : z.toUpperCase())).replace(/\b[Bb]ig o\b/g, 'Big O').replace(/\b[Pp]h(?= (?:scale|of|value|level|meter|and)|$)/g, 'pH').replace(/\b(er|pv|rc|rl|lc|rlc|ph|pn|iv|hr|ts|is[- ]lm|ad[- ]as|p vs np)(?= (?:diagram|circuit|junction|model|curve|scale|loop|graph)s?\b)/gi, z => (/^ph$/i.test(z) ? 'pH' : z.toUpperCase())).replace(/\bp (vs\.?|versus) np\b/gi, 'P $1 NP').replace(/\b(logic gate|gate) (and|or|not|nand|nor|xor|xnor)\b/i, (_, a, g) => a + ' ' + g.toUpperCase());

// the same picture on the next board is not drawn again: it stands there as the last board left it and takes its next step
export function carryOn(a, b) {
  const pics = x => (x ? x.els.filter(e => e.scene) : []), A = pics(a).pop(), B = pics(b)[0], key = e => e.k + '|' + String(e.raw || '').toLowerCase().replace(/\s+/g, ''), one = q => String(q.raw).toLowerCase().replace(/\s+/g, '');
  if (!A || !B || B.carry || B.s > 0 || A.broken || B.broken || key(A) !== key(B)) return false; const old = (A.beats || []).map(q => ({ ...q, s: B.s, at: undefined, was: true })), own = [...(B.beats || [])]; if (old.length > 9) return false;
  while (old.length && own.length && one(own[0]) === one(old[old.length - 1])) own.shift(); const LINE = /^(?:tangent|secant|slope)\b/i, kept = B.k === 'graph' && own.some(q => LINE.test(q.raw)) ? old.filter(q => !LINE.test(q.raw)) : old, beats = [...kept, ...own], S = SCENES[B.k];
  if (S && S.read) try { const st = S.read(B.raw, beats, B); if (!st) return false; B.st = st; } catch (e) { return false; } B.beats = beats; B.carry = true; return true;
}
export function parse(src, o = {}) { const S = parse0(src, o); if (S && S.boards) for (let i = 1; i < S.boards.length; i++) carryOn(S.boards[i - 1], S.boards[i]); return S; }
function parse0(src, o = {}) {
  const S = { boards: [], notes: [], links: {} }; let b = null, scene = null; const book = o.book || null;
  const open = (t, q) => { b = { title: caps(t || ''), qual: q || '', says: [], els: [], ...(Object.keys(S.links).length ? { links: S.links } : {}) }; S.boards.push(b); scene = null; return b; };
  const at = () => b || open('', '');
  // link v red: from this board on
  const tie = L => { S.links = { ...S.links }; for (const v of L.v) S.links[v] = L.c || S.links[v] || SER[Object.keys(S.links).length % 6]; at().links = S.links; };
  const say = (t, id) => { t = t.replace(/^["“]|["”]$/g, '').replace(/\*\*(?!\d)|(?<![\w)\s])\*|\*(?![\w(\s])|(?<=^|\s)\*(?=\w)|__|`/g, '').trim(); if (!book) t = aloud(t); if (!t || (book && id === undefined && !o.plus)) return; grp = at().says.length; b.grp = b.grp || []; b.grp.push(grp); for (const s of sentences(t)) at().says.push(id === undefined ? { text: s } : { text: s, id }); };
  const push = e => { at(); if (e.k === 'eq' && e.raw) e.raw = String(e.raw).replace(/([^.\s])\s*\.\s*$/, '$1'); e.s = Math.max(0, b.says.length - 1); e.early = !b.says.length; b.els.push(e); return e; };
  // a topic asked for by name: its formula waits until the board is known to have none of its own
  const named = (b, t) => { if (t.eq) b.tip = t.eq; };
  let last = -1, grp = 0;
  // every problem gets a board of its own, titled with what it asks; a sentence said since the last answer goes along with it
  const task = (q, run) => {
    let on = false; const turn = () => { if (on) return; on = true;
      if (b && b.solved !== undefined) { const was = b, from = was.els.some(e => e.s >= was.solved && !e.early) ? was.says.length : was.solved, more = was.says.splice(from); was.grp = (was.grp || []).filter(g => g < from); if (book && !more.length) return; open(titleOf(q), ''); if (more.length) { b.says = more; b.grp = more.map((_, i) => i); } }
      else { at(); if (!b.title && !b.els.length) b.title = titleOf(q); }
      if (/[?.]$/.test(q) && q.split(/\s+/).length > 7 && !b.says.length) { say(q); push({ k: 'note', raw: q, why: '', ask: true }); } };
    const ok = run(e => { turn(); return push(e); }, t => { turn(); say(t); }, () => { turn(); return b; }); if (ok && on) b.solved = b.says.length; return ok; };
  const useBook = n => { if (n === last || !book || !book[n - 1]) return; for (let k = last < 0 ? n : last + 1; k <= n; k++) if (book[k - 1] && k > last) { at().says.push({ text: book[k - 1], id: k }); } last = Math.max(last, n); };
  // an <svg> may run over many lines, with or without a scene word in front
  src = String(src).replace(/<svg[\s\S]*?(?:<\/svg>|$)/gi, q => q.replace(/\s+/g, ' ')).replace(/^\s*(?=<svg)/gim, 'sketch ');
  // a drawing may be written over many lines: a sketch line (or a bare "view 30 20") takes every drawing line that follows it
  { const D = /^\s*(?:[{}]|(?:view|floor|step)\b|cut (?:quarter|half|top|left|right)\b|=\s*[^=]{1,60}:\s*-?[\d.]+[ ,]+-?[\d.]+|[a-z]+[\w .#@,+/-]*:\s*(?:-?\.?\d|[mM]\s*-?\.?\d)|[a-z]+[^:]*\{\s*$)/, RIG = /^\s*(?:part\s+[a-z]|motion\s+[a-z]\w*\s*:.*(?:'|\bnext)\s*=|tilt\s*[:=]?\s*\S|turn\s*[:=]?\s*-?[\d.(]|dots\b[^:]*:.*=|drive\s+[a-z][\w-]*\s+on\s+[a-z]|drive\s+[a-z][\w-]*\s*[. ]\s*\w+\s*(?:=|:|by\b|to\b)|let\s+[a-z]\w*\s*(?:\([^()=]*\)\s*)?=|(?:knob|slider)\s+[a-z]\w*\s*:?\s*(?:from\s+)?-?[\d.]|(?:joint|point)\s+[a-z][\w-]*\s*:?\s*-?[\d.]|join\s+[\w.-]+\s+(?:to|on|with|at)\b|(?:put|place)\s+[\w.-]+\s+\S|copy\s+\S+\s+(?:as|=|to)\b|(?:limb|link|rod)\s.*\bfrom\b|mesh\s+\S+\s+with\b|(?:row|ring)\s+[\w-]+\s+x?\s*\d|ground\b|(?:turn|move)\s+[\w-]+\s+\S|half\s+[a-z]+.*:|(?:(?:hole|slot)\s+)?plot\b[^:]*:.*[=<>]|(?:streams?|pattern)\b[^:]*:|cells\b[^:]*:.*(?:'|\bnext(?:\s+[a-z]\w*)?)\s*=|(?:surface|sheet|membrane|strand|orb|block|box|cube|slab|brick|cylinder|cone|sphere|ball|colou?rs|colou?r ?map|heat ?map)\b[^:]*:\s*(?:(?:[xyz]|height|heat|colou?r|shade|tint)\s*=|[xyuv]\s+(?:from\s+)?-?[\d.]|r(?:adius)?\s*=?\s*[\d.]|round\b)|scene\s*:?\s*$|end\s*$|(?:svg|path)\b.*\d|=\s*[^=]{1,60}:\s*[a-z][\w-]*(?:\.[\w-]+)?(?:\s+-?[\d.]+[ ,]+-?[\d.]+)?\s*$)/i, A = src.replace(/\r/g, '').split('\n'), O = []; for (let i = 0; i < A.length; i++) { const m = /^\s*(?:sketch|draw|drawing|model|3d)\b\s*:?\s*(.*)$/i.exec(A[i]), v = /^\s*view\s+-?[\d.]+[ ,]+-?[\d.]+\s*$/.test(A[i]); if ((!m && !v) || /<svg/i.test(A[i]) || (m && /;|->/.test(m[1]) && isDraw(A[i]))) { O.push(A[i]); continue; } const G = v ? [A[i].trim()] : m[1].trim() ? [m[1].trim()] : []; let j = i + 1, rig = false; for (; j < A.length; j++) { if (/^\s*part\s+[a-z]/i.test(A[j])) rig = true; const own = l => D.test(l) || ((rig || m) && RIG.test(l)), odd = l => rig && /^\s*(?:part|motion|drive|let|knob|slider|joint|join|put|place|copy|limb|link|rod|mesh|row|ring|turn|tilt|move|plot|dots|streams?|pattern|cells|surface|sheet|strand|orb|block|box|cube|slab|brick|cylinder|cone|sphere|ball|colou?rs)\s/i.test(l + ' ') && !/[.?!]\s*$/.test(l) && (/[:=\d]/.test(l) || l.trim().split(/\s+/).length < 7); if (/^\s*(```\w*)?\s*$/.test(A[j]) && own(A[j + 1] || '')) continue; if (!own(A[j]) && !odd(A[j])) break; G.push(A[j].trim()); } if (j === i + 1 && m) { O.push(A[i]); continue; } O.push('sketch ' + G.join(' ; ')); i = j - 1; } src = O.join('\n'); }
  // markdown tables become one table scene
  src = String(src).replace(/\r/g, '').replace(/(?:^[ \t]*\|.*\|[ \t]*(?:\n|$)){2,}/gm, T => { const R = T.trim().split('\n').map(z => z.trim().replace(/^\||\|$/g, '').split('|').map(q => q.trim().replace(/[,;]/g, ' '))).filter(z => !z.every(q => /^:?-*:?$/.test(q))); return R.length > 1 ? 'table ' + R.map(z => z.join(', ')).join('; ') + '\n' : ''; });
  // a look written just above a new board's title belongs to that board, not to the one before it
  src = src.replace(/^[ \t]*(look\s*:?\s+([^\n]{2,80}))\n(\s*#[^\n]*)/gim, (m, a, z, h, at) => (wish(z, true) !== null && /^\s*#/m.test(src.slice(0, at)) ? h + '\n' + a : m));
  for (let raw of src.split('\n')) {
    let l = raw.replace(/```\w*/g, '').trim(); if (!l || /^(---+|===+|\|[-| :]+\|)$/.test(l)) continue;
    if (/^(here (is|are)|sure|okay|certainly|i('| wi)ll|note:|explanation:)/i.test(l) && l.length < 90 && !b) continue;
    let m;
    if (book && (m = /^\[?#?(\d{1,3})\]?(?:[.):|-]|\s+[.)|])?\s+(.*)$/.exec(l)) && book[+m[1] - 1]) { const h = /^#+\s*(.+)$/.exec(m[2]); if (h) { const [t, q] = h[1].split(/\s*\|\s*/); open(t, q); } else if (!b) open('', ''); useBook(+m[1]); if (h) continue; l = m[2]; }
    else if (book && (m = /^#+\s*(\d{1,3})\s*[.:]?\s+(.+)$/.exec(l)) && book[+m[1] - 1]) { const [t, q] = m[2].split(/\s*\|\s*/); if (last > 0) useBook(+m[1] - 1); open(t, q); useBook(+m[1]); continue; }
    if ((m = /^#+\s*(?:board\s*\d*\s*[:.-]\s*)?(.+)$/i.exec(l)) || (m = /^\*\*([^*]{3,60})\*\*:?$/.exec(l))) { const [t, q] = m[1].replace(/\*\*/g, '').split(/\s*\|\s*/); { const f = o.brief && /^(\d{1,3})\s*[.:]?\s+(.+)$/.exec(t); open((f ? f[2] : t).replace(/[.:]$/, ''), q); if (f) b.from = +f[1]; } continue; }
    if ((m = /^(?:>|say:|narration:|voice:)\s*(.+)$/i.exec(l))) { say(m[1]); continue; }
    // the camera: "shot push nucleus"; and names kept inside a picture: "labels inside"
    { const q = shotOf(l); if (q) { at(); (b.shots = b.shots || []).push({ ...q, s: Math.max(0, b.says.length - 1), e: scene && b.els.includes(scene) ? scene : null }); continue; } }
    if ((m = /^(.*?)[\s,;+|]*\b(?:with\s+)?(?:the\s+)?(?:labels?|names?|words)\s+(?:go\s+)?(?:inside|in the picture|on the picture)\s*$/i.exec(l)) && !/\b(is|are|the|has|have)$/i.test(m[1])) { if (!m[1]) { if (scene && b && b.els.includes(scene)) scene.inside = true; else if (b) b.inside = true; else S.inside = true; continue; } l = m[1]; at().inside = true; }
    if ((m = /^\+\s*(?=[A-Za-z(\[\d$-])(.+)$/.exec(l)) && scene && (scene.k === 'memory' || !/^\+\s*\d*\s*[a-z]?\s*=/.test(l))) { at(); { const L = scene.k !== 'freehand' && /^link\s/i.test(m[1]) && linkOf(m[1]); if (L) { tie(L); continue; } } scene.beats.push({ raw: m[1].replace(/\s*\/\/.*$/, ''), s: Math.max(0, b.says.length - 1) }); continue; }
    { const z = screenLine(l); if (z) { S.screen = z; continue; } }
    // how it should look: "look night" for the lesson from here on, "~ coral, on rings, rises" for the picture above
    if ((m = /^(look|style|theme)\s*:?\s+(.{2,80})$/i.exec(l))) { const z = wish(m[2], /^look/i.test(m[1])); if (z !== null) { if (!z) continue; if (!S.boards.length) S.look = z; else at().look = z; continue; } }
    if ((m = /^~+\s*(.+)$/.exec(l))) { const a = treat(mend(m[1], [...BACKS, ...ENTERS, ...ENTERS.map(z => z + 's'), 'left', 'right', 'huge', 'small'], w => Object.keys(treat(w)).length > 0)); if (a.look && look(a.look)) at().look = a.look; const e = scene && b.els.includes(scene) ? scene : b && b.els.filter(z => z.scene).pop(); if (e) e.art = { ...(e.art || {}), ...a }; continue; }
    l = l.replace(/^(?:\d+[.)]|[*•▪])\s+(?=\S)/, m => (/[*•▪]/.test(m) ? '- ' : ''));
    let why = ''; if ((m = /^(.*?)\s*(?:\/\/|\s#\s|←|<--)\s*(.+)$/.exec(l)) && !/https?:$/.test(m[1])) { l = m[1].trim(); why = m[2].trim(); }
    if (!l) { if (why) push({ k: 'note', raw: why }); continue; }
    if ((m = /^!\s*(.+)$/.exec(l))) { push({ k: (mathy(m[1]) && spoken(m[1]) < 2) || /\\[a-z]/i.test(m[1]) && !/\$/.test(m[1]) && !spoken(m[1]) || tryParse(m[1]) && !/[a-z]{4}/i.test(m[1]) ? 'eq' : 'note', raw: m[1].replace(/^=\s*/, ''), box: true, why }); continue; }
    if ((m = /^=\s*(.+)$/.exec(l))) { let r = m[1]; const w = /^(.*\S)\s{1,}\((?=[a-z])([a-z][a-z ,'-]{4,})\)$/.exec(r); if (w && !why) { r = w[1]; why = w[2]; } push({ k: 'eq', raw: r, why }); continue; }
    if ((m = /^\$\$?(.+?)\$\$?$/.exec(l)) || (m = /^\\\[(.+)\\\]$/.exec(l))) { push({ k: 'eq', raw: m[1], why }); continue; }
    if ((m = /^-\s+(.+)$/.exec(l))) { const w = m[1].split(/[\s:]/)[0]; if (!(kindOf(w) && m[1].length > w.length + 2 && /[=>;(\d]/.test(m[1]))) { push({ k: mathy(m[1]) && !spoken(m[1]) && !/\$/.test(m[1]) ? 'eq' : 'note', raw: m[1].replace(/\*\*/g, ''), why }); continue; } l = m[1]; }
    // ": words" is a line of the book that stays on the board; "? words" is what a problem asks
    if ((m = /^([:?])\s+(.+)$/.exec(l))) { push({ k: 'note', raw: m[2], why, ...(m[1] === '?' ? { ask: true } : { keep: true }) }); continue; }
    if ((m = /^["“](.+)["”]$/.exec(l))) { push({ k: 'big', raw: m[1] }); continue; }
    l = l.replace(/\*\*|`/g, ''); if (/^\|/.test(l)) l = l.replace(/^\|\s*|\s*\|$/g, ''); else if ((l.match(/\|/g) || []).length % 2) l = l.replace(/\s*\|$/, '');
    { const q = /^plate\s+(?:an?\s+|the\s+)?([a-z]+)$/i.exec(l); if (q && THINGS[q[1].toLowerCase()] && !findPlate(q[1])) l = 'draw ' + q[1]; }
    // free drawing: shapes and things placed by relation, joined and moved by plain words (draw.js)
    { const f = scene && scene.k === 'freehand' && b && b.els.includes(scene) ? scene : null, d = isDraw(l, f ? `${f.raw} ${f.beats.map(q => q.raw).join(' ')}`.toLowerCase().match(/[a-z]\w*/g) || [] : null); if (d) { const L = /^link\b/i.test(l) && linkOf(l); if (L) { tie(L); continue; } const r = l.replace(/^(?:draw|drawing|draws|drwa?|darw|dra|drew)\b\s*:?\s*/i, ''); if (f && (!/^(draw|drw|darw)/i.test(l) || joins(f, r))) f.beats.push({ raw: r, s: Math.max(0, b.says.length - 1) }); else scene = push({ k: 'freehand', scene: true, word: 'draw', raw: r, beats: [], why }); continue; } }
    m = /^([A-Za-z][A-Za-z0-9-]*)\s*[:|(]?\s*(.*)$/.exec(l); let w = m ? m[1].toLowerCase() : '', rest = m ? (/^[A-Za-z][A-Za-z0-9-]*\s*\([^()]*\)\s*\S/.test(l) ? '(' : '') + m[2].replace(/^\s*[:|-]\s+/, '') : '';
    if (m && DOES[w] && rest && (!/^s[yi]/.test(w) || /=/.test(rest))) { const k = DOES[w] === 1 ? w : DOES[w]; if (task(l, (...F) => work(k, l.slice(w.length).replace(/^\s*[:|]\s+|^\s*:/, '').trim(), ...F))) continue; }
    if (/^[\d\s+\-−*×·()]*(?:sqrt\s*\(\d+\)|√\d+)(?:[\d\s+\-−*×·()]|sqrt|√)*$/.test(l) && task(l, (...F) => show(worked('simplify', l), ...F))) continue;
    { const z = sum(l); if (z && z.line) { l = z.line; m = /^([A-Za-z]+)\s+(.*)$/.exec(l); w = m[1]; rest = m[2]; } else if (z && task(l, (...F) => show(z, ...F))) continue; }
    if (m && rest && VERBS.includes(w) && task(l, (...F) => show(worked(w, l.slice(w.length).replace(/^\s*:/, '').trim()), ...F))) continue;
    if (/^(?=.*(?:\s[*×÷+/]\s|\d\s*[*×÷^]\s*[\d(]|% of |\s[-−]\s.*\d\/\d|\d\/\d.*\s[-−]\s))[-−]?[\d(][\d\s.,+\-−*×÷/^()%]*(?:of [\d.,]+)?(?:=\s*\??)?$/.test(l) && task(l, (...F) => show(worked('compute', l), ...F))) continue;
    let extra = [], sure = false; { const p = m ? topic(l) || (!kindOfPlate(l) && plain(l)) : /^[(\d]/.test(l) && topic(l); if (p) { sure = true; extra = p.beats || []; if (p.name) named(at(), p); const t = p.plate && drawingFor(p.plate); if (t) { scene = push({ k: t, scene: true, word: t, raw: '', beats: [], why }); continue; } if (p.l) { const q = /^(solve|derive|balance|reduce) (.+)$/.exec(p.l); if (q && task(p.l, (...F) => work(q[1], q[2], ...F))) continue; l = p.l; m = /^([A-Za-z][A-Za-z0-9-]*)\s*[:|(]?\s*(.*)$/.exec(l); w = m[1].toLowerCase(); rest = (/^[A-Za-z][A-Za-z0-9-]*\s*\(/.test(l) ? '(' : '') + m[2]; } } }
    if (m && TEXTK[w] && !(w === 'quote' && /[|—]/.test(rest)) && (rest || w === 'text') && /^[A-Za-z]+\s*:|^[A-Za-z]+ /.test(l)) { const k = TEXTK[w]; push({ k: k === 'box' ? (mathy(rest) ? 'eq' : 'note') : k, box: k === 'box', raw: rest, why }); continue; }
    const whole = kindOfPlate(l); if (whole) { scene = push({ k: whole, scene: true, word: whole, raw: '', beats: [], why }); continue; }
    if (m && rest && /^(plate|blueprint|labell?ed|partsof)$/.test(w)) { const p = drawingFor(rest); if (p && !(SCENES[p] || {}).plate) { scene = push({ k: p, scene: true, word: p, raw: '', beats: [], why }); continue; } }
    let k = m && kindOf(w); if (k && !sure && !(rest && /^(plate|blueprint)$/.test(w)) && strays(l, w, rest, k)) k = null; if (k === 'pyramid' && /[;|]/.test(rest) && !/^\s*\d/.test(rest)) { k = 'layers'; rest = 'pyramid ' + rest; }
    if (k && !(/^[A-Za-z]+\s+(is|are|was|were|has|have|can|will|of|and|the|that|must|may)\b/.test(l) && l.split(/\s+/).length > 5 && !/[;=]|->|\d/.test(l))) { scene = push({ k, scene: true, word: w, raw: rest.replace(/\)$/, (z, i, all) => (/\(/.test(all) ? z : '')), beats: extra.map(raw => ({ raw, s: Math.max(0, at().says.length - 1) })), why }); continue; }
    if (m && l.length < 48 && !mathy(l) && l.split(/\s+/).length < 5) { const p = drawingFor(l, l.split(/\s+/).length > 3); if (p) { scene = push({ k: p, scene: true, word: p, raw: '', beats: [], why }); continue; } }
    { const w = /^(.*[=<>≤≥].*\S)\s+\(([A-Za-z][A-Za-z ,'’-]{4,})\)$/.exec(l); if (w && !why && /[A-Za-z]{4}/.test(w[2])) { l = w[1]; why = w[2]; } }
    if (mathy(l)) { push({ k: spoken(l) > 1 && !/[$\\]/.test(l) && !isChem(l) ? 'note' : 'eq', raw: l, why }); continue; }
    if (l.split(/\s+/).length > 7 || /[a-z][.?!]$/.test(l)) { say(l); continue; }
    push({ k: 'note', raw: l, why });
  }
  if (book && last > 0 && o.all) for (let n = last + 1; n <= book.length; n++) b.says.push({ text: book[n - 1], id: n });
  // several sentences on one narration line: spread what follows over them instead of piling it on the last
  if (!book) for (const b of S.boards) (b.grp || []).forEach((g0, i) => {
    const g1 = (b.grp[i + 1] ?? b.says.length) - 1, k = g1 - g0 + 1; if (k < 2) return; const mine = b.els.filter(e => e.s === g1 && !e.early), rest = mine.filter(e => !e.scene);
    const hears = (t, j) => { const w = new Set(content(b.says[j].text).map(stem)); return content(t).some(q => q.length > 2 && w.has(stem(q))); };
    for (const e of mine) { if (e.scene) e.s = g0; else e.s = g0 + Math.floor(rest.indexOf(e) * k / rest.length); }
    for (const e of b.els) for (const q of e.beats || []) if (q.s === g1) for (let j = g0; j <= g1; j++) if (hears(q.raw, j)) { q.s = j; break; }
  });
  // a board that is only talk, under the exact name of a topic, gets that topic's drawing
  for (const b of S.boards) if (!b.els.length && b.says.length && b.title) { const t = fromTitle(b.title), m = t && /^([A-Za-z][A-Za-z0-9-]*)\s*(.*)$/.exec(t.l), k = m && kindOf(m[1]); if (k) { b.els.push({ k: t.l.startsWith('plate ') ? drawingFor(m[2]) || k : k, scene: true, word: m[1].toLowerCase(), raw: t.l.startsWith('plate ') ? '' : m[2], beats: t.beats.map((raw, i) => ({ raw, s: Math.min(i + 1, b.says.length - 1) })), why: '', s: 0, auto: true }); named(b, t); } }
  for (const b of S.boards) if (b.tip && !b.els.some(e => e.k === 'eq' || e.k === 'mat')) { const w = /^(.*?)\s*\/\/\s*(.+)$/.exec(b.tip); b.els.push({ k: 'eq', raw: w ? w[1] : b.tip, why: w ? w[2] : '', s: Math.max(0, b.says.length - 1), sure: true }); }
  S.boards = S.boards.filter(b => b.says.length || b.els.length); S.boards = S.boards.flatMap(b => { const N = (b.next || []).map(e => ({ title: 'On the graph', qual: 'each answer is a crossing', says: [{ text: 'Seen as a graph, each answer is a place where the curve crosses the axis.' }], els: [{ ...e, s: 0, early: true }] })); delete b.next; return [b, ...N]; });
  S.boards.forEach(b => { for (const e of b.els) if (e.scene && (S.inside || b.inside)) e.inside = true; for (const q of b.shots || []) { const e = q.e && b.els.includes(q.e) ? q.e : b.els.find(z => z.scene); if (e) (e.shots = e.shots || []).push(q); delete q.e; } if (b.links) for (const e of b.els) if (e.k === 'freehand') e.links = { ...b.links }; tidy(b, S); }); { const Z = S.screen || o.screen || SCREEN.now; S.screen = Z; S.boards = fitTo(S.boards.flatMap(b => chain(b, SIZES[Z])).flatMap(b => (b.whole ? [b] : splitLong(b, SIZES[Z]))), Z); }
  // a look asked for in the lesson is worn from there on, whoever shows it
  if (S.look || S.boards.some(b => b.look)) { let L = look(S.look || 'paper'); for (const b of S.boards) { if (b.look) L = look(b.look) || L; b.L = L; } }
  return S;
}

/* the engine writes the working (and, if nobody speaks, the words for it too) */
const cap1 = z => z && z[0].toUpperCase() + z.slice(1);
export const FAULTS = [];
const matWords = w => w.replace(/\$/g, '').replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '$1 over $2').replace('−', 'minus').replace('×', 'times').replace(/^row (\d) (minus|\+)/, 'Take row $1 $2').replace('+', 'plus').replace(/^swap/, 'Swap');
// steps worked out in worked.js → rows, words and a picture
function show(st, push, say, board) {
  if (!st) return false; const quiet = board() && board().says.length > 2, talk = z => { if (z && !quiet) say(z.replace(/\$([^$]*)\$/g, (m, q) => speak(q)).replace(/(^|\s)-(?=\d)/g, '$1minus ').replace(/ \+ (?=\d)/g, ' plus ').replace(/^[a-z](?=[a-z]+ )/, c => c.toUpperCase()).replace(/\s+([.,?])/g, '$1')); }; let pic = null;
  st.forEach((s, i) => {
    if (s.say !== undefined) talk(s.say); else if (!s.mute) { const why = s.why ? cap1(s.why) : '', g = /^(?:= |\\approx )/.test(s.tex || ''), x = g ? s.tex.replace(/^= /, '').replace(/^\\approx /, '\\text{about } ') : s.tex, long = /[,;:]| so |\$/.test(why) || why.split(' ').length > 8;
      talk(s.M ? `${why}.` : s.fresh ? `${why ? why + '. ' : ''}${cap1(speak(s.tex))}.` : /^\\text\{[^{}]*\}$/.test(s.tex) ? `${why ? why + '. ' : ''}${/^.text\{no /.test(s.tex) ? 'So there is ' + speak(s.tex) : cap1(speak(s.tex))}.` : !i && !why ? `Start with $${x}$.` : !why ? `That gives $${x}$.` : long ? `${why}. That gives $${x}$.` : `${why}, which gives $${x}$.`); }
    if (s.M) push({ k: 'mat', M: s.M, why: s.why || '', raw: '', box: s.box }); else push({ k: 'eq', raw: s.tex, why: s.why || '', box: s.box, fresh: s.fresh, sure: true });
    if (!i && st.pic) { const w = st.pic.split(' ')[0]; pic = push({ k: kindOf(w), scene: true, word: w, raw: st.pic.slice(w.length + 1), beats: (st.beats || []).map(raw => ({ raw, s: 0 })), why: '' }); }
    talk(s.tail);
  });
  if (pic) pic.beats.forEach(q => { q.s = Math.max(0, board().says.length - 1); }); return true;
}
// a graph stands beside a working only while every line keeps its full size
const roomy = st => { const len = t => String(t).replace(/\\(?:frac|sqrt|left|right|quad|text|mathrm|,|;)/g, '').replace(/\\[a-z]+/g, 'x').replace(/[{}^_\s]/g, '').length, H = st.reduce((a, s) => a + (/\\d?frac/.test(s.tex) ? 112 : 66) + (s.why ? 50 : 0), 0); return H + 34 * (st.length - 1) <= 700 && st.every(s => len(s.tex) <= 27); };
function work(k, arg, push, say, board) {
  let after = null;
  try {
    if (k === 'balance') { const r = balance(arg); if (!r) return false; push({ k: 'eq', raw: arg, why: r.ok ? '' : 'not balanced yet', sure: true }); if (!r.ok && r.fixed) { push({ k: 'eq', raw: r.fixed, why: 'same atoms on both sides', box: true, sure: true }); push({ k: 'atoms', scene: true, raw: r.fixed, beats: [] }); } return true; }
    if (k === 'reduce') { const M = arg.replace(/[[\]]/g, '').split(/;|\|/).map(r => r.trim().split(/[\s,]+/).map(Number)); if (M.some(r => r.some(isNaN) || r.length !== M[0].length)) return false; eliminate(M).forEach((s, i, a) => { if (i) say(`${matWords(s.why)}.`); push({ k: 'mat', M: s.M, hl: s.row, why: s.why || '', raw: '', box: i === a.length - 1 }); }); return true; }
    if (k === 'solve' && /[<>≤≥]|\\(?:le|ge|lt|gt)/.test(arg)) return show(worked('unequal', arg.replace(/^for\s+\w+\s*:?\s*/, '')), push, say, board);
    if (k === 'derive') { const q = deriveMore(arg.replace(/^(?:the\s+)?(?:derivative\s+)?of\s+/, '')); if (q) return show(q, push, say, board); }
    const st = k === 'solve' ? solve(arg) : derive(arg.replace(/^.*?of\s+/, ''));
    const many = k === 'solve' && st[0].say; if (k === 'solve' && many === undefined && !/\\/.test(arg)) try { const [l, r = '0'] = arg.split('='), src = r.trim() === '0' ? l.trim() : /^[\d.]+$/.test(r.trim()) ? `${l.trim()} - ${r.trim()}` : `${l.trim()}-(${r.trim()})`, tr = tryParse(src); if (tr && /x/.test(src) && !/[a-wyz]/i.test(src.replace(/sin|cos|tan|exp|sqrt|log|ln|abs|pi|e(?=\^)/g, '')) && /\^|sin|cos|tan|exp|sqrt|log|ln|abs|\||\/[^\d]/.test(src)) { const rs = roots(fn(tr)); if (rs.length && rs.length < 7) { const lo = Math.min(...rs), hi = Math.max(...rs), p = Math.max(1.2, (hi - lo) * .6); after = { k: 'graph', scene: true, raw: `y=${src} from ${+(lo - p).toFixed(1)} to ${+(hi + p).toFixed(1)}`, beats: [{ raw: 'roots' }] }; } else if (rs.length > 6 && /sin|cos|tan/.test(src)) after = { k: 'graph', scene: true, raw: `y=${src} from 0 to 6.4`, beats: [{ raw: 'roots' }] }; } } catch { /* no picture, the working still stands */ }
    const quiet = board() && board().says.length > 2;
    if (many !== undefined && k === 'solve') {
      const talk = z => { if (z && !quiet) say(z.replace(/^Second − first/, 'The second minus the first').replace(/^(First|\$\d+\$ × first) ([−+]) (.*?)second/, (m, a, o, c) => `${a.replace(/^First/, 'The first').replace('× first', 'times the first')} ${o === '+' ? 'plus' : 'minus'} ${c.replace('×', 'times')}the second`).replace('Add the two,', 'Add the two equations,').replace(/\$([^$]*)\$/g, (m, q) => speak(q))); };
      const bare = arg.replace(/\s+for\s+\w+\s*$/, '').replace(/\band\b/g, ';'); let pic = null;
      const show = () => { pic = st.pic === 'space' ? { k: 'space', scene: true, raw: `plane ${bare}`, beats: [] } : { k: 'implicit', scene: true, raw: bare, beats: st.given ? [{ raw: 'meet' }] : [] }; push(pic); };
      st.forEach((s, i) => {
        if (i === st.head) st.mats.forEach((q, j) => { if (j) talk(`${matWords(q.why)}.`); push({ k: 'mat', M: q.M, hl: q.row, why: q.why || '', raw: '' }); });
        if (s.say) talk(s.say); else if (!s.mute) talk(`${s.why ? cap1(s.why) + ', so ' : 'So '}$${s.tex}$.`);
        push({ k: 'eq', raw: s.tex, why: s.why || '', box: s.box, sure: true }); if (st.pic && i === (st.given || 1) - 1) show(); if (s.tail) talk(s.tail);
      });
      if (pic && pic.beats[0]) pic.beats[0].s = Math.max(0, board().says.length - 1);
      return true;
    }
    st.forEach((s, i) => { if (!quiet && s.say) say(s.say.replace(/\$([^$]*)\$/g, (m, q) => speak(q))); else if (!quiet && s.say === undefined) say(i === 0 ? (k === 'solve' ? `We want the value of ${st.goal || 'x'}.` : `Start with ${speak(s.tex.replace(/^f\(.\) = /, ''))}.`) : `${s.why ? cap1(s.why.replace(/\$([^$]*)\$/g, (m, q) => speak(q))) + (i === st.length - 1 || k === 'solve' ? ', so ' + speak(s.tex) : '') : 'So ' + speak(s.tex)}.`); push({ k: 'eq', raw: s.tex, why: s.why || '', box: s.box, fresh: s.fresh, sure: true }); if (s.tail && !quiet) say(s.tail); if (!i && after) { if (roomy(st)) push(after); else if (quiet || !board()) after = null; else { (board().next = board().next || []).push(after); after.beats[0].s = 0; after = null; } } }); if (after && board()) after.beats[0].s = Math.max(0, board().says.length - 1);
    return true;
  } catch (e) { FAULTS.push(`${k} ${arg}: ${e.message}`); return false; }
}

/* repairs that need the whole board */
function tidy(b, S) {
  const g = new Guard(); let prev = null;
  for (const e of b.els) {
    if (e.k === 'eq' && !e.sure) {
      if (/^\s*[A-Za-z]\w*\s*=\s*\[.*[;\d].*\]\s*$/.test(e.raw) || /^\[.*\]$/.test(e.raw)) { const M = /\[(.*)\]/.exec(e.raw)[1].split(/;|\\\\/).map(r => r.trim().split(/\s*[,&]\s*|\s+/)); if (M[0].length && M.every(r => r.length === M[0].length)) { e.k = 'mat'; e.M = M; e.name = (/^\s*([A-Za-z]\w*)\s*=/.exec(e.raw) || [])[1]; prev = null; continue; } }
      const r = g.see(e.raw); e.ok = r.ok;
      if (r.ok === false) { S.notes.push({ was: e.raw, say: r.say, fix: r.fix || null, board: b.title }); if (r.fix) { e.was = e.raw; e.raw = r.fix; e.fixed = true; } else e.bad = r.say; }
      if (/^\s*=/.test(e.raw) && prev) { /* a continued line keeps its bare equals sign */ }
      prev = e;
    }
    if (e.k === 'def') { const m = /^(.+?)\s*(?::|=|—|–| - | is | means )\s*(.+)$/.exec(e.raw); e.term = m ? m[1] : e.raw; e.mean = m ? m[2] : ''; }
  }
  const same = (x, y) => x && y && x.toLowerCase().replace(/\W/g, '') === y.toLowerCase().replace(/\W/g, '');
  b.els = b.els.filter((e, i) => !(e.k === 'note' && !e.ask && !e.keep && (same(e.raw, b.title) || b.says.some(s => same(s.text, e.raw)))) && !(i && !e.scene && b.els[i - 1].k === e.k && (e.k === 'eq' ? String(b.els[i - 1].raw).replace(/\s/g, '') === String(e.raw).replace(/\s/g, '') : same(b.els[i - 1].raw, e.raw)) && !e.box));
  // a second scene of the same kind with only a small change is a beat, not a new picture
  for (const e of b.els) if (e.scene && SCENES[e.k] && SCENES[e.k].read) try { e.st = SCENES[e.k].read(e.raw, e.beats, e); if (e.st === null) { const d = demoOf(e.k, e.raw); if (d) { e.raw = d; e.demo = true; e.st = SCENES[e.k].read(d, e.beats, e); } } } catch (x) { e.broken = String(x.message || x); }
  b.els.forEach(e => { if (e.broken || (e.scene && e.st === null)) { S.notes.push({ was: e.k + ' ' + e.raw, say: 'could not be drawn: ' + (e.broken || 'nothing to draw'), board: b.title }); e.scene = false; e.k = 'note'; } });
}

// what a problem line asks, short enough for a title
export function titleOf(q) {
  q = String(q).trim().replace(/^#+\s*/, ''); const m = /^([A-Za-z]+)\s*:?\s+(.+)$/.exec(q), v = m ? m[1].toLowerCase() : '', tx = z => { z = z.trim().replace(/\bdy\s*\/\s*dx\b/g, "y'").replace(/\bd\^?2y\s*\/\s*dx\^?2\b/g, "y''"); if (z.length > 44 || /\//.test(z)) return null; try { const t = toTeX(z); return /frac|\$/.test(t) ? null : `$${t}$`; } catch { return null; } };
  if (/^(prove|show)\b/i.test(q)) return /induction/i.test(q) ? 'Prove by induction' : 'A proof'; let k;
  if ((k = /^is\s+\(?(.+?)\)?\s+a\s+factor\b/i.exec(q))) return `Is ${tx(k[1]) || 'it'} a factor?`;
  if ((k = /^divide\s+(.+?)\s+by\s+(.+)$/i.exec(q))) return tx(k[1]) && tx(k[2]) ? `Divide ${tx(k[1])} by ${tx(k[2])}` : 'Long division';
  if (q.split(/\s+/).length > 5 && (/[a-z]{4,}.*\s[a-z]{4,}/i.test(q.slice(v.length)) && /[?.]$/.test(q) || /^(a|an|the|how|what|find|calculate)\s+[a-z]/i.test(q))) {
    const z = [...q.matchAll(/\b(?:find|calculate|work out|determine|what (?:is|are|was|will be)|how (much|many|long|far|fast|high|big|old))\s+(?:(?:the|its|their|his|her|a|an)\s+)?([a-z][a-z -]*)/gi)].pop();
    if (z) { const n = z[2].replace(/\s*\b(?:of|when|at|in|with|if|does|do|did|is|are|was|on|to|after|for|needed|required|that|it|as|from|by|between|and|per|will|would|can|using|just|before)\b.*$/i, '').trim(), h = (z[1] || '').toLowerCase(); if (/^(much|many)$/.test(h) && n) return `How ${h} ${n}?`; if (h) return `How ${h}?`; if (n) return cap1(n); }
    return cap1(q.split(/\s+/).slice(0, 5).join(' ').replace(/[,.;:?]$/, '')); }
  const V = { integrate: 'Integrate', derive: 'Differentiate', differentiate: 'Differentiate', solve: 'Solve', factor: 'Factorise', factorise: 'Factorise', factorize: 'Factorise', expand: 'Expand', simplify: 'Simplify', limit: 'The limit of', balance: 'Balance the equation', convert: 'Convert units', system: 'Solve both together', simultaneous: 'Solve both together', reduce: 'Row reduce', rref: 'Row reduce', eliminate: 'Row reduce', use: 'Put the numbers in' };
  if (/^(balance|convert|system|simultaneous|reduce|rref|eliminate|use)$/.test(v)) return V[v];
  const body = (m && V[v] ? m[2] : q).replace(/\s+for\s+.*$|\s+as\s+.*$|\s+from\s+.*$/, '').replace(/,\s*(?:-?\d|y'*\s*\().*$/, '').replace(/^of\s+/, ''), t = tx(body);
  if (m && V[v]) return t ? `${V[v]} ${t}` : { integrate: 'Integrate this fraction', solve: 'Solve this equation' }[v] || `${V[v]} this`;
  return m && v.length > 3 && /^[a-z]+$/.test(v) ? cap1(q.split(/\s+/).slice(0, 4).join(' ')) : t ? (/=/.test(body) ? 'Solve ' : 'Work out ') + t : /=/.test(body) ? 'Solve this equation' : 'Work it out';
}
// how tall a line stands at full reading size, in a column w wide
const tall = (e, w) => { if (e.k === 'mat') return 62 * e.M.length + (e.why ? 40 : 0); if (e.k === 'big' || e.k === 'def') return 170; const t = String(e.raw), n = t.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (m, a, c) => (a.length > c.length ? a : c)).replace(/\\(?:left|right|quad|text|mathrm|[,;! ])/g, '').replace(/\\[a-z]+/gi, 'xx').replace(/[{}^_\s]/g, '').length, y = e.why ? e.why.replace(/[$\\{}]/g, '').length * 14 + 60 : 0;
  if (e.k !== 'eq') return 52 * Math.ceil(t.length * 19 / w) + (e.box ? 30 : 0); return (/\\d?frac|\\int|\\sum|\\lim|\w\/\w/.test(t) ? 118 : 68) * (n * 30 > w * 1.35 ? 2 : 1) + (y && n * 30 + y > w ? 52 : 0) + (e.box ? 26 : 0); };
// a long working goes on over the next boards at full size; the last line stays in view as the first line there
// a full board on a wide screen: words beside the picture, short facts under it, or two columns; more than that goes on over the next board, and the picture stays
const short = e => e.k === 'note' && !e.box && !e.ask && !e.keep && !e.why && String(e.raw).length < 64;
function sheets(b, Z) {
  const T = b.els.filter(e => !e.scene), P = b.els.filter(e => e.scene), n = b.says.length, side = P.length > 0, free = side ? T.filter(short).slice(-3) : [], rows = T.length > 4 && T.length - free.length > 1 ? T.filter(e => !free.includes(e)) : T, foot = rows !== T;
  const w = side ? 760 : 1728, H = new Map(T.map(e => [e, rows.includes(e) ? tall(e, w) + 30 : 0])), sum = T.reduce((a, e) => a + H.get(e), 0), two = !side && T.length > 5 && T.filter(e => tall(e, 760) > tall(e, 1728)).length < 2, room = (STAGE.H / Z.z - 348 - (foot ? 100 : 0)) * (two ? 2.1 : 1.6);
  if (b.solved !== undefined || n > Z.says + 4 && T.length < 3) return null; const N = Math.max(Math.ceil(sum / room), Math.ceil(n / (Z.says + 4))); if (N < 2 || T.length < 4) { b.whole = true; return [b]; }
  const cuts = [0]; let a = 0, aim = sum / N; T.forEach((e, i) => { const h = H.get(e); if (i > 1 && i < T.length - 1 && cuts.length < N && i - cuts[cuts.length - 1] > 1 && a + h / 2 > aim * cuts.length && e.s > T[i - 1].s) cuts.push(i); a += h; }); if (cuts.length < 2) { b.whole = sum <= room * 1.35; return b.whole ? [b] : null; }
  return cuts.map((c, j) => { const L = T.slice(c, cuts[j + 1] ?? T.length), s0 = c ? T[c].s : 0, s1 = j === cuts.length - 1 ? n : T[cuts[j + 1]].s, says = b.says.slice(s0, s1), top = Math.max(0, says.length - 1), to = s => Math.max(0, Math.min(top, s - s0)), beats = q => (q || []).filter(z => z.s < s1).map(z => ({ ...z, s: to(z.s) }));
    const here = P.filter(e => e.s >= s0 && e.s < s1), kept = j && !here.some(e => e.s === s0) ? P.filter(e => e.s < s0).slice(-1).map(e => ({ ...e, s: 0, early: true, beats: beats(e.beats), shots: undefined })) : [];
    const w = T[c - 1], els = [...kept, ...b.els.filter(e => here.includes(e) || L.includes(e)).map(e => Object.assign(e, { s: to(e.s) }, e.beats ? { beats: beats(e.beats) } : {}))]; if (j && w.k === 'eq' && L[0].k === 'eq') els.unshift({ ...w, s: 0, early: true, why: '', box: false, carry: true });
    const q = { ...b, says, els, whole: true, ...(j ? { cont: true } : {}) }; delete q.grp; if (j) delete q.shots; return q; });
}
function chain(b, Z = SIZES.tablet) {
  if (Z.z <= 1) { const S = sheets(b, Z); if (S) return S; }
  const T = b.els.filter(e => !e.scene), P = b.els.filter(e => e.scene); if (T.length < 3) return [b];
  const room = STAGE.H / Math.min(1, Z.z) - 348, side = P.length > 0, H = T.map(e => tall(e, side ? 760 : 1728) + 30), sum = H.reduce((a, c) => a + c, 0) - 30;
  if (sum <= room * (b.solved === undefined ? 1.25 : 1)) { if (b.solved !== undefined) b.whole = true; return [b]; }
  const wide = side ? T.map(e => tall(e, 1728) + 30) : H, N = Math.ceil(sum / room), aim = Math.min(room, sum / N + 70), cuts = [0]; let a = 0;
  T.forEach((e, i) => { const h = (cuts.length > 1 ? wide : H)[i]; if (i && a + h - 30 > aim) { cuts.push(i); a = wide[i - 1]; } a += (cuts.length > 1 ? wide : H)[i]; });
  if (cuts.length < 2) return [b];
  return cuts.map((c, j) => {
    const L = T.slice(c, cuts[j + 1] ?? T.length), s0 = c ? T[c - 1].s + 1 : 0, s1 = j === cuts.length - 1 ? b.says.length : L[L.length - 1].s + 1, says = b.says.slice(s0, s1), top = Math.max(0, says.length - 1), to = s => Math.max(0, Math.min(top, s - s0));
    const mine = j ? L : b.els.filter(e => e.scene || L.includes(e)); mine.forEach(e => { e.s = to(e.s); if (e.beats) e.beats.forEach(q => { q.s = to(q.s); }); });
    const q = { ...b, says, els: mine, whole: true, ...(j ? { cont: true } : {}) }; delete q.grp; if (j) { delete q.shots; const w = T[c - 1]; if (w.k === 'eq' || w.k === 'mat') q.els = [{ ...w, s: 0, early: true, why: '', box: false, carry: true }, ...mine]; } return q; });
}
// a crowded board becomes two boards with the same claim, cut at a sentence
function splitLong(b, Z = SIZES.tablet) {
  if (Z.z > 1) Z = SIZES.tablet; const rows = b.els.filter(e => !e.scene), full = Z.cost, many = Z.says;
  const tot = rows.reduce((s, e) => s + cost(e), 0); if (tot <= full && b.says.length <= many) return [b];
  if (tot <= full && b.els.length < 2) return [b];
  const N = Math.max(2, Math.ceil(Math.max(tot / (full - 1.2), b.says.length / many))), out = []; let acc = 0, cur = { ...b, says: [], els: [] }, lim = Math.max(tot / N, .01), base = 0;
  const flat = b.says.map((s, i) => ({ s, els: b.els.filter(e => e.s === i) })); if (!flat.length) flat.push({ s: null, els: b.els });
  const items = flat.length === 1 && b.els.length > 7 ? b.els.map((e, i) => ({ s: i ? null : flat[0].s, els: [e] })) : flat;
  items.forEach((f, i) => { if (acc >= lim - .3 && out.length < N - 1 && f.els.length) { out.push(cur); cur = { ...b, says: [], els: [], cont: true }; base = i; acc = 0; } if (f.s) cur.says.push(f.s); f.els.forEach(e => { e.s = Math.max(0, cur.says.length - 1); if (e.beats) e.beats.forEach(q => { q.s = Math.max(e.s, q.s - base); }); cur.els.push(e); if (!e.scene) acc += cost(e); }); });
  out.push(cur); return out.filter(b => b.says.length || b.els.length);
}

/* ---------- what the model is asked. Only the scenes this passage could need are shown to it. ---------- */
const PLAIN = ['names', 'compare', 'quote', 'flow', 'table', 'timeline', 'graph'];      // shapes that fit almost any prose, offered when little else fits
export function shortlist(text, n = 9) {
  const L = sure(text, n, 'scene'), short = n - L.length;
  return short > 0 ? [...L, ...PLAIN.filter(k => SCENES[k] && SCENES[k].sig && !L.includes(k)).slice(0, short)] : L;
}
// whole topics that are already built: the name alone draws them, so they cost the model two or three tokens
export function ready(text, n = 8) { const L = sure(text, n, 'topic'); return L.length ? 'Whole topics already built, used by name alone:\n' + L.join(' / ') + '\n' : ''; }
// ready pictures this text could use: names only, about two tokens each; when teaching, the rest of the closest packs too
export function pictures(text, teach) {
  const hit = [...new Set([...sure(text, teach ? 24 : 8, 'plate').map(t => [...PLATES.values()].find(p => p.title === t)), ...platesFor(text, 3)])].filter(Boolean); let L = hit; if (teach && hit.length) { const f = {}; hit.forEach((p, i) => { f[p.pack] = (f[p.pack] || 0) + 1 / (i + 1); }); const top = Object.keys(f).sort((a, b) => f[b] - f[a]).slice(0, 2); L = [...hit, ...[...PLATES.values()].filter(p => top.includes(p.pack) && !hit.includes(p))].slice(0, 90); }
  return (L.length ? `Ready labelled pictures, used by name alone:\n${L.map(p => 'plate ' + p.title).join('\n').replace(/\nplate /g, ' / ')}\n+ <a part's own name, as in: + left ventricle>      (points at that part)   + hide names\n` : '') + 'plate <exactly what must be seen>      (not listed? name it anyway, as fully as you like: plate cutaway of a gecko toe gripping glass. It is designed, checked and drawn for this lesson)\n' + SKETCH;
}
// how to draw what no picture covers, flat or solid
const SKETCH = `draw circle A; square B right of A; arrow A to B "push"      (any shapes or things, placed by relation: above, inside, between, touching)
+ grow A / B orbits A / A moves to B / morph A into star / split A into 3 / merge A and B / A flows to B / turn B / trace the curve / zoom into A
draw curve y = a x^2; ball follows curve; slider a 1 to 3; show a^2      (moves by the maths)
link a red      (one colour for a in maths, graph and picture)
Pictures carry no words: say a part's name, or write + its name, and it lights up with its name below. (plate heart, labels inside      keeps them all on)
shot push nucleus / shot pull / shot pan left / shot follow moon / shot hold / shot match cut to sail / shot reveal      (camera for the picture above, on the sentence it follows; use it where looking closer teaches)
Give a key picture as many drawing lines and shots as it deserves; richer beats shorter.
sketch      (exact places? draw under it, one shape a line; sheet 160 by 90)
ball red: 80 45 20      box blue: 20 30 40 20      tube grey w3: 10 80, 40 60      = Name: 80 45
parts that join or move (part's own numbers; places are worked out):
part wheel steel spin20 / circle: 0 0 14 / joint pin: 9 0 / part bob gold / circle: 0 0 6 / put wheel at 50 45 / link line black from wheel.pin to bob.top / put bob below wheel gap 9 / = Wheel: wheel      (each on its own line)
or solid (x right, y away, z up): view 30 20 first, then
ball red: 0 0 0 1      box blue: 0 0 0 2 1 1      cylinder steel: 0 0 0 .5 2      cone, pipe, ring, gear, tube, slab      = Name: 0 -1 0      + cut open / + take apart / + turn 180
`;
// how full a board should be, on each kind of screen
const rules = (book, s) => ({ phone: 'the learner is on a phone: one scene per board, at most 2 other items', desktop: `the learner has a large screen: ${book ? 'one main scene a board (two when they are compared), 2 to 5 + lines that change it, 4 to 8 other items beside it' : 'every board is full: one scene (two when they are compared) and 5 to 8 other items'}` }[s] || `${book ? 'one main scene a board, 2 to 4 + lines that change it, 3 to 7 other items beside it' : 'every board is full: one scene and 4 to 6 other items'}`);
const BOOKISH = `You are the director of a film about this passage, like the best explainers of mathematics and science on video. The voice reads the book; the board makes the viewer SEE why it is true.
Plan silently first: what is really going on here, what would a beginner wrongly expect, and which ONE moving picture settles it. Then use the items to act out that plan.
How to teach with the items:
- one board, one thought, one main picture. The picture comes FIRST, on the first sentence, and the maths grows out of it: see it, then name it, then write it
- the picture works: about every second sentence a + line changes it, on the very sentence that explains that change. A picture that only sits there is wasted
- keep the same picture on the next board when the thought goes on: write the very same scene line again. It stays on screen as it was, with all its + lines, so add only the next step. A new picture only for a new thought
- pick the item by what the passage does:
  a definition: one case that fits, then push it until it stops fitting
  a rule or formula: the thing itself with real numbers, one number changed, then the general letters
  a proof or derivation: the picture where the key step is obvious, the working beside it, the picture changing on each step
  a worked example: the situation drawn with its given numbers, each step shown in it, the answer marked in it
  a limit or rate: two points closing in; a sum: strips getting thinner; a change of size: a slider
  a process: the parts moving in order; a comparison: both in the same picture, not two lists
- working: 3 to 6 = lines in one chain, none skipped, each with a // reason of 1 to 4 words saying why the step is allowed. Same letters and numbers as the picture
- link the letter that matters to its part of the picture with one colour, as in: link h red
- every formula, number and named rule in the sentences stands on the board, then the ! result. No filler: an item that does not help the thought is left out
- NEVER a sentence of the book, never a list of notes: formulas, labels of 1 to 3 words and // reasons only
- headlines say the insight in plain words, both halves: what happens | why it matters
Example:
# Two points close in | the slope at one point
1 graph y=x^2 from -1 to 3
2 + secant 1 to 3
2 = (9 - 1)/(3 - 1) = 4 // slope between them
3 + secant 1 to 2
3 = (4 - 1)/(2 - 1) = 3 // closer
4 + tangent 1
4 ! f'(1) = 2
# Now with any gap h | the same picture in letters
5 graph y=x^2 from -1 to 3
5 + secant 1 to 2
5 = ((1+h)^2 - 1)/h // rise over run
6 = (2h + h^2)/h // open the square
7 = 2 + h // divide by h
8 + tangent 1
8 ! lim_(h->0) (2 + h) = 2`;
const PROSE = `You are the director of a film about this passage, in the spirit of the best explainers of mathematics and science on video. The viewer must SEE the idea happen. The voice carries the words; the picture carries the thought.
First find, silently: what is the puzzle here, what would a smart person wrongly expect, and which ONE concrete situation makes the point visible. Then draw that situation and let it change.
- every board is one large scene that acts out the thought: people doing something, a thing that changes, two sides pulling, an argument that is built and then struck. Not a picture of a word: never a brain for "mind", a book for "text" or scales for "justice"
- abstract ideas get a concrete case: identity is a ship whose planks are swapped, doubt is a house whose floor is taken out, knowledge is a man in a cave seeing shadows. Use the author's own example if there is one
- keep the same scene over two or three boards and change it; a new scene only for a new thought
- something moves or changes about every second sentence, with a + line on the very sentence that says it, never earlier and never because a word merely occurs
- call each thing by what it is, and reuse that word: draw philosopher; bridge right of philosopher; arrow philosopher to bridge "tests". Roles and famous names become people. Never a single letter for a thing, never an empty box: a box carries the 1 to 3 words it stands for, as in box "I think"
- arrows say what one thing does to the other, in one or two words. Two things standing side by side with nothing between them teach nothing
- almost no writing: names and labels of 1 to 3 words. At most one line of words on a board, 6 words at most, and only the claim it was heading for, as a ! line. NEVER a sentence of the book, never a list of notes
- headlines ask or claim, in plain words: What makes it the same ship? | not the planks
- a line of argument is an argument scene, its objection comes in as + objection; rival thinkers are a talk or a spectrum; history is a stage, a map or a timeline
Example:
# Is it still the same ship? | every plank is new
1 thought ship of Theseus
3 + replace a plank
4 + replace all
7 + rebuild the old planks
# Two ships, one name | which is the real one?
5 draw ship A blue; ship B grey right of A
6 + A moves left
7 + merge A and B
8 ! Matter is not identity`;
// words without sums get the brief for prose
const sums = S => S.filter(s => /[=<>≤≥∫∑√^]|\\\w|\d\s*[+×÷/]\s*\d|\b[a-z]\([a-z]\)/.test(s)).length > S.length * .12;
const MORE = { 1: `\nAfter a sentence that is hard for this learner, add a line "> …": one or two short spoken sentences that say it again in simpler words or with a small number case, then the items it shows. About one for every three sentences.`, 2: `\nThis learner wants it from the basics. After nearly every sentence add a line "> …": one to three short spoken sentences that say what each word and symbol means, why the step is allowed, and a small number case; then the items it shows. Never repeat the book's own words.` };
// the passage told in fewer words than the book: the share of it, what stays, how many boards
const BRIEF = { 1: [.5, 'the ideas in order, every definition and result, and the best example'], 2: [.25, 'only what must be remembered: the main idea, the key definitions and results'] };
export function prompt(sents, o = {}) {
  if (o.mode === 'brief') return brief(sents, o);
  const teach = o.mode === 'teach', ks = teach ? Object.keys(SCENES).filter(k => k !== 'ask' && SCENES[k].sig && !SCENES[k].plate) : shortlist(sents.join(' '), o.n || 9), book = !teach && o.mode !== 'explain', prose = book && !sums(sents); if (book) for (const k of ['quote', 'names']) { const i = ks.indexOf(k); if (i >= 0) ks.splice(i, 1); } if (prose) { for (const k of ['flow']) { const i = ks.indexOf(k); if (i >= 0) ks.splice(i, 1); } for (const k of ['thought', 'stage', 'talk', 'argument', 'spectrum', 'compare']) if (SCENES[k] && SCENES[k].sig && !ks.includes(k)) ks.push(k); }
  return `${book ? 'You choose pictures for a book that is being read aloud. The numbered sentences are spoken already: never repeat them.' : teach ? `You are a brilliant, plain-spoken teacher. Teach this from zero in ${o.boards || 12} boards, one idea each: open with a puzzle or picture, build on the last idea, end with what it opens up. Only facts and numbers you are sure of.` : 'You are a brilliant, plain-spoken teacher. Explain the passage from zero, one idea per board.'}
Write lines only, no other text:
${book ? '' : 'look <what suits the topic: night / chalk / sea / cream paper, navy, rust>      (first line)\n'}# Claim in 2-5 words | grey qualifier      (new board, every ${prose ? '3-6 sentences' : book ? '4-8 sentences' : 'idea'})
${book ? '3 <item>      (the item appears while sentence 3 is spoken)' : '> One spoken sentence, 20 words at most, then the items it shows.'}
Items:
= maths line // short reason      (follows from the line above)
! result
${prose ? '! the claim, at most 6 words' : `- label of at most ${book ? 4 : 7} words`}
solve 2x+3=11   derive x^2 sin x   balance H2 + O2 -> H2O      (worked for you)
integrate x e^x from 0 to 1   factor x^2-5x+6   expand (x+2)(x-3)   limit sin(x)/x as x -> 0   24 * 17   convert 72 km/h to m/s   use F = m a with m = 5, a = 3
${ks.map(k => (teach ? SCENES[k].sig.split(/ {4,}/)[0] : SCENES[k].sig)).join('\n')}
+ detail      (adds to the scene above)
~ coral, on rings, rises      (restyles the picture above; also left, huge)
screen phone      (only if asked: bigger, less on a board)
${ready(sents.join(' '), teach ? 14 : 8)}${pictures(sents.join(' '), teach)}Rules: ${prose ? 'one large scene on every board, changed with + lines, and at most one ! line' : rules(book, o.screen || SCREEN.now)}, few words, plain maths like x^2/3.${o.style ? '\nThis learner: ' + o.style : ''}
${book ? (sums(sents) ? BOOKISH : PROSE) + (o.plus ? MORE[o.plus] || MORE[1] : '') : 'Example:\n# Slope is a speed | rise over run\n> Walk along the curve and the ground tilts.\ngraph y=x^2 from -2 to 3\n> At x equals one, the tilt is two.\n+ tangent 1\n= f\'(1) = 2 // rise over run'}

${book && o.last ? 'The board just before this passage, still in the viewer\'s mind. Carry its picture on if the thought goes on, do not repeat its point:\n' + o.last + '\n\n' : ''}${book && o.head ? 'Section: ' + o.head + '\n' : ''}${book ? sents.map((s, i) => `${i + 1} ${s}`).join('\n') : (teach ? 'Teach: ' : 'Passage:\n') + sents.join(' ')}`;
}
function brief(sents, o) {
  const [f, keep] = BRIEF[o.brief] || BRIEF[1], all = sents.join(' '), W = Math.max(14, Math.round(all.split(/\s+/).length * f / 10) * 10), n = Math.max(1, Math.round(W / 55));
  return `You tell a passage of a book aloud, much shorter than the book, to someone with little time. The book itself is not read out: only your > lines are heard. Say it in plain spoken words. Keep ${keep}. Leave out repeats, asides, credits and small print. Add nothing the book does not say. Speak at most ${W} words in all, on about ${n} board${n > 1 ? 's' : ''}, covering the passage from its first sentence to its last.
Write lines only, no other text:
# 4 Claim in 2-5 words | grey qualifier      (new board; 4 = the number of the first book sentence it covers)
> One spoken sentence, 20 words at most, then the items it shows.
Items (no numbers in front):
= maths line // short reason      (follows from the line above)
! result
- note of at most 7 words
${shortlist(all, o.n || 9).map(k => SCENES[k].sig).join('\n')}
+ detail      (adds to the scene above)
${ready(all, 8)}${pictures(all, false)}Rules: ${rules(false, o.screen || SCREEN.now)}, something new appears on every spoken sentence, few words, plain maths like x^2/3.${o.style ? '\nThis learner: ' + o.style : ''}
Example:
# 1 Slope is a speed | rise over run
> Slope tells how fast the height changes.
graph y=x^2 from -2 to 3
> At x equals one, it is two.
+ tangent 1
= f'(1) = 2 // rise over run

${sents.map((s, i) => `${i + 1} ${s}`).join('\n')}`;
}
export { sentences, toTeX, vecs };
