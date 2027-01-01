/* Reflections, spoon-fed. Every reflection in the chapter is shown the same way:
     1 the mirror line draws on and is named      2 the rule is written: (x, y) → (x, −y), the change in orange
     3 one point walks straight across the mirror: a right angle at the mirror, equal distances on both sides
     4 more points follow                          5 the whole shape folds over the mirror like a page
   Mirrors: 'x' (the x-axis), 'y' (the y-axis), 'yx' (the line y = x), 'o' (the origin: x-axis, then y-axis).
   P is any plane with X(x), Y(y) (a Circle or a Graph). */
import { C, INK, MUTE, GREY, clamp, lerp, eo, eio, eo5 } from './core.js';
import { line, knob, ping, guide, dot } from './draw.js';
import { math, draw, rich } from './type.js';

export const image = (kind, [x, y]) => kind === 'x' ? [x, -y] : kind === 'y' ? [-x, y] : kind === 'yx' ? [y, x] : [-x, -y];
export const RULE = {
  x: '(x, y) \\to (x, \\c{orange}{-y})',
  y: '(x, y) \\to (\\c{orange}{-x}, y)',
  yx: '(\\c{orange}{x}, \\c{blue}{y}) \\to (\\c{blue}{y}, \\c{orange}{x})',
  o: '(x, y) \\to (\\c{orange}{-x}, \\c{orange}{-y})',
};
export const NAME = { x: 'Mirror: the {orange:x-axis}', y: 'Mirror: the {orange:y-axis}', yx: 'Mirror: the line {orange:y = x}', o: 'Through the {orange:origin}' };
const SAYS = { x: 'x stays, y changes sign', y: 'y stays, x changes sign', yx: 'x and y swap places', o: 'both change sign' };

// the mirror line in screen space: a point on it, its direction, its normal
function frame(P, kind) {
  const O = [P.X(0), P.Y(0)];
  if (kind === 'x' || kind === 'o') return { m: O, d: [1, 0], n: [0, 1] };
  if (kind === 'y') return { m: O, d: [0, 1], n: [1, 0] };
  const a = [P.X(1) - P.X(0), P.Y(1) - P.Y(0)], L = Math.hypot(a[0], a[1]);
  const d = [a[0] / L, a[1] / L];
  return { m: O, d, n: [-d[1], d[0]] };
}

export function mirror(g, P, kind, u, o = {}) {
  if (u <= 0) return;
  const ext = o.ext ?? 1.45;
  const draw1 = k => {
    const f = frame(P, k);
    let a, b;
    if (P.x0 !== undefined && P.y0 !== undefined) {
      // a Graph: the mirror spans the graph's own extent
      if (k === 'x') { a = [P.X(P.x0), P.Y(0)]; b = [P.X(P.x1), P.Y(0)]; }
      else if (k === 'y') { a = [P.X(0), P.Y(P.y0)]; b = [P.X(0), P.Y(P.y1)]; }
      else { const lo = Math.max(P.x0, P.y0), hi = Math.min(P.x1, P.y1); a = [P.X(lo), P.Y(lo)]; b = [P.X(hi), P.Y(hi)]; }
      const e = eo(u), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      line(g, m[0], m[1], lerp(m[0], a[0], e), lerp(m[1], a[1], e), o.color || INK, o.w ?? 2.2, { dash: [10, 8] });
      line(g, m[0], m[1], lerp(m[0], b[0], e), lerp(m[1], b[1], e), o.color || INK, o.w ?? 2.2, { dash: [10, 8] });
      return b;
    }
    const r = ext * Math.abs(P.X(1) - P.X(0)) * (k === 'yx' ? Math.SQRT2 : 1);
    a = [f.m[0] - f.d[0] * r, f.m[1] - f.d[1] * r]; b = [f.m[0] + f.d[0] * r, f.m[1] + f.d[1] * r];
    // draw from the middle outward
    const e = eo(u);
    line(g, f.m[0], f.m[1], lerp(f.m[0], a[0], e), lerp(f.m[1], a[1], e), o.color || INK, o.w ?? 2.2, { dash: [10, 8] });
    line(g, f.m[0], f.m[1], lerp(f.m[0], b[0], e), lerp(f.m[1], b[1], e), o.color || INK, o.w ?? 2.2, { dash: [10, 8] });
    return b;
  };
  if (kind === 'o') { draw1('x'); draw1('y'); dot(g, P.X(0), P.Y(0), 6 * eo(u), C.orange); }
  else {
    const b = draw1(kind);
    if (o.label !== false && u > .5) draw(g, rich(o.labelText || (kind === 'yx' ? '$y = x$' : kind === 'x' ? '$x$-axis' : '$y$-axis'), 26, { color: MUTE }), b[0] + (kind === 'y' ? 14 : 8), b[1] + (kind === 'y' ? 6 : -10), { reveal: clamp((u - .5) * 2) });
  }
}

// the rule card: a name, the rule, and the plain words
export function rule(g, kind, x, y, u, o = {}) {
  if (u <= 0) return;
  const size = o.size ?? 40;
  draw(g, rich(o.name || NAME[kind], size * .8, { weight: 500 }), x, y, { reveal: clamp(u * 2) });
  draw(g, math(o.tex || RULE[kind], size * 1.45), x, y + size * 1.7, { reveal: clamp(u * 1.6 - .3) });
  if (o.words !== false) draw(g, rich(o.say || SAYS[kind], size * .7, { color: MUTE }), x, y + size * 2.95, { reveal: clamp(u * 1.6 - .6) });
}

