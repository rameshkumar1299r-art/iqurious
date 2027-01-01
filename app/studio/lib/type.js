/* Mathematics and words, set in canvas so every frame renders the same in the player and the encoder.
   Mini-TeX:  \frac{a}{b}  \sqrt{x}  x^{2}  x_1  \bar{t}  \pi \theta  \sin \cos \tan \csc \sec \cot
              \pm \cdot \times \le \ge \approx \ne \to \infty  \left( … \right)  \text{…}  \, \; \quad
   Calculus (display style): \int \iint \iiint \oint with limits at the sign's upper/lower right; \sum \prod \lim
              \max \min \sup \inf with limits centred under/over; \partial \nabla f' f'' \mathbf{F} \mathbb{R}
              \hat \dot \ddot \vec \tilde \overline  \Rightarrow \iff \in \subset \cup \cap  all Greek
              \left. … \right|_a^b  \Big|_a^b \bigg]_a^b (evaluation bars)  \left\{ \left[ \langle  \begin{cases} a & \text{if } … \\ … \end{cases}
              \c{blue}{…} (colour)   \g{name}{…} (a named group that scenes can animate)
   Rich text: words in Geist with $…$ for inline mathematics and {blue:words} for a coloured phrase.
   Every layout is a flat list of atoms, so the same code writes it on, morphs it, or turns it to dust. */
import { write } from './pen.js';
import { C, INK, PAPER, clamp, lerp, eo, eio, mix, TAU } from './core.js';
import { F } from './fonts.js';

const ROLE = {
  it: s => `italic 400 ${s}px "${F.serif}"`,
  rm: s => `400 ${s}px "${F.serif}"`,
  gr: s => `400 ${s}px "${F.greek}"`,
  gi: s => `italic 400 ${s}px "${F.greek}"`,
  sans: (s, w = 400) => `${w} ${s}px ${F.sans}`,
  mono: (s, w = 500) => `${w} ${s}px "${F.mono}"`,
  bf: s => `700 ${s}px "${F.serif}"`,                       // upright bold (synthesised): vectors as in the book
  mf: s => `400 ${s}px "Cambria Math", "${F.serif}"`,        // ∂ ℓ ℝ ⟨ ⟩: glyphs the brand serif lacks
};
const GREEK_SCALE = 0.86;   // Noto Serif Display runs larger than Instrument Serif
const AXIS = 0.25;           // maths axis height (em): the centre of fraction bars and operators

let MC = null;
// widths that do not depend on the size on screen, so spaces between words keep their size at any scale
const mctx = () => { if (!MC) { MC = new OffscreenCanvas(16, 16).getContext('2d'); MC.textRendering = 'geometricPrecision'; } return MC; };
const mcache = new Map();
export function measure(font, text) {
  const k = font + '|' + text; let m = mcache.get(k);
  if (!m) { const c = mctx(); c.font = font; const r = c.measureText(text); m = { w: r.width, asc: r.actualBoundingBoxAscent, desc: r.actualBoundingBoxDescent, l: r.actualBoundingBoxLeft ?? 0, r: r.actualBoundingBoxRight ?? r.width }; mcache.set(k, m); }
  return m;
}
const col = c => (c && C[c]) || c;

/* ---------------- parser ---------------- */
const FUN = new Set(['sin', 'cos', 'tan', 'csc', 'sec', 'cot', 'ln', 'log', 'arcsin', 'arccos', 'arctan']);
// only with a backslash (typed bare they stay letters)
const FUN2 = new Set(['exp', 'det', 'sinh', 'cosh', 'tanh', 'coth', 'sech', 'csch', 'arg', 'gcd', 'dim', 'ker']);
const LIMOP = { lim: 'lim', max: 'max', min: 'min', sup: 'sup', inf: 'inf', limsup: 'lim sup', liminf: 'lim inf' };   // limits set under in display
const BIGOP = { int: 1, iint: 2, iiint: 3, oint: 1, sum: 'Σ', prod: 'Π' };
const THIN = /^[ΔΛΓΣΠΨΦΩλχνγ]$/; // this face draws these with hairlines that vanish at reading size
const GREEK = { pi: ['π', 'gr'], theta: ['θ', 'gi'], vartheta: ['ϑ', 'gi'], alpha: ['α', 'gi'], beta: ['β', 'gi'], phi: ['φ', 'gi'], varphi: ['φ', 'gi'], omega: ['ω', 'gi'], nu: ['ν', 'gi'], Delta: ['Δ', 'gr'], lambda: ['λ', 'gi'], mu: ['μ', 'gi'], tau: ['τ', 'gi'], gamma: ['γ', 'gi'], delta: ['δ', 'gi'], epsilon: ['ε', 'gi'], varepsilon: ['ε', 'gi'], rho: ['ρ', 'gi'], varrho: ['ϱ', 'gi'], sigma: ['σ', 'gi'], psi: ['ψ', 'gi'], Sigma: ['Σ', 'gr'],
  zeta: ['ζ', 'gi'], eta: ['η', 'gi'], iota: ['ι', 'gi'], kappa: ['κ', 'gi'], xi: ['ξ', 'gi'], omicron: ['ο', 'gi'], upsilon: ['υ', 'gi'], chi: ['χ', 'gi'],
  Gamma: ['Γ', 'gr'], Theta: ['Θ', 'gr'], Lambda: ['Λ', 'gr'], Xi: ['Ξ', 'gr'], Pi: ['Π', 'gr'], Upsilon: ['Υ', 'gr'], Phi: ['Φ', 'gr'], Psi: ['Ψ', 'gr'], Omega: ['Ω', 'gr'] };
const VEC = { lt: .62, gt: .62, le: .62, ge: .62, approx: .64, ne: .58, to: .9, infty: .86, Rightarrow: .95, Leftarrow: .95, iff: 1.15, leftarrow: .9, leftrightarrow: 1, mapsto: .9, sim: .6, nabla: .62, cdots: .78, prime: .24 };
const VALIAS = { leq: 'le', geq: 'ge', neq: 'ne', rightarrow: 'to', longrightarrow: 'to', implies: 'Rightarrow', impliedby: 'Leftarrow', Leftrightarrow: 'iff', Longleftrightarrow: 'iff', gets: 'leftarrow', dots: 'ldots', dotsc: 'ldots', dotsb: 'cdots' };
const VORD = new Set(['infty', 'nabla', 'cdots', 'prime']);
const BIN_U = '∧∨∩∪∖', REL_U = '∈∉⊆⊈⊂⊃⊇↔→←⇒⇐⇔≤≥≠≼≺∼≈';
const SYM = { pm: ['±', 'bin'], mp: ['∓', 'bin'], cdot: ['·', 'bin'], times: ['×', 'bin'], div: ['÷', 'bin'], circ: ['∘', 'bin'], ast: ['∗', 'ord'], star: ['⋆', 'ord'], oplus: ['⊕', 'bin'], otimes: ['⊗', 'bin'], hbar: ['ℏ', 'ord'], therefore: ['∴', 'rel'], because: ['∵', 'rel'], cong: ['≅', 'rel'], ll: ['≪', 'rel'], gg: ['≫', 'rel'], parallel: ['∥', 'rel'], lfloor: ['⌊', 'open'], rfloor: ['⌋', 'close'], lceil: ['⌈', 'open'], rceil: ['⌉', 'close'], ldots: ['…', 'ord'], deg: ['°', 'ord'],
  in: ['∈', 'rel'], notin: ['∉', 'rel'], subset: ['⊂', 'rel'], subseteq: ['⊆', 'rel'], supset: ['⊃', 'rel'], supseteq: ['⊇', 'rel'], equiv: ['≡', 'rel'], propto: ['∝', 'rel'], perp: ['⊥', 'rel'], mid: ['|', 'rel'],
  cup: ['∪', 'bin'], cap: ['∩', 'bin'], setminus: ['∖', 'bin'], land: ['∧', 'bin'], lor: ['∨', 'bin'], wedge: ['∧', 'bin'], vee: ['∨', 'bin'],
  emptyset: ['∅', 'ord'], triangle: ['△', 'bin'], varnothing: ['∅', 'ord'], forall: ['∀', 'ord'], exists: ['∃', 'ord'], neg: ['¬', 'ord'], lnot: ['¬', 'ord'], angle: ['∠', 'ord'], ell: ['ℓ', 'ord'], partial: ['∂', 'ord'], '%': ['%', 'ord'], '#': ['#', 'ord'], '&': ['&', 'ord'] };
