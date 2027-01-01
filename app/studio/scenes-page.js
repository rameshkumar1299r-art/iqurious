/* The book page as the stage: "page 42" with the page's text on + lines, then what to do on it, also on + lines. See FORMATPAGE.md. */
import { scene, P } from './kit.js'; import { HOOK } from './lib/type.js'; import { BOOK } from './lib/fonts.js'; import { typeset, isAct, pageText } from './pageset.js'; import { planPage, stagePage } from './pagestage.js';
/* pages already known: written by the teacher earlier in the lesson, or real ones handed over by the reader (see pagepdf.js) */
export const PAGES = { all: new Map(), last: null, text: n => { const p = PAGES.all.get(String(n)); return p ? pageText(p.P || made(p)) : ''; }, real(n, P) { const r = { n, P, real: true }; PAGES.all.set(String(n), r); PAGES.last = r; return r; } };
const made = r => { if (r.real) return r.P; if (!r.P || r.P.made !== BOOK.ready) r.P = typeset(r.items, { n: r.n, size: r.size }); return r.P; };
scene('page', {
  span: 9, wide: true, fills: true, free: true, as: ['bookpage', 'textbook', 'textbookpage', 'openbook', 'pdfpage', 'pagewalk'], words: ['the book page', 'on this page', 'the page says', 'read the page', 'walk the page', 'textbook page'],
  sig: 'page 42      (the real page, or one you write: + title, + text, + Definition: .., + table x^2 at 2, 2.9 and 4, 3.1, + $eq$, ___ a blank; then + read ".." / circle ".." / underline ".." / highlight ".." / note "..": .. / fill 9 / zoom ".." / lift table / limit 3 / settle / walk / key 3: .. / skip 4: ..)',
  read(raw, beats = []) {
    const n = (/\d+/.exec(raw) || [null])[0], items = [], acts = []; for (const b of beats) (isAct(b.raw) ? acts : items).push(b); const rest = raw.replace(/^\s*\d+\s*:?\s*/, '').replace(/\b(letter|a4)\b/i, '').trim(); let r;
    if (items.length) { r = { n, items: [...(rest ? ['title ' + rest] : []), ...items.map(b => b.raw)], size: /\bletter\b/i.test(raw) ? 'letter' : 'a4' }; const was = n && PAGES.all.get(n); if (was && was.real) r = was; else { if (n) PAGES.all.set(n, r); PAGES.last = r; } } else r = (n && PAGES.all.get(n)) || (!n && PAGES.last) || null;
    return { r, acts, n, rest };
  },
  draw(g, E) {
    const s = E.st, L = E.lines, r = s.r || s.own || (s.own = { n: null, items: [...(s.rest ? ['title ' + s.rest] : []), ...L.map(l => l.text)] }), pg = made(r), acts = E.e.beats.filter(b => isAct(b.raw)), key = BOOK.ready + '|' + L.length + '|' + E.end; if (E.S.key !== key || E.S.P !== pg) { E.S.key = key; E.S.P = pg; E.S.PL = planPage(pg, acts, L, { at: E.at, end: E.end }); }
    const was = [HOOK.in, HOOK.mute], F = E.full; HOOK.in = HOOK.mute = true; g.save(); try { stagePage(g, E.S.PL, E.T, F || { ...E.R, desk: false }); } finally { g.restore(); [HOOK.in, HOOK.mute] = was; }
  }
}); void P;
