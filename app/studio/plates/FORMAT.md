# How to write a plate

A plate is one labelled picture written as text. The engine shades it, moves it, fits it to the board and places the labels. You give shapes and what the labels point at. See `model.js` for five finished ones.

The sheet is 160 wide, 90 high; 0 0 is top left. Fill it. Later lines are drawn on top.

    @ Title | other name, another name        (names people really say; the title is 1-4 words)
    about one short line: what it shows       (no full stop, 12 words at most)
    words word, two words, ...                (4-8 terms a book uses near this picture)

Shapes: `kind colour extras: numbers`

    ball c: x y r              shaded sphere            circle c: x y r        flat disc with outline
    ellipse c: x y rx ry turn  box c: x y w h round     (x y = top-left)
    blob c: x y, x y, ...      smooth closed organic shape through the points (3 or more, go round in order)
    poly c: x y, x y, ...      straight-sided closed shape
    tube c w4: x y, x y, ...   shaded pipe, vessel, limb, rope    curve c w1: ...   smooth line    line c: ...  straight line
    arrow c: x y, x y          straight arrow           bend c: x y, x y, x y  curved arrow
    flow c: x y, x y, ...      dots moving along the path (blood, air, current, light)
    dots c: x y r count size ry      drifting specks in a disc (ry = other radius)
    wave c: x1 y1 x2 y2 height cycles     moving wave (say `rooted` for a tail or a rope held at its start; w3 or more gives it a body)    spring c: x1 y1 x2 y2 radius turns    helix c: x1 y1 x2 y2 radius turns
    gear c: x y r teeth        cylinder c: x y w h      cone c: x y w h       cube c: x y w h depth
    wedge c: x y r from to inner    arc c: x y r from to     (degrees, 0 = right, 90 = DOWN)
    star c: x y r points       grid c: x y w h columns rows   hatch c: x y w h gap
    flame: x y s   cloud: x y s   drop c: x y s   bolt c: x y s   glow c: x y r   rays c: x y inner outer count
    icon name: x y size        ready drawings (tree, house, sun, book, person things: see things.js)
    svg colour: M.. C.. A.. Z  any SVG path, when the outline needs real control (closed = filled)
    text c "words": x y size   words that belong INSIDE a shape; size 4 is normal, 3.4 the least
    size c "40 m": x1 y1 x2 y2 a measured length

Colours: blue green violet coral cyan gold red teal orange yellow pink rose brown grey black white cream / skin bone blood vein flesh muscle fat nerve / wood bark leaf grass soil sand stone rock brick concrete / steel iron brass copper silver glass / water sea sky ice snow fire lava night / plasma cell, or #hex. `light` `pale` `dark` change them.

Extras: w2 (thickness) thin thick, flat (no outline), open (outline only), clear (see-through), dash, both (arrow both ends).
Motion: spin30 (degrees a second) sway5 bob1 slide3 pulse4 beat6 drift1 blink; `@80,45` sets the pivot. `fast` `slow` for flow.
Copies: `x6 10,0` six copies, each 10 further right; `x8 @80,45` eight copies round a point; `mirror80` also draws the mirror image about x = 80.
Groups: `{ sway3 @80,20` ... `}` on their own lines; a group takes motion, copies, mirror, turn.
Steps: `step Name` before the shapes that come next in a process (2-5 steps); each arrives as it is spoken, its name shows below.

Labels: `= Name: x y` where x y lies ON the part. 3-9 labels, 1-3 words each, first letter capital. Never place the words yourself.

## What makes a plate good
1. **True.** Right parts, right places, right proportions, right order. If unsure of a fact, leave it out.
2. **Recognisable without its labels.** Get the outline right first: 8-16 points for an organic outline, or svg with curves.
3. **Rich but calm.** 15-40 shapes: a main body, inner structure, a little depth (a lighter or darker shape inside), 1-2 gentle motions that show what the thing DOES (a beat, a flow, a turn).
4. **Joined up.** Parts touch what they join; mirrored things are symmetrical; nothing floats; nothing sticks out by accident.
5. **Colour has meaning.** Red blood out, blue blood back; hot orange, cold blue; metals grey. Soft, natural, not loud. White background: no big dark box unless it is night sky or deep sea.
6. Use the whole sheet: at least 120 wide or 80 high. Not longer than 4 to 1.
7. No jokes, no faces on things, nothing childish. No gore.
8. A cut-away or a working principle teaches more than an outside view.

