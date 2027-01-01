/* What the app knows about its reader: maths level, what was studied before, the words looked up; and how a lecture should be told */
import { h, btn, icon, sheet, seg, rich, toast } from './ui.js'; import { store } from './store.js'; import { ai } from './claude.js';
export const LEVELS = [['Just starting', 'Numbers, fractions and percentages', 'arithmetic with whole numbers, fractions and percentages; letters in formulas are new'], ['School algebra', 'Equations, graphs of lines, powers', 'school algebra: solving equations, lines, powers and roots; no trigonometry, no calculus'], ['Before calculus', 'Functions, trigonometry, logarithms', 'functions, trigonometry, exponentials and logarithms; no calculus yet'], ['Calculus', 'Derivatives and integrals', 'single-variable derivatives and integrals; little linear algebra or proof'], ['University maths', 'Linear algebra, proofs, several variables', 'calculus, linear algebra and reading proofs']];
export const DEPTH = [['Short', 'About half: the ideas told briefly', -1], ['Full book', 'Every sentence, as it is written', 0], ['Longer', 'Hard sentences are explained again in easy words', 1]];
export const depthAt = d => Math.max(0, DEPTH.findIndex(q => q[2] === Math.sign(d || 0)));
export const depth = () => ai.sample ? Math.sign(store.kv.set.depth || 0) : 0;
/* put into every request to Claude */
export const learner = () => {
  const L = store.kv.learner || {}, o = []; if (L.math) o.push(`Their maths level: ${LEVELS[L.math - 1][2]}. Whatever goes beyond that is explained from what they do know, naming every symbol the first time; what they know is not explained again.`); if (L.know) o.push(`Already studied: ${L.know}`); if (L.text) o.push(L.text); return o.length ? `\nHow this reader learns best (follow it):\n${o.join('\n')}\n` : '';
};
const keep = o => store.keep('learner', { ...store.kv.learner, ...o, at: Date.now() }).then(() => store.tell());
const pickRow = (L, now, put, label) => { const e = h('div.rows.pickone', { role: 'radiogroup', 'aria-label': label }), draw = v => e.replaceChildren(...L.map(([t, s], i) => h('button.row' + (i === v ? '.on' : ''), { type: 'button', role: 'radio', 'aria-checked': String(i === v), onclick: () => { draw(i); put(i); } }, h('span', {}, t, h('small', {}, s)), i === v ? icon('check', 20) : ''))); draw(now); return e; };
export function learnSheet() {
  const L = store.kv.learner || {}; let math = L.math || 0; const know = h('textarea.field', { rows: 2, value: L.know || '', placeholder: 'For example: Calculus, chapters 1 to 4, school physics', 'aria-label': 'What you have studied', maxLength: 600 }), f = h('textarea.field', { rows: 5, value: L.text || '', placeholder: 'For example: show a picture first, then the formula.', 'aria-label': 'Notes on how you learn', maxLength: 1500 });
  const s = sheet({ title: 'How you learn', cls: 'tall', body: [h('p.say', {}, 'Claude reads this before every answer and every lecture.'), h('h3.sub', {}, 'Your maths level'), pickRow(LEVELS.slice(2), math ? Math.max(0, math - 3) : -1, i => { math = i + 3; }, 'Your maths level'), h('h3.sub', {}, 'Already studied'), know, h('h3.sub', {}, 'Notes'), h('p.say', {}, 'Claude adds to these from the questions you ask. You can change or clear them.'), f, h('button.pill.ink.wide', { type: 'button', onclick: () => { keep({ math, know: know.value.trim(), text: f.value.trim() }); s.shut(); } }, 'Save')] });
}
/* before a lecture is made: how deep it should go, and for whom */
export function filmSheet(R, o = {}) {
  if (!ai.sample && typeof o.go !== 'function') return R.watch({ ...o, go: 1 }); const L = store.kv.learner || {}; let math = L.math || 0, d = Math.sign(store.kv.set.depth || 0); const s = sheet({ title: 'Convert to video', body: [h('h3.sub', {}, 'Length'), pickRow(DEPTH, depthAt(d), i => { d = DEPTH[i][2]; }, 'Length'), h('h3.sub', {}, 'Your maths level'), pickRow(LEVELS.slice(2), math ? Math.max(0, math - 3) : -1, i => { math = i + 3; }, 'Your maths level'), h('div.stickgo', {}, h('button.pill.ink.wide', { type: 'button', onclick: () => { store.set('depth', d); keep({ math: math || 4 }); s.shut(); if (typeof o.go === 'function') o.go(); else R.watch({ ...o, go: 1 }); } }, icon('play', 17), 'Start'))] });
}

