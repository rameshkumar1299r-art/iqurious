// node atlas/check.mjs [field …]   checks every map: format, prerequisites, loops, books
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { readField } from './read.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url)), ids = fs.readdirSync(dir).filter(f => f.endsWith('.txt')).map(f => f.slice(0, -4)), all = new Map(ids.map(i => [i, readField(fs.readFileSync(path.join(dir, i + '.txt'), 'utf8'), i)]));
const want = process.argv.slice(2), show = want.length ? want : ids; let bad = 0, N = 0, K = 0, V = 0;
for (const id of show) {
  const f = all.get(id), E = []; if (!f) { console.log(id + ': no such file'); bad++; continue; } E.push(...f.errors);
  for (const k of ['name', 'group', 'about']) if (!f[k]) E.push('missing ' + k); if (f.id !== id) E.push(`field: says ${f.id}`); if (f.stages.length < 3) E.push('fewer than 3 stages');
  const by = new Map(f.nodes.map(n => [n.id, n]));
  for (const n of f.nodes) {
    N++; const at = `@${n.id}: `; if (n.topics.length < 3) E.push(at + 'needs 3+ topics'); if (!(n.hours > 5 && n.hours < 900)) E.push(at + 'odd hours'); if (n.books.length < 2) E.push(at + 'needs 2+ books'); if (n.books.filter(b => b.role === 'main').length !== 1) E.push(at + 'needs exactly one main book');
    for (const q of n.needs) if (q.includes('/')) { const [a, b] = q.split('/'); if (all.has(a) && !all.get(a).nodes.some(z => z.id === b)) E.push(at + `needs ${q}, which does not exist`); } else if (!by.has(q)) E.push(at + `needs unknown ${q}`);
    for (const b of n.books) { K++; if (b.course) V++; if (!b.by) E.push(at + `"${b.title}" has no author`); if (!['main', 'easier', 'next', 'problems', 'classic', 'free'].includes(b.role)) E.push(at + `"${b.title}" role ${b.role}`); if (b.course && !b.link) E.push(at + `"${b.title}" names a course with no link`); if (b.link && !/^https?:\/\/\S+$/.test(b.link)) E.push(at + `"${b.title}" bad link`); }
  }
  const mark = {}; const walk = (i, p) => { if (mark[i] === 1) { E.push('loop: ' + [...p, i].join(' > ')); return; } if (mark[i]) return; mark[i] = 1; for (const q of (by.get(i) || { needs: [] }).needs) if (by.has(q)) walk(q, [...p, i]); mark[i] = 2; }; f.nodes.forEach(n => walk(n.id, []));
  bad += E.length; console.log(`${id}: ${f.stages.length} stages, ${f.nodes.length} subjects, ${f.nodes.reduce((a, n) => a + n.books.length, 0)} books${E.length ? `, ${E.length} problems\n  ` + E.slice(0, 25).join('\n  ') : ', ok'}`);
}
console.log(`${show.length} fields, ${N} subjects, ${K} book entries, ${V} with a checked course page, ${bad} problems`); process.exitCode = bad ? 1 : 0;
