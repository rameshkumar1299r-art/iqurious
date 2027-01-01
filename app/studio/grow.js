/* The library grows by itself. When a score asks for a picture nobody has drawn, Claude writes it as text, the checker returns what cannot be right,
   then Claude is shown the finished drawing and redraws it until it would print it in a textbook. It is kept: every later lesson uses it by name. */
import { addPlate, checkPlate, auditPlate, parsePlate, drawPlate, PLATES, findPlate, key } from './plate.js';
const SHELF = 'iq-plates', MAX = 400;
const get = () => { try { return JSON.parse(localStorage.getItem(SHELF)) || []; } catch (e) { return []; } };
export const mine = () => get().map(b => (/^@\s*([^|\n]+)/.exec(b) || [])[1]).filter(Boolean);
export function wake() { for (const b of get()) addPlate(b, 'mine', true); }   // a picture drawn again for this learner goes before the library's own
const same = b => key((/^@\s*([^|\n]+)/.exec(b) || [])[1] || '');
/* a second home that outlives this browser: the page's own database, when it has one. { list() → [text], put(name, text) }.
   What it holds goes first, so a picture redrawn on one device is the same on all; what only this browser has is sent there. → how many are new here */
let far = null; export async function home(h) { far = h; let n = 0; try { const there = (await h.list()).filter(b => typeof b === 'string' && same(b)), have = new Map(get().map(b => [same(b), b])), seen = new Set(there.map(same)); for (const b of there) { if (have.get(same(b)) === b) continue; if (addPlate(b, 'mine', true)) { keep(b); n++; } } for (const [k, b] of have) if (!seen.has(k)) await h.put(k, b); } catch (e) { /* the browser's shelf stands alone */ } return n; }
const put = b => { keep(b); if (far) Promise.resolve(far.put(same(b), b)).catch(() => { }); };
const keep = b => { try { localStorage.setItem(SHELF, JSON.stringify([...get().filter(q => same(q) !== same(b)), b].slice(-MAX))); } catch (e) { /* no room or a private window: it lives until the page closes */ } };

