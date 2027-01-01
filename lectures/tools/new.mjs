// A new chapter, from names alone. Makes the folder <book>-ch<N> with everything except the teaching itself.
//   node tools/new.mjs --book "Linear Algebra" --chapter 1 --title "Vectors" --sections "Adding vectors; Length and angle"
// With your own PDF, give each section its first and last PDF page; the text is then kept in build/ for the writer only:
//   node tools/new.mjs --book "Linear Algebra" --chapter 1 --title "Vectors" --pdf C:/books/la.pdf --sections "Adding vectors @12-20; Length and angle @21-30"
// Run it again to add sections: written section files and boards are kept. --slug la picks a shorter folder name.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const book = opt('book'), n = opt('chapter') || '1', title = opt('title'), list = opt('sections'), pdf = opt('pdf'), next = opt('next');
const stop = m => { console.error(m); process.exit(1); };
if (!book || !title || !list || !/^\d+$/.test(n)) stop('usage: node tools/new.mjs --book "Name" --chapter 1 --title "Chapter title" --sections "First section; Second section" [--pdf file] [--slug short-name] [--next "Next chapter"]');
const slug = (opt('slug') || book).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || stop('give a --slug in plain letters');
const ch = `${slug}-ch${n}`, dir = path.join(SRC, ch);
const secs = list.split(';').map(s => s.trim()).filter(Boolean).map((s, i) => {
  const m = /^(?:(\d+\.\d+)\s+)?(.*?)(?:\s*@\s*(\d+)\s*-\s*(\d+))?$/.exec(s);
  return { sec: m[1] || `${n}.${i + 1}`, title: m[2], a: +m[3] || 0, b: +m[4] || 0 };
});
if (new Set(secs.map(s => s.sec)).size !== secs.length) stop('two sections have the same number');
if (pdf && !fs.existsSync(pdf)) stop('no such PDF: ' + pdf);
if (pdf && secs.some(s => !s.a || s.b < s.a)) stop('with --pdf every section needs its PDF pages, like "Adding vectors @12-20"');

const J = JSON.stringify, NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'][+n] || n;
for (const d of ['blocks', 'sec']) fs.mkdirSync(path.join(dir, d), { recursive: true });
const write = (f, s) => fs.writeFileSync(path.join(dir, f), s);
const names = J(secs.map(s => s.sec)), first = n === '1' || n === '0';

