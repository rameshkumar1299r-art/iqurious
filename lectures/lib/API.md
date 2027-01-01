# Lecture library — how to write a block

**Read `BRIEF.md` first: where the two differ, BRIEF.md wins.** Boards live in `<book>-ch<N>/blocks/` and import the engine as `../../lib/…`.

A block is one file in `blocks/`, e.g. `demo-ch1/blocks/1.1-01-odd-squares.js` (read it first).
Frame: 1920 × 1080, white paper. Everything is drawn with canvas 2D from **time only** (no state between frames, no `Math.random`): the same frame must come out in the live player and in the encoder.

```js
import { TAU, PI, INK, MUTE, GREY, FAINT, C, clamp, lerp, eo, eo5, eio, ease, back, spring, hash1, noise2 } from '../../lib/core.js';
import { Circle, Graph, piLabel } from '../../lib/plane.js';
import { line, arrow, arc, dot, knob, ping, guide, polyline, brace, head } from '../../lib/draw.js';
import { math, rich, draw, morph, groupBox, text, note } from '../../lib/type.js';
import { lyrics, statement, cam } from '../../lib/stage.js';
import { flow, ambient, grainsOf } from '../../lib/dust.js';
import { reflection, mirror, rule, walk, fold, image } from '../../lib/reflect.js';

export default {
  sec: '5.1', title: 'The Unit Circle',      // section label shown top-left (same for every block of a section)
  name: 'Terminal points',                    // this block's name in the player list and chapters
  lines: [                                    // narration, one sentence (or two short ones) per line
    'Suppose t is a real number. [[line]] Stand the number line up at the point one, zero.',
    { say: 'If t is positive, [[ccw]] wrap it counterclockwise.', gap: 0.6 },   // gap = pause after; wait = pause before
  ],
  sfx: [['line', 'swish'], ['ccw+1.2', 'pop', 0.8]],   // effects only on motion moments (see Sound)
  draw(g, T) { /* T.t = seconds since the block started */ },
};
```

## Timing (`T`)
Narration is voiced line by line; `[[name]]` marks the word where something should happen. Cue specs: `'name'`, `'name+0.5'`, `'L3'` (line 3 starts), `'L3e'` (line 3 ends), `'end'`, `'end-1'`, or a number of seconds.
- `T.p(spec, dur=0.8, ease=eo)` eased 0→1 progress starting at the cue. The workhorse.
- `T.lin(spec, dur)` linear progress · `T.pp(a, b, ease)` progress between two cues · `T.on(spec)` boolean · `T.since(spec)` seconds since · `T.seq(spec, n, dur, stagger)` n staggered progresses · `T.c(spec)` the time itself.
Before the voice exists, times are estimated (≈ 2.75 words/s), so always key motion to cues, never to fixed seconds.