const RIGHELP = `ANYTHING WITH PARTS THAT JOIN OR MOVE (machine, animal, person, building, device, molecule): do not work out places on the sheet. Draw each part around its own 0 0 on a sheet of its own, name its joints, and say how the parts join. Places, turns, reach, order and size are worked out for you, and a moving part takes what is joined to it along.
part NAME colour motion      then its shapes, in its own numbers; use one scale for all parts
joint NAME: x y              a named point on that part (left right top bottom centre exist already)
hole circle x5 @0,0: 0 -9 2  a true hole through what this part has above it; also hole box / blob / poly / ellipse, and hole line w4: x y, x y for a slot
half blob colour: x y, ...   a shape symmetrical about x = 0: give its right side only, top to bottom
join a.j to b.k              (turn 30, scale .8, flip, behind)
put a at x y                 its 0 0 goes there / put a on b / above, below, left of, right of, inside, behind b (gap 4) / put a on ground
limb NAME colour w6 from body.hip to foot.ankle bend right      two bones with a joint that is solved; put the foot or hand first
rod NAME colour w3 from crank.pin to piston.pin slides x        the piston is driven by the turning crank
link line|tube|spring|arrow colour w2 from a.j to b.k sag 4     a rope, wire, pipe, spring or arrow that stays joined; end with: as NAME to label it
mesh gear2 with gear1 right  teeth fit, speeds follow the counts
copy a as b flip / row a x5 from b.j to b.k / ring a x8 around b r 20
move foot walk 26 6 phase .5 / move a sway5 / turn a 20 / ground soil
plot steel: r = 30 + 3.4 tooth(u, 40), u 0 to 360, steps 640     an exact shape from a formula: r at angle u, or x = …, y = … (y downwards), pieces parted by commas; tooth(angle, n) is n gear teeth; bounce(9 t + 80 rand(k), -20, 20) goes to and fro between two walls (gas in a box). plot tube / curve / poly (poly fills a shape that is not closed); hole plot cuts. With t, a knob or a moving let in it the outline truly bends (a squeezed tube, a ringing string, a flexing ring, a crawling worm); "u 0 to a" with a growing a draws a path as it goes. Add ", k 0 to 8" to repeat the line for every k (add ", j -3 to 3" too for a grid, or ", j 0 to 7, k 0 to j" for a triangle: fields, ripples, rays); ", heat = LAW from blue over cream to red" or "in rainbow" colours each copy by its value 0 to 1; ", fade = LAW" is how strongly it shows. Use it for every shape that has a formula, never guessed points
plot curve green: x^3 + y^3 = 45 x y, x -40 to 40, y -28 to 28     a curve known only by its equation; give both ranges; here y grows UPWARDS as in books. With < or > it is a region: plot blue: y > x^2 / 30 - 18, y < 10 + 4 sin(x / 5), x -44 to 44, y -28 to 28 fills where all the rules hold (dashed edge for < and >, full edge for <= and >=, solid = full colour)
plot curve: x = LAW of j, y = LAW of j, j 0 to 5     with whole numbers j and no u: straight arms from point to point (linkages, circles upon circles, polygons)
plot coral: x = [-9, 0, 9][k] + [-2, 2, 2, -2][u], y = [-9, -9, 4, 4][u], k 0 to 2, u 0 to 3, joints 3     corners from lists: one closed, filled shape for each k. A plot line copied by a counter k still needs u for its own outline
surface: z = 9 sin(x / 6) cos(y / 6), x -30 to 30, y -30 to 30, in ocean, contours 6     a lit sheet in space, z up (or "round 30" for a round floor); surface: x = …, y = …, z = … as laws of u and v, u 0 to 360, v 0 to 360 is any solid (torus, shell, orbital, Möbius strip)
strand violet: x = …, y = …, z = …, u 0 to 360, r 1.2     a round rope along a path in space (coil, knot, DNA, field line, orbit); plot arrow coral w2: x = …, y = …, z = …, u 0 to 1 is an arrow in space (vectors, forces, axes); a surface may end at a law (v 0 to a, with let a = 360 ease(t / 5)) and so sweep itself out, and k 0 to n - 1 adds slices one by one; orb gold: x = …, y = …, z = …, r 3 is a ball in space; block teal: x = …, y = …, z = …, size 8 by 5 by 3 is a box, and wide, deep, tall and spin may each be a law (tall = 4 + 2 k). A rope may swell and end as it likes: r = 3 + sin(u) is any turned body (bone, vase, muscle), cone runs it to a point, flat ends it square, sides 6 makes a prism, square a beam, wide 4 a ribbon. A rule used twice gets a name: let s(u) = 4 + 3 exp(-((u - 20) / 6)^2), then s(u), s(v / 2), s(3 k) anywhere. Counters work here too: orb green: x = 14 i, y = 14 j, z = 14 k, r 5, … builds a crystal. tilt 24 and turn 14 t alone on a line of the part turn everything in it together; a plain number given once is the view for all parts, and parts put at the same place share one space, passing in front of and behind each other
motion sky: x'' = -4000 x / (x^2 + y^2)^1.5, y'' = -4000 y / (x^2 + y^2)^1.5, start 30 0 0 9, for 60     only the rule of change is known (swing, orbit, population, circuit, cooling, chaos): the engine walks it. Then sky.x(u), and sky.x'(u) for its speed, work in any law: plot curve: x = sky.x(u), y = -sky.y(u), u 0 to 60; drive planet.x = sky.x(mod(4 t, 60))
motion beam: x' = 20 cos(a), y' = 20 sin(a), a' = 100 (x sin(a) - y cos(a)) / (x^2 + y^2 + 1)^1.5, start -46 k 0, k -26 to 26 step 4, for 5     a family: one path for each k (light rays, thrown balls, orbits). plot curve gold: x = beam.x(u), y = beam.y(u), u 0 to clamp(t, 0, 5) draws them all, growing
motion pop: x next = r x (1 - x), start .4, r 2.6 to 4 step .01, for 200     a rule repeated step by step (maps, savings, Newton's method, random walks with normal(gen)); gen is the step
dots violet w.3: x = 60 (r - 3.3), y = 26 - 50 pop.x(u), u 120 to 200     one point for each whole u, up to 20000: chaos pictures, samples, clouds, scatter; heat = LAW colours each point (x, y, r are its place)
streams blue: x' = LAW, y' = LAW, x -40 to 40, y -25 to 25     only the direction at each place is known (magnetic or electric field, wind, water, phase map): the engine finds evenly spaced lines with pulses at the true speed. ", 22 from 12 0 2.6" sends exactly 22 lines from the pole at 12 0 of radius 2.6; "free 0 0 8" keeps them out of a round body; "heat = speed, in dawn" colours them
pattern w3: start X, X = F[+X][-X], turn 24, times 10, shrink .78, vary 45, from brown over olive to green, tips green .9, size 56     only the rule of growth is known (tree, fern, lungs, veins, river, snowflake, dragon): F draws a step, + - turn, [ ] go out on a branch and come back; vary makes it natural, 0 exact, lean 180 upside down
     A counter may end at a moving amount or a knob ("k 0 to n - 1" with let n = floor(4 + t)): copies come and go. Start values follow the rules in order, value then speed; put a sum in brackets. Inside a motion the time is t.
     More laws: asinh acosh atanh, rand(k), normal(k), noise(x, y), fact, choose, bessel(n, x), erf, mandelbrot(x, y), julia(x, y, a, b); own letter: series(k, 1, 9, sind(k u) / k), product, integral(s, 0, x, LAW), slope(s, x, LAW), least / most(k, 1, 9, LAW), nearest(k, 1, 9, hypot(x - px[k], y - py[k])) = which k is closest (regions, networks, clusters). A list of numbers you know: [4, 9, 2][k], or let px = [4, 9, 2] and then px[k]; the first is k = 0, and it runs straight between two of them (measured data, corners, atoms, towns)
colours: heat = LAW of x and y, x -40 to 40, y -25 to 25, in heat, contours 8     a flat map of colour for a field, a cloud, a temperature. Its y grows downwards, as in plot x = …, y = …, so the same law puts a dot in the right place on it
cells: u' = 4 lap(u), start u = exp(-r^2 / 9), x -40 to 40, y -25 to 25     only the rule by which each place follows its neighbours is known (heat, waves on water, sound, light through gaps, ink, smoke, a quantum particle, animal spots, illness, fire, crowds, the game of life): the engine walks it. u' = is a rate, u'' = a wave (u' inside it is its speed), "life next = near(life) == 3 || (life && near(life) == 2)" a new state every step; several amounts parted by commas; m = … is worked out at once
     Neighbour words: lap(u) spreading, near(u) sum of 8, side(u) sum of 4, dx(u) dy(u) slope, left(u) right(u) above(u) below(u), flow(u, vx, vy) carried by wind. Place words: x y r a col row gen; luck, luck2 are new chances 0 to 1 at every place and step. Fire and rumours need a chance above about .5 per neighbour or they die out
     Add: wall = LAW (true where it is solid), hold u = LAW where LAW (kept at a value: a wave maker, a hot edge), edge open (runs out) / shut / loop, round 26 (a drum, a dish), grid 160, pace 2 (rule time per second), every .1 (seconds per step), heat = LAW of the amounts to colour by, range 0 to 1, contours 6, in ocean or from cream over gold to brown. Knobs work in the rule
     cells: …, as surface, high 12     the same thing standing up in space as hills and hollows. drive cork on sea at 10, 4 lets a part float on it; sea.u(10, 4) is its amount there, for any law
     These share one true depth inside a part. Add tilt 34 and turn 28 (turn 20 t spins it) once; colour with "in dawn / heat / rainbow / ocean / science / night / land" or "from blue over cream to coral"; "plain" hides the ruled lines; heat = LAW colours by any law; counters make copies; products are written number first: sind(6 u). Anything that truly lives in three dimensions should be drawn this way, turning slowly
drive NAME turn = LAW        a part that obeys a law: turn (degrees), x, y, size (1 = as drawn), tall or wide (stretch one way from its 0 0: a level, a bar, a muscle), show (0 to 1). x and y are steps from where the part was put. The law is maths of t (seconds) and of other parts' own turn, by name:
                             drive cam turn = 60 t / drive rod y = -8 * max(0, cosd(cam)) / drive wheel turn = 90 * (floor(crank / 360) + ease((crank % 360) / 90))
                             known: + - * / % ^ < > ?: sind cosd tand asind acosd atand (degrees) sin cos (radians) sqrt abs min max floor clamp(v, a, b) ease smooth(a, b, v) step pulse tri mix exp ln, i = number of the copy in a row or ring
let r = 12 + speed           a named amount for the laws (t is always seconds; T, a temperature or a period, is its own name)
knob speed 0 to 10 at 2 then 8 "Speed"    a slider the learner turns; run(LAW) adds up over time, so a turning wheel never jumps: drive wheel turn = run(40 speed)
Use real laws, so that what is seen is what truly happens.
= Label: part.joint          or = Label: part x y in that part's own numbers
Paint order: parts put first lie at the back.
Example:
@ Pendulum clock | escapement
about a swinging weight lets one tooth pass at a time
words pendulum, escapement, anchor, period
part back wood
box: -26 -34 52 100 4
box cream flat: -22 -30 44 92 3
part wheel brass spin12
gear: 0 0 18 20
circle white x5 @0,0: 0 -9 2.6
part anchor steel sway4
poly: -15 6, -13 -2, 0 -8, 13 -2, 15 6, 11 3, 0 -3, -11 3
tube w1.8: 0 -5, 0 62
joint pivot: 0 -5
part bob gold
circle: 0 0 8
put back at 0 0
put wheel at 0 0
put anchor.pivot at 0 -22
join bob.centre to anchor 0 60
= Escape wheel: wheel 9 -10
= Anchor: anchor -10 0
= Pendulum: bob
`;
export const growPrompt = (topic, near = '') => `Draw one labelled textbook picture as text: "${topic}".${near ? ` It appears in a lesson that says: "${near.slice(0, 300)}"` : ''}
Reply with the picture only. It must be true and beautiful: the real outline of each thing, traced with as many points as its curves need (10 to 30 for a living form), true proportions, true counts, fine detail where the eye rests. Recognisable without its names. 20 to 80 shapes. No words inside the drawing. Later lines lie on top. Motion only where the real thing moves.
Sheet: 160 wide, 90 high, 0 0 is top left. Fill it. Format:
@ ${topic} | other name, another name
about what it shows, under 9 words
words term, term, term, term
kind colour extras: numbers
= Label: x y      (3 to 8 labels, 1 to 3 words, the point lies ON the part)
Kinds: ball x y r / circle x y r / ellipse x y rx ry / box x y w h round / cylinder x y w h / cone x y w h / cube x y w h depth / gear x y r teeth / wedge x y r from to / star x y r points / dots x y r count / wave x1 y1 x2 y2 height cycles / spring x1 y1 x2 y2 radius turns. With points x y, x y, ...: blob (smooth closed) poly (straight closed) tube (pipe, limb) curve line arrow flow (moving dots). svg colour: any path data.
Colours: blue green violet coral cyan gold red teal orange yellow pink brown grey white cream skin bone blood vein flesh wood leaf grass soil sand stone clay marble steel iron copper brass bronze glass water rubber leather hair navy indigo turquoise mint lime olive maroon crimson plum lavender peach tan rust amber charcoal, with light, pale or dark.
Extras: w2 (thickness) flat open clear dash. Motion: spin30 sway5 bob1 pulse4 with @x,y as the pivot. Copies: x6 10,0 or x8 @80,45.
A solid object may be real 3D instead: put "view 28 18" after the words line; then x right, y away, z up, any unit: ball x y z r / box x y z w d h / cylinder x y z r h / cone x y z r h / pipe x y z r h wall / ring x y z R r / gear x y z r h teeth / tube x y z, x y z / lathe r z, r z. "cut quarter" opens it. Labels then take x y z on the near side (small or negative y).
${RIGHELP}
Example of a plain sheet:
@ Candle | wax candle, candle flame
about wax melts, climbs the wick and burns
words flame, wick, wax, combustion
glow yellow: 80 22 22
box cream: 66 42 28 44 3
ellipse cream light: 80 42 14 4
ellipse yellow light clear: 80 42 8 2
tube black w1: 80 42, 80 35, 81 32
flame: 80 24 14
flow gold w.4: 80 60, 80 42, 80 34
= Flame: 80 20
= Wick: 80 37
= Melted wax: 86 42
= Solid wax: 72 66`;