// symbols Instrument Serif lacks: set them in Cambria Math (always on Windows) so the fallback is a maths face, not Arial
const MATHFACE = '∂ℓ';
const BB = { R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ', H: 'ℍ', P: 'ℙ' };
const BIGD = { big: .62, Big: .85, bigg: 1.1, Bigg: 1.38 };
const ACC = new Set(['hat', 'widehat', 'dot', 'ddot', 'vec', 'tilde', 'widetilde']);
const NOOP = /^\\(displaystyle|textstyle|scriptstyle|limits|nolimits|nonumber|notag)(?![a-zA-Z])/;

function parse(src) {
  let i = 0;
  const peek = () => src[i];
  const skip = () => { while (i < src.length && src[i] === ' ') i++; };
  const readCmd = () => { let s = ''; i++; if (!/[a-zA-Z]/.test(src[i])) return src[i++]; while (i < src.length && /[a-zA-Z]/.test(src[i])) s += src[i++]; return s; };
  const readRaw = () => { skip(); if (src[i] !== '{') return src[i++]; let d = 0, s = ''; i++; while (i < src.length) { if (src[i] === '{') d++; else if (src[i] === '}') { if (d === 0) { i++; break; } d--; } s += src[i++]; } return s; };
  function arg() { skip(); if (src[i] === '{') { i++; return row('}'); } if (/[0-9]/.test(src[i] || '')) { const d = src[i]; src = src.slice(0, i) + '{' + d + '}' + src.slice(i + 1); i++; return row('}'); } return atom(); }
  // a delimiter after \left, \right, \big…: ( [ | . or \{ \} \| \lvert \rvert \langle \rangle
  const DEL = { '{': '{', '}': '}', '|': '‖', lvert: '|', rvert: '|', vert: '|', lVert: '‖', rVert: '‖', Vert: '‖', langle: '⟨', rangle: '⟩', lbrack: '[', rbrack: ']', lbrace: '{', rbrace: '}' };
  const readDelim = () => { skip(); if (src[i] === '\\') { const c = readCmd(); return DEL[c] || c; } return src[i++]; };
  function atom() {
    skip();
    const ch = src[i];
    if (ch === undefined) return null;
    if (ch === '\\') {
      const save = i; const cmd = readCmd();
      if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac') { const num = arg(), den = arg(); return { k: 'frac', num, den, small: cmd === 'tfrac' }; }
      if (cmd === 'binom') { const num = arg(), den = arg(); return { k: 'delim', open: '(', close: ')', body: { k: 'row', items: [{ k: 'frac', num, den, small: true, bare: true }] } }; }
      if (cmd === 'sqrt') { skip(); let idx = null; if (src[i] === '[') { i++; idx = row(']'); } return { k: 'sqrt', idx, body: arg() }; }
      if (cmd === 'bar' || cmd === 'overline') return { k: 'bar', body: arg() };
      if (ACC.has(cmd)) return { k: 'acc', acc: cmd.replace('wide', ''), body: arg() };
      if (cmd === 'text' || cmd === 'textrm' || cmd === 'mbox') return { k: 'text', text: readRaw() };
      if (cmd === 'mathrm' || cmd === 'rm' || cmd === 'operatorname') return { k: 'sym', text: readRaw(), role: 'rm', cls: cmd === 'operatorname' ? 'op' : 'ord' };
      if (cmd === 'mathbf' || cmd === 'bf' || cmd === 'boldsymbol' || cmd === 'bm') return { k: 'sym', text: readRaw(), role: 'bf', cls: 'ord' };
      if (cmd === 'mathbb') { const t = readRaw(); return { k: 'sym', text: [...t].map(c => BB[c] || c).join(''), role: 'mf', cls: 'ord' }; }
      if (cmd === 'c') { const c = readRaw(); return { k: 'style', color: c, body: arg() }; }
      if (cmd === 'g') { const g = readRaw(); return { k: 'style', group: g, body: arg() }; }
      if (cmd === 'left') { const open = readDelim(); const body = row('\\right'); const close = readDelim(); return { k: 'delim', open, close, body }; }
      if (BIGOP[cmd]) return { k: 'bigop', op: cmd, sub: null, sup: null };
      if (LIMOP[cmd]) return { k: 'bigop', op: 'name', text: LIMOP[cmd], sub: null, sup: null };
      if (FUN2.has(cmd)) return { k: 'sym', text: cmd, role: 'rm', cls: 'op' };
      { const m = /^(big|Big|bigg|Bigg)[lrm]?$/.exec(cmd); if (m) { const d = readDelim(); return { k: 'bigd', ch: d, h: BIGD[m[1]], cls: '([{⟨'.includes(d) ? 'open' : ')]}⟩'.includes(d) ? 'close' : 'ord' }; } }
      if (cmd === 'begin') {
        const env = readRaw(); const rows = []; let cur = [];
        const stop = () => i >= src.length || src[i] === '&' || src.startsWith('\\\\', i) || src.startsWith('\\end', i);
        for (;;) {
          cur.push(row(stop));
          if (src[i] === '&') { i++; continue; }
          if (src.startsWith('\\\\', i)) { i += 2; rows.push(cur); cur = []; continue; }
          if (src.startsWith('\\end', i)) { i += 4; readRaw(); }
          if (cur.length > 1 || cur[0].items.length) rows.push(cur);
          break;
        }
        return { k: 'cases', env, rows };
      }
      if (VALIAS[cmd]) { const v = VALIAS[cmd]; if (v in VEC) return { k: 'vec', name: v, cls: VORD.has(v) ? 'ord' : 'rel' }; return { k: 'sym', text: SYM[v][0], role: 'rm', cls: SYM[v][1] }; }
      if (cmd === ',') return { k: 'space', em: .17 }; if (cmd === ';') return { k: 'space', em: .28 }; if (cmd === ':') return { k: 'space', em: .22 };
      if (cmd === ' ') return { k: 'space', em: .25 };
      if (cmd === '!') return { k: 'space', em: -.12 }; if (cmd === 'quad') return { k: 'space', em: 1 }; if (cmd === 'qquad') return { k: 'space', em: 2 };
      if (FUN.has(cmd)) return { k: 'sym', text: cmd, role: 'rm', cls: 'op' };
      if (GREEK[cmd]) return { k: 'sym', text: GREEK[cmd][0], role: GREEK[cmd][1], cls: 'ord' };
      if (cmd in VEC) return { k: 'vec', name: cmd, cls: VORD.has(cmd) ? 'ord' : 'rel' };
      if (SYM[cmd]) return { k: 'sym', text: SYM[cmd][0], role: 'rm', cls: SYM[cmd][1] };
      if (cmd === '{' || cmd === '}') return { k: 'sym', text: cmd, role: 'rm', cls: cmd === '{' ? 'open' : 'close' };
      if (cmd === '|') return { k: 'sym', text: '‖', role: 'rm', cls: 'ord' };
      if (cmd === 'lvert' || cmd === 'rvert' || cmd === 'vert') return { k: 'sym', text: '|', role: 'rm', cls: cmd === 'lvert' ? 'open' : cmd === 'rvert' ? 'close' : 'ord' };
      if (cmd === 'langle' || cmd === 'rangle') return { k: 'sym', text: cmd === 'langle' ? '⟨' : '⟩', role: 'mf', cls: cmd === 'langle' ? 'open' : 'close' };
      i = save + 1; return { k: 'sym', text: '\\', role: 'rm', cls: 'ord' };
    }
    if (ch === '{') { i++; return row('}'); }
    if (/[0-9.]/.test(ch)) { let s = ''; while (i < src.length && /[0-9.]/.test(src[i])) s += src[i++]; return { k: 'sym', text: s, role: 'rm', cls: 'ord' }; }
    if (/[a-zA-Z]/.test(ch)) {
      let s = ''; let j = i; while (j < src.length && /[a-zA-Z]/.test(src[j])) s += src[j++];
      if (FUN.has(s)) { i = j; return { k: 'sym', text: s, role: 'rm', cls: 'op' }; }
      i++; return { k: 'sym', text: ch, role: 'it', cls: 'ord' };
    }
    i++;
    if (ch === '-') return { k: 'sym', text: '−', role: 'rm', cls: 'bin' };
    if (ch === '+') return { k: 'sym', text: '+', role: 'rm', cls: 'bin' };
    if (ch === '*') return { k: 'sym', text: '·', role: 'rm', cls: 'bin' };
    if (ch === '<' || ch === '>') return { k: 'vec', name: ch === '<' ? 'lt' : 'gt', cls: 'rel' };
    if (ch === '=') return { k: 'sym', text: ch, role: 'rm', cls: 'rel' };
    if (ch === ',' || ch === ';') return { k: 'sym', text: ch, role: 'rm', cls: 'punct' };
    if (ch === '(' || ch === '[') return { k: 'sym', text: ch, role: 'rm', cls: 'open' };
    if (ch === ')' || ch === ']') return { k: 'sym', text: ch, role: 'rm', cls: 'close' };
    if (ch === "'" || ch === '′') return { k: 'vec', name: 'prime', cls: 'ord' };
    if (ch === '″') return { k: 'row', items: [{ k: 'vec', name: 'prime', cls: 'ord' }, { k: 'vec', name: 'prime', cls: 'ord' }] };
    if (ch === '∫') return { k: 'bigop', op: 'int', sub: null, sup: null };
    if (ch === '∇') return { k: 'vec', name: 'nabla', cls: 'ord' };
    if (MATHFACE.includes(ch)) return { k: 'sym', text: ch, role: 'rm', cls: REL_U.includes(ch) ? 'rel' : BIN_U.includes(ch) ? 'bin' : 'ord' };
    if (ch === '≡' || REL_U.includes(ch)) return { k: 'sym', text: ch, role: 'rm', cls: 'rel' };   // typed relations/arrows: spaced like \;
    if (BIN_U.includes(ch)) return { k: 'sym', text: ch, role: 'rm', cls: 'bin' };   // typed ∧ ∨ ∩ ∪ ∖: spaced like \,
    return { k: 'sym', text: ch, role: 'rm', cls: 'ord' };
  }
  function row(end) {
    const items = [];
    const noop = () => { skip(); let m; while ((m = NOOP.exec(src.slice(i)))) { i += m[0].length; skip(); } };
    while (i < src.length) {
      noop();
      if (typeof end === 'function') { if (end()) break; }
      else if (end === '\\right' && src.startsWith('\\right', i)) { i += 6; break; }
      else if (end && src[i] === end) { i++; break; }
      if (i >= src.length) break;
      let a = atom(); if (!a) break;
      noop();
      while (src[i] === '^' || src[i] === '_') {
        const which = src[i++]; const s = arg();
        if (a.k === 'bigop') { if (which === '^') a.sup = s; else a.sub = s; }
        else {
          if (a.k !== 'scr') a = { k: 'scr', base: a, sup: null, sub: null };
          if (which === '^') a.sup = s; else a.sub = s;
        }
        noop();
      }
      items.push(a);
    }
    return { k: 'row', items };
  }
  return row(null);
}

/* ---------------- layout ---------------- */
const SPACE = { 'ord-bin': .22, 'bin-ord': .22, 'close-bin': .22, 'bin-open': .22, 'bin-op': .22, 'ord-rel': .3, 'rel-ord': .3, 'close-rel': .3, 'rel-open': .3, 'rel-op': .3, 'rel-bin': 0, 'op-ord': .14, 'op-rel': .3, 'op-open': .04, 'punct-ord': .2, 'punct-open': .2, 'punct-op': .2, 'ord-op': .14, 'close-op': .14, 'close-ord': .02, 'ord-open': .02 };
const clsOf = n => n.k === 'sym' || n.k === 'vec' || n.k === 'bigd' ? n.cls : n.k === 'bigop' ? 'op' : n.k === 'scr' ? clsOf(n.base) : n.k === 'style' ? (n.body.items && n.body.items.length === 1 ? clsOf(n.body.items[0]) : 'ord') : n.k === 'delim' ? 'ord' : n.k === 'space' ? 'space' : 'ord';

function shift(atoms, dx, dy) { for (const a of atoms) { a.x += dx; a.y += dy; } return atoms; }

function lay(n, S, st) {
  switch (n.k) {
    case 'row': {
      let x = 0, asc = 0, desc = 0; const atoms = []; let prev = null;
      n.items.forEach((it, idx) => {
        let c = clsOf(it);
        if (c === 'bin' && (prev === null || prev === 'bin' || prev === 'rel' || prev === 'open' || prev === 'punct' || prev === 'op')) c = 'ord-unary';
        if (prev && c !== 'space' && prev !== 'space') x += (SPACE[`${prev}-${c === 'ord-unary' ? 'ord' : c}`] || 0) * S * (st.script ? .45 : 1);
        const b = lay(it, S, st);
        atoms.push(...shift(b.atoms, x, 0));
        x += b.w; asc = Math.max(asc, b.asc); desc = Math.max(desc, b.desc);
        prev = c === 'ord-unary' ? 'open' : c;
        if (it.k === 'sym' && it.role === 'it' && idx + 1 < n.items.length) { const nx = n.items[idx + 1]; if (nx.k === 'sym' && nx.role === 'rm' && (nx.cls === 'close' || nx.cls === 'punct')) x += .05 * S; }
      });
      return { w: x, asc: asc || .45 * S, desc, atoms };
    }
    case 'sym': {
      let size = S, role = n.role;
      if (role === 'gr' || role === 'gi') size = S * GREEK_SCALE;
      // numbers in Geist: the serif's 1 reads as a lower-case l, so 14i would look like l4i
      const num = role === 'rm' && /^[\d.,]*\d[\d.,]*$/.test(n.text);
      if (role === 'rm' && n.text.length === 1 && MATHFACE.includes(n.text)) role = 'mf';
      const font = num ? ROLE.sans(size * .86, 400) : role === 'sans' ? ROLE.sans(size) : ROLE[role](size);
      const m = measure(font, n.text);
      const ital = role === 'it' ? Math.max(.04 * S, Math.min(.2 * S, m.r - m.w + .045 * S)) : n.text === 'Δ' ? .05 * S : 0;
      const a = { kind: 'g', text: n.text, font, size, x: 0, y: 0, w: m.w, b: [-m.l, -m.asc, m.r, m.desc] };
      if (st.color) a.color = st.color; if (st.groups) a.groups = st.groups;
      return { w: m.w + ital, ic: ital, asc: Math.max(m.asc, .3 * S), desc: m.desc, atoms: [a] };
    }
    case 'vec': {
      const w = VEC[n.name] * S;
      const tb = n.name === 'nabla' ? [-.7, 0] : n.name === 'prime' ? [-.8, -.42] : [-(AXIS + .22), -(AXIS - .22)];
      const a = { kind: 'v', name: n.name, size: S, x: 0, y: 0, w, b: [0, tb[0] * S, w, tb[1] * S] };
      if (st.color) a.color = st.color; if (st.groups) a.groups = st.groups;
      return { w, asc: Math.max(-tb[0], AXIS + .25) * S, desc: 0, atoms: [a] };
    }
    case 'text': {
      const size = S * (st.textScale || .64), font = ROLE.sans(size, 450); const m = measure(font, n.text);
      const a = { kind: 'g', text: n.text, font, size, x: 0, y: 0, w: m.w, b: [-m.l, -m.asc, m.r, m.desc] };
      if (st.color) a.color = st.color; if (st.groups) a.groups = st.groups;
      return { w: m.w, asc: m.asc, desc: m.desc, atoms: [a] };
    }
    case 'space': return { w: n.em * S, asc: 0, desc: 0, atoms: [] };
    case 'style': {
      const st2 = { ...st };
      if (n.color) st2.color = col(n.color);
      if (n.group) st2.groups = [...(st.groups || []), n.group];
      return lay(n.body.k === 'row' ? n.body : { k: 'row', items: [n.body] }, S, st2);
    }
    case 'frac': {
      const s2 = S * (n.small ? .66 : st.depth ? .82 : .84);
      const st2 = { ...st, depth: (st.depth || 0) + 1 };
      const N = lay(n.num, s2, st2), D = lay(n.den, s2, st2);
      const th = Math.max(1.4, .046 * S), gap = .13 * S, pad = .07 * S, over = .1 * S;
      const w = Math.max(N.w, D.w) + over * 2;
      const atoms = [];
      atoms.push(...shift(N.atoms, pad + (w - N.w) / 2, -(AXIS * S + th / 2 + gap + N.desc)));
      atoms.push(...shift(D.atoms, pad + (w - D.w) / 2, -AXIS * S + th / 2 + gap + D.asc));
      const r = { kind: 'r', x: pad, y: -AXIS * S, w, th, size: S, b: [0, -th, w, th] };
      if (st.color) r.color = st.color; if (st.groups) r.groups = st.groups;
      if (!n.bare) atoms.push(r);
      return { w: w + pad * 2, asc: AXIS * S + th / 2 + gap + N.desc + N.asc, desc: Math.max(0, D.asc + gap + th / 2 - AXIS * S) + D.desc, atoms };
    }
    case 'sqrt': {
      const B = lay(n.body, S, st);
      const th = Math.max(1.3, .044 * S), clear = .11 * S;
      const top = -(Math.max(B.asc, .62 * S) + clear), bot = Math.max(B.desc, .04 * S) + .03 * S;
      const rw = .46 * S + .06 * (bot - top);
      const atoms = shift(B.atoms, rw + .05 * S, 0);
      if (n.idx) { const I = lay(n.idx, S * .5, { ...st, depth: (st.depth || 0) + 1, script: true }); atoms.push(...shift(I.atoms, Math.max(0, .17 * S - I.w), -.42 * S - I.desc)); }
      const r = { kind: 'rad', x: 0, y: 0, top, bot, rw, end: rw + .05 * S + B.w + .06 * S, size: S, th, b: [0, top - th, rw + B.w + .1 * S, bot] };
      if (st.color) r.color = st.color; if (st.groups) r.groups = st.groups;
      atoms.push(r); shift(atoms, .05 * S, 0);   // air before the sign
      return { w: r.end + .09 * S, asc: -top + th, desc: bot, atoms };
    }
    case 'bar': {
      const B = lay(n.body, S, st);
      const th = Math.max(1.3, .044 * S), y = -(B.asc + .1 * S);
      const r = { kind: 'r', x: .1 * S, y, w: Math.max(B.w - .02 * S, .3 * S), th, size: S, b: [0, -th, B.w, th] };
      if (st.color) r.color = st.color; if (st.groups) r.groups = st.groups;
      return { w: B.w, asc: B.asc + .14 * S + th, desc: B.desc, atoms: [...B.atoms, r] };
    }
    case 'scr': {
      const Bx = lay(n.base, S, st);
      const s2 = S * .64;
      const st2 = { ...st, depth: (st.depth || 0) + 1, script: true };
      const atoms = [...Bx.atoms]; let w = Bx.w, asc = Bx.asc, desc = Bx.desc;
      const dl = n.base.k === 'delim' || n.base.k === 'bigd', tall = Bx.asc > .8 * S || dl;
      let wsup = 0, wsub = 0;
      if (n.sup) {
        const P = lay(n.sup, s2, st2);
        const rise = dl ? Bx.asc - .62 * s2 : tall ? Bx.asc - .55 * s2 : .4 * S;
        atoms.push(...shift(P.atoms, Bx.w + .02 * S, -rise));
        wsup = P.w; asc = Math.max(asc, rise + P.asc);
      }
      if (n.sub) {
        const Q = lay(n.sub, s2, st2);
        const drop = dl ? Bx.desc - .05 * s2 : tall ? Bx.desc + .2 * s2 : .17 * S;
        atoms.push(...shift(Q.atoms, Bx.w - (n.base.role === 'it' ? Math.max(.03 * S, (Bx.ic || 0) - .01 * S) : 0), drop));
        wsub = Q.w; desc = Math.max(desc, drop + Q.desc);
      }
      w += Math.max(wsup, wsub) + .03 * S;
      return { w, asc, desc, atoms };
    }
    case 'delim': {
      const B = lay(n.body, S, st);
      const h0 = Math.max(B.asc, .7 * S) + .08 * S, h1 = Math.max(B.desc, .2 * S) + .08 * S;
      const dw = c => (c === '.' ? 0 : c === '|' || c === '‖' ? .2 : c === '{' || c === '}' ? .42 : .34) * S;
      const pl = dw(n.open), pr = dw(n.close);
      const atoms = [];
      const L = { kind: 'p', ch: n.open, x: 0, y: 0, top: -h0, bot: h1, w: pl, size: S, b: [0, -h0, pl, h1] };
      const R = { kind: 'p', ch: n.close, x: pl + B.w + .04 * S, y: 0, top: -h0, bot: h1, w: pr, size: S, b: [0, -h0, pr, h1], right: true };
      for (const d of [L, R]) { if (st.color) d.color = st.color; if (st.groups) d.groups = st.groups; }
      atoms.push(...(pl ? [L] : []), ...shift(B.atoms, pl + .02 * S, 0), ...(pr ? [R] : []));
      return { w: pl + pr + B.w + .04 * S, asc: h0, desc: h1, atoms };
    }
    case 'bigd': {
      const h = n.h * S, top = -AXIS * S - h, bot = -AXIS * S + h, pw = (n.ch === '|' || n.ch === '‖' ? .22 : n.ch === '{' || n.ch === '}' ? .42 : .36) * S;
      if (n.ch === '.') return { w: 0, asc: 0, desc: 0, atoms: [] };
      const d = { kind: 'p', ch: n.ch, x: 0, y: 0, top, bot, w: pw, size: S, b: [0, top, pw, bot], right: ')]}⟩'.includes(n.ch) };
      if (st.color) d.color = st.color; if (st.groups) d.groups = st.groups;
      return { w: pw, asc: -top, desc: Math.max(0, bot), atoms: [d] };
    }
    case 'acc': {
      const B = lay(n.body, S, st);
      const one = n.body.k === 'sym' || (n.body.items && n.body.items.length === 1 && n.body.items[0].k === 'sym');
      const it = one && (n.body.role === 'it' || (n.body.items && n.body.items[0].role === 'it'));
      const xh = .46 * S, base = -(Math.max(B.asc, xh) + .1 * S);   // the accent sits on its own baseline above the body
      const aw = n.acc === 'vec' ? Math.max(B.w, .42 * S) : n.acc === 'dot' ? .12 * S : n.acc === 'ddot' ? .3 * S : Math.max(Math.min(B.w, 1.2 * S), .34 * S);
      const cx = B.w / 2 + (it ? .07 * S : 0);
      const ah = n.acc === 'vec' ? .2 * S : n.acc === 'hat' ? .16 * S : .1 * S;
      const a = { kind: 'v', name: 'acc-' + n.acc, size: S, x: cx - aw / 2, y: base, w: aw, b: [0, -ah - .04 * S, aw, .02 * S] };
      if (st.color) a.color = st.color; if (st.groups) a.groups = st.groups;
      const w = Math.max(B.w, aw);
      return { w, asc: -base + ah + .04 * S, desc: B.desc, atoms: [...B.atoms, a] };
    }
    case 'bigop': {
      const s2 = S * .62, st2 = { ...st, depth: (st.depth || 0) + 1, script: true };
      const P = n.sup ? lay(n.sup, s2, st2) : null, Q = n.sub ? lay(n.sub, s2, st2) : null;
      const tag = d => { if (st.color) d.color = st.color; if (st.groups) d.groups = st.groups; return d; };
      const atoms = [];
      if (n.op === 'int' || n.op === 'iint' || n.op === 'iiint' || n.op === 'oint') {
        // display integral: a tall slanted sign on the axis, limits at its upper right and lower right
        const cnt = BIGOP[n.op], H = 2.2 * S, top = -AXIS * S - H / 2, bot = top + H, sw = .62 * S, step = .34 * S;
        const signW = sw + (cnt - 1) * step;
        atoms.push(tag({ kind: 'int', x: 0, y: 0, top, bot, sw, step, cnt, loop: n.op === 'oint', size: S, w: signW, b: [0, top, signW, bot] }));
        let w = signW;
        if (P) { const y = top + P.asc + .04 * S; atoms.push(...shift(P.atoms, signW + .02 * S, y)); w = Math.max(w, signW + .02 * S + P.w); }
        if (Q) { const y = bot - Q.desc - .02 * S; atoms.push(...shift(Q.atoms, signW - .3 * S, y)); w = Math.max(w, signW - .3 * S + Q.w); }
        return { w: w + .06 * S, asc: -top + .02 * S, desc: bot + .02 * S, atoms };
      }
      let core, ca, cd;
      if (n.op === 'name') {
        const font = ROLE.rm(S), m = measure(font, n.text);
        core = { w: m.w, atoms: [tag({ kind: 'g', text: n.text, font, size: S, x: 0, y: 0, w: m.w, b: [-m.l, -m.asc, m.r, m.desc] })] };
        ca = Math.max(m.asc, .62 * S); cd = Math.max(m.desc, 0);
      } else {
        // Σ and Π from the Greek face, display size, centred on the maths axis
        const gs = S * (n.op === 'sum' ? 2.05 : 1.9), font = ROLE.gr(gs), t = BIGOP[n.op], m = measure(font, t);
        const dy = -AXIS * S - (m.desc - m.asc) / 2;
        core = { w: m.w, atoms: [tag({ kind: 'g', text: t, font, size: gs, x: 0, y: dy, w: m.w, b: [-m.l, -m.asc, m.r, m.desc] })] };
        ca = m.asc - dy; cd = m.desc + dy;
      }
      const w = Math.max(core.w, P ? P.w : 0, Q ? Q.w : 0);
      atoms.push(...shift(core.atoms, (w - core.w) / 2, 0));
      let asc = ca, desc = cd;
      if (P) { const y = -ca - .12 * S - P.desc; atoms.push(...shift(P.atoms, (w - P.w) / 2, y)); asc = -y + P.asc; }
      if (Q) { const y = cd + .1 * S + Q.asc; atoms.push(...shift(Q.atoms, (w - Q.w) / 2, y)); desc = y + Q.desc; }
      return { w, asc, desc, atoms };
    }
    case 'cases': {
      // a left brace and a two-column table (value, condition), centred on the maths axis
      const st2 = { ...st, textScale: .8 };
      const R = n.rows.map(r => r.map(c => lay(c, S, st2)));
      const ncol = Math.max(...R.map(r => r.length));
      const cw = Array.from({ length: ncol }, (_, k) => Math.max(0, ...R.map(r => r[k] ? r[k].w : 0)));
      const gapC = 1.0 * S, gapR = .3 * S;
      const rh = R.map(r => ({ a: Math.max(.7 * S, ...r.map(c => c.asc)), d: Math.max(.22 * S, ...r.map(c => c.desc)) }));
      const Ht = rh.reduce((s, h) => s + h.a + h.d, 0) + gapR * (R.length - 1);
      const brace = n.env === 'cases', pw = brace ? .5 * S : 0, x0 = brace ? pw + .12 * S : 0;
      const top = -AXIS * S - Ht / 2;
      const atoms = []; let y = top;
      R.forEach((r, ri) => {
        y += rh[ri].a; let x = x0;
        r.forEach((c, k) => { atoms.push(...shift(c.atoms, x, y)); x += cw[k] + gapC; });
        y += rh[ri].d + gapR;
      });
      if (brace) { const d = { kind: 'p', ch: '{', x: 0, y: 0, top: top - .04 * S, bot: top + Ht + .04 * S, w: pw, size: S, b: [0, top, pw, top + Ht] }; if (st.color) d.color = st.color; if (st.groups) d.groups = st.groups; atoms.push(d); }
      const w = x0 + cw.reduce((s, v) => s + v, 0) + gapC * (ncol - 1);
      return { w, asc: -top + .06 * S, desc: top + Ht + .06 * S, atoms };
    }
  }
  return { w: 0, asc: 0, desc: 0, atoms: [] };
}

function finish(box) {
  // reading order for write-on: left edge first
  const atoms = box.atoms;
  atoms.forEach(a => { a.x0 = a.x + (a.b ? a.b[0] : 0); });
  const order = [...atoms].sort((p, q) => p.x0 - q.x0);
  order.forEach((a, k) => { a.ord = k; });
  box.n = atoms.length;
  return box;
}

const lcache = new Map();
export function math(src, S = 64, opt = {}) {
  const key = 'm|' + S + '|' + (opt.color || '') + '|' + src;
  let L = lcache.get(key);
  if (!L) { L = finish(lay(parse(src), S, { color: opt.color ? col(opt.color) : undefined })); L.src = src; L.S = S; lcache.set(key, L); }
  return L;
}

/* a dollar sign that is money ("$5 now and $10 later", "$100 billion") is a letter, not the start of maths; "$5$" and "$2x + 1$" stay maths */
export const DOLLAR = '\uE024';
export function money(s) {
  if (!s.includes('$')) return s; let o = '', i = 0;
  while (i < s.length) { if (s[i] !== '$') { o += s[i++]; continue; }
    const j = s.indexOf('$', i + 1), q = j < 0 ? '' : s.slice(i + 1, j), cash = /^\d/.test(s.slice(i + 1)) && ((/\s$/.test(q) && !(/\\|[=+*^]\s*\S/.test(q) && !/(?:[=+*^\/-]|\\(?:times|cdot|div|approx))\s+$/.test(q))) || (/^\d/.test(s.slice(j + 1)) && !/[=+*^\\]/.test(q)) || (/(?:^|\s)[a-z]{3,}(?:\s|$)/i.test(q) && !/\\/.test(q)));
    if (j < 0 || cash) { o += DOLLAR; i++; } else { o += s.slice(i, j + 1); i = j + 1; } }
  return o;
}

/* rich text: words with $math$ and {blue:coloured words}; returns one line (no wrap) */
export function rich(str, size = 40, opt = {}) {
  str = money(String(str));
  const weight = opt.weight || 450, ms = opt.mathScale || 1.18;
  const key = 'r|' + size + '|' + weight + '|' + ms + '|' + (opt.color || '') + '|' + str;
  let L = lcache.get(key);
  if (L) return L;
  const font = ROLE.sans(size, weight), sp = measure(font, ' ').w;
  const atoms = []; let x = 0, asc = size * .74, desc = size * .22, first = true;
  const segs = str.split('$');
  segs.forEach((seg, si) => {
    if (si % 2 === 1) {
      const M = math(seg, size * ms, { color: opt.color });
      const lead = /\S$/.test(segs[si - 1] || '') ? 0 : 0;
      for (const a of M.atoms) atoms.push({ ...a, x: a.x + x + lead });
      x += M.w + lead; asc = Math.max(asc, M.asc); desc = Math.max(desc, M.desc); first = false;
      return;
    }
    // {colour:words}
    const parts = seg.split(/(\{\w+:[^}]*\})/);
    for (const part of parts) {
      const m = /^\{(\w+):([^}]*)\}$/.exec(part);
      const color = m ? col(m[1]) : (opt.color ? col(opt.color) : undefined);
      const text = (m ? m[2] : part).replaceAll(DOLLAR, '$');
      const toks = text.split(/(\s+)/);
      for (const tk of toks) {
        if (!tk) continue;
        if (/^\s+$/.test(tk)) { if (!first) x += sp; continue; }
        const mm = measure(font, tk);
        const a = { kind: 'g', text: tk, font, size, x, y: 0, w: mm.w, b: [-mm.l, -mm.asc, mm.r, mm.desc], word: true };
        if (color) a.color = color;
        atoms.push(a); x += mm.w; first = false;
      }
    }
  });
  L = finish({ w: x, asc, desc, atoms }); L.src = str; L.S = size; lcache.set(key, L);
  return L;
}