## Free drawing in a lesson (draw.js reads, scenes-draw.js paints)

No coordinates: say what, where next to what, and what it does. Clauses are split by `;` (commas and "and" work too). Later lines that start with `+` happen on the next spoken sentence.

    draw circle A; square B right of A; arrow A to B "push"
    + split A into 3

- Things: circle, ring, square, box, triangle, ellipse, diamond, star, drop, blob, dot, ball, cube, cylinder, cone, gear, wheel, wave, spring, ramp, ground, wall, `curve y = a x^2`, `text ...`, `equation ...`, any drawn thing (tree, ship, heart) or plate by its title. An unknown noun becomes a box with that name.
- Name and label: a capital letter names it (`circle A`), quotes label it (`box "Queue"`).
- Style in front: colours, big, small, dashed, thick, filled, hollow, striped, dotted, grid, glass, glowing, faint.
- Places: left of, right of, above, below, inside, around, on, touching, next to, between A and B.
- Joins: `arrow A to B "label"`, `A -> B -> C`, `line`, `spring`, `join A and B`, `arrow down from A "weight"`, forces on a slope `arrow down the slope from ball "mg sin θ"`, `arrow normal to the slope "N"`, `arrow up the slope "f"`, `blood flows from A to B`.
- Movement: grow, shrink, turn, orbits, moves to / right / up, falls, bounces, swings, vibrates, pulses, morph A into star, split A into 3, merge A and B into C, trace, follows, zoom into A show B, cut open A, highlight, hide, `make A red`.
- By the maths: `slider a 1 to 3`, `grow A by a^2`, `turn A by theta`, `square with side a`, `ball follows curve`, `dot on curve at x = a`, `show a^2`. A letter with no slider gets one. `t` is seconds.
- `link v red`: v is red in every equation, label and picture of the lesson; a short bar under it in the equation follows its value.

Sizes, gaps, bends and label places are solved in `solve()` (draw.js); check with `node tests/draw.mjs` and `tests/draw.txt`.

## No words in a picture
Plates, drawings and photographs stand clean. When a part is spoken, or written as `+ part name`, it lights up and its name stands below the picture. So give every part worth naming a label line (`= Name: x y`) and keep `text` off the sheet: words written there are lifted off and become names. Symbols of one or two letters stay. `plate heart, labels inside` (or a line `labels inside` for the board; above the first board, for the lesson) brings back names with pointers. `+ hide names` is still the quiz.

## Shots (drawshots.js)
One line under a picture, on the sentence it follows. Each takes about two seconds and eases in and out; boards still change by a plain crossfade.
- `shot push nucleus` (closer, `shot push nucleus 2x` closer still), `shot pull` (back to the whole), `shot pan left` or `shot pan to retina`, `shot follow moon` (keeps a moving thing in view), `shot hold` (stay; without it the last shot returns to the whole picture).
- `shot match cut to sail`: the picture opens close on that part, then steps back. Good after a board that ended on the same shape.
- `shot reveal`: the parts light up one by one, in the order of the labels.

Problems: write each one on a line of its own (`integrate x e^x`, `solve x^2-5x+6=0`, or a question in words). Each gets its own board and title; a long working goes on over the next boards by itself, with its last line kept in view.

## Things with parts, joints and laws (rig.js)

Any drawing with a `part` line is worked out by the engine: draw each part round its own `0 0`, say how parts join, and say what law moves them.

    part crank steel          shapes follow, on the part's own sheet; joint pin: 0 -12
    hole circle x5 @0,0: 0 -9 2      a true hole in what the part has above it (box, blob, poly, ellipse; hole line w4: x y, x y = slot)
    put a at x y              its own 0 0 goes there; first put = at the back. Also: on, above, beside, inside b
    join a.pin to b.eye       a true joint. limb / rod / link reach between two joints; link ... as NAME can be labelled
    row a x6 from x y to x y  each copy set by its own 0 0. ring a x8 around x y r 20
    knob a 20 to 60 at 25 then 55 "Angle"     a slider; the lesson glides from 25 to 55 by itself
    let b = asind(sind(a) / 1.33)
    drive NAME turn = 60 t    also x, y, size, tall, wide (stretch one way from 0 0), show (0 to 1)

