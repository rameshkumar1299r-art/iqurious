// node tests/cover.mjs topics.txt : which plain topic names draw nothing, and what each of the others becomes (-v)
import fs from 'fs'; import '../scenes.js'; import '../plates.js'; import {parse} from '../lang.js';
const [f, v] = process.argv.slice(2), T = fs.readFileSync(f, 'utf8').split('\n').map(z => z.trim()).filter(z => z && !z.startsWith('#')); let miss = [];
for (const t of T) { const b = parse(`# X\n> Look.\n${t}\n`).boards[0], e = b.els.find(z => z.scene || z.k === 'eq' || z.k === 'mat'); if (!e) miss.push(t); else if (v) console.log(t.padEnd(34), e.k, '|', String(e.raw).slice(0, 70)); }
console.log(`${T.length - miss.length} of ${T.length} drawn. Nothing for: ${miss.join('; ')}`);