/* wrap rich text into lines no wider than maxW (breaks at spaces outside $…$) */
export function wrap(str, maxW, size = 40, opt = {}) {
  str = money(String(str));
  // break only at spaces outside $…$ maths
  const words = []; let cur = '', inMath = false;
  for (const ch of str) { if (ch === '$') inMath = !inMath; if (ch === ' ' && !inMath) { if (cur) words.push(cur); cur = ''; } else cur += ch; }
  if (cur) words.push(cur);
  // a {colour:phrase} of several words: every word gets its own braces, so any line stands alone
  let open = null;
  for (let i = 0; i < words.length; i++) {
    const inside = open !== null;
    let w = inside ? `{${open}:` + words[i] : words[i];
    const m = /\{(\w+):([^}]*)$/.exec(w);
    if (m) { open = m[1]; w += '}'; }
    else if (inside && w.includes('}')) open = null;
    words[i] = w;
  }
  const lines = []; let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (line && rich(test, size, opt).w > maxW) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/* ---------------- drawing ---------------- */
function vecPath(g, a, X, Y) {
  const S = a.size, w = a.w, ax = Y - AXIS * S, lw = Math.max(1.3, .045 * S);
  g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  const dotAt = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  // filled shapes and accents
  switch (a.name) {
    case 'prime': {   // a tapered wedge, thick at the top, leaning right like the book's ′
      const xt = X + .18 * S, yt = Y - .76 * S, xb = X + .10 * S, yb = Y - .47 * S, rt = .042 * S, rb = .014 * S;
      const nx = (yt - yb), ny = -(xt - xb), L = Math.hypot(nx, ny), ux = nx / L, uy = ny / L;
      g.beginPath(); g.moveTo(xt + ux * rt, yt + uy * rt); g.lineTo(xb + ux * rb, yb + uy * rb); g.lineTo(xb - ux * rb, yb - uy * rb); g.lineTo(xt - ux * rt, yt - uy * rt); g.closePath(); g.fill();
      dotAt(xt, yt, rt); return;
    }
    case 'cdots': for (let k = 0; k < 3; k++) dotAt(X + (.15 + k * .24) * S, ax, .045 * S); return;
    case 'nabla': { const t = Y - .68 * S, xa = X + .05 * S, xb = X + w - .05 * S; g.beginPath(); g.moveTo(xa, t); g.lineTo(xb, t); g.lineTo((xa + xb) / 2, Y); g.closePath(); g.stroke(); g.lineWidth = lw * 1.9; g.beginPath(); g.moveTo(xa + .06 * S, t + .02 * S); g.lineTo((xa + xb) / 2, Y - .03 * S); g.stroke(); return; }
    case 'acc-dot': dotAt(X + w / 2, Y - .06 * S, .05 * S); return;
    case 'acc-ddot': dotAt(X + .06 * S, Y - .06 * S, .05 * S); dotAt(X + w - .06 * S, Y - .06 * S, .05 * S); return;
    case 'acc-hat': g.lineWidth = lw * .9; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + w / 2, Y - .16 * S); g.lineTo(X + w, Y); g.stroke(); return;
    case 'acc-tilde': g.lineWidth = lw * .9; g.beginPath(); g.moveTo(X, Y - .02 * S); g.bezierCurveTo(X + w * .3, Y - .16 * S, X + w * .7, Y + .06 * S, X + w, Y - .1 * S); g.stroke(); return;
    case 'acc-vec': { const y = Y - .08 * S; g.lineWidth = lw * .85; g.beginPath(); g.moveTo(X, y); g.lineTo(X + w, y); g.moveTo(X + w - .13 * S, y - .09 * S); g.lineTo(X + w, y); g.lineTo(X + w - .13 * S, y + .09 * S); g.stroke(); return; }
  }
  g.beginPath();
  const x0 = X + .08 * S, x1 = X + w - .08 * S;
  const head = (x, dir, dy = .13) => { g.moveTo(x - dir * .18 * S, ax - dy * S); g.lineTo(x, ax); g.lineTo(x - dir * .18 * S, ax + dy * S); };
  const dbl = (xa, xb) => { for (const d of [-.075 * S, .075 * S]) { g.moveTo(xa, ax + d); g.lineTo(xb, ax + d); } };
  switch (a.name) {
    case 'leftarrow': g.moveTo(x0, ax); g.lineTo(x1, ax); head(x0, -1); break;
    case 'leftrightarrow': g.moveTo(x0, ax); g.lineTo(x1, ax); head(x0, -1); head(x1, 1); break;
    case 'mapsto': g.moveTo(x0, ax - .12 * S); g.lineTo(x0, ax + .12 * S); g.moveTo(x0, ax); g.lineTo(x1, ax); head(x1, 1); break;
    case 'Rightarrow': dbl(x0, x1 - .08 * S); head(x1, 1, .19); break;
    case 'Leftarrow': dbl(x0 + .08 * S, x1); head(x0, -1, .19); break;
    case 'iff': dbl(x0 + .08 * S, x1 - .08 * S); head(x0, -1, .19); head(x1, 1, .19); break;
    case 'approx': for (const dy of [-.09 * S, .09 * S]) { g.moveTo(x0, ax + dy); g.bezierCurveTo(x0 + (x1 - x0) * .3, ax + dy - .12 * S, x0 + (x1 - x0) * .7, ax + dy + .12 * S, x1, ax + dy); } break;
    case 'sim': g.moveTo(x0, ax); g.bezierCurveTo(x0 + (x1 - x0) * .3, ax - .14 * S, x0 + (x1 - x0) * .7, ax + .14 * S, x1, ax); break;
    case 'lt': g.moveTo(x1, ax - .19 * S); g.lineTo(x0, ax); g.lineTo(x1, ax + .19 * S); break;
    case 'gt': g.moveTo(x0, ax - .19 * S); g.lineTo(x1, ax); g.lineTo(x0, ax + .19 * S); break;
    case 'le': g.moveTo(x1, ax - .2 * S); g.lineTo(x0, ax - .04 * S); g.lineTo(x1, ax + .12 * S); g.moveTo(x0, ax + .22 * S); g.lineTo(x1, ax + .22 * S); break;
    case 'ge': g.moveTo(x0, ax - .2 * S); g.lineTo(x1, ax - .04 * S); g.lineTo(x0, ax + .12 * S); g.moveTo(x0, ax + .22 * S); g.lineTo(x1, ax + .22 * S); break;
    case 'ne': g.moveTo(x0, ax - .08 * S); g.lineTo(x1, ax - .08 * S); g.moveTo(x0, ax + .08 * S); g.lineTo(x1, ax + .08 * S); g.moveTo(x0 + .32 * (x1 - x0), ax + .26 * S); g.lineTo(x0 + .68 * (x1 - x0), ax - .26 * S); break;
    case 'to': g.moveTo(x0, ax); g.lineTo(x1, ax); g.moveTo(x1 - .18 * S, ax - .13 * S); g.lineTo(x1, ax); g.lineTo(x1 - .18 * S, ax + .13 * S); break;
    case 'infty': { const cx = X + w / 2, rx = (w - .16 * S) / 4, ry = .17 * S; g.ellipse(cx - rx, ax, rx, ry, 0, 0, TAU); g.moveTo(cx + 2 * rx, ax); g.ellipse(cx + rx, ax, rx, ry, 0, 0, TAU); break; }
  }
  g.stroke();
}
function radPath(g, a, X, Y, u = 1) {
  const S = a.size, th = a.th, top = Y + a.top, bot = Y + a.bot, h = bot - top;
  const p = [[X + .02 * S, Y - .3 * S], [X + .11 * S, Y - .36 * S], [X + .27 * S, bot], [X + a.rw, top], [X + a.end, top]];
  const wid = [th * .9, th * 1.9, th * .9, th];
  let total = 0; const seg = []; for (let i = 0; i < 4; i++) { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); seg.push(l); total += l; }
  let left = total * clamp(u);
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < 4 && left > 0; i++) {
    const f = Math.min(1, left / seg[i]); left -= seg[i];
    g.beginPath(); g.moveTo(p[i][0], p[i][1]); g.lineTo(lerp(p[i][0], p[i + 1][0], f), lerp(p[i][1], p[i + 1][1], f)); g.lineWidth = wid[i]; g.stroke();
  }
  void h;
}
/* the display integral sign: a filled stroke that swells in the middle, with ball terminals */
function intPath(g, a, X, Y) {
  const S = a.size, top = Y + a.top, bot = Y + a.bot, H = bot - top;
  for (let k = 0; k < a.cnt; k++) {
    const cx = X + a.sw / 2 + k * a.step;
    const P = [[cx + .25 * S, top + .075 * H], [cx + .1 * S, top - .1 * H], [cx - .1 * S, bot + .1 * H], [cx - .25 * S, bot - .075 * H]];
    const bz = t => { const u = 1 - t; return [0, 1].map(j => u * u * u * P[0][j] + 3 * u * u * t * P[1][j] + 3 * u * t * t * P[2][j] + t * t * t * P[3][j]); };
    const N = 60, L = [], R = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = bz(t), q = bz(Math.min(1, t + 1e-3)), r = bz(Math.max(0, t - 1e-3));
      const dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1;
      const hw = (.014 + .05 * Math.pow(Math.sin(Math.PI * t), 1.2)) * S;
      L.push([p[0] - dy / l * hw, p[1] + dx / l * hw]); R.push([p[0] + dy / l * hw, p[1] - dx / l * hw]);
    }
    g.beginPath(); g.moveTo(...L[0]); for (const p of L) g.lineTo(...p); for (let i = R.length - 1; i >= 0; i--) g.lineTo(...R[i]); g.closePath(); g.fill();
    const rb = .05 * S;
    for (const [t, sx, sy] of [[0, -.6, .55], [1, .6, -.55]]) { const p = bz(t); g.beginPath(); g.arc(p[0] + sx * rb * .5, p[1] + sy * rb * .5, rb, 0, TAU); g.fill(); }
    if (a.loop) { g.lineWidth = Math.max(1.4, .05 * S); g.beginPath(); g.ellipse(cx, top + H / 2, .23 * S, .23 * S, 0, 0, TAU); g.stroke(); }
  }
}
function parenPath(g, a, X, Y) {
  const S = a.size, top = Y + a.top, bot = Y + a.bot, w = a.w, th = Math.max(1.4, .05 * S), right = !!a.right;
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (a.ch === '.') return;
  if (a.ch === '‖') { g.lineWidth = th; g.beginPath(); for (const f of [.3, .7]) { g.moveTo(X + w * f, top); g.lineTo(X + w * f, bot); } g.stroke(); return; }
  if (a.ch === '⟨' || a.ch === '⟩') { const xo = right ? X + w * .75 : X + w * .25, xi = right ? X + w * .2 : X + w * .8; g.lineWidth = th; g.beginPath(); g.moveTo(xi, top); g.lineTo(xo, (top + bot) / 2); g.lineTo(xi, bot); g.stroke(); return; }
  if (a.ch === '{' || a.ch === '}') {
    const s = right ? -1 : 1, xr = right ? X + w * .15 : X + w * .85, xm = X + w * .5, xc = right ? X + w * .88 : X + w * .12, m = (top + bot) / 2, d = Math.min(.22 * S, (bot - top) * .12);
    g.lineWidth = th * 1.15; g.beginPath();
    g.moveTo(xr, top); g.quadraticCurveTo(xm, top, xm, top + d); g.lineTo(xm, m - d); g.quadraticCurveTo(xm, m, xc, m);
    g.quadraticCurveTo(xm, m, xm, m + d); g.lineTo(xm, bot - d); g.quadraticCurveTo(xm, bot, xr, bot); g.stroke(); void s; return;
  }
  if (a.ch === '|') { g.lineWidth = th; g.beginPath(); g.moveTo(X + w / 2, top); g.lineTo(X + w / 2, bot); g.stroke(); return; }
  if (a.ch === '[' || a.ch === ']') {
    const xi = right ? X + w * .3 : X + w * .7, xo = right ? X + w * .7 : X + w * .3;
    g.lineWidth = th; g.beginPath(); g.moveTo(xi, top); g.lineTo(xo, top); g.lineTo(xo, bot); g.lineTo(xi, bot); g.stroke(); return;
  }
  // a clean bow, as thin as the font's hairlines
  const xe = right ? X + w * .25 : X + w * .75, xc = right ? X + w * 1.15 : X - w * .15;
  g.lineWidth = th * 1.15; g.lineCap = 'round';
  g.beginPath(); g.moveTo(xe, top + th); g.quadraticCurveTo(xc, (top + bot) / 2, xe, bot - th); g.stroke();
}