A shape can be a formula, and it bends live when the formula has `t`, a knob or a moving let in it:

    plot steel: r = 30 + 3.4 tooth(u, 40), u 0 to 360, steps 640        round shapes: r at angle u. tooth(angle, n) = n gear teeth
    plot tube coral w2: x = u, y = -10 sind(3 u) cosd(260 t), u -60 to 60        any x and y; tube, curve, arrow, poly
    hole plot: r = 33 + 1.6 cosd(2 (u - w)), u 0 to 360        a true hole of any shape
    plot curve coral: x = …, y = …, u 0 to a        an end that moves draws the path as it goes

    plot curve blue: r = 14 mod(t + k, 5), u 0 to 360, k 0 to 4, fade = 1 - mod(t + k, 5) / 5        one line, many copies: rings that spread and fade
    plot arrow: x = …, y = …, u 0 to 1, steps 1, k -5 to 5, j -3 to 3, heat = 30 / hypot(…) from grey to coral        a field: two counters make a grid

Three pieces can be added to any plot line. A counter, `k 0 to 8` or `k -5 to 5 step .5` (any single letter except u t x y r a), draws the line once for each value; two counters make a grid; at most 240 copies. `heat = LAW` (0 to 1) colours each copy by its value: `from blue over cream to red`, `in rainbow` (red to violet), `in heat`; without a scale it runs blue, cream, coral. `fade = LAW` (0 to 1) is how strongly it shows. Both may use t and the counters. A label on the part alone lights every copy (`= Waves: waves`); a label with a place lights that place.

Things in space. Inside a part, z is up, and everything in the part shares one true depth, so pieces pass in front of and behind one another by themselves:

    surface: z = 9 sin(x / 6) cos(y / 6), x -30 to 30, y -30 to 30, in ocean, contours 6        a sheet over a floor (or `round 30` for a round floor)
    surface: x = (22 + 8 cosd(v)) cosd(u), y = (22 + 8 cosd(v)) sind(u), z = 8 sind(v), u 0 to 360, v 0 to 360, from coral over cream to blue        any solid, from three laws of u and v
    strand violet: x = …, y = …, z = …, u 0 to 360, r 1.2        a round rope along a path in space: coils, knots, DNA, field lines, orbits
    orb gold: x = 24 cosd(60 t), y = 24 sind(60 t), z = 0, r 3        a ball in space
    colours: heat = exp(-(x^2 + y^2) / 90), x -40 to 40, y -25 to 25, in heat, contours 8        a flat map of colour (y downwards here, like the sheet)
    cells: u'' = 500 lap(u), hold u = sin(9 t) where x < -44, wall = abs(x + 14) < .8 && abs(abs(y) - 7) > 1.8, x -46 to 46, y -28 to 28        a thing that spreads place by place: the rule is written, the engine walks it (cells.js)
        u' = rate; u'' = wave (u' inside is its speed); NAME next = the state after a step; m = worked out at once; up to 4 amounts, parted by commas
        neighbours: lap near side dx dy left right above below flow(u, vx, vy); places: x y r a col row gen luck luck2
        start u = LAW, wall = LAW, hold u = LAW where LAW, edge open | shut | loop, round 26, grid N, pace N, every S, heat = LAW, range A to B, contours N, lit | flat, at x y, colours as above
        waves are open, lit and centred on nought by themselves; `next` rules loop and stay crisp; the same moment always shows the same picture

Pieces for these: `tilt 34` (how far we look down on it) and `turn 28` (`turn 20 t` spins it), given once in the part; `heat = LAW` with a scale; `in dawn | heat | rainbow | ocean | science | night | land | wheel`, or `from … over … to …`; `contours N`; `plain` (no ruled lines); `steps N`; counters `k 0 to 8` make copies. Colours fit their range by themselves. Write products number first: `sind(6 u)`, not `sind(u 6)`. A real surface, field, orbital, wave on water, potential well, knot, coil or molecule in space should be one of these, never a flat imitation.