/* one point crossing the mirror. p in maths coordinates; u in [0,1]. Returns the point's current screen position. */
export function walk(g, P, kind, p, u, o = {}) {
  const q = image(kind === 'o' ? 'x' : kind, p);
  const A = [P.X(p[0]), P.Y(p[1])];
  if (kind === 'o') return walkTwice(g, P, p, u, o);
  const B = [P.X(q[0]), P.Y(q[1])];
  const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const e = eio(clamp(u));
  if (u > 0) {
    // the straight path across, drawn ahead of the point
    guide(g, A[0], A[1], B[0], B[1], o.guide || GREY, 1.8, clamp(u * 1.5));
    // right angle where the path meets the mirror
    const f = frame(P, kind), s = 13, k = clamp((u - .25) * 3);
    if (k > 0 && Math.hypot(A[0] - B[0], A[1] - B[1]) > 30) {
      const dir = [B[0] - A[0], B[1] - A[1]], L = Math.hypot(dir[0], dir[1]), nd = [dir[0] / L, dir[1] / L];
      const c1 = [M[0] - nd[0] * s, M[1] - nd[1] * s], c2 = [c1[0] + f.d[0] * s, c1[1] + f.d[1] * s], c3 = [M[0] + f.d[0] * s, M[1] + f.d[1] * s];
      g.save(); g.globalAlpha *= k; line(g, c1[0], c1[1], c2[0], c2[1], INK, 1.6); line(g, c2[0], c2[1], c3[0], c3[1], INK, 1.6); g.restore();
      // equal distances: the same double tick on both halves
      const tk = clamp((u - .55) * 3);
      if (tk > 0) for (const t of [.25, .75]) {
        const cx = lerp(A[0], B[0], t), cy = lerp(A[1], B[1], t);
        for (const off of [-4, 4]) { const ox = cx + nd[0] * off, oy = cy + nd[1] * off; line(g, ox - f.d[0] * 9 * tk, oy - f.d[1] * 9 * tk, ox + f.d[0] * 9 * tk, oy + f.d[1] * 9 * tk, C.orange, 2); }
      }
    }
  }
  // a ghost stays where the point started
  if (o.ghost !== false && u > 0) knob(g, A[0], A[1], o.r ?? 9, '#fff', { ringColor: GREY });
  const x = lerp(A[0], B[0], e), y = lerp(A[1], B[1], e);
  knob(g, x, y, o.r ?? 9, o.color || C.blue);
  if (u >= 1) ping(g, B[0], B[1], clamp((u - 1) * 2), o.color || C.blue);
  return [x, y];
}
function walkTwice(g, P, p, u, o) {
  // through the origin = across the x-axis, then across the y-axis
  const a = clamp(u * 2), b = clamp(u * 2 - 1);
  if (b <= 0) return walk(g, P, 'x', p, a, o);
  const q = image('x', p);
  const A = [P.X(p[0]), P.Y(p[1])];
  knob(g, A[0], A[1], o.r ?? 9, '#fff', { ringColor: GREY });
  return walk(g, P, 'y', q, b, { ...o, ghost: true });
}

/* fold a drawing over the mirror: k = 0 the drawing as it is, k = 1 its mirror image (k = .5 flat on the mirror) */
export function fold(g, P, kind, k, paint) {
  if (kind === 'o') { const a = clamp(k * 2), b = clamp(k * 2 - 1); return fold(g, P, 'y', b, gg => fold(gg, P, 'x', a, paint)); }
  const f = frame(P, kind), s = 1 - 2 * eio(clamp(k)), n = f.n;
  const m11 = 1 + (s - 1) * n[0] * n[0], m12 = (s - 1) * n[0] * n[1], m22 = 1 + (s - 1) * n[1] * n[1];
  g.save();
  g.translate(f.m[0], f.m[1]); g.transform(m11, m12, m12, m22, 0, 0); g.translate(-f.m[0], -f.m[1]);
  paint(g);
  g.restore();
}

/* the whole sequence from a cue. o: { P, kind, at, pts: [[x,y],…], shape(g) (optional), ruleAt: [x,y], keep (leave the image), speed } */
export function reflection(g, T, o) {
  const sp = o.speed ?? 1, t0 = T.c(o.at);
  const s = x => clamp((T.t - t0 - x[0] / sp) / (x[1] / sp));
  const uMirror = s([0, .7]), uRule = s([.5, 1.2]), uWalk = s([1.4, 1.8]), uMore = s([3.0, 1.4]), uFold = s([4.2, 1.3]);
  mirror(g, o.P, o.kind, uMirror, o.mirror || {});
  if (o.ruleAt) rule(g, o.kind, o.ruleAt[0], o.ruleAt[1], uRule, o.rule || {});
  if (o.shape) {
    if (uFold > 0) { g.save(); g.globalAlpha *= .28; o.shape(g); g.restore(); fold(g, o.P, o.kind, uFold, o.shape); }
    else o.shape(g);
  }
  const pts = o.pts || [];
  if (pts.length) walk(g, o.P, o.kind, pts[0], uWalk, o.walk || {});
  pts.slice(1).forEach((p, i) => walk(g, o.P, o.kind, p, clamp(uMore * 1.4 - i * .25), { ...(o.walk || {}), ghost: o.ghosts ?? true }));
  return { uMirror, uRule, uWalk, uMore, uFold, done: T.t >= t0 + 5.5 / sp };
}
export const REFLECT_TIME = 5.5;   // seconds the full sequence takes at speed 1