/* draw one atom at absolute (X, Y) */
function drawAtom(g, a, X, Y, color, v = 1) {
  g.fillStyle = color; g.strokeStyle = color;
  if (a.kind === 'g' && a.text === '=' && a.font.includes(F.serif)) {
    // the serif '=' is two hairlines that fade at board scale: stroke it like ≠ ≤ ≥, same advance width
    const S = a.size, ax = Y - AXIS * S, x0 = X + a.b[0] + .02 * S, x1 = X + a.b[2] - .02 * S;
    g.lineWidth = Math.max(1.3, .045 * S); g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, ax - .085 * S); g.lineTo(x1, ax - .085 * S); g.moveTo(x0, ax + .085 * S); g.lineTo(x1, ax + .085 * S); g.stroke();
  }
  else if (a.kind === 'g' && a.text === '+' && a.font.includes(F.serif)) {
    // the serif '+' sits small and high: stroke it on the maths axis, same advance width
    const S = a.size, ax = Y - AXIS * S, cx = X + (a.b[0] + a.b[2]) / 2, r = Math.min(.2 * S, (a.b[2] - a.b[0]) / 2);
    g.lineWidth = Math.max(1.3, .045 * S); g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - r, ax); g.lineTo(cx + r, ax); g.moveTo(cx, ax - r); g.lineTo(cx, ax + r); g.stroke();
  }
  else if (a.kind === 'g' && a.text === '−' && a.font.includes(F.serif)) {
    // the serif '−' (ASCII '-' or U+2212) sits high and faint: stroke it on the maths axis like the '+' bar, same advance width
    const S = a.size, ax = Y - AXIS * S, cx = X + (a.b[0] + a.b[2]) / 2, r = Math.min(.2 * S, (a.b[2] - a.b[0]) / 2);
    g.lineWidth = Math.max(1.3, .045 * S); g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - r, ax); g.lineTo(cx + r, ax); g.stroke();
  }
  else if (a.kind === 'g') { g.font = a.font; g.fillText(a.text, X, Y); if (THIN.test(a.text) && a.font.includes(F.greek)) { g.lineWidth = .028 * a.size; g.lineJoin = 'round'; g.strokeText(a.text, X, Y); } }
  else if (a.kind === 'r') g.fillRect(X, Y - a.th / 2, a.w * clamp(v), a.th);
  else if (a.kind === 'rad') radPath(g, a, X, Y, v);
  else if (a.kind === 'v') vecPath(g, a, X, Y);
  else if (a.kind === 'p') parenPath(g, a, X, Y);
  else if (a.kind === 'int') intPath(g, a, X, Y);
}