It closes by itself when it ends where it began. In plots y grows downwards. Separate the pieces with commas. Exact shapes (gears, cams, waves, squeezed tubes, hanging chains, orbits) should be plots, never guessed points.

Rules of change. When only the rule is known (a swing, an orbit, a population, a circuit, a cooling cup, weather), give the rule and let the engine walk it; never invent the path:

    motion wood: rabbits' = 1.1 rabbits - .4 rabbits foxes, foxes' = .1 rabbits foxes - .4 foxes, start 10 5, for 40
    motion sky: x'' = -4000 x / (x^2 + y^2)^1.5, y'' = -4000 y / (x^2 + y^2)^1.5, start 30 0 0 9, for 60        with '' the start gives value, speed, value, speed; put a sum in brackets: start (2 + .1 k) 0; the time inside a rule is t

It then works in every law as a function of the moment: `wood.foxes(u)`, `sky.x(mod(4 t, 60))`. Draw its path with a plot or a strand (`x = sky.x(u), y = -sky.y(u), u 0 to 60`), let it grow (`u 0 to now` with `let now = min(40, 4 t)`), and drive a part by it (`drive planet.x = sky.x(mod(4 t, 60))`). `x'` on the right side means the speed. Knobs may stand in the rule; it is walked again when they turn.

**Families, repeated rules, equations, clouds.**

    motion beam: x' = 20 cos(a), y' = 20 sin(a), a' = 100 (x sin(a) - y cos(a)) / (x^2 + y^2 + 1)^1.5, start -46 k 0, k -26 to 26 step 4, for 5        one path for each k, 240 at most; a plot that names beam draws them all
    let n = floor(4 + 2 t)   then   plot poly: ..., k 0 to n - 1        a counter may end at a moving amount or a knob: copies come and go, 240 at most
    motion pop: x next = r x (1 - x), start .4, r 2.6 to 4 step .01, for 200        a rule repeated step by step, 20000 steps at most; gen is the number of the step
    dots w.3: x = 60 (r - 3.3), y = 26 - 50 pop.x(u), u 120 to 200        one point for each whole u; heat = LAW colours each point, and x, y, r there mean its place
    plot curve: x^3 + y^3 = 45 x y, x -40 to 40, y -28 to 28        a curve known by its equation; both ranges are needed
    plot: y > x^2 / 30 - 18, y <= 10 + 4 sin(x / 5), x -44 to 44, y -28 to 28        a region where every rule holds; dashed edge when strict, `solid` for full colour
    plot curve: x = 10 cosd(60 j), y = 10 sind(60 j), j 0 to 6        whole numbers and no u: straight arms from point to point
    cells: u'' = 260 lap(u), …, as surface, high 5        a thing that spreads, standing up in space
    drive cork on sea at 10, 4        a part floats on a surface made by cells; sea.u(10, 4) is the amount there
    let px = [4, 9, 2]   then   px[k]        a list: the first is number 0, between two of them it runs straight, past the ends it stays
    plot coral: x = [-9, 0, 9][k] + [-2, 2, 2, -2][u], y = [-9, -9, 4, 4][u], k 0 to 2, u 0 to 3, joints 3        corners from lists: a closed, filled shape for each k (say `plot curve` for a line only)
    nearest(k, 0, 2, hypot(x - px[k], y - py[k]))        which k is closest; also least, most (the value itself), farthest, sum(k, 1, 9, LAW)
    tilt 24
    plot arrow coral w2: x = 20 u, y = 0, z = 9 u, u 0 to 1      an arrow in space, tail at the first u and tip at the last; a short one gets a small head
    surface: x = u, y = 5 cosd(v), z = 5 sind(v), u 0 to 30, v 0 to a      an end may be a law: with `let a = 360 ease(t / 5)` the shape sweeps itself out
    surface: x = …, k 0 to n - 1, show = k < 9      a counter may end at a law, so slices are added one by one; `show` hides a surface, strand or orb while its law is 0
    block teal: x = 9 k, y = 0, z = 2 + k, size 8 by 5 by 3, tall = 4 + 2 k, k 0 to 5      a box; `wide`, `deep`, `tall` and `spin` (degrees) may each be a law
    strand cream: x = u, y = 0, z = 0, u 0 to 60, r = 3 + 2 cosd(6 u)      a rope whose thickness is a law: any turned body (bone, vase, muscle, bottle)
    strand …, cone | flat | sides 6 | square | wide 4      runs to a point; ends square; a prism; a beam; a flat ribbon
    let s(u) = 4 + 3 exp(-((u - 20) / 6)^2)      a rule with a name (one or more letters): `s(u)`, `s(v / 2)`, `s(3 k)` stand for it in every law after
    part one blue + surface with no colours of its own      it is blue, deeper low down and paler high up
    turn 14 t        alone on a line inside a part: every surface, orb and strand of that part turns together. A plain number given once holds for every part, so the picture has one eye
    parts that stand in space, put at the same place and not driven, share one space: a rope of one part passes in front of and behind the ball of another

