/* Worked steps, spoon-fed: each line of algebra glides down out of the line above and turns into the next,
   with the reason in grey beside it (as the book prints "Divide by 2", "Take square roots").
   items: [{ tex, at, why, color, box }] — `at` is the cue where that step starts. */
import { INK, MUTE, C, clamp, eo, back } from './core.js';
import { math, morph, draw, rich } from './type.js';
import { rrect, stroke } from './draw.js';

export function chain(g, T, items, o = {}) {
  const x = o.x ?? 1110, y = o.y ?? 420, dy = o.dy ?? 118, size = o.size ?? 64, align = o.align || 'left';
  const L = items.map(it => math(it.tex, it.size || size));
  const xs = L.map(l => (align === 'center' ? x - l.w / 2 : align === 'right' ? x - l.w : x));
  const rowY = k => y + (o.rows ? o.rows[k] : k * dy);
  items.forEach((it, k) => {
    const t0 = T.c(it.at);
    if (T.t < t0) return;
    const u = clamp((T.t - t0) / (it.dur ?? 1.0));
    if (k === 0 || it.fresh) draw(g, L[k], xs[k], rowY(k), { reveal: eo(u), color: it.color });
    else if (u < 1) morph(g, L[k - 1], L[k], u, xs[k - 1], rowY(k - 1), xs[k], rowY(k), { color: it.color });
    else draw(g, L[k], xs[k], rowY(k), { color: it.color });
    if (it.why) draw(g, rich(it.why, o.whySize ?? 28, { color: MUTE }), (o.whyX ?? (xs[k] + L[k].w + 40)), rowY(k) - L[k].asc * .3, { reveal: clamp((T.t - t0 - .6) / .6) });
    if (it.box) boxAround(g, xs[k], rowY(k), L[k], clamp((T.t - t0 - (it.dur ?? 1.0) - .1) / .5), it.box === true ? C.blue : it.box);
  });
  return { rowY, L, xs };
}

// a thin rounded box that springs around a result
export function boxAround(g, x, y, L, u, color = C.blue) {
  if (u <= 0) return;
  const pad = 18, s = back(u, 1.4);
  const w = L.w + pad * 2, h = L.asc + L.desc + pad * 1.4;
  const cx = x + L.w / 2, cy = y - L.asc + (L.asc + L.desc) / 2;
  g.save(); g.translate(cx, cy); g.scale(s, s);
  rrect(g, -w / 2, -h / 2, w, h, 14); stroke(g, color, 2.2);
  g.restore();
}
export { math, draw, morph, rich };