/* one symbol part-way through being written: maths by pen, the printed glyph settling over the last strokes; words wipe in */
const byHand = a => a.kind === 'g' && a.text.length < 4 && (a.font.includes(F.serif) || a.font.includes(F.greek) || (a.size > 34 && /^[\d.,∞%]+$/.test(a.text))) && !/^([=+−]|[.,])$/.test(a.text);
// a word comes letter by letter, each one deepening like ink: never cut by a hard edge
const spots = new Map(), places = (g, a) => { const k = a.font + '|' + a.text; let q = spots.get(k); if (!q) { g.font = a.font; const L = [...a.text]; let p = ''; q = L.map(ch => { p += ch; return [ch, g.measureText(p).width - g.measureText(ch).width]; }); if (spots.size > 3000) spots.clear(); spots.set(k, q); } return q; };
function letters(g, a, X, Y, c, v) { const Q = places(g, a), n = Q.length, w = Math.max(.34, 2.2 / (n + 1.2)), was = g.globalAlpha; g.font = a.font; g.fillStyle = c; Q.forEach(([ch, x], i) => { const q = clamp((v - (n > 1 ? i / (n - 1) : 0) * (1 - w)) / w); if (q <= 0) return; const e = eo(q); g.globalAlpha = was * e; g.fillText(ch, X + x, Y + a.size * .07 * (1 - e)); }); g.globalAlpha = was; }
function writeAtom(g, a, X, Y, c, v, rise) {
  if (a.kind === 'r' || a.kind === 'rad') return drawAtom(g, a, X, Y, c, eo(v));
  if (byHand(a) && write(g, a, X, Y, c, clamp(v / .85))) { if (v > .7) { g.save(); g.globalAlpha *= (v - .7) / .3; drawAtom(g, a, X, Y, c, 1); g.restore(); } return; }
  if (a.kind === 'g' && a.text.length > 1 && !(a.font.includes(F.serif) && /^[a-z]{2,4}$/.test(a.text))) return letters(g, a, X, Y, c, v);
  const b = a.b || [0, -a.size, a.w, a.size * .3], down = a.kind === 'p' || a.kind === 'int', e = eo(v);
  g.save(); g.beginPath(); g.rect(X + b[0] - 4, Y + b[1] - 6, (b[2] - b[0] + 8) * (down ? 1 : e), (b[3] - b[1] + 12) * (down ? e : 1)); g.clip();
  drawAtom(g, a, X, Y + (down || (a.font && a.font.includes(F.serif)) ? 0 : rise * (1 - e)), c, 1); g.restore();
}

