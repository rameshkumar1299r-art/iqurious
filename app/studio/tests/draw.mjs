// free drawing: sloppy lines never crash, never go blank, never overlap or leave the board:  node tests/draw.mjs [-v]
globalThis.OffscreenCanvas ??= class { getContext() { let f = 16; return { set font(v) { f = +(/([\d.]+)px/.exec(v) || [0, 16])[1]; }, get font() { return f + 'px x'; }, measureText: t => ({ width: t.length * f * .52, actualBoundingBoxAscent: f * .7, actualBoundingBoxDescent: f * .2 }), save() { }, restore() { } }; } };
await import('../scenes.js'); await import('../plates.js'); const { parse } = await import('../lang.js'), { solve } = await import('../draw.js'), V = process.argv.includes('-v');
// line(s) | what must be found: things, joins, movements
const T = `draw circle A; square B right of A; arrow A to B "push" | 2 1 0
draw sun; earth orbits sun; moon orbits earth | 3 0 2
draw a red circle, a blue square to the right of it, and an arrow from the circle to the square | 2 1 0
draw curve y = a x^2; ball follows the curve; slider a 1 to 3; show a^2 | 3 0 1
draw triangle; morph triangle into circle | 1 0 1
morph triangle into circle | 1 0 1
trace the curve | 1 0 1
draw cell; nucleus inside cell; split cell into 2 | 2 0 1
draw ramp; ball on ramp; arrow down from ball "mg" | 2 1 0
draw heart; lungs above heart; heart flows to lungs | 2 1 0
draw circle A; circle B right of A; circle C between A and B | 3 0 0
draw circle A; circle B right of A; merge A and B into star | 3 0 1
draw box "Producer" -> box "Consumer" | 2 1 0
Draw: circle A, circle B, circle C | 3 0 0
draw 3 circles | 3 0 0
draw five red dots inside a circle |
draw king; castle beside king; line king to castle | 2 1 0
draw magnet; iron nail right of magnet; nail moves to magnet | 2 0 1
draw battery; bulb right of battery; join battery and bulb; electrons flow from battery to bulb | 2 2 0
draw wave; label wave "sound" | 1 0 0
draw spring; mass right of spring; mass vibrates | 2 0 1
draw circle A inside square B inside triangle C | 3 0 0
draw square A; square B inside A; circle C inside B; dot D inside C | 4 0 0
draw cube; cylinder right of cube; cone right of cylinder | 3 0 0
draw wheel; turn wheel by 90 | 1 0 1
draw gear A; gear B touching A; turn A; turn B | 2 0 2
draw dashed circle A; thick red line from A to square B | 2 1 0
draw circle A; circle B above A; circle C below A; circle D left of A; circle E right of A | 5 0 0
draw circle A; circle B right of A; circle C right of A; circle D right of A | 4 0 0
draw square A with side a; square B with side b right of A; slider a 1 to 3; show a^2 + b^2 | 3 0 0
draw balloon; grow balloon by r; slider r 1 to 4 | 1 0 1
draw tree; zoom into leaf show cell | 3 0 1
draw potato; cut open potato; seed inside potato | 2 0 1
draw apple; cut apple in half | 1 0 1
draw ball; ball falls; ground below ball | 2 0 1
draw ball; ball bounces on ground | 2 0 1
draw pendulum bob; bob swings | 1 0 1
draw text Hello; equation E = m c^2 below text | 2 0 0
draw circle A "very long name that goes on and on" ; square B left of A | 2 0 0
cricle A; sqaure B lft of A; arow A to B | 2 1 0
draw cirlce; squre rigt of cirlce | 2 0 0
draw circel A; trinagle B abve A | 2 0 0
draw blergh the wuzzle | 1 0 0
draw ;;; | 
draw | 
draw circle A; arrow A to Z | 2 1 0
draw A orbits A | 1 0 0
draw circle A inside A | 1 0 0
draw circle A inside B; B inside A | 2 0 0
draw arrow up | 
draw morph | 
draw circle A; morph A | 1 0 1
draw circle; make it red | 1 0 1
draw circle A; square B; swap them |
draw slider q 1 to 9 | 1 0 0
draw curve y = sin(x) from 0 to 2 pi; dot on curve at x = a; slider a 0 to 6 | 2 0 1
draw curve y = 1/x; trace the curve | 1 0 1
draw curve y = ((( ; ball follows curve | 2 0 1
draw circle A; circle B right of A; A -> B -> C | 3 2 0
draw virus; cell right of virus; virus moves into cell; hide virus | 2 0 2
draw glass box; striped rectangle inside box; dotted line from box to star | 3 1 0
draw a big sun above a small house, with a tree next to the house | 3 0 0
draw Rome; Carthage below Rome; ship between Rome and Carthage; ship moves to Carthage | 3 0 1
draw circle A; circle B; circle C; circle D; circle E; circle F; circle G; circle H; circle I; circle J; circle K; circle L | 12 0 0
draw <circle r=5> || ??? §§ 😀 | 
draw circle A at 30 40 radius 5; square B right of A | 2 0 0
draw person; house right of person; person walks to house | 2 0 1
draw atom; electron orbits atom; electron orbits atom | 2 0 2
draw circle A; + square B; + arrow A to B | 2 1 0
draw proton; electron orbits proton; arrow from proton to electron "force" | 2 1 1
draw square; split square into 4; label square "whole" | 1 0 1
draw ice cube; ice cube turns into water drop | 1 0 1`.split('\n');
let bad = 0; const no = (l, m) => { bad++; console.log('  ', m, '|', l.slice(0, 90)); };
for (const row of T) { const i = row.lastIndexOf('|'), l = row.slice(0, i).trim(), w = row.slice(i + 1).trim().split(' ').filter(Boolean).map(Number);
  for (const R of [{ x: 96, y: 230, w: 1728, h: 732 }, { x: 874, y: 230, w: 950, h: 732 }]) try {
    const S = parse('# T\n> Look at this.\n' + l), e = S.boards[0].els.find(q => q.k === 'freehand'); if (!e || !e.st) { if (!S.boards[0].els.length && /[a-z]{4}/i.test(l.replace(/^draw/, ''))) no(l, 'blank'); else if (w.length) no(l, 'not a drawing: ' + S.boards[0].els.map(q => q.k + ':' + q.raw).join()); break; }
    const s = e.st, n = [s.I.length, s.E.length, s.A.length]; if (w.length && String(n) !== String(w) && R.w > 1000) no(l, `found ${n} not ${w}: ${s.I.map(z => z.k + '/' + (z.name || z.label || z.word)).join(', ')} ; ${s.A.map(a => a.v).join()} lost ${s.lost.join('/')}`);
    const L = solve(s, R), L2 = solve(parse('# T\n> Look at this.\n' + l).boards[0].els.find(q => q.k === 'freehand').st, R); if (JSON.stringify([L.k, L.ox, L.oy, L.b]) !== JSON.stringify([L2.k, L2.ox, L2.oy, L2.b])) no(l, 'not the same twice'); if (L.bad >= 1) no(l, `overlap ${L.bad.toFixed(1)} at width ${R.w}`); if (L.k < .55) no(l, `too small ${L.k.toFixed(2)} at ${R.w}`);
    const b = [L.ox + L.b[0] * L.k, L.oy + L.b[1] * L.k, L.ox + L.b[2] * L.k, L.oy + L.b[3] * L.k]; if (!b.every(isFinite) || b[0] < R.x - 1 || b[1] < R.y - 1 || b[2] > R.x + R.w + 1 || b[3] > R.y + R.h + 1) no(l, 'off the board ' + b.map(Math.round));
    if (V && R.w > 1000) console.log(l, '→', s.I.map(z => z.k + '/' + (z.name || z.label)).join(', '), s.A.map(a => a.v).join()); } catch (x) { no(l, 'CRASH ' + String(x.stack).split('\n').slice(0, 3).join(' ')); break; } }
console.log(`${T.length} drawings, ${bad} bad`);
