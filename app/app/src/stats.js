/* A few plain numbers about the books. No reading time is kept */
import { h, sheet } from './ui.js'; import { store } from './store.js'; import { coverOf } from './state.js'; import { wordList } from './learn.js';
const num = (v, t) => h('div', {}, h('b', {}, String(v)), h('span', {}, t)), count = () => { const B = store.books, on = B.filter(b => !b.done && !b.archived && (b.p > 0 || b.pct > 0)); return { all: B.length, done: B.filter(b => b.done), on, fresh: B.filter(b => !b.done && !b.archived).length - on.length }; };
export function strip() { const c = count(); return h('button.stats', { type: 'button', 'aria-label': 'Your books, more', onclick: more }, h('div.nums', {}, num(c.all, 'in library'), num(c.on.length, 'reading'), num(c.done.length, 'completed'))); }
export function more() {
  const c = count(), y = new Date().getFullYear(), at = b => b.doneAt ? new Date(b.doneAt) : null, words = wordList().length, D = [...c.done].sort((a, b) => (at(b) || 0) - (at(a) || 0));
  sheet({ title: 'Your books', cls: 'sumsheet', body: [h('div.many', {}, num(c.all, 'in library'), num(c.on.length, 'reading'), num(c.fresh, 'not started'), num(c.done.length, 'completed'), num(D.filter(b => at(b) && at(b).getFullYear() === y).length, `completed in ${y}`), num(words, words === 1 ? 'word learnt' : 'words learnt')),
    D.length ? h('div.byb', {}, h('h3', {}, 'Completed'), D.map(b => h('div.bk', {}, coverOf(b, 'mini'), h('div', {}, h('b', {}, b.title), h('span', {}, at(b) ? at(b).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : b.author || ''))))) : h('p.say', {}, 'Books you complete are listed here.')] });
}
