/* Does a passage that never names its idea still bring up the right drawing? wanted (any of) :: passage */
import '../scenes.js'; import '../plates.js'; import { seek, lostCues } from '../seek.js'; import { readFileSync } from 'fs'; import { ALIAS } from '../kit.js'; import { ROWS } from '../topics.js';
const real = n => [n, ALIAS[n.replace(/[^a-z0-9]/g, '')], ...ROWS.filter(r => r.names.includes(n)).map(r => r.names[0])].filter(Boolean).map(z => z.toLowerCase());   // every name the same drawing answers to
const T = readFileSync(new URL(process.argv.includes('2') ? './seek2.txt' : './seek.txt', import.meta.url), 'utf8').split('\n').filter(l => l.includes(' :: ')), v = process.argv.includes('-v');
let a = 0, b = 0, t0 = performance.now(); const miss = [];
for (const l of T) { const [w, s] = l.split(' :: '), W = w.split(',').flatMap(z => real(z.trim().toLowerCase())), r = seek(s, 14), i = r.findIndex(z => W.includes(z.id.toLowerCase())); if (i === 0) a++; if (i >= 0 && i < 8) b++; else miss.push(`${w} (${i}) <- ${r.slice(0, 5).map(z => z.id).join(' | ')}`); }
console.log(miss.slice(0, v ? 99 : 5).join('\n')); console.log('cues with no owner:', lostCues().join(', ') || 'none');
console.log(`${T.length} passages: first ${a}, in the top 8 ${b}, missed ${miss.length}, ${((performance.now() - t0) / T.length).toFixed(1)} ms each`); if (miss.length > T.length * .08) process.exitCode = 1;