write('topics.js', `/* The sections of this chapter. Each sec/<n>.js gives its own topic names. */
export const SECTIONS = ${J(Object.fromEntries(secs.map(s => [s.sec, { title: s.title, pages: [], topics: [] }])), null, 2)};
export default Object.fromEntries(Object.keys(SECTIONS).map(s => [s, []]));
`);
write('lecture.js', `/* ${ch}: the running order. The teaching is in sec/<n>.js and blocks/. */
import topics, { SECTIONS as TS } from './topics.js';
const load = async f => { try { return (await import(f)).default; } catch (e) { console.warn(f + ': ' + e.message); return { blocks: [], captions: {} }; } };
const NAMES = ${names};
const SECS = await Promise.all(NAMES.map(s => load('./sec/' + s + '.js')));
NAMES.forEach((s, i) => { const t = SECS[i].topics; if (!t || !t.length) return; topics[s] = t.slice(); TS[s].topics = t.map(name => ({ name })); });
export default {
  id: ${J(ch)},
  title: ${J(title)},
  chapter: ${J(`Chapter ${n}  ${title}`)},
  source: ${J(`${book}, Chapter ${n}`)},
  fps: 60,
  render: { res: 1080 },
  // the free local voice; 'edge', 'eleven' and 'gemini' are the other engines (see README)
  kokoro: { voice: 'af_heart', speed: .92 },
  voice: { engine: 'kokoro', name: 'en-US-AvaMultilingualNeural', rate: '+0%', pitch: '+0Hz' },
  eleven: { voiceId: 'XrExE9yKIg1WjnnlVkGX', name: 'Matilda', model: 'eleven_multilingual_v2', stability: 0.5, similarity: 0.8, style: 0.12 },
  lead: .62, cueLead: .22, gap: .35, maxTail: 1, tail: .35,
  topics,
  // a section with no boards yet is left out
  blocks: [${first ? "'00-intro', " : ''}'0-chapter-map', ...NAMES.flatMap((s, i) => SECS[i].blocks.length ? [s + '-00-map', ...SECS[i].blocks] : []), 'z-recap'],
};
`);
write('captions.js', `/* Each section keeps its captions in sec/<n>.js. */
const NAMES = ${names};
const SECS = await Promise.all(NAMES.map(s => import('./sec/' + s + '.js').then(m => m.default, () => ({ captions: {} }))));
export default Object.assign({}, ...SECS.map(s => s.captions || {}));
`);
for (const s of secs) {
  const f = path.join(dir, 'sec', s.sec + '.js');
  if (!fs.existsSync(f)) fs.writeFileSync(f, `export default { blocks: [], captions: {}, topics: [], key: '', recap: '' };\n`);
  write(`blocks/${s.sec}-00-map.js`, `/* The title card of ${s.sec}. */
import { sectionOpener } from '../../lib/book.js';
import { SECTIONS } from '../topics.js';
const S = SECTIONS['${s.sec}'];
export default sectionOpener({
  sec: '${s.sec}', title: S.title, chapter: ${J(`Chapter ${n}  ${title}`)}, pages: S.pages, topics: S.topics,
  lines: [${J(`Section ${s.sec.replace('.', ' point ')}. ${s.title.replace(/;/g, ',')}.`)}],
});
`);
}
write('blocks/0-chapter-map.js', `/* The title card of Chapter ${n}. */
import { chapterOpener } from '../../lib/book.js';
import { SECTIONS } from '../topics.js';
const secs = Object.entries(SECTIONS).map(([sec, s]) => ({ sec, title: s.title }));
export default chapterOpener({ book: ${J(book)}, ch: ${+n}, title: ${J(title)}, pages: [], secs, lines: [${J(`Chapter ${NUM}. ${title}.`)}] });
`);
write('blocks/z-recap.js', `/* The end of Chapter ${n}: every section with its key idea (sec/<n>.js: key = board text, recap = one spoken sentence). */
import { chapterRecap } from '../../lib/book.js';
import { SECTIONS } from '../topics.js';
const ALL = Object.keys(SECTIONS), MODS = await Promise.all(ALL.map(s => import('../sec/' + s + '.js').then(m => m.default, () => ({}))));
const ROWS = ALL.map((sec, i) => ({ sec, title: SECTIONS[sec].title, key: MODS[i].key || '', say: MODS[i].recap || '' })).filter(r => r.say);
export default chapterRecap({
  voiced: true, base: true, ch: ${+n}, title: ${J(title)}, rows: ROWS,
  lines: [${J(`Quick revision of Chapter ${NUM}. One line for each section.`)},
    ...ROWS.map((r, i) => \`[[s\${i}]] Section \${r.sec.replace('.', ' point ')}. \${r.say}\`),
    ${J(`That is Chapter ${NUM}. Pause here and check you can say each line in your own words.${next ? ' Next, ' + next + '.' : ''}`)}],
});
`);
if (first) fs.copyFileSync(path.join(SRC, 'template/00-iqurious.js'), path.join(dir, 'blocks/00-intro.js'));

if (pdf) {
  const { BOOK, BOOKDIR } = await (process.env.IQ_CH = ch, import('./paths.mjs'));
  fs.mkdirSync(BOOK, { recursive: true }); fs.copyFileSync(pdf, path.join(BOOK, 'book.pdf'));
  const f = path.join(BOOKDIR, 'sections.json'), old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).filter(x => x[0] !== ch) : [];
  fs.writeFileSync(f, J([...old, ...secs.map(s => [ch, s.sec, s.title, s.a, s.b])], null, 1));
  const r = spawnSync(process.execPath, [path.join(SRC, 'tools/book.mjs'), '--ch', ch], { stdio: 'inherit' }); if (r.status) process.exit(r.status);
}
console.log(`${ch} is ready: ${secs.length} section(s).
Next: write each section by BRIEF.md (sec/<n>.js and its boards), then
  node tools/check.mjs --ch ${ch} ${secs[0].sec}
  node tools/pipe.mjs ${ch}`);
