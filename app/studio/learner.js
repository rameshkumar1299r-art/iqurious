/* What the lecture remembers about the person learning. Lives in this browser; only style() is ever put in a prompt. */
const KEY = 'iq-learner', blank = () => ({ asked: [], missed: [], right: 0, wrong: 0, style: '' }); let M = null;
export function get() { if (!M) { M = blank(); try { M = { ...M, ...JSON.parse(localStorage.getItem(KEY)) }; } catch (e) { /* first visit */ } } return M; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) { /* private window */ } };
export const set = o => { Object.assign(get(), o); save(); }, clear = () => { M = blank(); save(); };
export function asked(q, topic) { const m = get(); m.asked = [...m.asked, { q: String(q).slice(0, 160), topic: String(topic || '').slice(0, 60), d: Date.now() }].slice(-60); save(); }
// a question missed is kept until it is answered right
export function result(q, ok, topic, a, no) { const m = get(); if (ok) { m.right++; m.missed = m.missed.filter(z => z.q !== q); } else { m.wrong++; m.missed = [...m.missed.filter(z => z.q !== q), { q, a, no: (no || []).slice(0, 3), topic: topic || '', d: Date.now() }].slice(-24); } save(); }
const KIND = [[/^why\b|reason/i, 'asks why more than how: give the reason first'], [/example|instance|real life/i, 'wants concrete examples'], [/^how\b|step|derive|prove/i, 'wants every step shown'], [/mean|what is|what are|define/i, 'often asks what a word means: define terms on first use'], [/simple|again|don.?t (?:get|understand)|confus/i, 'needs a second, simpler angle']];
// one short line for the prompt: their own words first, then what the questions show
export function style() { const m = get(), out = []; if (m.style.trim()) out.push(m.style.trim().replace(/\s+/g, ' ').slice(0, 300)); const Q = m.asked.filter(z => z.topic !== 'lesson'); if (Q.length >= 3) { const best = KIND.map(([re, s]) => [Q.filter(z => re.test(z.q)).length, s]).filter(z => z[0] >= 2 && z[0] / Q.length > .3).sort((a, b) => b[0] - a[0])[0]; if (best) out.push(best[1]); } if (m.missed.length) out.push('recently missed: ' + m.missed.slice(-3).map(z => z.q.slice(0, 70)).join(' / ')); return out.join('. '); }
// a review lecture with no AI: the missed questions, asked again
export function review() { const m = get(); return m.missed.slice(-8).map(z => `# ${(z.topic || 'Once more').replace(/[|#]/g, '')} | again\n> ${z.q}\nask ${z.q} | ${[z.a + ' *', ...(z.no && z.no.length ? z.no : ['None of these', 'Not sure'])].join(' | ')}`).join('\n\n'); }