/* L: a layout from math() or rich(). opt:
     color, alpha, align ('left'|'center'|'right'), valign ('base'|'mid'),
     reveal 0..1 (write-on left to right), rise (px the glyphs rise through their mask), soft (overlap of atoms, 0..1),
     when(atom) 0..1: how far each symbol or word is written, when the voice sets the pace,
     groups { name: { color, alpha, reveal, dx, dy, hide } }, scale */
// one ear for all writing: the guard listens here, and moves a word that would touch something
export const HOOK = { f: null, in: false, zone: null };
const heard = (g, run, m) => { HOOK.in = true; try { return HOOK.f(g, run, m); } finally { HOOK.in = false; } };
const plainBox = (g, s, x, y, size, o) => { const w = String(s).length * size * .52, l = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x, m = o.base === 'middle' ? .5 : .75; return [l, y - size * m, l + w, y + size * (1 - m)]; };

// the white air round a finished label, drawn once and kept as a picture for each size on screen
const AIRS = new WeakMap(), RAW = typeof CanvasRenderingContext2D !== 'undefined' && Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'fillStyle');
function aired(g, L, r, color) {
  if (!RAW) return false; const T = g.getTransform(), k = 2 ** (Math.ceil(Math.log2(Math.hypot(T.a, T.b)) * 4) / 4), m = r + 4, w = L.w + 2 * m, h = L.asc + L.desc + 2 * m;
  if (!(k > 0) || w * k > 4000 || h * k > 1600) return false; g.fillStyle = color; const ink = RAW.get.call(g); if (typeof ink !== 'string') return false;
  let M = AIRS.get(L); if (!M) AIRS.set(L, M = new Map()); const key = k.toFixed(4) + ink + r.toFixed(2); let c = M.get(key);
  if (!c) { if (M.size > 5) M.clear(); c = document.createElement('canvas'); const o = L.asc * .4, W = Math.ceil(w * k), H = Math.ceil((h + 2 * o) * k); c.width = W; c.height = H; const q = c.getContext('2d'); q.scale(k, k); q.textRendering = 'geometricPrecision'; for (let i = 0; i < 10; i++) for (const a of L.atoms) drawAtom(q, a, a.x + m + r * Math.cos(i * Math.PI / 5), a.y + m + o + L.asc + r * Math.sin(i * Math.PI / 5), ink, 1); c.o = o; M.set(key, c); }
  g.drawImage(c, -m, -m - c.o - L.asc, c.width / k, c.height / k); return true;
}
export function draw(g, L, x, y, opt = {}) {
  const sc = opt.scale || 1;
  let ox = x, oy = y;
  if (opt.align === 'center') ox -= L.w * sc / 2; else if (opt.align === 'right') ox -= L.w * sc;
  if (opt.valign === 'mid') oy += (L.asc - L.desc) * sc / 2;
  const base = opt.color ? col(opt.color) : INK;
  const force = opt.force || opt.color === PAPER;
  const R = opt.reveal === undefined ? 1 : clamp(opt.reveal);
  if (HOOK.f && !HOOK.in) return heard(g, o => draw(g, L, x, y, o ? { ...opt, ...o } : opt), { s: L.said ?? (L.said = L.atoms.map(a => a.text || a.kind).join('')), size: Math.round((L.S || (L.atoms[0] || {}).size || 40) * sc), pale: !!force, c: opt.of ? col(opt.of) : base, B: [ox, oy - L.asc * sc, ox + L.w * sc, oy + L.desc * sc] });
  if (R <= 0) return;
  const rise = opt.rise ?? (L.S || 40) * .28, soft = opt.soft ?? .55;
  g.save();
  if (opt.alpha !== undefined) g.globalAlpha *= opt.alpha;
  g.translate(ox, oy); if (sc !== 1) g.scale(sc, sc);
  const rim = g.iqRim; g.iqRim = !!(opt.of && force);   // white air round a word, not a word
  if (opt.air && aired(g, L, opt.air / sc, base)) { g.iqRim = rim; g.restore(); return; }
  const n = Math.max(1, L.n);
  for (const a of L.atoms) {
    let c = force ? base : (a.color || base), alpha = 1, dx = 0, dy = 0, gv = 1;
    if (opt.groups && a.groups) for (const gn of a.groups) { const G = opt.groups[gn]; if (!G) continue; if (G.hide) { alpha = 0; break; } if (G.color && !force) c = col(G.color); if (G.alpha !== undefined) alpha *= G.alpha; dx += G.dx || 0; dy += G.dy || 0; if (G.reveal !== undefined) gv = Math.min(gv, clamp(G.reveal)); }
    if (alpha <= 0) continue;
    // each atom's own reveal window, overlapping by `soft`
    const span = 1 / (n * (1 - soft) + soft);
    const a0 = a.ord * span * (1 - soft);
    const v = Math.min(gv, opt.when ? clamp(opt.when(a)) : R >= 1 ? 1 : clamp((R - a0) / span));
    if (v <= 0) continue;
    if (alpha < 1) { g.save(); g.globalAlpha *= alpha; }
    if (v >= 1) drawAtom(g, a, a.x + dx, a.y + dy, c, 1);
    else writeAtom(g, a, a.x + dx, a.y + dy, c, v, rise);
    if (alpha < 1) g.restore();
  }
  g.iqRim = rim;
  g.restore();
}

