// a score of bare problem lines: one board each, long workings carried on, full-size text, nothing off the board:  node tests/heaps.mjs
globalThis.OffscreenCanvas ??= class { getContext() { let f = 16; return { set font(v) { f = +(/([\d.]+)px/.exec(v) || [0, 16])[1]; }, get font() { return f + 'px x'; }, measureText: t => ({ width: t.length * f * .5, actualBoundingBoxAscent: f * .7, actualBoundingBoxDescent: f * .2 }), save() { }, restore() { } }; } };
import fs from 'node:fs'; await import('../scenes.js'); await import('../plates.js'); const { parse } = await import('../lang.js'), { Board } = await import('../board.js');
const src = fs.readFileSync(new URL('./worked3.txt', import.meta.url), 'utf8').trim(), lines = src.split('\n').filter(Boolean), heap = Array.from({ length: 16 }, (_, i) => `= x + ${i} = ${2 * i}`).join('\n');
let bad = 0; const no = m => { bad++; console.log('  ' + m); };
const look = (name, text, starts) => {
  const S = parse(text), heads = S.boards.filter(b => !b.cont && b.title !== 'On the graph'); if (starts && heads.length !== starts) no(`${name}: ${heads.length} problems on their own board, not ${starts}`);
  S.boards.forEach((b, i) => { const at = `${name} ${i + 1} "${b.title}"`; if (starts && !b.title) no(at + ' has no title'); const B = new Board(b, B0);
    if (B.textK < .88) no(`${at}: text at ${B.textK}`); const Y1 = B.M.Y1 + 2; for (const r of B.rows) if (r.y < B.M.Y0 - 2 || r.y + r.h > Y1) no(`${at}: a line leaves the board, ${Math.round(r.y)} to ${Math.round(r.y + r.h)}`);
    if (b.cont && starts && !(b.els[0] || {}).carry) no(at + ': the last line was not carried over'); });
  return S.boards.length; };
const B0 = {}; const n = look('worked3', src, lines.length), m = look('with a title', '# Practice | mixed\n> Try these.\n' + src, lines.length), h = look('a heap of lines', '# Many lines\n> See them all.\n' + heap);
const D = new Set([...parse(src).boards.map(b => b.title)]); if (D.size < 14) no('titles repeat too much');
console.log(`${lines.length} problems on ${n} boards, ${m} with a title, a heap on ${h}; ${bad} bad`); process.exit(bad ? 1 : 0);