/* ---------- the finished sheet as an image, all names on, so that Claude can look at what it drew ---------- */
export async function shoot(src, t = 0) {
  const S = parsePlate(src), w = 1280, h = 720, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), M = {}; g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.scale(w / 1920, h / 1080);
  const E = { R: { x: 60, y: 50, w: 1800, h: 980 }, t, T: t, p: () => 1, part: () => 1, beat: () => 0, said: () => 0, knob: (n, v) => v, memo: (k, f) => (k in M ? M[k] : (M[k] = f())), S: { c: M }, st: { S, B: [] }, live: {} };
  drawPlate(g, E, S); return new Promise(ok => c.toBlob(ok, 'image/png'));
}
const moves = b => /\b(spin|sway|bob|slide|pulse|walk|drift|swing)-?[\d.]|^\s*(move|rod|drive)\s/im.test(b);
const lookPrompt = (topic, b, two) => `This is your own drawing of "${topic}"${two ? ' at two moments of its motion' : ''}, made from the text below. Look at it as the strictest editor of the best textbook in the world.
Ask: would a specialist say every shape, proportion, count and joint is true? Is it recognised at once without the names? Does anything float, stick out, overlap wrongly, hide what matters, or look like a toy, a pillow or a rod where nature or the machine has another form? Does each pointer end on the right part? Is it beautiful: full sheet, clear colours, enough fine detail?
If you would print it as it is, reply with the one word GOOD.
Otherwise reply with one line "WRONG: the faults you see, worst first", then the whole picture redrawn in the same format. Change the shapes themselves, with more points where a curve is not true; do not only shift them.

${b}`;
const tidy = (raw, topic) => { let b = String(raw).replace(/^\s*\`\`\`.*$/gm, '').trim(); const at = b.search(/^@/m); b = at >= 0 ? b.slice(at) : `@ ${topic}\n${b.replace(/^WRONG:.*$/m, '').trim()}`; b = b.split(/\n(?=@)/)[0].trim(); if (!/^about\s/im.test(b)) b = b.replace(/\n/, `\nabout ${topic}\n`); return b; };
export const judge = b => { const S = parsePlate(b), why = checkPlate(b); if (!S.solid && S.shapes.length && S.labels.length) why.push(...auditPlate(S)); return why; };

/* → { ok, title, looks } or { why: [...] }.
   ask(prompt, images?) gives the model's text. o.see: it can be shown images. o.old + o.wish: redraw a picture the learner is not happy with. o.say(text): progress */
export async function grow(topic, ask, near, o = {}) {
  topic = String(topic).replace(/[\n|@"]/g, ' ').replace(/^(a|an|the)\s+/i, '').trim().slice(0, 60); if (!topic) return { why: ['no topic'] }; const was = findPlate(topic); if (was && !o.old) return { ok: true, title: was.title, looks: 0 };
  const say = o.say || (() => { }), first = growPrompt(topic, near) + (o.old ? `\n\nThis is the picture so far:\n${o.old}\nThe learner is not happy with it${o.wish ? `: "${String(o.wish).slice(0, 300)}"` : ''}. Draw a clearly better one.` : ''); let best = null, looks = 0, seen = '';
  // 1. what a machine can tell: unreadable lines, loose or hidden parts, pointers at nothing, a sheet that is too bare
  const sound = async (b, tries) => { let top = null; for (let i = 0; ; i++) { const why = judge(b); if (!top || why.length < top.why.length) top = { b, why }; if (!why.length || i >= tries) return top; b = tidy(await ask(`${growPrompt(topic, near)}\n\nYour last try had faults:\n${why.slice(0, 10).join('\n')}\nIt was:\n${b}\nSend the whole corrected picture.`), topic); } };
  say('drawing'); best = await sound(tidy(await ask(first), topic), 2);
  // 2. what only eyes can tell. A redrawing replaces the one before only if it is as sound
  if (o.see) for (; looks < (o.looks ?? 3); looks++) { let im; try { im = [await shoot(best.b, 0), ...(moves(best.b) ? [await shoot(best.b, 1.3)] : [])].filter(Boolean); } catch (e) { break; } if (!im.length) break; say('looking'); let r; try { r = String(await ask(lookPrompt(topic, best.b, im.length > 1), im)).trim(); } catch (e) { if (e && (e.name === 'AbortError' || e.code === 'cancelled')) throw e; break; }
    if (/^\W*GOOD\b/i.test(r)) { seen = 'good'; break; } seen = (/^WRONG:\s*(.+)$/m.exec(r) || [])[1] || ''; if (!/^@/m.test(r)) break; say('redrawing'); const next = await sound(tidy(r, topic), 1); if (next.why.length > best.why.length) break; best = next; }
  // small label faults are mended here: a name that points at nothing is worse than no name
  if (best.why.length) { const bad = best.why.map(w => (/"([^"]+)"/.exec(w) || [])[1]).filter(Boolean); best.b = best.b.split('\n').filter(l => !bad.some(t => l.replace(/^\s*=\s*/, '').startsWith(t + ':'))).join('\n'); const why = checkPlate(best.b).filter(w => !/unknown word|cannot read|is hidden by|points at a place/.test(w)); if (why.length) return { why }; }
  const title = (/^@\s*([^|\n]+)/.exec(best.b) || [])[1].trim(), own = o.old ? (/^@\s*([^|\n]+)/.exec(o.old) || [])[1].trim() : topic; if (key(title) !== key(own)) best.b = best.b.replace(/^@\s*([^|\n]+?)\s*(?:\|\s*(.*))?$/m, (m, t, a) => (o.old ? `@ ${own} | ${[t, a].filter(Boolean).join(', ')}` : `@ ${t} | ${[topic, a].filter(Boolean).join(', ')}`));
  const p = addPlate(best.b, 'mine', !!o.old); if (!p || p.dup) return { why: ['already there'] }; put(best.b); return { ok: true, title: p.title, looks, seen };
}
/* a drawing the teacher made inside a lesson, as a sheet of its own; → '' when there is nothing to draw */
export const sheetOf = (title, raw) => { const b = `@ ${title.replace(/[\n|@"]/g, ' ').trim()}\nabout ${title.replace(/\n/g, ' ')}\n${raw.replace(/\s*;\s*/g, '\n')}`; try { return parsePlate(b).shapes.length ? b : ''; } catch (e) { return ''; } };
/* put another line where a drawing stood in the score */
export function swapSketch(src, raw, line) { const A = src.split('\n'); for (let i = 0; i < A.length; i++) { const m = /^\s*(?:\d+\s+)?(?:sketch|draw|drawing|model|3d)\b\s*:?\s*(.*)$/i.exec(A[i]); if (!m) continue; let s = m[1].trim(), j = i + 1; for (; s !== raw && j < A.length && raw.startsWith(s); j++) if (A[j].trim()) s += (s ? ' ; ' : '') + A[j].trim(); if (s === raw) { A.splice(i, j - i, line); return A.join('\n'); } } return null; }
export const wanted = notes => [...new Set(notes.map(n => (/^(?:plate|blueprint|labelled|labeled)\s+([A-Za-z][^\d:;]{2,60})$/i.exec(n.was.trim()) || [])[1]).filter(Boolean).map(s => s.trim()))];
void PLATES;
