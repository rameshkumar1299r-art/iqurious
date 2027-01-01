/* From a parsed board to a drawn one: when each thing enters, where it sits, how big it is.
   Everything is a pure function of time, so a board can be scrubbed, sped up, or rendered to 60 fps video. */
import { W, INK, MUTE, GREY, PAPER, P, SCENES, LATE, flushLate, Tags, clamp, lerp, eo, eio, back, tint, stroke, rrect, math, rich, wrap, draw, morph, crosses, melds, mat, matSize, toTeX, halo, lines as rows_, fracTeX, RENDER, money, TALL } from './kit.js';
import { clock, follow, mentions, content, stem } from './say.js';
import { text, mono, HOOK } from './lib/type.js';
import { GUARD, guard, dress } from './guard.js'; import { STAGE } from './screens.js';
import { clean, light, caption, camera, plan, window_ } from './drawshots.js';
import { look, wear, ground, finish } from './look.js'; import { marked } from './captions.js'; import { arrive, backdrop, toneOf } from './art.js';

const LEAD = .2;
// a small fraction inside a grey reason is written on one line: pi/6, not a stack that touches the next line
const flat = t => String(t).replace(/\\[dt]?frac\{((?:[^{}\\]|\\pi){1,6})\}\{((?:[^{}\\]|\\pi){1,6})\}(?=\s*(?:[$,.;)=]|$))/g, (m, a, c) => { const w = q => (/[-+ ]/.test(q.trim()) && !/^-?[^-+ ]+$/.test(q.trim()) ? `(${q})` : q); return `${w(a)}/${w(c)}`; });
// the space a board is laid out in: zoomed boards have less of it (a phone) or more (a desktop); zoom 1 is 1920 by 1080
export const frame = z => { const H = STAGE.H / z, low = STAGE.H > 1200 ? 44 : 0; return z > 1 ? { W: W / z, H, X0: 66, X1: W / z - 66, HY: 122, Y0: 184, Y1: H - 56 - low / z } : { W: W / z, H, X0: 96, X1: W / z - 96, HY: 178, Y0: 236, Y1: H - 112 - low / z }; };
// x^3 typed in a plain note still comes out as mathematics
const boxed = o => ({ W: o.w, H: o.h, X0: 44, X1: o.w - 48, HY: -99, Y0: 44, Y1: o.h - 58 });   // a picture alone in a room of any shape (beside.js)
const caret = s => (/\$/.test(s) ? s : s.replace(/(^|\s)([A-Za-z0-9().]*\^[A-Za-z0-9(){}\/+-]+)(?=[\s,.;:]|$)/g, '$1$$$2$$'));
// a formula typed among the words is set as one
// a formula of logic or sets inside a sentence is set as one formula, not half as words
const LG = { '∩': '\\cap ', '∪': '\\cup ', '∧': '\\land ', '∨': '\\lor ', '¬': '\\neg ', '→': '\\to ', '↔': '\\leftrightarrow ', '∈': '\\in ', '∉': '\\notin ', '⊆': '\\subseteq ', '∅': '\\emptyset ', '△': '\\triangle ', '\\': '\\setminus ' };
const logic = s => (/\$/.test(s) || !/[¬∧∨↔∩∪∈∉⊆△]| \\ /.test(s) ? s : s.replace(/(?:[A-Zxy](?:\([a-z]\))?(?![\w(’'])|[¬()∅])(?:\s*(?:[A-Zxy](?:\([a-z]\))?(?![\w(’'])|[()¬∧∨→↔∩∪△∈∉⊆∅=\\]))*/g, m => { if (!/[¬∧∨→↔∩∪△∈∉⊆\\]/.test(m) || /[A-Zxy)]\s+[A-Zxy]/.test(m)) return m; let tail = '', a = 0; { const w = /[\s∧∨→↔∩∪△=]*\(\s*$/.exec(m); if (w && (m.match(/\(/g) || []).length > (m.match(/\)/g) || []).length) { tail = w[0]; m = m.slice(0, w.index); } } for (const c of m) { a += c === '(' ? 1 : c === ')' ? -1 : 0; if (a < 0) return m + tail; } return a ? m + tail : '$' + m.replace(/[∩∪∧∨¬→↔∈∉⊆∅△\\]/g, c => LG[c]) + '$' + tail; }));
const inline = s => { s = logic(String(s)); if (!/[$\\]/.test(s) && /[=<>≤≥^√(]|(?:^|\s)[b-z](?=\s|$|[,.;:])/.test(s)) return marked(s); return caret(money(s)).replace(/\$([^$]+)\$/g, (m, q) => `$${(/\\/.test(q) ? q : toTeX(q)).trim()}$`); };

const PLAIN = look('paper');
const E_end = (bd, e) => { const nx = bd.solo && bd.Sc[bd.Sc.indexOf(e) + 1]; return nx ? nx.at : bd.dur; };
// the same letter, the same colour, wherever it stands on the board
const worn = new WeakMap(), wearLink = (L, K) => { if (!L.atoms.some(a => K[a.text])) return L; const id = JSON.stringify(K), M = worn.get(L) || worn.set(L, new Map()).get(L); if (!M.has(id)) M.set(id, { ...L, src: L.src + id, atoms: L.atoms.map(a => (K[a.text] ? { ...a, color: K[a.text] } : a)) }); return M.get(id); };
const linked = (f, K) => (!K ? f : (g, run, m) => { const c = !m.pale && K[String(m.s).trim()], go = c ? o => run({ ...(o || {}), color: c }) : run; return f ? f(g, go, m) : go(); });
// which part of the book this is: its number and name, and one tick for each part of the chapter
const label = (M, g, o) => { const y = M.HY - 86, w = o.sec ? 14 + o.sec.length * 13.4 : 0; if (o.sec) mono(g, o.sec, M.X0, y, 22, { color: MUTE }); let n = String(o.name || ''), L = rich(n, 24, { weight: 500 }); while (L.w > 860 && n.includes(' ')) { n = n.replace(/\s+\S*$/, ''); L = rich(n + '…', 24, { weight: 500 }); } draw(g, L, M.X0 + w, y);
  const k = o.ticks; if (k && k.n > 1) { const s = Math.min(22, 620 / k.n); for (let i = 0; i < k.n; i++) { g.fillStyle = i === k.at ? P.blue : i < k.at ? INK : '#DADAE0'; g.fillRect(M.X0 + i * s, y + 16, s - 5, i === k.at ? 3.4 : 2.4); } } };
export class Board {
  constructor(b, o = {}) { this.b = b; this.o = o; this.live = {}; this.S = {}; this.z = b.z || 1; this.M = o.box ? boxed(o.box) : frame(this.z); this.time(o.voice); this.place(); for (const e of this.Sc) if (e.shots && e === this.Sc[this.Sc.length - 1]) { const q = plan(this, e).filter(s => s.t < 1e8).pop(); if (q && q.t + q.d + .5 > this.dur) { this.dur = q.t + q.d + .5; e.plan = null; } } }

  /* ---------- time ---------- */
  time(voice) {
    const b = this.b, c = this.o.clock || clock(b.says.map(s => s.text), { voice, pace: this.o.pace, tail: 1.2, quiet: 2 + b.els.length * 1.1 }); this.lines = c.lines; this.dur = c.dur;
    const by = {}; b.els.forEach(e => { (by[e.s] = by[e.s] || []).push(e); });
    let floor = this.o.late || .15;
    for (const s of Object.keys(by).map(Number).sort((x, y) => x - y)) {
      const es = by[s], l = this.lines[s];
      if (!l) { es.forEach((e, i) => { e.at = .3 + i * 1.1; }); continue; }
      es.forEach((e, i) => {
        let t = null;
        if (e.early && i === 0) t = Math.min(.25, l.t0);
        else if (e.k === 'eq') { const f = follow(l.words, math(toTeX(e.raw), 48)); if (f.score >= 1.4 && f.hits.length) t = l.words[f.hits[0][0]].t0; }
        if (t === null && !e.early) { const m = mentions(e.scene ? e.k + ' ' + e.raw.split(/;|->/)[0] : e.raw || e.name || '', [l]); if (m.length && !(e.scene && i === 0)) t = m[0]; }
        if (t === null) t = i === 0 ? l.t0 : lerp(l.t0, l.t1, i / es.length);
        // the last thing of a sentence must still have time to be seen inside it
        e.at = Math.max(floor, Math.min(t, Math.max(l.t0, l.t1 - .5 * (es.length - i))) - LEAD); floor = e.at + .45;
      });
    }
    for (const e of b.els) if (e.beats) { let f = e.at + .5; const cnt = {}; e.beats.forEach(q => { if (q.was) { q.at = e.at - 20; return; } const l = this.lines[q.s]; let t = f; if (l) { const m = mentions(q.raw, [l], f); const k = cnt[q.s] = (cnt[q.s] || 0) + 1, n = e.beats.filter(z => z.s === q.s && !z.was).length + (e.s === q.s ? 1 : 0); t = m.length ? m[0] : lerp(l.t0, l.t1, (e.s === q.s ? k : k - 1) / n); const cv = /^(?:curve|move) (.+)$/.exec(q.raw), nz = z => String(z).replace(/\s/g, ''), w = cv && b.els.find(z => z.k === 'eq' && z.s === q.s && nz(z.raw).endsWith('=' + nz(cv[1]))); if (w) t = w.at + LEAD; } q.at = Math.max(f, t - LEAD); f = q.at + .4; }); }
    this.dur = Math.max(this.dur, ...b.els.map(e => (e.beats && e.beats.length ? e.beats[e.beats.length - 1].at : e.at) + (e.scene ? (e.st && e.st.after) || 2.2 : 2.4)), ...b.els.filter(e => e.scene).map(e => e.at + ((e.st && typeof e.st.span === "number" && e.st.span) || (SCENES[e.k] || {}).span || 0)));
    for (const e of b.els) if (e.carry) e.at = Math.min(e.at, .1) - 20;
    this.S = {}; this.G = undefined; this.fit = {};
  }

  /* ---------- place ---------- */
  place() {
    const { X0, X1, Y0, Y1 } = this.M, full = X1 - X0, small = this.z > 1; const b = this.b, T = b.els.filter(e => !e.scene), Sc = b.els.filter(e => e.scene); this.T = T; this.Sc = Sc;
    const split = T.length && Sc.length, wide = !Sc.length; let mw = split ? (small ? 500 : 760) : full, main = T, side = [];
    if (split && Sc.some(e => SCENES[e.k].wide)) mw = small ? 440 : 620; if (split && b.size && !small) mw = b.size === 'huge' ? Math.min(mw, 600) : 900;
    // a full board uses its whole width: short facts stand under the picture, and a long list of lines makes two columns
    
    const plan = (k, T = main, maxW = mw, room = Y1 - Y0) => {   // lay rows out at scale k; return total height
      let y = 0; const R = [];
      T.forEach((e, i) => {
        const r = { e, i }; const ms = (wide ? 62 : 52) * k, bs = Math.max(small ? 0 : 31, (wide ? 40 : 34) * k);
        if (e.k === 'eq') {
          let src = toTeX(e.raw), L = math(src, ms); const fitW = maxW - (e.box ? 30 : 0), slim = (z, s) => { const q = math(z, s); return q.w > fitW ? math(z, s * fitW / q.w * .99) : q; }; if (L.w > fitW) { const s = Math.max(30, ms * fitW / L.w * .99); L = math(src, s); }
          if (L.w > fitW) { const p = src.split(' = '); if (p.length > 1) r.two = [slim(p.slice(0, -1).join(' = '), ms * .8), slim('= ' + p[p.length - 1], ms * .8)]; else L = slim(src, ms); }
          r.L = r.two ? [r.two[0], r.two[1]] : [L]; r.lh = r.L.map(l => l.asc + l.desc); r.h = r.lh.reduce((a, c) => a + c, 0) + (r.two ? 18 : 0); r.w = Math.max(...r.L.map(l => l.w));
        } else if (e.k === 'mat') { let s = 46 * k, nm = e.name ? math(e.name + ' =', s) : null; const siz = () => matSize(e.M.map(q => q.map(v => (typeof v === 'number' ? fracTeX(v) : toTeX(v)))), s); let Z = siz(); { const w = Z.w + (nm ? nm.w + 18 : 0); if (w > maxW) { s *= maxW / w * .98; nm = e.name ? math(e.name + ' =', s) : null; Z = siz(); } } r.nm = nm; r.M = e.M.map(q => q.map(v => (typeof v === 'number' ? fracTeX(v) : toTeX(v)))); r.size = s; r.w = Z.w + (nm ? nm.w + 18 : 0); r.h = Z.h; }
        else if (e.k === 'big') { const z = (wide ? (T.length > 1 ? 54 : 74) : T.length > 1 ? 42 : 50) * k; r.L = rows_(inline(e.raw), Math.min(maxW, 1300), z, { weight: 560 }); r.size = z; }
        else if (e.k === 'def') { r.head = rich(inline(e.term), (wide ? 54 : 44) * k, { weight: 600, color: P.blue }); r.L = rows_(inline(e.mean), Math.min(maxW, 1240), bs, { color: '#3A3A3F' }); r.size = bs; }
        else { const s = e.box ? bs * 1.12 : bs; r.L = rows_(inline(e.raw), maxW - (e.box ? 40 : 0), s, { weight: e.box ? 600 : e.ask ? 560 : 450, color: e.box || e.ask ? undefined : '#3A3A3F' }); r.size = s; }
        if (!r.h) { const lh = r.size * 1.3; r.h = (r.head ? r.head.asc + r.head.desc + 14 : 0) + r.L.length * lh; r.w = Math.max(r.head ? r.head.w : 0, ...r.L.map(l => l.w)); r.step = lh; }
        if (e.why) { const ws = (small ? 27 : 33) * Math.max(.92, k); r.why = rich(inline(flat(e.why)), ws, { color: MUTE }); r.beside = r.w + 40 + r.why.w <= maxW && (!split || r.why.w < 400); if (!r.beside) { const lay = w => rows_(inline(flat(e.why)), w, ws, { color: MUTE }); r.whyL = lay(maxW); if (r.whyL.length > 1) for (let w = maxW * .94; w > maxW * .5; w *= .94) { const q = lay(w); if (q.length > r.whyL.length) break; r.whyL = q; } r.at = []; let up = 0; for (let j = r.whyL.length - 1; j >= 0; j--) { r.at[j] = up; const L = r.whyL[j], o = r.whyL[j - 1]; up += o ? Math.max(ws * 1.3, (o.desc || 0) + (L.asc || 0) + 5) : ws * 1.3; } r.wh = up; r.h += r.wh + 18; } }
        if (e.box) r.h += 26;
        R.push(r);
      });
      const sum = R.reduce((s, r) => s + r.h, 0), n = R.length - 1; const gmin = 30, gap = n > 0 ? clamp((room * .86 - sum) / n, gmin, (wide ? (T.length <= 4 ? 104 : 74) : 62)) : 0; y = sum + gap * n; return { R, k, gap, total: y, least: sum + 34 * n, fits: y <= room };
    };
    // one column, read from top to bottom; only when it cannot hold them all do the last short facts stand under the picture
    if (split && !small && !this.o.box && T.length > 4 && !plan(.9, T).fits) { const N = []; for (let i = T.length - 1; i > 1 && N.length < 3; i--) { const e = T[i]; if (e.k !== 'note' || e.box || e.ask || e.keep || e.why || String(e.raw).length > 63) break; N.unshift(e); } if (N.length) { side = N; main = T.slice(0, T.length - N.length); } }
    let cut = 0, right = null; const colW = (full - 130) / 2;
    if (wide && !small && !this.o.box && T.length > 5) { const one = plan(1, T, full), all = one.R.reduce((s, r) => s + r.h + 40, 0); let run = 0, top = 1e9; if (one.R.filter(r => r.w > colW * 1.12).length < 2) one.R.forEach((r, i) => { if (i > 1 && i < T.length - 1) { const v = Math.abs(run - all / 2) + (r.e.k === 'eq' && T[i - 1].k === 'eq' ? 40 : 0); if (v < top) { top = v; cut = i; } } run += r.h + 40; }); if (cut) { main = T.slice(0, cut); right = T.slice(cut); mw = colW; } }
    let best = null; if (split && !small) { const long = T.filter(e => e.k === 'note' && String(e.raw).length > 44).length; if (long) mw = Math.max(mw, T.length > 6 ? 800 : 860); }
    for (const k of cut ? [1.14, 1.05, .96, .88, .8, .72, .64, .55, .47, .4] : wide ? [...(T.length <= 4 ? [...(!small && Y1 - Y0 > 900 && T.every(e => /^(?:def|big|note)$/.test(e.k)) ? [2.1, 1.8] : []), 1.55, 1.34] : []), 1.14, 1, .9, .8, .72, .64, .55, .47, .4] : [1.08, 1, .92, .84, .76, .68, .6, .52, .45, .38]) { best = plan(k); if (best.fits && (!cut || plan(k, right).fits)) break; }
    // beside a picture the words have a column of their own: a few short ones grow until they fill it, and the picture loses nothing
    if (split && best.k === 1.08) { const words = !small && T.some(e => e.k === 'note' && String(e.raw).length > 44); if (words) for (const k of [1.6, 1.5, 1.4, 1.3, 1.2]) { const B = plan(k); if (B.fits && (small ? B.total : B.least) <= (Y1 - Y0) * .82 && B.R.every((r, i) => !!r.two === !!best.R[i].two && !!r.beside === !!best.R[i].beside && (r.e.k !== 'eq' || r.w <= mw))) { best = B; break; } }
      const col = Math.min(mw, small ? 300 : 640), lines = B => B.R.reduce((q, r) => q + (r.two ? 2 : (r.L || []).length), 0), wide_ = B => { const c = Math.max(0, ...B.R.filter(r => r.beside).map(r => r.w)); return Math.max(...B.R.map(r => (r.beside ? c + 44 + r.why.w : Math.max(r.w + (r.e.box ? 30 : 0), ...(r.whyL || []).map(L => L.w))))); };
      if (!words) for (const k of [1.6, 1.5, 1.4, 1.3, 1.2]) { const B = plan(k); if (B.fits && (small ? B.total : B.least) <= (Y1 - Y0) * .84 && (wide_(B) <= col && lines(B) === lines(best) || !small && B.k <= 1.5 && B.R.every(r => r.e.k === 'note' && r.L.length < 3 && !r.why)) && B.R.every((r, i) => !!r.beside === !!best.R[i].beside)) { best = B; break; } } }
    if (cut) best.R2 = plan(best.k, right).R; this.rows = best.R; this.textK = best.k; const nat = Math.max(0, ...best.R.map(r => r.w + (r.beside ? 40 + r.why.w : 0)));
    // rows sit a little above the optical middle; reasons line up in their own column
    let y = Y0 + Math.max(0, (Y1 - Y0 - best.total) * (split ? (T.every(e => e.k === 'note') ? .06 : T.length > 2 ? .22 : .42) : T.length > 2 ? (T.length <= 4 && Y1 - Y0 > 900 ? .3 : .14) : .4)); const chainW = Math.max(0, ...best.R.filter(r => r.beside).map(r => r.w));
    const sh = wide && !cut && best.R.length < 3 && best.R.every(r => r.e.k === 'eq' || r.e.k === 'mat') ? Math.max(0, (full - Math.max(nat, ...best.R.map(r => (r.beside ? chainW + 44 + r.why.w : Math.max(r.w, ...(r.whyL || []).map(L => L.w)))))) / 2) : 0;
    for (const r of best.R) { r.x = X0 + sh; r.y = y; r.whyX = X0 + sh + Math.min(chainW, mw - (r.why ? r.why.w : 0) - 44) + 44; if (r.whyX < r.x + r.w + 30) r.whyX = r.x + r.w + 44; y += r.h + best.gap; }
    const real = Math.max(nat, ...best.R.map(r => (r.beside ? r.whyX - r.x + r.why.w : Math.max(r.w, ...(r.whyL || []).map(L => L.w))))), lw = split ? clamp(real, small ? 300 : 430, mw) : 0, sx = split ? X0 + lw + (small ? 56 : 84) : X0;
    const R = { x: sx, y: Y0 - 6, w: X1 - sx, h: Y1 - Y0 }; if (split && T.every(e => e.k === 'note')) R.top = best.R[0].y;
    for (const r of best.R) r.col = 0; this.rule = null;
    if (cut) { // both columns start on one line
      const B = best.R2, x0 = X0 + colW + 130, sum = B.reduce((s, r) => s + r.h, 0), top = best.R[0].y, gap = clamp(Math.max(best.gap, B.length > 1 ? (best.total - sum) / (B.length - 1) : 0), 30, 74), cw = Math.max(0, ...B.filter(r => r.beside).map(r => r.w)); let yy = Math.min(top, Math.max(Y0, Y1 - sum - gap * (B.length - 1))); this.rule = { x: x0 - 65, y0: Y0, y1: Math.max(top + best.total, yy + sum + gap * (B.length - 1)), at: B[0].e };
      for (const r of B) { r.col = 1; r.x = x0; r.y = yy; r.whyX = Math.max(x0 + Math.min(cw, colW - (r.why ? r.why.w : 0) - 44) + 44, r.x + r.w + 30); yy += r.h + gap; } this.rows = [...best.R, ...B]; }
    if (side.length) { // the facts under the picture
      const n = side.length, w = (R.w - 44 * (n - 1)) / n, lay = (w, L) => { for (const k of [Math.min(1, Math.max(.9, best.k)), .86, .78, .7]) { const Z = plan(k, L, w, 1e9); if (Z.R.every(r => r.L.length < 3)) return Z; } return plan(.7, L, w, 1e9); }; const A = lay(w, side), h = Math.max(...A.R.map(r => r.h)); A.R.forEach((r, i) => { r.col = 2 + i; r.x = R.x + i * (w + 44); r.y = Y1 - h; r.whyX = r.x + r.w + 44; }); R.h -= h + 40; this.rows = [...best.R, ...A.R]; }
    this.rows.sort((p, q) => T.indexOf(p.e) - T.indexOf(q.e)); this.strip = side.length ? R.y + R.h + 26 : 0;
    if (split && b.side === 'left') { const dx = X1 - lw - X0; for (const r of best.R) { r.x += dx; r.whyX += dx; } for (const r of this.rows) if (r.col > 1) { r.x -= R.x - X0; r.whyX -= R.x - X0; } R.x = X0; }   // the picture may stand on either side
    // two pictures: side by side if nothing else needs the room and they start together, else one after the other
    if (Sc.length === 2 && !split && !Sc.every(e => SCENES[e.k].fills)) { const w = (R.w - 80) / 2; Sc.forEach((e, i) => { e.R = { x: R.x + i * (w + 80), y: R.y, w, h: R.h }; }); this.solo = false; } else { Sc.forEach(e => { e.R = R; }); this.solo = true; }
    this.full = !T.length && Sc.length > 0 && Sc.every(e => SCENES[e.k].fills && (e.inside || !/^(photos|film)$/.test(e.k)));   // words stand below a photograph, not on it   // nothing but photographs: they get the whole board
    // which rows turn into the next one, and which symbols are being said
    // a linked letter wears its colour in every line (link v red)
    if (this.b.links) for (const r of this.rows) if (r.e.k === 'eq' && r.L) r.L = r.L.map(L => wearLink(L, this.b.links));
    this.rows.forEach((r, i) => { const p = this.rows.slice(0, i).filter(q => q.col === r.col).pop(); r.from = null; if (r.e.k === 'eq' && !r.e.fresh && p && p.e.k === 'eq' && !r.two && !p.two) { const a = p.L[0].atoms.map(q => q.text), b2 = r.L[0].atoms.map(q => q.text); let c = 0; const pool = a.slice(); for (const t of b2) { const j = pool.indexOf(t); if (t && j >= 0) { pool.splice(j, 1); c++; } } if (c / Math.max(1, Math.min(a.length, b2.length)) > .45) r.from = p; r.long = r.from && crosses(p.L[0], r.L[0]) ? 1.6 : r.from && melds(p.L[0], r.L[0]) ? 1.4 : 1; } });
    this.hint = []; this.lines.forEach((l, li) => { const seen = this.rows.filter(r => r.e.k === 'eq' && r.e.at <= l.t1); let bst = null; for (const r of seen) for (const L of r.L) { const f = follow(l.words, L); const own = r.e.s === li ? .9 : 0; if (f.score + own >= 1.7 && f.score > .9 && (!bst || f.score + own > bst.s)) bst = { s: f.score + own, r, L, hits: f.hits }; } if (bst) for (const [i, a] of bst.hits) this.hint.push({ r: bst.r, L: bst.L, a, t: l.words[i].t0 }); });
    for (const r of this.rows) if (r.e.k !== 'eq' && r.L) r.said = r.L.flatMap(L => L.atoms.filter(a => a.word && content(a.text).length).map(a => ({ L, a, t: mentions(a.text, this.lines, r.e.at) }))).filter(z => z.t.length);
    this.rows.forEach((r, i) => { r.pen = this.voiced(r, i); });
  }

  /* a line is written as it is said: each symbol or word starts at the moment the voice reaches it. Marks nobody says (=, a bracket, "the") lead into the next one that is said.
     Only when the voice really reads the line; otherwise it is written at its own steady pace. */
  voiced(r, i) {
    const e = r.e, l = this.lines[e.s]; if (!l || r.from || !r.L || e.k === 'mat') return null; const A = r.L.flatMap(L => [...L.atoms].sort((a, b) => a.ord - b.ord)); if (A.length < 3) return null;
    const next = this.rows[i + 1], end = Math.min(l.t1 + .1, next ? next.e.at - .1 : 1e9, this.dur - 1.2), at = new Map(); const note = (a, t) => { if (t >= e.at - .1 && t <= end && (!at.has(a) || t < at.get(a))) at.set(a, t); };
    if (e.k === 'eq') for (const h of this.hint) { if (h.r === r) note(h.a, h.t); } else for (const q of r.said || []) for (const t of q.t) note(q.a, t);
    // the longest run of them that comes in reading order
    const H = A.map((a, n) => [n, at.get(a)]).filter(q => q[1] !== undefined), best = H.map(() => 1), prev = H.map(() => -1); let top = -1; H.forEach((h, n) => { for (let m = 0; m < n; m++) if (H[m][1] <= h[1] && best[m] + 1 > best[n]) { best[n] = best[m] + 1; prev[n] = m; } if (top < 0 || best[n] > best[top]) top = n; }); const run = []; for (let n = top; n >= 0; n = prev[n]) run.unshift(H[n]);
    const said = e.k === 'eq' ? A.filter(a => a.kind === 'g').length : A.filter(a => a.word && content(a.text).length).length; if (run.length < 2 || run.length < said * .4) return null;
    const step = e.k === 'eq' ? .11 : .09, dur = e.k === 'eq' ? .42 : .5, T = []; let last = e.at - step;
    run.forEach(([n, t], q) => { const from = q ? run[q - 1][0] + 1 : 0, k = n - from, s = Math.max(last + step, t - .14); for (let j = 0; j < k; j++) { const back = s - (k - j) * step; T[from + j] = Math.max(last + (s - last) * (j + 1) / (k + 1), back); } T[n] = s; last = s; });
    for (let n = run[run.length - 1][0] + 1; n < A.length; n++) T[n] = last = last + step;
    const long = last + dur - e.at, room = Math.max(1, Math.min(7, end + .5 - e.at)), z = long > room ? room / long : 1, M = new Map(A.map((a, n) => [a, e.at + (T[n] - e.at) * z])); const D = new Map(A.map(a => [a, (e.k === 'eq' ? dur : Math.min(dur, .16 + .035 * String(a.text || '').length)) * z])); return { M, D, end: e.at + long * z };
  }
  /* ---------- a scene's window on time ---------- */
  env(e, t) {
    const S = this.S[e.i ?? (e.i = this.b.els.indexOf(e))] || (this.S[e.i] = { tags: new Tags(e.R), c: {}, st: e.st || {} }), bd = this, live = this.live[e.i] || (this.live[e.i] = {});
    S.tags.frame();
    return clean(this, e, {
      e, S, lite: !!this.o.lite, st: S.st, R: e.R, t: Math.max(0, t - e.at), T: t, at: e.at, live, tags: S.tags, raw: e.raw,
      p: (d = 0, dur = .8, f = eo) => f(clamp((t - e.at - d) / dur)),
      beat: (i, dur = .8, f = eo) => (e.beats[i] ? f(clamp((t - e.beats[i].at) / dur)) : 0),
      since: i => (e.beats[i] ? t - e.beats[i].at : -1),
      // parts enter when their own word is spoken; unspoken parts are spread over the sentence
      plan(key, labels, o = {}) {
        if (e.carry) return labels.map(() => e.at + .1);
        if (S.c['p' + key]) return S.c['p' + key]; const l = bd.lines[e.s], t0 = e.at + (o.after ?? .3), nx = bd.b.els.find(z => z.scene && z !== e && z.at > e.at), end = nx ? nx.at : bd.dur - 1, spread = l ? Math.max(.35, Math.min(1.1, (l.t1 - t0) / Math.max(1, labels.length))) : .8;
        const hit = labels.map(q => mentions(q, bd.lines, t0).filter(z => z < end)); let f = t0; const out = [];
        // a web or a pyramid has no fixed order: each part comes when it is named
        if ((SCENES[e.k] || {}).free && hit.filter(h => h.length).length >= labels.length * .5) { const last = Math.max(...hit.map(h => h[0] || 0)); return (S.c['p' + key] = hit.map((h, i) => (h.length ? Math.max(t0, h[0] - LEAD) : Math.min(last, t0 + i * spread)))); }
        labels.forEach((q, i) => { let t = hit[i].length ? hit[i][0] - LEAD : null; if (t === null || t < f) t = t !== null && t >= t0 - .5 && !o.strict ? f : f + (i ? spread : 0); const later = labels.length - i - 1; t = Math.min(Math.max(t, f), Math.max(f, end - later * .4)); if (!i && !o.strict) t = Math.min(t, t0 + 1.4); out.push(t);   // a picture never stands empty, waiting for its first word
          f = t + (i < labels.length - 1 ? .22 : 0); });
        return (S.c['p' + key] = out);
      },
      part: (key, labels, i, dur = .7, f = eo) => { const q = S.c['p' + key] || bd.env(e, t).plan(key, labels); return f(clamp((t - q[i]) / dur)); },
      // 0…1 while a word of this label is being spoken
      lines: this.lines, get end() { return E_end(bd, e); }, full: this.full && this.solo ? { x: 0, y: 0, w: this.M.W, h: this.M.H } : null,
      // the claim, set over a picture that fills the board
      over: (g, a, color, y = this.M.H - 144) => { g.save(); g.globalAlpha *= a; bd.header(g, t, { x: bd.M.X0, y, color, soft: color === INK ? MUTE : 'rgba(255,255,255,.66)' }); g.restore(); },
      said(label) { const m = S.c['s' + label] || (S.c['s' + label] = mentions(label, bd.lines, e.at)); let v = 0; for (const q of m) { const d = t - q + LEAD; if (d > 0 && d < 1.3) v = Math.max(v, Math.min(eo(d / .25), 1 - eio(clamp((d - .7) / .6)))); } return v; },
      // a live control: the lecture drives it, a hand can take over
      knob(id, auto, min, max, label, digits = 2) { (S.knobs = S.knobs || {})[id] = { id, min, max, label: label || id, digits, auto }; return live[id] ?? auto; },
      memo: (k, f) => (k in S.c ? S.c[k] : (S.c[k] = f())),
    });
  }
  knobs() { return this.Sc.filter(e => this.S[e.i] && this.S[e.i].knobs).flatMap(e => Object.values(this.S[e.i].knobs).map(k => ({ ...k, el: e.i, v: (this.live[e.i] || {})[k.id] }))); }
  sceneAt(x, y, t) { [x, y] = this.off(x, y); x /= this.z; y /= this.z; return this.Sc.filter(e => e.at <= t + .5 && x > e.R.x - 40 && x < e.R.x + e.R.w + 60 && y > e.R.y - 40 && y < e.R.y + e.R.h + 40).pop(); }

  // heavy shapes, as jobs that stop after every slice
  early() { return this.b.els.flatMap(e => { const d = SCENES[e.k]; try { return d && d.warm && e.st ? [d.warm(e, !!this.o.lite)].filter(Boolean) : []; } catch (x) { return []; } }); }
  fills(e) { return !!SCENES[e.k].fills; }
  // a point on the board, as the picture itself knows it
  off(x, y) { const s = this.stg || 1; return s === 1 ? [x, y] : [960 + (x - 960) / s, 60 + (y - 60) / s]; }
  into(e, x, y) { [x, y] = this.off(x, y); x /= this.z; y /= this.z; const f = this.fit && this.fit[this.Sc.indexOf(e)]; return f ? [(x - f.x) / f.s, (y - f.y) / f.s] : [x, y]; }

  /* ---------- draw ---------- */
  draw(g, t, o = {}) {
    if (GUARD.on && this.G === undefined) guard(this); const L = this.b.L || PLAIN, any = this.Sc.some(e => e.art && (e.art.ink || e.art.ground)); if (!L.plain) ground(g, L, t); HOOK.f = linked(dress(this), this.b.links); const off = wear(g, L, null, any); this.tone = off && off.tone;
    const z = this.z, was = RENDER.scale, st = this.stg = !this.full && o.stage || 1; g.save(); if (st !== 1) { g.translate(960, 60); g.scale(st, st); g.translate(-960, -60); } if (z !== 1) g.scale(z, z); RENDER.scale = was * z * st;
    try { this.paint(g, t, { ...o, cam: true }); } finally { g.restore(); RENDER.scale = was; HOOK.f = null; HOOK.zone = null; if (o.after && !this.full) o.after(g, false); this.tone = null; if (off) off(); if (o.after && this.full) o.after(g, true); } if (!L.plain) finish(g, L);
  }
  paint(g, t, o = {}) {
    const b = this.b, T = this.T, end = this.dur - 1.6; HOOK.zone = 'row';
    // header: claim in ink, qualifier in grey, always in the same place
    if (o.sec || o.name) label(this.M, g, o); if (0) { mono(g, o.sec, this.M.X0, this.M.HY - 86, 22, { color: MUTE }); text(g, o.name || '', this.M.X0 + 16 + o.sec.length * 13.4, this.M.HY - 86, 24, { weight: 500 }); }
    this.header(g, t, { x: this.M.X0, y: this.M.HY });
    // scenes; when one replaces another they cross in .35 s
    this.Sc.forEach((e, i) => {
      if (t < e.at) return; const nx = this.solo && this.Sc[i + 1]; let al = 1; if (nx && t > nx.at) al = 1 - clamp((t - nx.at) / .35); if (al <= 0) return;
      if (this.solo && i && t < e.at + .35) al = Math.min(al, clamp((t - e.at) / .35)); g.save(); g.globalAlpha *= al; HOOK.zone = null; HOOK.scene = i; const ft = this.fit && this.fit[i]; const a = e.art, tone = this.tone; if (a) { arrive(g, a.enter, e.R, t - e.at); if (!this.full) { if (tone && (a.ground || a.ink)) tone(e.tg ??= toneOf([a.ground || a.ink[0]], this.b.L)); backdrop(g, a.back, e.R, t - e.at, a.seed || e.k); } if (tone) tone(e.tn ??= toneOf(a.ink, this.b.L)); } if (ft) { g.translate(ft.x, ft.y); g.scale(ft.s, ft.s); }
      try { LATE.length = 0; const E = this.env(e, t); let cam = null, soft = null; if (o.cam && e.shots && !this.full) { if (!e.S0 || e.k === 'freehand') { e.S0 = 1; const q = typeof OffscreenCanvas === 'undefined' ? null : new OffscreenCanvas(2, 2).getContext('2d'); if (q) SCENES[e.k].draw(q, E); LATE.length = 0; } cam = camera(this, e, t); }
        g.save(); if (cam) { soft = window_(g, this, e, cam, !this.b.L || this.b.L.plain); g.save(); g.translate(cam.x, cam.y); g.scale(cam.z, cam.z); }
        TALL.on = E.R.h > 900 && E.R.w > 900; try { SCENES[e.k].draw(g, E); flushLate(g); } finally { TALL.on = false; } light(g, this, e, t); if (cam) { g.restore(); soft(); } g.restore(); caption(g, this, e, t); } catch (x) { if (!e.err) { e.err = String(x && x.stack || x); console.warn('scene ' + e.k + ' ' + e.raw, x); } } if (tone) tone(null); g.restore(); HOOK.zone = 'row'; HOOK.scene = null;
    });
    // rows
    if (this.rule && t > this.rule.at.at) { const u = eo(clamp((t - this.rule.at.at) / .8)), q = this.rule; g.beginPath(); g.moveTo(q.x, q.y0); g.lineTo(q.x, lerp(q.y0, q.y1, u)); stroke(g, '#E3E3E8', 1.6); } const calm = clamp((t - end) / .6);
    this.rows.forEach((r, i) => {
      const e = r.e, d = t - e.at; if (d < 0) return; const mates = this.rows.filter((q, j) => q.col === r.col && j > i), next = this.rows[i + 1], old = mates[1] && this.rows.length > 3 ? 1 : 1, fade = mates[1] && t >= mates[1].e.at ? lerp(1, old, clamp((t - mates[1].e.at) / .5)) : 1;
      g.save(); g.globalAlpha *= fade; const u = clamp(d / (e.k === 'eq' ? r.long || 1 : .8)), pen = r.pen && t < r.pen.end ? { when: a => (t - r.pen.M.get(a)) / r.pen.D.get(a) } : null, late = r.pen ? r.pen.end - e.at : 0; let y = r.y + (e.box ? 13 : 0); void next;
      if (e.box) { const s = back(clamp((d - Math.max(r.from ? .95 * (r.long || 1) : .35, late - .25)) / .5), 1.2), bw = r.w + 52, bh = r.h - (r.whyL ? r.wh + 18 : 0) + 6; if (d > Math.max(r.from ? .95 * (r.long || 1) : .35, late - .25)) { g.save(); g.translate(r.x - 26 + bw / 2, r.y - 3 + bh / 2); g.scale(lerp(.96, 1, s), lerp(.9, 1, s)); rrect(g, -bw / 2, -bh / 2, bw, bh, 16); g.fillStyle = tint(P.violet, .05 * clamp(s)); g.fill(); stroke(g, tint(P.violet, clamp(s)), 2.4); g.restore(); } }
      this.glow(g, r, y, t);
      if (e.k === 'eq') { let yy = y; r.L.forEach((L, j) => { const base = yy + L.asc; if (r.from && j === 0 && u < 1) { const p = r.from; morph(g, p.L[0], L, u, p.x, p.y + (p.e.box ? 13 : 0) + p.L[0].asc, r.x, base, { over: P.violet, color: e.box ? P.violet : INK }); } else draw(g, L, r.x, base, { ...pen, reveal: r.from || r.pen ? 1 : clamp(d / clamp(.5 + L.n * .055, .8, 2) - j * .4), color: e.box ? P.violet : INK }); yy += r.lh[j] + 18; }); }
      else if (e.k === 'mat') { let x = r.x; const my = r.y + r.h / 2 - (r.whyL ? 20 : 0); if (r.nm) { draw(g, r.nm, x, my, { valign: 'mid', reveal: u }); x += r.nm.w + 18; } mat(g, x, my, r.M, { size: r.size, u, color: e.box ? P.violet : INK, hl: e.hl !== undefined ? { row: e.hl, u: eo(clamp((d - .6) / .5)) } : undefined }); }
      else { let yy = y; if (r.head) { draw(g, r.head, r.x, yy + r.head.asc, { reveal: eo(u) }); yy += r.head.asc + r.head.desc + 14; } r.L.forEach((L, j) => draw(g, L, r.x, yy + r.size * .95 + j * r.step, { ...pen, reveal: r.pen ? 1 : eo(clamp((d - (r.head ? .35 : 0)) / .8 - j * .22)), color: e.k === 'def' || (e.k === 'note' && !e.box) ? '#3A3A3F' : e.box ? P.violet : INK })); }
      // and a short bar under it that keeps pace with its value in the picture
      if (e.k === 'eq' && this.b.links && d > 1.2) this.pace(g, r, y, d);
      if (r.why) { const v = eo(clamp((d - Math.max(.55, late - .1)) / .6)); if (r.beside) draw(g, r.why, r.whyX, r.y + (r.h - (e.box ? 0 : 0)) / 2, { reveal: v, valign: 'mid' }); else r.whyL.forEach((L, j) => draw(g, L, r.x, r.y + r.h - r.at[j] - 8 - (e.box ? -20 : 0), { reveal: v })); }
      g.restore();
    });
    void GREY; void PAPER; void W; void T; void halo; void wrap; void stem; void RENDER;
  }
  header(g, t, o) { const b = this.b; if (!b.title) return; const s = Math.min(56, 56 * (this.M.X1 - this.M.X0 - 28) / Math.max(1, rich(inline(b.title), 56, { weight: 600 }).w)), A = rich(inline(b.title), s, { weight: 600, color: o.color }), u = b.cont ? 1 : eo(clamp(t / .5)); draw(g, A, o.x, o.y, { reveal: u, color: o.color || INK }); if (b.qual) { const Q = rich(inline(b.qual), s, { color: o.soft || MUTE }); if (o.x + A.w + 22 + Q.w < this.M.X1) draw(g, Q, o.x + A.w + 22, o.y, { reveal: b.cont ? 1 : eo(clamp((t - .2) / .55)), color: o.soft || MUTE }); } }
  pace(g, r, y, d) { const K = this.b.links, L = r.L[0], done = {}; for (const e of this.Sc) { const S = this.S[e.i], N = S && S.knobs; if (!N) continue; for (const a of L.atoms) { const q = K[a.text] && !done[a.text] && N[a.text]; if (!q || !(q.max > q.min)) continue; done[a.text] = 1; const v = clamp(((this.live[e.i] || {})[q.id] ?? q.auto) / Math.max(Math.abs(q.max), Math.abs(q.min))), w = Math.max(46, a.w * 1.5), x = r.x + a.x + a.w / 2 - w / 2, yy = y + L.asc + L.desc + 9; g.save(); g.globalAlpha *= eo(clamp((d - 1.2) / .5)); g.lineCap = 'round'; g.lineWidth = 5; for (const [k, c] of [[1, '#E3E6EB'], [Math.max(.02, v), K[a.text]]]) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w * k, yy); g.strokeStyle = c; g.stroke(); } g.restore(); } } }
  // the follow-along: a faint tint under the symbol or word being said
  glow(g, r, y, t) {
    const mark = (a, x, base, v) => { const b = a.b || [0, -a.size, a.w, a.size * .2], w = r.pen && r.pen.M.has(a) ? clamp((t - r.pen.M.get(a)) / r.pen.D.get(a) * 1.1) : 1; if (w <= 0) return; g.fillStyle = tint('#22D3EE', .26 * v); g.beginPath(); g.roundRect(x + a.x + b[0] - 5, base + a.y + b[1] - 6, (Math.max(12, b[2] - b[0]) + 10) * w, Math.max(10, b[3] - b[1]) + 12, 7); g.fill(); };
    const env = d => (d > 0 && d < .95 ? Math.min(eo(d / .16), 1 - eio(clamp((d - .5) / .45))) : 0);
    if (r.e.k === 'eq') { for (const h of this.hint) if (h.r === r && t > r.e.at + (r.from ? r.long || 1 : .2)) { const v = env(t - h.t + .08) * clamp((t - r.e.at - (r.from ? r.long || 1 : .2)) / .15); if (v > 0) { let yy = y; for (let j = 0; r.L[j] !== h.L; j++) yy += r.lh[j] + 18; mark(h.a, r.x, yy + h.L.asc, v); } } }
    else if (r.said && r.L) for (const s of r.said) for (const q of s.t) { const v = env(t - q + .08); if (v > 0 && t > r.e.at + .5) mark(s.a, r.x, y + (r.head ? r.head.asc + r.head.desc + 14 : 0) + r.size * .95 + r.L.indexOf(s.L) * r.step, v); }
  }
}
