import '../scenes.js'; import '../plates.js'; import { parse } from '../lang.js'; import { TOPICS, ROWS } from '../topics.js';
let bad = 0; for (const t of TOPICS) { const S = parse('# X\n> Look.\n' + t + '\n'); const e = S.boards[0].els.find(z => z.scene || z.k === 'mat' || z.k === 'eq'); if (!e || S.notes.length) { bad++; console.log(t, '|', e ? e.k : 'NONE', '|', S.notes.map(n => n.was + ': ' + n.say).join(' / ').slice(0, 160)); } }
console.log(TOPICS.length, 'topics', bad, 'bad');

const own = new Map(); for (const r of ROWS) for (const n of r.names) { if (own.has(n) && own.get(n) !== r) { bad++; console.log('two rows for', n); } own.set(n, r); }
console.log('names twice:', bad ? 'see above' : 0);
