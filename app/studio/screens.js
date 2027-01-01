/* One lesson, any screen. A phone gets less on each board and everything bigger; a desktop gets more at once.
   The lesson is written once: crowded boards are cut here, at a sentence, and the board is drawn zoomed (see Board.z).
   Chosen by the device, or by a line in the lesson: "screen phone", "less on screen", "more on screen". */
export const SCREEN = { now: 'tablet' };
// how tall the board is when it is 1920 wide: 1080 for a wide film, 1440 for the shape of an iPad
export const STAGE = { H: 1080 };
export const SIZES = { phone: { z: 1.36, cost: 2.75, says: 7 }, tablet: { z: .92, cost: 10, says: 12 }, upright: { z: 1, cost: 9, says: 12 }, desktop: { z: .8, cost: 13, says: 14 } };
const WORDS = { phone: 'phone', mobile: 'phone', small: 'phone', less: 'phone', tablet: 'tablet', ipad: 'tablet', normal: 'tablet', laptop: 'tablet', desktop: 'desktop', pc: 'desktop', monitor: 'desktop', tv: 'tablet', large: 'desktop', big: 'desktop', more: 'desktop' };
export const screenOf = w => WORDS[String(w || '').toLowerCase().trim()] || null;
// a line that chooses the screen, or null
export const screenLine = l => { const m = /^(?:screen|display|device)\s*:?\s+([a-z]+)$/i.exec(l) || /^(less|more)\s+on\s+(?:the\s+)?(?:screen|board)$/i.exec(l); return m ? screenOf(m[1]) : null; };
// the device in hand, and how wide the board is on it: a small touch screen is a phone, a wide stage is a desktop
export const deviceScreen = (stage = innerWidth, touch = matchMedia('(pointer:coarse)').matches) => (Math.min(innerWidth, innerHeight) < 560 && touch || innerWidth < 620 ? 'phone' : !touch && stage >= 1300 ? 'desktop' : stage < 800 ? 'upright' : 'tablet');

export const cost = e => (e.k === 'mat' ? 1.9 : e.k === 'big' || e.k === 'def' ? 1.6 : /\\frac|\/|\\int|\\sum|\\lim/.test(e.raw) ? 1.35 : 1);
const last = e => Math.max(e.s, ...(e.beats || []).map(q => q.s));
// a board for a small screen: a picture, then its words; never more than two or three lines together
export function small(b, S = SIZES.phone) {
  // a picture that keeps changing beside several lines: show it once at the start, then the lines, then the finished picture with the last line
  b = { ...b, els: b.els.flatMap(e => { const L = last(e); if (!e.scene || L <= e.s || b.els.reduce((s, q) => s + (!q.scene && q.s >= e.s && q.s <= L ? cost(q) : 0), 0) < 2.2) return [e]; return [{ ...e, beats: e.beats.filter(q => q.s <= e.s).map(q => ({ ...q })) }, { ...e, s: L, early: true, beats: e.beats.map(q => ({ ...q, s: L })) }]; }) };
  const n = Math.max(1, b.says.length), at = Array.from({ length: n }, () => []); for (const e of b.els) at[Math.min(n - 1, e.s)].push(e);
  const out = []; let cur = null, base = 0, until = -1, tot = 0; const fresh = i => { cur = { ...b, says: [], els: [], cont: out.length > 0 || b.cont }; delete cur.grp; base = i; tot = 0; out.push(cur); }; fresh(0);
  const put = (e, i) => { const s = Math.max(0, i - base); cur.els.push(Object.assign(e, { s, beats: e.beats && e.beats.map(q => Object.assign(q, { s: Math.max(s, q.s - base) })) })); if (!e.scene) tot += cost(e); };
  for (let i = 0; i < n; i++) {
    const G = at[i], T = G.filter(e => !e.scene), P = G.filter(e => e.scene), add = T.reduce((s, e) => s + cost(e), 0), pic = cur.els.some(e => e.scene), free = i > until;
    if (free && cur.els.length && (P.length || T.length && pic || add && tot + add > S.cost + .1 || cur.says.length >= S.says)) { const was = cur.els.filter(e => !e.scene).pop(); fresh(i); if (was && was.k === 'eq' && !P.length && T[0] && T[0].k === 'eq') { cur.els.push({ ...was, s: 0, early: true, why: '', box: false, carry: true }); tot = cost(was); } }
    if (b.says[i]) cur.says.push(b.says[i]);
    for (const e of P) until = Math.max(until, last(e));
    for (const [j, e] of G.entries()) {   // one sentence with a heap of lines: cut between lines, the later ones follow in silence
      if (!e.scene && !pic && !P.length && j && tot + cost(e) > S.cost + 1.4 && G.length - j > 1 && i === n - 1) { fresh(i + 1); }
      put(e, i);
    }
  }
  return out.filter(q => q.says.length || q.els.length);
}
export function fitTo(boards, name) { const S = SIZES[name] || SIZES.tablet; const L = name === 'phone' ? boards.flatMap(b => small(b, S)) : boards; for (const b of L) b.z = S.z; return L; }