In an equation y grows UPWARDS, as in books (add `down` for the way of the sheet); in every other plot it grows downwards. A counter may be any letter that the line does not use itself. A line that cannot be read is named in the faults and never drawn as something else.


Webs of lines. When only the direction at each place is known (a magnetic or electric field, wind, water, a phase map), give the velocity and let the engine find the lines. It spaces them evenly, and pulses run along them at the true speed (y points down, as everywhere):

    streams blue: x' = 1, y' = sind(6 x), x -40 to 40, y -25 to 25                    add gap 3 (closer or wider), heat = speed or a LAW, in dawn, plain (no pulses), free X Y R (keep lines out of a round body)
    streams blue: x' = …, y' = …, x -46 to 46, y -27 to 27, 22 from 12 0 2.6         exactly 22 lines, evenly round the pole or charge at 12 0 whose radius is 2.6; repeat ", 22 from -12 0 2.6" for another

If the law changes with t or a knob the lines become short strokes at fixed places, so nothing jumps.

Patterns that grow. When only the rule of growth is known (tree, fern, lungs, veins, river, snowflake, dragon), give the rule:

    pattern w3: start X, X = F[+X][-X], turn 24 + 2 sin(1.4 t), times 10, shrink .78, vary 45, from brown over olive to green, tips green .9, size 56
    pattern blue w.8: start F++F++F, F = F-F++F-F, turn 60, times floor(min(4, t / 2)), size 50

F and G draw a step, f walks without drawing, + and - turn, [ goes out on a branch and ] comes back, | turns round; other letters only stand for their rule. `times` is how often the rule is used, `shrink` the length and `thin` the width of each next branch, `vary 40` makes it natural (0 is exact), `lean 180` hangs it upside down, `tips COLOUR R` puts a leaf or an air sac on every end. Its first point is the 0 0 of a branching pattern; other patterns are centred.

A law is maths of `t` (seconds), `i` (number of the copy), knobs, lets, and other parts' own turn by name. `sind cosd tand` take degrees; `ease clamp pulse step mod saw tri tooth exp cosh min max` help; `cond ? a : b` works; `run(speed)` adds a changing speed up over time.

More laws: `bounce(a, lo, hi)` (a goes to and fro between two walls: `bounce(9 t + 80 rand(k), -20, 20)` is a crowd in a box, half of it going each way), `rand(k)` and `normal(k)` (chance, the same every time for the same k), `noise(x, y)` (smooth hills, -1 to 1), `fact(n)`, `choose(n, k)`, `bessel(n, x)`, `erf(x)`, `mandelbrot(x, y)`, `julia(x, y, a, b)` (0 to 1). A sum, product, area or slope with its own letter: `series(k, 1, 9, sind(k u) / k)`, `product(k, 1, 5, 1 - x / k)`, `integral(s, 0, x, exp(-s^2))`, `slope(s, x, s^3)`. In a surface or a colour map `r` is the distance from the middle and `a` the angle in degrees; the scale `wheel` closes on itself, for angles and phases.
