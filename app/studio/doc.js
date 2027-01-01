/* Documentary: a question becomes a narrated film of real pictures.
   With Claude, two short calls: which articles to open, then the script, written from their facts and a numbered list of real captions.
   With no AI, article() turns the encyclopedia's own words and pictures into the lecture. Text: Wikipedia, CC BY-SA 4.0. */
import { ask, pool, plain, over, FILES } from './media.js';
import { sentences } from './say.js';
import { SCENES } from './kit.js';
const EN = 'https://en.wikipedia.org/w/api.php', LIFE = /\b(grew up|grow up|childhood|early life|young|born|upbringing|raised)\b/i;

export const pickPrompt = q => `A learner asks: "${q}"
Name 6 to 10 English Wikipedia articles whose pictures and facts would let someone SEE the answer: the exact places, people, events, objects and everyday life involved, not abstract ideas. Exact article titles, most important first, one per line, nothing else.`;
export const readTitles = s => [...new Set(String(s).split('\n').map(l => l.replace(/^[\s\d.)*•-]+/, '').replace(/["“”*]|\(?https?:\S+/g, '').replace(/\s+[–—:].*$/, '').trim()).filter(l => l.length > 1 && l.length < 70))].slice(0, 10);

const clean = s => s.replace(/\s*\((?:[^()]|\([^()]*\))*\)/g, '').replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').replace(/ ([,.;:])/g, '$1').trim();
// facts and captions from the chosen articles
export async function archive(titles, q, say = () => {}) {
  say('Opening the articles'); const j = await ask(EN, { action: 'query', redirects: 1, prop: 'extracts', exintro: 1, explaintext: 1, exlimit: 20, titles: titles.join('|') }), to = new Map(((j.query || {}).redirects || []).concat((j.query || {}).normalized || []).map(r => [r.from, r.to])), real = t => { for (let i = 0; i < 3 && to.has(t); i++) t = to.get(t); return t; };
  const P = (j.query || {}).pages || [], found = titles.map(real).map(t => P.find(p => p.title === t && !p.missing && p.extract)).filter((p, i, a) => p && a.indexOf(p) === i); if (!found.length) throw Error('none of those articles were found');
  const facts = found.map(p => `${p.title}: ${take(clean(p.extract), 420)}`), main = found[0];
  try { const h = await ask(EN, { action: 'query', redirects: 1, prop: 'extracts', explaintext: 1, titles: main.title }), full = h.query.pages[0].extract || '', paras = full.split('\n').filter(z => z.length > 120 && !/^=/.test(z)).slice(3), S = paras.map((z, i) => [over(q, z) + (LIFE.test(q) && /\b(school|father|mother|farm|born|childhood|village)\b/i.test(z) ? .6 : 0) - i * .004, z]).sort((a, b) => b[0] - a[0]).slice(0, 4); facts.push(...S.map(z => `${main.title}, more: ${take(clean(z[1]), 700)}`)); } catch (e) { /* the openings are enough */ }
  say('Looking through the pictures'); const items = []; for (let i = 0; i < found.length; i++) { const p = pool(found[i].title); await Promise.race([p.job, new Promise(r => setTimeout(r, 14000))]); say(`Looking through the pictures: ${items.length} so far`); const seen = new Set(items.map(z => z.cap.toLowerCase())); p.items.filter(z => z.kind !== 'drawing' || /map|plan|diagram/i.test(z.cap)).sort((a, b) => b.rank - a.rank).filter(z => !seen.has(z.cap.toLowerCase()) && seen.add(z.cap.toLowerCase())).slice(0, i ? 9 : 14).forEach(z => items.push(z)); }
  return { titles: found.map(p => p.title), facts, items: items.slice(0, 80) };
}
const take = (s, n) => { const o = []; let c = 0; for (const z of sentences(s)) { if (c && c + z.length > n) break; o.push(z); c += z.length; } return o.join(' '); };
export function docPrompt(q, A, o = {}) {
  const more = ['timeline', 'map', 'graph', 'bars', 'talk', 'person', 'compare', 'chain', 'ask'].filter(k => SCENES[k] && SCENES[k].sig).map(k => SCENES[k].sig.split(/ {4,}/)[0]);
  return `You write a short documentary for one curious learner. Answer their question by showing it: where, who, what it looked and felt like, and why it mattered. Warm, plain, concrete; no hype.
Question: "${q}"
Write lines only:
# Claim in 2-5 words | grey qualifier      (a new board, ${o.boards || 12} in all)
> One short spoken sentence, 20 words at most.
photos 12 | caption of at most 7 words      (picture 12 from the list, filling the screen)
> Next sentence.
+ 7 | its caption      (changes to picture 7 as this sentence is spoken)
gallery 3; 8; 15      (several side by side)
Every third or fourth board may explain with a drawing instead of pictures:
${more.join('\n')}
Rules: 3 to 5 sentences a board, a new picture for almost every sentence, never the same picture twice. Speak about what the picture shows. Facts only from the list below; if a story is doubtful, say so. End by joining this world to what the person or event changed.${o.style ? '\nThis learner: ' + o.style : ''}

Facts:
${A.facts.join('\n')}

Pictures:
${A.items.map((z, i) => `${i + 1} ${z.kind === 'film' || z.kind === 'gif' ? '(moving) ' : ''}${z.cap}`).join('\n')}`;
}
// picture numbers only mean something next to their list, so the saved score names the files themselves
export const settle = (src, items) => { const f = n => { const z = items[+n - 1]; return z ? z.id.replace(/[;|]/g, ' ') : null; }; return src.split('\n').map(l => { let m; if ((m = /^\s*(photos?|film|gallery)\s+((?:#?\d{1,3}\s*[;,]?\s*)+)(\|.*)?$/i.exec(l))) { const F = m[2].match(/\d+/g).map(f).filter(Boolean); return F.length ? `${/gallery/i.test(m[1]) ? 'gallery' : 'photos'} ${F.join('; ')} ${m[3] || ''}`.trim() : ''; } if ((m = /^\s*\+\s*(?:photos?\s+)?#?(\d{1,3})\s*(\|.*)?$/.exec(l))) { const F = f(m[1]); return F ? `+ ${F} ${m[2] || ''}`.trim() : ''; } return l; }).join('\n'); };

/* ---------- no AI: the encyclopedia reads itself ---------- */
const STOP = /^(tell|me|about|the|a|an|of|in|on|to|what|who|where|when|why|how|was|were|is|are|did|do|does|like|show|explain|describe|please|environment|world|life|grew|grow|up|and|his|her|their|for|with|it|that|happen|happened|happening|history|get|got|start|started|begin|began|mean|work|works|really|so|we|do|there|if|can|could|would|should|have|had|has|from|at|by|as|you|i|childhood|early|time|during|place|kind|much|many|important|learn|teach|see)$/i, SKIP = /^(see also|references|notes|citations|external links|further reading|bibliography|sources|footnotes|gallery|works cited|explanatory notes|in popular culture)$/i;
const exists = async T => { const j = await ask(EN, { action: 'query', redirects: 1, prop: 'info', titles: T.join('|') }), P = (j.query.pages || []).filter(p => !p.missing); for (const t of T) { const n = ((j.query.redirects || []).find(r => r.from === t) || {}).to || t, p = P.find(q => q.title === n); if (p) return p.title; } return null; };
// most subjects are already an article's name, so no search is needed
async function named(n) { const up = n[0].toUpperCase() + n.slice(1), T = [...new Set([up, n.replace(/\b[a-z]/g, c => c.toUpperCase()), up.replace(/s$/, '')])], j = await ask(EN, { action: 'query', redirects: 1, titles: T.join('|'), prop: 'pageprops|langlinkscount', ppprop: 'disambiguation' }), P = ((j.query || {}).pages || []).filter(p => !p.missing && !(p.pageprops && 'disambiguation' in p.pageprops) && (p.langlinkscount || 0) >= (/ /.test(n) ? 3 : 25)); return P.length ? P.sort((a, b) => (b.langlinkscount || 0) - (a.langlinkscount || 0))[0].title : null; }
// the article most people mean: a good title match, widely read, a person when the question is about a life, never a list of meanings
export async function subject(q) {
  const w = q.replace(/[?!.,"“”]/g, '').replace(/[’']s\b/g, '').split(/\s+/), k = w.filter(z => !STOP.test(z)), name = (k.length ? k : w).join(' '), K = (k.length ? k : w).map(z => z.toLowerCase()), life = LIFE.test(q);
  let hit = await named(name);
  if (!hit) {
  const j = await ask(EN, { action: 'query', generator: 'search', gsrsearch: name, gsrlimit: 12, prop: 'pageprops|langlinkscount', ppprop: 'disambiguation|wikibase-shortdesc' }), C = ((j.query || {}).pages || []).filter(p => !(p.pageprops && 'disambiguation' in p.pageprops) && !/^(List|Index|Outline|Timeline) of/.test(p.title)); if (!C.length) return null;
  const score = p => { const T = p.title.toLowerCase().replace(/\s*\(.*\)/, '').split(/[\s–-]+/).filter(z => !STOP.test(z)), hit = K.filter(z => T.some(x => x === z || x.length > 4 && z.length > 4 && x.slice(0, 5) === z.slice(0, 5))).length, d = (p.pageprops || {})['wikibase-shortdesc'] || '', v = p.langlinkscount || 0; return 3 * hit / K.length + 1.2 * hit / Math.max(1, T.length) + 1.5 * Math.log10(v + 5) - .06 * p.index + (life && /\b(born|\d{3,4}\s*[–-]\s*\d{2,4}|c\. \d+)/.test(d) ? 1.4 : 0) + (life && /\b(film|album|series|song|novel|company|city|town)\b/i.test(d) ? -1 : 0); };
    hit = C.sort((x, y) => score(y) - score(x))[0].title; }
  const near = life ? [`Early life of ${hit}`, `Early life and career of ${hit}`] : /\b(daily|everyday)\b|life (was )?like/i.test(q) ? [`Daily life in ${hit}`, `Culture of ${hit}`] : /^\s*why\b|\bcauses?\b/i.test(q) ? [`Causes of the ${hit}`, `Causes of ${hit}`, `Origins of the ${hit}`] : null; const t = near && await exists(near); return t ? { title: t, main: hit } : { title: hit, main: hit };
}
export async function article(q, o = {}) {
  const s0 = o.title ? { title: o.title, main: o.title } : await subject(q), t = s0 && s0.title; if (!t) throw Error('no article was found'); const doc = (await ask(EN, { action: 'parse', page: t, prop: 'text', redirects: 1, disableeditsection: 1, disabletoc: 1 })).parse, h = doc.text.replace(/<table[\s\S]*?<\/table>/g, ''), title = doc.title, main = s0.main === s0.title ? title : s0.main, B = [], N = o.boards || 14; let head = title, skip = false;
  for (const m of h.matchAll(/<h([23])[^>]*>([\s\S]*?)<\/h\1>|<p\b[^>]*>([\s\S]*?)<\/p>/g)) {
    if (m[1]) { head = plain(m[2]).replace(/\[.*$/, ''); if (m[1] === '2') skip = SKIP.test(head); continue; } if (skip) continue; const links = [...m[3].matchAll(/<a[^>]*href="\/wiki\/([^"#:]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(z => { let n = z[1]; try { n = decodeURIComponent(n); } catch (e) { /* as it is */ } return { n: n.replace(/_/g, ' '), s: plain(z[2]) }; }).filter(z => !/^\d|century|^list of|language$|style and new|old style|calendar|disambiguation|^(help|file|category):/i.test(z.n) && z.s.length > 2), S = sentences(clean(plain(m[3]))).filter(z => z.split(' ').length > 3 && z.split(' ').length < 46); const S1 = S.filter(z => !/:$/.test(z) && !/^(the following|this (article|section|page|list)|for (other|the|a|an)\b.*\b(see|article)|see also|main article|note that|coordinates)\b/i.test(z) && !/\b(is part of a (biography|series)|this article)\b/i.test(z)), last = B[B.length - 1]; if (!S1.length) continue; if (last && last.head === head && (last.S.length < 3 || S1.length < 2)) { last.S.push(...S1); last.links.push(...links); } else B.push({ head, S: S1, links });
  }
  const rank = B.map((b, i) => ({ b, i, s: over(q, b.head + ' ' + b.S.join(' ')) + (LIFE.test(q) && /birth|early|child|educat|family|school|born/i.test(b.head) ? 1 : 0) + (i === 0 ? (LIFE.test(q) ? .4 : 2) : 0) - (LIFE.test(q) && /overview|legacy|death|later|honou?rs|awards|views/i.test(b.head) ? 1.5 : 0) + Math.min(.5, .12 * b.links.filter(z => /^[A-Z]/.test(z.s)).length) + (/overview|life|origin|background|history/i.test(b.head) ? .2 : 0) - i * .01 })).sort((a, b) => b.s - a.s).slice(0, N).sort((a, b) => a.i - b.i), out = [], done = new Set([title, main]), heads = new Set(); let words = 0;
  for (const { b } of rank) for (let k = 0; k < Math.min(b.S.length, 8) && out.length < N; k += 4) { const S = b.S.slice(k, k + 4), y = (S.join(' ').match(/\b1\d{3}\b|\b20\d\d\b/g) || []), q2 = y.length ? (y[0] === y[y.length - 1] ? y[0] : `${Math.min(...y)} to ${Math.max(...y)}`) : ''; const l0 = heads.has(b.head) && b.links.find(z => !heads.has(z.n) && z.s.length < 34 && /^[A-Z]/.test(z.s) && S.slice(0, 3).join(' ').includes(z.s)), h1 = (l0 ? l0.s.replace(/^./, c => c.toUpperCase()) : b.head).replace(/[|#]/g, ''); heads.add(b.head); if (l0) heads.add(l0.n); const L = [`# ${h1}${q2 ? ' | ' + q2 : ''}`]; let first = true, n = 0; for (const s of S) { L.push('> ' + s); const l = b.links.find(z => !done.has(z.n) && s.includes(z.s) && /[A-Z]/.test(z.s)); if (first) { first = false; if (l && out.length) { done.add(l.n); n++; L.push(`photos ${l.n} | ${l.n.replace(/\s*\(.*\)/, '')}`); continue; } L.push(`photos ${main}`); } if (l && n < 4) { done.add(l.n); n++; L.push(`+ ${l.n} | ${l.n.replace(/\s*\(.*\)/, '')}`); } words += s.split(' ').length; } out.push(L.join('\n')); }
  return { title, src: out.join('\n\n') + `\n\n# Where this came from\n- Words: Wikipedia, “${title}”, CC BY-SA 4.0\n- Pictures: Wikimedia Commons, credited under each one\n`, words, credit: `Text from the Wikipedia article “${title}”, CC BY-SA 4.0` };
}
void FILES;