/* ---------- words learnt ---------- */
const all = () => store.kv.words || {}, key = w => w.toLowerCase().trim(); export const saved = w => { const q = all()[key(w)]; return q && !q.x ? q : null; };
export const learnt = q => { const was = saved(q.w); store.keep('words', { ...all(), [key(q.w)]: { ok: was ? was.ok : 0, at: was ? was.at : Date.now(), ...q, ch: Date.now() } }).catch(() => {}); };
export const wordList = () => Object.values(all()).filter(q => !q.x).sort((a, b) => b.at - a.at);
const change = (q, o) => store.keep('words', { ...all(), [key(q.w)]: { ...q, ...o, ch: Date.now() } }).catch(() => {});
const bare = m => m.replace(/\*\*Uses\*\*[\s\S]*/, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
export function wordsSheet() {
  const body = h('div', {}), s = sheet({ title: 'Words learnt', cls: 'tall', body, done: () => store.tell() }); let q = '';
  const list = () => {
    const W = wordList(), due = W.filter(w => (w.ok || 0) < 3), rows = h('div.rows', {}), f = h('input.field', { type: 'search', placeholder: 'Find a word', 'aria-label': 'Find a word', value: q, oninput: e => { q = e.target.value; fill(); } }); s.title('Words learnt');
    const fill = () => { const L = W.filter(w => key(w.w).includes(key(q))); rows.replaceChildren(...(L.length ? L.map(w => h('button.row', { type: 'button', onclick: () => one(w) }, h('span', {}, h('b.wl', {}, w.w), h('small', {}, bare(w.m).slice(0, 110))), (w.ok || 0) > 2 ? icon('check', 18) : icon('next', 18))) : [h('p.say', {}, W.length ? 'No such word.' : 'Double-tap a word in a book to see its meaning. It is kept here to go over later.')])); }; fill();
    body.replaceChildren(W.length ? h('button.pill.ink.wide', { type: 'button', onclick: () => revise(due.length ? due : W) }, due.length ? `Revise ${due.length} ${due.length === 1 ? 'word' : 'words'}` : 'Revise them all again') : '', W.length > 8 ? f : '', rows);
  };
  const full = w => { const d = h('div.txt', {}); d.innerHTML = rich(w.m); return d; }, from = w => h('p.sumn', {}, `${w.t}, page ${w.p + 1}`);
  const one = w => body.replaceChildren(h('button.link', { type: 'button', onclick: list }, 'All words'), h('h3.bigword', {}, w.w), w.s ? h('p.insay', {}, w.s) : '', full(w), from(w), h('button.pill', { type: 'button', onclick: () => { change(w, { x: 1, m: '', s: '' }); list(); toast('Removed.'); } }, 'Remove this word'));
  const revise = W => { const Q = [...W].sort((a, b) => (a.ok || 0) - (b.ok || 0) || a.at - b.at).slice(0, 20), n = Q.length; let k = 0, good = 0; const card = () => { if (k >= Q.length) { s.title('Words learnt'); body.replaceChildren(h('div.revise', {}, h('h3.bigword', {}, `${good} of ${n} known`), h('p.say', {}, 'A word known three times is ticked off.'), h('button.pill.ink.wide', { type: 'button', onclick: list }, 'Done'))); return; } const w = Q[k], open = h('div.answer', {}), say = ok => { change(w, { ok: ok ? (w.ok || 0) + 1 : 0 }); if (ok) good++; k++; card(); }; s.title(`${k + 1} of ${n}`); body.replaceChildren(h('div.revise', {}, h('h3.bigword', {}, w.w), w.s ? h('p.insay', {}, w.s) : '', open, h('div.two', {}, h('button.pill.ink.wide', { type: 'button', onclick: e => { open.append(full(w), from(w)); e.currentTarget.parentNode.replaceChildren(h('button.pill', { type: 'button', onclick: () => say(false) }, 'Again'), h('button.pill.ink', { type: 'button', onclick: () => say(true) }, 'I know it')); } }, 'Show the meaning')))); }; card(); };
  list();
}
void btn; void seg;
