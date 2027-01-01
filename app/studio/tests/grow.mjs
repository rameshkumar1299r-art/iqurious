/* the look-and-redraw loop, with a stand-in for Claude that makes the usual mistakes */
import fs from 'node:fs';
globalThis.OffscreenCanvas ??= class { getContext() { let f = 16; return { set font(v) { f = +(/([\d.]+)px/.exec(v) || [0, 16])[1]; }, get font() { return f + 'px x'; }, measureText: t => ({ width: t.length * f * .52, actualBoundingBoxAscent: f * .7, actualBoundingBoxDescent: f * .2 }), save() { }, restore() { } }; } };
const shelf = {}; globalThis.localStorage = { getItem: k => shelf[k] ?? null, setItem: (k, v) => { shelf[k] = v; } };
await import('../scenes.js'); const { grow, growPrompt, mine, home } = await import('../grow.js'), { checkPlate, findPlate } = await import('../plate.js');
let bad = 0; const is = (n, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${n} ${ok ? '' : more}`); if (!ok) bad++; };
// the examples Claude learns from must themselves be right
const P = growPrompt('x'), ex = P.split(/\n(?=@ )/).slice(2).map(b => b.split(/\n(?=Example)/)[0].trim()); for (const b of ex) is('example ' + b.split('\n')[0], !checkPlate(b).length, checkPlate(b).join('; ')); is('two examples', ex.length === 2, String(ex.length));
const good = ex[0].replace(/^@.*$/m, '@ Moon buggy wheel clock | moon clock'), log = []; let n = 0;
const r = await grow('moon buggy wheel clock', async q => { log.push(q); return n++ ? good : good.replace('join bob.centre to anchor 0 60\n', '').replace('= Anchor: anchor -10 0', '= Anchor: ankor 0 0'); }, 'time on the moon');
is('a faulty first try is returned with its faults', n === 2 && /not joined|no part/.test(log[1]), log[1] && log[1].slice(-900, -600)); is('kept', r.ok && mine().length === 1, JSON.stringify(r)); is('found again by its other name', !!findPlate('moon clock'));
n = 0; const r2 = await grow('moon clock', async () => { n++; return good; }); is('never drawn twice', r2.ok && n === 0); 
const r3 = await grow('Moon buggy wheel clock', async q => { log.push(q); return good.replace('gear: 0 0 18 20', 'gear: 0 0 18 24'); }, '', { old: good, wish: 'more teeth' }); is('redrawn on a wish', r3.ok && /18 24/.test(findPlate('moon clock').src) && mine().length === 1 && /more teeth/.test(log.at(-1)), JSON.stringify([r3, findPlate('moon clock')?.src.slice(0,400), mine()]));
const sent = []; await home({ list: async () => [good.replace(/^@.*$/m, '@ Tide clock')], put: async (k, v) => sent.push(k) }); is('drawings come home from the page database', !!findPlate('tide clock') && mine().length === 2, JSON.stringify(mine()));
const r4 = await grow('nonsense thing', async () => 'I cannot draw that.'); is('rubbish is never kept', !r4.ok && mine().length === 2, JSON.stringify(mine()));
process.exitCode = bad ? 1 : 0; void fs;