/* where a group sits, in layout coordinates (for pointing at parts of an equation) */
export function groupBox(L, name) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const a of L.atoms) if (a.groups && a.groups.includes(name)) { const b = a.b || [0, -a.size, a.w, 0]; x0 = Math.min(x0, a.x + b[0]); y0 = Math.min(y0, a.y + b[1]); x1 = Math.max(x1, a.x + b[2]); y1 = Math.max(y1, a.y + b[3]); }
  return isFinite(x0) ? { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 } : null;
}

/* morph layout A (at ax,ay) into layout B (at bx,by): shared atoms glide, the rest write off and on.
   Atoms pair by explicit group name first, then by text in reading order (longest common subsequence). */
const keyOf = a => a.kind === 'g' ? a.text : a.kind === 'v' ? 'v' + a.name : a.kind;
const HEX = /^#[0-9a-f]{6}$/i, mcachePairs = new Map(), REL = /^[=<>≤≥≈≠≡∼≅]$/;
function lcs(a, b, map) {
  const n = a.length, m = b.length, same = (i, j) => a[i].kind === 'g' && keyOf(a[i]) === keyOf(b[j]), dp = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = same(i, j) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  let i = 0, j = 0;
  while (i < n && j < m) { if (same(i, j) && dp[i][j] === dp[i + 1][j + 1] + 1) { map.set(a[i], b[j]); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
}
function pairs(A, B) {
  const k = A.src + '\u0000' + B.src + A.S + '|' + B.S; let P = mcachePairs.get(k);
  if (P) return P;
  const a = [...A.atoms].sort((p, q) => p.ord - q.ord), b = [...B.atoms].sort((p, q) => p.ord - q.ord), map = new Map(), over = new Map();
  // the relation sign is the hinge: each side turns into the same side of the next line, and what is left over on one side may have crossed to the other
  const hinge = q => { const top = Math.max(0, ...q.map(z => z.kind === 'g' ? z.size : 0)), r = q.map((z, i) => z.kind === 'g' && z.size > top * .95 && REL.test(z.text) ? i : -1).filter(i => i >= 0); return r.length === 1 ? r[0] : -1; };
  const ha = hinge(a), hb = hinge(b);
  if (ha >= 0 && hb >= 0) {
    const a1 = a.slice(0, ha), a2 = a.slice(ha + 1), b1 = b.slice(0, hb), b2 = b.slice(hb + 1);
    lcs(a1, b1, map); lcs(a2, b2, map); if (a[ha].text === b[hb].text) map.set(a[ha], b[hb]);
    const took = new Set(map.values());
    for (const [p, q] of [[a1, b2], [a2, b1]]) for (;;) {
      let best = null;   // the longest run of leftover symbols found whole on the other side
      for (let i = 0; i < p.length; i++) for (let j = 0; j < q.length; j++) {
        let n = 0, meat = false;
        while (i + n < p.length && j + n < q.length) { const x = p[i + n], y = q[j + n]; if (x.kind !== 'g' || map.has(x) || took.has(y) || keyOf(x) !== keyOf(y) || (n === 0 && !/[\p{L}\p{N}(∫√]/u.test(x.text))) break; if (/[\p{L}\p{N}]/u.test(x.text)) meat = true; n++; }
        while (n && /^[+−\-·=]$/.test(p[i + n - 1].text)) n--;
        if (meat && n && Math.abs(Math.log(p[i].size / q[j].size)) < .3 && (!best || n > best.n)) best = { i, j, n };
      }
      if (!best) break;
      for (let z = 0; z < best.n; z++) { map.set(p[best.i + z], q[best.j + z]); took.add(q[best.j + z]); over.set(p[best.i + z], best.i); }
    }
  } else lcs(a, b, map);
  // symbols that were replaced where they stood (20 - 5 by 15): the old ones run together into the new
  const melds = [], hit = new Set(map.values()); let ua = [], ub = [], j = 0;
  const shut = () => { if (ua.length && ub.length && ua.length < 22 && ub.some(q => /[\p{L}\p{N}]/u.test(q.text || '')) && ua.some(q => /[\p{L}\p{N}]/u.test(q.text || ''))) melds.push({ from: ua, to: ub }); ua = []; ub = []; };
  for (const p of a) { if (over.has(p)) continue; const q = map.get(p); if (!q) { if (p.kind === 'g') ua.push(p); continue; } const jj = b.indexOf(q); if (jj < j) continue; for (; j < jj; j++) if (!hit.has(b[j])) ub.push(b[j]); j = jj + 1; shut(); }
  for (; j < b.length; j++) if (!hit.has(b[j])) ub.push(b[j]); shut();
  P = { map, over, melds, mapped: hit }; mcachePairs.set(k, P);
  return P;
}
/* does a term change sides between these two lines? then the step deserves a little longer */
export const crosses = (A, B) => pairs(A, B).over.size > 0;
export const melds = (A, B) => pairs(A, B).melds.length > 0;
export function morph(g, A, B, u, ...r) { const was = HOOK.mute; HOOK.mute = u > 0 && u < 1; try { morph_(g, A, B, u, ...r); } finally { HOOK.mute = was; } }
function morph_(g, A, B, u, ax, ay, bx, by, opt = {}) {
  const base = opt.color ? col(opt.color) : INK;
  if (u <= 0) return draw(g, A, ax, ay, opt);
  if (u >= 1) return draw(g, B, bx, by, opt);
  const { map, over, melds, mapped } = pairs(A, B);
  const k = eio(clamp((u - .15) / .7));
  g.save(); if (opt.alpha !== undefined) g.globalAlpha *= opt.alpha;
  // a copy leaving a line that stays on the board is unseen until it is clear of that line, so letters never lie on letters
  const under = Math.max(...A.atoms.map(a => ay + a.y + (a.b ? a.b[3] : a.size * .2)));
  const clear = (a, Y) => { const top = Y + (a.b ? a.b[1] : -a.size * .7), v = clamp((top - under) / (A.S * .4) + .45); return Math.max(v * v * (3 - 2 * v), clamp((k - .8) / .2)); };
  // leaving atoms wipe out to the right during the first half
  const out = clamp(u / .45);
  for (const a of A.atoms) {
    if (map.has(a)) continue;
    if (out >= 1 || opt.over) continue;   // the line above is still on the board: nothing has to leave it
    const b = a.b || [0, -a.size, a.w, 0];
    g.save(); const wv = 1 - eo(out);
    g.beginPath(); g.rect(ax + a.x + b[0] - 4 + (b[2] - b[0] + 8) * (1 - wv), ay + a.y + b[1] - 6, (b[2] - b[0] + 8) * wv, b[3] - b[1] + 12); g.clip();
    drawAtom(g, a, ax + a.x, ay + a.y - (a.size * .2) * eo(out), a.color || base); g.restore();
  }
  // shared atoms glide along a gentle arc
  for (const [a, b] of map) {
    const x0 = ax + a.x, y0 = ay + a.y, x1 = bx + b.x, y1 = by + b.y;
    // a term that changes sides dips under the line, in colour, and lands as its new self
    const far = over.has(a), hump = Math.sin(Math.PI * k);
    const lift = far ? Math.min(A.S * 1.25, 30 + Math.abs(x1 - x0) * .3) * hump : -Math.min(60, Math.abs(x1 - x0) * .12) * hump;
    const own = col(b.color || a.color || base), c = far && HEX.test(own) ? mix(own, HEX.test(opt.over) ? opt.over : C.blue, clamp(Math.min(u / .15, (1 - u) / .12))) : b.color || a.color || base;
    // a copy peels off the line above: unseen while it still lies on its original, so nothing thickens
    const al = g.globalAlpha; if (opt.over) g.globalAlpha = al * clear(a, lerp(y0, y1, k) + lift);
    if (a.kind === 'g' && Math.abs(a.size - b.size) > .5) {
      const s = lerp(a.size, b.size, k) / a.size;
      g.save(); g.translate(lerp(x0, x1, k), lerp(y0, y1, k) + lift); g.scale(s, s); drawAtom(g, a, 0, 0, c); g.restore();
    } else drawAtom(g, a, lerp(x0, x1, k), lerp(y0, y1, k) + lift, c);
    g.globalAlpha = al;
  }
  // terms that add up draw together, shrinking so they never pile up, and are gone before their sum is written
  if (opt.over) for (const m of melds) {
    const x0 = Math.min(...m.to.map(q => q.x)), x1 = Math.max(...m.to.map(q => q.x + q.w)), f0 = Math.min(...m.from.map(q => q.x)), f1 = Math.max(...m.from.map(q => q.x + q.w));
    const gone = clamp((k - .5) / .3), fit = Math.min(1, Math.max(x1 - x0, A.S * .9) / Math.max(1, f1 - f0)), s = lerp(1, fit, k), mx = lerp(ax + (f0 + f1) / 2, bx + (x0 + x1) / 2, k);
    if (gone < 1) m.from.forEach(a => {
      const Y = lerp(ay + a.y, by - (1 - fit) * A.S * .3, k), own = col(a.color || base), al = g.globalAlpha;
      g.globalAlpha = al * clear(a, Y) * (1 - gone); g.save(); g.translate(mx + (a.x - (f0 + f1) / 2) * s, Y); g.scale(s, s); drawAtom(g, a, 0, 0, HEX.test(own) && HEX.test(opt.over) ? mix(own, opt.over, clamp(k * 2)) : own); g.restore(); g.globalAlpha = al;
    });
  }
  // arriving atoms write on during the second half
  const inn = opt.over ? clamp((u - .6) / .4) : clamp((u - .5) / .5);
  const fresh = B.atoms.filter(b => !mapped.has(b)).sort((p, q) => p.ord - q.ord);
  fresh.forEach((b, idx) => {
    const v = clamp(inn * 1.4 - idx / Math.max(1, fresh.length) * .4);
    if (v <= 0) return;
    writeAtom(g, b, bx + b.x, by + b.y, b.color || base, v, b.size * .22);
  });
  g.restore();
}

/* plain sans text helpers */
export function text(g, s, x, y, size = 32, opt = {}) {
  if (HOOK.f && !HOOK.in) return heard(g, o => text(g, s, x, y, size, o ? { ...opt, ...o } : opt), { s: String(s), size, c: opt.color ? col(opt.color) : INK, B: plainBox(g, s, x, y, size, opt) });
  g.save(); g.font = ROLE.sans(size, opt.weight || 450); g.fillStyle = opt.color ? col(opt.color) : INK;
  g.textAlign = opt.align || 'left'; g.textBaseline = opt.base || 'alphabetic';
  if (opt.alpha !== undefined) g.globalAlpha *= opt.alpha;
  if (opt.track) g.letterSpacing = opt.track + 'px';
  g.fillText(s, x, y); g.restore();
}
export function mono(g, s, x, y, size = 22, opt = {}) {
  if (HOOK.f && !HOOK.in) return heard(g, o => mono(g, s, x, y, size, o ? { ...opt, ...o } : opt), { s: String(s), size, c: opt.color ? col(opt.color) : INK, B: plainBox(g, s, x, y, size, opt) });
  g.save(); g.font = ROLE.mono(size, opt.weight || 500); g.fillStyle = opt.color ? col(opt.color) : INK;
  g.textAlign = opt.align || 'left'; g.textBaseline = opt.base || 'alphabetic';
  if (opt.alpha !== undefined) g.globalAlpha *= opt.alpha;
  g.fillText(s, x, y); g.restore();
}
// a small italic serif label, like the margin notes in the artifact lab
export function note(g, s, x, y, size = 30, opt = {}) {
  const L = math(s, size, { color: opt.color });
  draw(g, L, x, y, { ...opt, align: opt.align || 'center' });
  return L;
}
export { ROLE };
