/* A PDF becomes a book: cover, contents, and every sentence with its place on the page. All of it on this device. */
import { openPdf, outline, about } from './pdf.js';
export async function cover(doc, wide = 420) { const pg = await doc.getPage(1), v = pg.getViewport({ scale: 1 }), k = wide / v.width, c = document.createElement('canvas'); c.width = wide; c.height = Math.round(Math.min(v.height * k, wide * 1.7)); await pg.render({ canvasContext: c.getContext('2d', { alpha: false }), viewport: pg.getViewport({ scale: k }) }).promise; return { url: c.toDataURL('image/jpeg', .82), ratio: +(c.height / c.width).toFixed(4) }; }
export async function look(bytes, name) { const doc = await openPdf(bytes.slice(0)), a = await about(doc), c = await cover(doc); const file = name.replace(/\.pdf$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim(); return { doc, meta: { title: a.title || file, author: a.author, pages: doc.numPages, cover: c.url, ratio: c.ratio } }; }
// say({part, early}); the answer is the whole text. Nothing here blocks the screen.
export function readText(bytes, doc, say, from = 0) {
  const cores = navigator.hardwareConcurrency || 4, small = matchMedia('(pointer: coarse)').matches, N = doc.numPages, hands = N < 60 || small || cores < 6 || bytes.byteLength > 9e7 ? 0 : Math.min(5, cores - 3);
  const all = [], stop = () => { for (const w of all) w.terminate(); };
  const job = (async () => {
    const toc = await outline(doc), X = await new Promise((yes, no) => {
      const make = () => { const w = new Worker(new URL('./read.worker.js', import.meta.url), { type: 'module' }); all.push(w); return w; }, W = make(); let at = 0, busy = 0;
      W.onerror = e => no(new Error(e.message || 'This browser could not read the text.'));
      W.onmessage = e => { const m = e.data; if (m.error) return no(new Error(m.error)); if (m.part !== undefined) say({ part: m.part }); if (m.early) { m.early.toc = toc; m.early.early = true; say({ early: m.early }); } if (m.done) yes(m.done);
        if (m.split) { busy = hands; for (let i = 0; i < hands; i++) { const h = make(); let over = false; const end = () => { if (over) return; over = true; h.terminate(); if (!--busy) W.postMessage({ got: [], end: true }); }, next = () => { if (at >= N) return end(); const T = []; while (T.length < 12 && at < N) T.push((from + at++) % N); h.postMessage({ pages: T }); }; h.onerror = end; h.onmessage = q => { if (q.data.error) return end(); if (q.data.pages) W.postMessage({ got: q.data.pages }); if (q.data.pages || q.data.ready === true) next(); }; h.postMessage({ open: bytes.slice(0).buffer, help: true }); } } };
      W.postMessage({ open: bytes.slice(0).buffer, helpers: hands, from });
    }); X.toc = toc; return X;
  })().finally(stop); return { job, stop };
}
/* the parts of a book: its own contents, or its larger headings */
export function parts(X, N) {
  let L = X && X.toc && X.toc.length > 2 ? X.toc : X ? X.heads.filter(h => h.z >= X.body * 1.25 && /[A-Za-z]{3}/.test(h.t) && !/intentionally/i.test(h.t)).map(h => ({ t: h.t, p: h.p, d: h.z >= X.body * 1.9 ? 0 : 1 })) : [];
  L = L.map((z, i) => ({ ...z, n: i })).sort((a, b) => a.p - b.p || a.n - b.n); L.forEach((z, i) => { let j = i + 1; while (j < L.length && L[j].d > z.d) j++; z.to = j < L.length ? Math.max(z.p + 1, L[j].p) : N; }); return L;
}
export const topicAt = (L, p) => { let r = null; for (const z of L) if (z.p <= p && p < z.to && (!r || z.d >= r.d)) r = z; return r; };
export const chapterAt = (L, p) => { let r = null; for (const z of L) if (z.p <= p && p < z.to && (!r || z.d < r.d)) r = z; if (r && r.to - r.p > 120) { const q = L.filter(z => z.p <= p && p < z.to && z.d === r.d + 1).pop(); if (q) r = q; } return r; };
export const READ = new Set(['h', 'p', 'q', 'eq']);
export const textOf = (X, p0, p1, max = 60000) => { let o = ''; for (let i = X.first[p0] ?? 0; i < X.S.length; i++) { const s = X.S[i]; if (s.p >= p1) break; if (READ.has(s.k) || s.k === 'cap') o += (s.k === 'h' ? `\n\n## ${s.t}\n` : (s.k === 'q' ? '\n' : ' ') + s.t); if (o.length > max) break; } return o.trim(); };
