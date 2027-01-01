// One file with everything a section writer (a person or an AI) must read: the brief, the engine API, and one
// finished example section, then every engine function by name.
//   node tools/pack.mjs     → build/writer-pack.md (run again after editing any of these)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(SRC, 'build', 'writer-pack.md');
const D = path.join(SRC, 'demo-ch1');
const parts = [
  ['The brief', path.join(SRC, 'BRIEF.md'), 'md'],
  ['Engine API', path.join(SRC, 'lib', 'API.md'), 'md'],
  ['Example section file', path.join(D, 'sec', '1.1.js'), 'js'],
  ...fs.readdirSync(path.join(D, 'blocks')).filter(f => /^1\.1-0[1-9]/.test(f)).map(f => [`Example board ${f}`, path.join(D, 'blocks', f), 'js']),
];
let s = '# Writer pack: read this once, whole\n';
for (const [title, f, lang] of parts) s += `\n\n## ${title}\n\n` + (lang === 'md' ? fs.readFileSync(f, 'utf8') : '```js\n' + fs.readFileSync(f, 'utf8') + '\n```');
// every export of the engine as one line (file: name(params)), so nothing has to be looked up in lib/*.js
s += '\n\n## Every engine export (signatures only; API.md explains the main ones)\n\n```\n';
for (const f of fs.readdirSync(path.join(SRC, 'lib')).filter(f => f.endsWith('.js')).sort()) {
  const t = fs.readFileSync(path.join(SRC, 'lib', f), 'utf8');
  const sig = [...t.matchAll(/^export\s+(?:async\s+)?function\s*\*?\s*(\w+)\s*\(([^)]*)\)/gm)].map(m => `${m[1]}(${m[2].replace(/\s+/g, ' ').trim()})`)
    .concat([...t.matchAll(/^export\s+(?:const|let|class)\s+(\w+)/gm)].map(m => m[1]));
  if (sig.length) s += `${f}: ${sig.join(' · ')}\n`;
}
s += '```\n';
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, s);
console.log(`${OUT}  (${(s.length / 1000).toFixed(0)}k characters, about ${Math.round(s.length / 3.6 / 1000)}k tokens)`);
