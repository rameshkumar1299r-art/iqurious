/* The end of Chapter 1: every section with its key idea (sec/<n>.js: key = board text, recap = one spoken sentence). */
import { chapterRecap } from '../../lib/book.js';
import { SECTIONS } from '../topics.js';
const ALL = Object.keys(SECTIONS), MODS = await Promise.all(ALL.map(s => import('../sec/' + s + '.js').then(m => m.default, () => ({}))));
const ROWS = ALL.map((sec, i) => ({ sec, title: SECTIONS[sec].title, key: MODS[i].key || '', say: MODS[i].recap || '' })).filter(r => r.say);
export default chapterRecap({
  voiced: true, base: true, ch: 1, title: "Patterns in numbers", rows: ROWS,
  lines: ["Quick revision of Chapter one. One line for each section.",
    ...ROWS.map((r, i) => `[[s${i}]] Section ${r.sec.replace('.', ' point ')}. ${r.say}`),
    "That is Chapter one. Pause here and check you can say each line in your own words."],
});
