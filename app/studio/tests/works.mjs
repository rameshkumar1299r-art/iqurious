// every line the engine works out itself must give real steps, with nothing thrown and nothing left as raw words
import { parse, FAULTS } from '../lang.js';
const T = ['solve x^2 - 5x + 6 = 0', 'solve 2x+3=11', 'solve 3(x-2)=9', 'solve x^2 = 16', 'solve 2x^2+3x-2=0', 'solve x^2+x+1=0', 'solve x/3+2=5', 'solve 5-2x=1', 'derive x^2 sin x', 'derive x^3 - 6x^2 + 9x', 'derive sin(x^2)', 'derive e^(2x)', 'derive ln x', 'derive x/(x+1)', 'balance H2 + O2 -> H2O', 'balance C3H8 + O2 -> CO2 + H2O', 'balance Fe + O2 -> Fe2O3', 'reduce [1 2 3; 4 5 6]', 'reduce [2 1 -1 8; -3 -1 2 -11; -2 1 2 -3]'];
let bad = 0;
for (const t of T) { FAULTS.length = 0; const b = parse(`# T\n${t}`).boards[0], n = b.els.filter(e => (e.k === 'eq' && e.sure) || e.k === 'mat').length, raw = b.els.some(e => !e.sure && /^(solve|derive|balance|reduce)/.test(e.raw || '')), glue = b.says.filter(s => /[$\\^_]|\d(and|plus|minus|times)|(and|plus|minus|times)\d/.test(s.text)); if (FAULTS.length || raw || n < 2 || glue.length) { bad++; console.log('BAD', t, n, FAULTS.join(), glue.map(g => g.text).join(' / ')); } }
console.log(`${T.length} workings, ${bad} bad`);
/* an unknown "plate X" must be reported, or the library stops growing by itself */
{ const { wanted } = await import('../grow.js'), r = parse('# A\n> x.\nplate Paraffin candle\n+ Wick\n'), ok = wanted(r.notes)[0] === 'Paraffin candle'; console.log('missing pictures reported: ' + ok); if (!ok) process.exitCode = 1; }
