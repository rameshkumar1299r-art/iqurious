/* Every scene must answer to its own name, and a word wanted by two scenes must have one settled owner. */
import { SCENES, ALIAS } from '../kit.js'; import '../scenes.js';
const OK = new Set(['fibonacci', 'factorial', 'breathing', 'parliament']), bad = Object.keys(SCENES).filter(n => ALIAS[n] !== n && !OK.has(n) && !SCENES[n].plate);
console.log(Object.keys(SCENES).length, 'scenes,', Object.keys(ALIAS).length, 'words,', bad.length ? 'STOLEN: ' + bad.map(b => `${b} -> ${ALIAS[b]}`).join(', ') : 'none stolen'); if (bad.length) process.exitCode = 1;