## Look
- Paper white, ink `INK` (#1D1D1F), greys `MUTE`, `GREY`, `FAINT`. Colour is rare and means one thing: `C.blue` = the thing you follow (the point P, the current value), `C.orange` = change (distance travelled t, the part of a rule that changes), `C.green` = accumulation (sums, areas), `C.red` unused. Poppy colour only on small things: a point, a key word, one highlighted segment.
- Lines thin and clean: axes 1.6 `GREY`, circle 2.4–2.6 `INK`, highlighted segments 4–5.
- Dots only where they mean something: counting, density, halos on curves (`Circle.stipple`, `Graph.stipple`), flows along paths. Not as an exit or a decoration.
- **No fades** for text or drawings. Things enter by drawing on (`u` progress), writing on (`reveal`), rising through a mask (`lyrics`), popping in (`knob` with `scale: back(...)`), or gathering from dust; they leave as dust or by morphing into the next thing.
- Type: words in Geist (`rich`, `lyrics`, `text`), mathematics in Instrument Serif (`math`). Words 28–36 px, equations 40–60 px, labels and reasons 24–28 px; nothing under 24 px.
- Layout: one board per topic, in zones (see BRIEF.md). Everything stays on the page.
- Section label (top-left) and wordmark (bottom-right) are drawn for you. Keep y in 140…1000 for content.

## Mathematics and words (`type.js`)
- `math(tex, size)` → layout; `draw(g, L, x, y, { reveal, align:'left'|'center'|'right', valign:'mid', color, groups, scale })`. `reveal` 0→1 writes it on left to right.
  TeX subset: `\frac{a}{b}` `\sqrt{x}` `x^2` `x_1` `\bar{t}` `\pi` `\theta` `\sin` … `\cot` `\pm` `\cdot` `\le` `\ge` `\approx` `\ne` `\to` `\infty` `\left( … \right)` `\text{words}` `\,` `\quad` `\c{blue}{…}` (colour) `\g{name}{…}` (named group).
  Calculus, display style: `\int_0^1` `\iint_D` `\iiint` `\oint_C` (tall sign, limits at its upper/lower right), `\sum_{n=1}^{\infty}` `\prod` `\lim_{x\to a}` `\max` `\min` `\sup` `\inf` (limits centred under/over), `\exp \det \sinh \cosh \tanh`, `\partial` `\nabla` `f'(x)` `f''(x)` (′ also typed), `\mathbf{F}` `\mathbb{R}`, `\hat{x}` `\dot{x}` `\ddot{x}` `\vec{v}` `\tilde{x}` `\overline{z}`, `\Rightarrow \Leftarrow \iff \leftarrow \mapsto \leq \geq \neq \mp \div \cdots \in \notin \subset \subseteq \cup \cap \emptyset \forall \exists`, all Greek (`\varepsilon`, `\Omega` …), `\left. F(x) \right|_a^b` and `\Big|_a^b` `\bigg]_a^b` (evaluation bars; also `\big( \Big[ \bigg\{`), `\left\{ \left[ \left\lvert \langle`, `\sqrt[3]{x}`, `\dfrac` `\tfrac`, `\begin{cases} x & \text{if } x \ge 0 \\ -x & \text{if } x < 0 \end{cases}`; `\displaystyle` `\limits` are ignored.
- Groups: `draw(g, L, x, y, { groups: { a: { color: 'blue' }, b: { reveal: k }, c: { hide: true } } })`; `groupBox(L, 'a')` gives its box (layout coordinates, add x, y) for pointing arrows or braces at a term.
- `morph(g, A, B, u, ax, ay, bx, by)` turns equation A into B: shared symbols glide, others write off/on. Use it for every algebra step ("equations that transform").
- `rich('The {blue:unit circle} has radius $1$.', 42)` words with inline maths and coloured phrases; `lyrics(g, T, [{ at: 'cue', text: '…' }, …], { x, y, size, w })` — key sentences that rise in at their cues; the newest is ink, older ones turn grey. Use for definitions and rules (short, book wording).
- `statement(g, text, x, y, u, { size })` one big sentence, centred, word by word.

## Worked steps (`steps.js`) — use for every derivation
`chain(g, T, [{ at: 'cue', tex: '…', why: 'divide by 2', box: true, fresh: false }, …], { x, y, dy, size })`: each step glides down out of the step above and turns into the next; `why` is the book-style grey reason beside it; `box: true` springs a blue box round a result; `fresh: true` writes a step on instead of morphing. Roman text inside maths: `\mathrm{IV}`.

## Drawing (`draw.js`)
`line(g, x1, y1, x2, y2, color, w, { u, dash })` · `arrow(...)` · `arc(g, cx, cy, r, a0, a1, color, w, { u, head })` (maths angles, counter-clockwise) · `dot` · `knob(g, x, y, r, fill, { scale })` (a point with ink ring) · `ping(g, x, y, u)` (a ring that grows: "here") · `guide` (dashed grey) · `polyline(g, pts, color, w, { u, head })` · `brace(g, x1, y1, x2, y2, depth, color, w, u)`.

## Columns and matrices (`matrix.js`) — every bracketed vector or matrix
Measured inside `draw`; sizes `SIZE = { main: 48, body: 36, label: 30 }`. Brackets grow from the middle, then columns write on left to right.
- `mat(g, x, y, rows, o)` → box `{ x, y, w, h, top, bot, cell(i, j), colX, rowY }`; `rows` are arrays of TeX; (x, y) = left edge, vertical centre. `o`: `size` (px or 'main'/'body'), `color`, `cols: [c…]` (per column), `colors: [[…]]` (per entry), `u` or `T` + `at: 'cue'` (+ `dur`), `align: 'left'|'center'|'right'`, `hl: { row | col | entry: [i, j], u | at, dur, color }` (or a list): a tinted box that opens from its centre.
- `col(g, x, y, entries, o)`: one column (`colors` is a flat list). `matSize(rows, size)` gives `{ w, h }` before drawing.
- `row(g, x, y, items, o)`: a line of pieces, left to right: `{ m: tex }` maths, `{ t: words }` (rich), `{ v: [entries] }` column, `{ M: rows }` matrix; each with `color`, `cols`, `colors`, `hl`, and `u` or `at`/`dur`. `o`: `size` (48), `gap`, `T`, `u`, `dur`. Returns left edges `xs` (last = end), `xs.boxes`. `rowWidth(items, o)` measures first.
- `band(g, x0, x1, y, u, color = HL, h = 46)`: a tinted strip across a row of entries.
```js
import { row, mat } from '../../lib/matrix.js';
row(g, 96, 400, [{ m: 'c' }, { v: ['1', '2'], color: PAL.blue }, { m: '+\\,d' }, { v: ['3', '1'], color: PAL.green },
  { m: '=', at: 'eq' }, { v: ['c+3d', '2c+d'], at: 'eq', hl: { row: 0, at: 'top' } }], { T, u: T.p(0, 1), size: 48 });
mat(g, 96, 640, [['1', '3'], ['2', '1']], { T, at: 'A', cols: [PAL.blue, PAL.green], hl: { col: 1, at: 'second' } });
```

## Planes (`plane.js`)
- `const uc = new Circle({ cx, cy, R })`: `uc.X(x)`, `uc.Y(y)`, `uc.P(t)` (screen point of angle t), `uc.axes(g, { u, ticks })`, `uc.circle(g, { u, w })`, `uc.stipple(g, T.t, { n, alpha })`, `uc.arcT(g, t0, t1, { u, color, off, w })` (distance along the circle, orange), `uc.point(g, t, { scale })`, `uc.proj(g, t, { u, x: 'orange', y: 'blue' })`, `uc.radius`, `uc.label(g, t, tex, { reveal })`, `uc.ticks(g, [t…])`, `uc.quadrants(g, { reveal })`.
- `const G = new Graph({ ox, oy, sx, sy, x0, x1, y0, y1 })`: `G.X`, `G.Y`, `G.axes(g, { u, xl: 't' })`, `G.piTicks(g, [[1,2],[1,1],[3,2],[2,1]], { reveal })` (multiples of π: [k, d] = kπ/d), `G.yTicks(g, [1, -1], { reveal })`, `G.plot(g, f, a, b, { u, color, w, dash })`, `G.stipple(g, f, a, b, T.t, { u })`, `G.pts(f, a, b)`. `piLabel(k, d)` gives the TeX for kπ/d.

## 3D (`space.js`) — vectors, planes, column and null spaces, transformations in R3
World coordinates are `[x, y, z]`, z up. Colour names here are the book palette `PAL`: `blue` #0B3D91, `green` #15803D, `violet` #7C3AED, `coral` #C96F4F, `cyan` (hex also works). In `math`/`rich` pass `PAL.blue` etc. (there `'blue'` means `C.blue`).
- Camera, built inside `draw`: `const S = new Space({ cx, cy, scale, yaw: 35, pitch: 22, persp: 22 }).view(T, [{ at: 'cue', dur: 4, yaw: 65, pitch, scale, cx, cy, target, persp }], { sway: 4, period: 22 })`. Degrees; `scale` px per unit; `persp` eye distance (0 = orthographic); keys ease one after another; `sway` is a slow side-to-side turn. `S.P(p)` screen point, `S.depth(p)`.
- Ground: `S.floor(g, { n: 3, u, M })`, `S.mesh(g, U, W, { s, t, from, M, color, u })` (grid on any plane), `S.axes(g, { len: 3.4 | [x,y,z], neg, labels, u })`.
- Lines: `S.seg(g, a, b, color, w, { u, dash })`, `S.line(g, p, dir, { t: [t0, t1], color, dash, label, u })`, `S.drop(g, p, { axes: true, to, u })` dashed, `S.rightAngle(g, at, a, b, { size, u })`.
- `S.vec(g, v, { from, color, w: 5, label, u, mid, side, angle, dx, dy, size })`, `S.point(g, p, { color, label, u, angle })`, `S.label(g, p, tex, { color, angle, u })`.
- Faces are built as lists, then painted together, depth-sorted (crossing faces are split): `S.faces(g, …lists)` with `S.patch(U, W, { from, s, t, M, color, alpha, u })` (parallelogram; U sweeps along W), `S.span(U, W, { size, from, u })` (plane of two vectors), `S.plane(n, d, { size, near, u })` (n·x = d), `S.box(a, b, c, { from, M, u })` (parallelepiped), `S.cube(M, { u })`.
- Matrices are rows: `apply(M, v)`, `lerpM(I3, A, u)` (every point moves straight; pass `M` to floor, mesh, patch, box). `V.add/sub/mul/dot/cross/len/unit/lerp/comb`.
- Order: floor, axes, `faces`, lines, vectors, points, then **`S.labels(g)` last** (without it no label appears). Faces never hide later lines.
- Labels sit past the tip with a paper halo, push apart from each other, then step off any drawn segment, axis, arrow or face edge that crosses them (up to 48 px). Still check stills; steer with `angle` (screen degrees, 0 right, 90 up), `gap` or `dx`/`dy`. Do not label a point and a vector that ends on it.
```js
import { Space, PAL, V } from '../../lib/space.js';
draw(g, T) {
  const a = [2, .5, 0], b = [.5, 2, 1];
  const S = new Space({ cx: 1300, cy: 580, scale: 120 }).view(T, [{ at: 'turn', dur: 5, yaw: 65 }]);
  S.floor(g, { u: T.p(0, 1) }); S.axes(g, { u: T.p(.2, 1) });
  S.faces(g, S.span(a, b, { u: T.p('span', 1.2), color: 'violet' }));
  S.vec(g, a, { color: 'blue', label: 'a', u: T.p('a') });
  S.vec(g, b, { color: 'green', label: 'b', u: T.p('b') });
  S.vec(g, V.add(a, b), { color: 'violet', label: 'a+b', u: T.p('sum') });
  S.labels(g);
}
```

## Dust (`dust.js`)
- `flow(g, pts, T.t, { n, speed, color, u })` grains streaming along a screen path (e.g. carrying a height across to a graph).
- `ambient(g, T.t, { n, alpha, x, y, w, h })` sparse drifting dust for empty moments.
- `grainsOf(key, w, h, paint, { ox, oy, dur, life, front })` rasterise a drawing once (key must be unique and stable); then `.out(g, seconds)` breaks it into dust, `.in(g, seconds)` gathers dust into it (complete after `.total` seconds). Use for elements that leave or arrive mid-block.
- The cut between blocks is automatic: a plain 0.35 s crossfade (`lib/cut.js`). So the base drawing (axes, circle, graph, box) starts at t ≈ 0, keyed to seconds, and the block ends on a full frame.

## Reflections, spoon-fed (`reflect.js`)
Every reflection uses this, in this order: mirror line → rule card → one point walks across (right angle at the mirror, equal-distance ticks) → more points → the shape folds over.
`reflection(g, T, { P: uc, kind: 'x' | 'y' | 'yx' | 'o', at: 'cue', pts: [[x, y], …], shape: g => {…}, ruleAt: [x, y], speed })` runs the whole thing (≈ 5.5 s at speed 1). Pieces: `mirror(g, P, kind, u)`, `rule(g, kind, x, y, u)`, `walk(g, P, kind, [x, y], u)`, `fold(g, P, kind, k, paint)`, `image(kind, [x, y])`. Say each step in the narration too ("The mirror is the x-axis. x stays the same. y changes sign.").

## Boards (`board.js`)
`past(T, 'cue')` a colour: ink until the cue, grey after it, for finished work that stays on the board. `focus(g, T, keys)` … `g.restore()` a camera on the board: rarely.

## Camera (`stage.js`)
`cam(g, { zoom, fx, fy, tx, ty })` … draw … `g.restore()`: zoom about (fx, fy) and place it at (tx, ty). Ease zoom with `eio`. Use it to go close for small details (a triangle, a table cell), then back.

## Sound (`sfx`)
Effects: `snap` (automatic at block start), `gather`, `pop` (a point appears), `tick` (a mark or a small stamp), `swish` (slide, morph, camera move), `glide` (a big drawing forms), `chime` (an answer, a key result), `stamp` (a boxed result lands), `rise` (before a reveal). Effects under speech are lowered automatically; keep them for motion moments, 3–8 per block, gain 0.4–1.

## Checking a block
- `node tools/still.mjs --ch mybook-ch1 14 --sheet 9` → a 3×3 contact sheet across the block; `node tools/still.mjs --ch mybook-ch1 14 --sheet cues` → one frame after each cue; `node tools/still.mjs --ch mybook-ch1 14 eq+1 end-0.1` → full-size frames. Open the PNG it prints with the Read tool and look.
- The player: `http://127.0.0.1:4500/?ch=mybook-ch1&b=14` (block 14) with the server running (`node tools/serve.mjs`).
