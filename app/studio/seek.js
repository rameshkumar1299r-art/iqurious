/* One search over everything the engine can draw: scenes, ready topics, labelled pictures.
   A book rarely names the idea it is explaining, so each entry is found by its name, trigger words, cues, signature, formula and labels. */
import { SCENES, ALIAS } from './kit.js'; import { stem } from './say.js'; import { PLATES } from './plate.js'; import { ROWS } from './topics.js'; import { CUES } from './cues.js';
const STOP = new Set('a an the of to in on at by for from with as is are was were be been being it its this that these those and or but if so than then there their they them he she his her we us our you your i me my one two three first second each any all some no not can cannot could may might must will would shall should do does did done has have had how what when where which who whom whose why more most less least very much many few only just also even such same other another into onto over under up down out off about between through during before after again both either neither while until because since however whatever way thing something nothing get got goes go make made take taken give given call called use used let see show shown say said know new'.split(' '));
const toks = s => (String(s).toLowerCase().match(/[a-zα-ω][a-zα-ω'’-]*/g) || []).flatMap(w => w.split('-')).filter(w => w.length > 1 && !STOP.has(w)).map(stem).filter(w => w.length > 1);
let IX = null, seen = 0;
function build() {
  const docs = [], byName = new Map(), cue = {};
  const known = new Set([...ROWS.flatMap(r => r.names), ...[...PLATES.values()].map(p => p.title.toLowerCase())]), owner = n => { if (known.has(n)) return n; const f = n.replace(/[^a-z0-9]/g, ''), k = SCENES[f] ? SCENES[f].door || f : ALIAS[f], p = PLATES.get(k) || PLATES.get(f); return SCENES[n] && !SCENES[n].plate && !SCENES[n].door ? n : p ? p.title.toLowerCase() : k || n; };   // a cue may use any name an idea answers to
  for (const r of CUES.split('\n')) { let [n, w] = r.split(' :: '); if (w) { n = owner(n.trim()); cue[n] = (cue[n] || '') + ' ' + w; } }
  const add = (kind, id, names, parts) => { const d = { kind, id, names: names.map(n => ' ' + n.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ').filter(n => n.length > 4), w: new Map() }; for (const [txt, wt] of parts) for (const t of toks(txt)) if ((d.w.get(t) || 0) < wt) d.w.set(t, wt); docs.push(d); return d; };
  const used = new Set(), take = n => { if (cue[n]) { used.add(n); return cue[n]; } return ''; };
  for (const [k, d] of Object.entries(SCENES)) if (d.sig && !d.plate) add('scene', k, [k, ...(d.words || []).filter(w => w.length > 4)], [[k, 2.2], [(d.words || []).join(' '), 1.7], [take(k), 1.8], [d.sig.split(/ {4,}/).slice(1).join(' '), .8]]);
  for (const r of ROWS) add('topic', r.names[0], r.names, [[r.names.join(' '), 2], [r.names.map(take).join(' '), 1.8], [r.line, .5]]);
  for (const p of PLATES.values()) add('plate', p.title, p.names, [[p.names.join(' '), 2], [[...p.words].join(' '), 1.4], [p.about || '', 1], [take(p.title.toLowerCase()), 1.8], [(p.src.match(/^= ([^:\n]+):/gm) || []).join(' '), .8]]);
  const inv = new Map(); docs.forEach((d, i) => { for (const [t, w] of d.w) { if (!inv.has(t)) inv.set(t, []); inv.get(t).push([i, w]); } });
  IX = { docs, inv, lost: Object.keys(cue).filter(n => !used.has(n)) }; seen = PLATES.size;
}
const ix = () => { if (!IX || seen !== PLATES.size) build(); return IX; };
/* best first: [{kind,id,score}] */
export function seek(text, n = 12, kind) {
  const { docs, inv } = ix(), N = docs.length, sc = new Map(), hits = new Map(), low = ' ' + String(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  for (const t of new Set(toks(text))) { const L = inv.get(t); if (!L) continue; const idf = Math.log(1 + N / (L.length + 1)); for (const [i, w] of L) { sc.set(i, (sc.get(i) || 0) + w * idf); hits.set(i, (hits.get(i) || 0) + 1); } }
  const out = []; for (const [i, s] of sc) { const d = docs[i]; if (kind && d.kind !== kind) continue; let b = 0, nm = ''; for (const q of d.names) if (low.includes(q) || low.includes(q.trimEnd() + 's ')) { const z = 6 + 3 * q.trim().split(' ').length; if (z > b) { b = z; nm = q.trim(); } } out.push({ kind: d.kind, id: d.id, named: nm, hits: hits.get(i), score: (s + b) * (hits.get(i) > 1 || b ? 1 : .55) / (1 + .012 * d.w.size) }); }
  return out.sort((a, b) => b.score - a.score).slice(0, n);
}
/* only what is surely about the passage: not far weaker than the best hit, and stronger than chance for a text this long */
export function sure(text, n = 8, kind, cut = .4) { const r = seek(text, n, kind), top = r.length ? r[0].score : 0, floor = Math.min(24, 9 + .26 * new Set(toks(text)).size); return r.filter(z => z.score >= top * cut && z.score >= floor).map(z => z.id); }
export const lostCues = () => ix().lost;
