/* Reads a book's text off the screen's own thread. The first copy leads; on a computer with cores to spare it is given helpers that read pages for it. */
globalThis.setImmediate ??= f => setTimeout(f, 0);
let doc = null, onePage = null;
onmessage = async e => {
  const m = e.data; try {
    if (m.open) { const { openPdf } = await import('./pdf.js'), X = await import('./core/extract.js'); onePage = X.onePage; doc = await openPdf(new Uint8Array(m.open), true); if (m.help) { postMessage({ ready: true }); return; }
      const wait = m.helpers ? put => new Promise(yes => { globalThis.gotPages = (L, end) => { for (const [i, P, k] of L) put(i, P, k); if (end) yes(); }; postMessage({ split: doc.numPages }); }) : null;
      const R = await X.extract(doc, { from: m.from || 0, say: f => postMessage({ part: f }), ...(doc.numPages > 80 ? { early: Y => postMessage({ early: tidy(Y) }) } : {}), ...(wait ? { many: wait } : {}) }); postMessage({ done: tidy(R) }); return; }
    if (m.pages) { if (!doc) throw new Error('No book is open'); const L = []; for (const i of m.pages) L.push([i, ...await onePage(doc, i)]); postMessage({ pages: L }); return; }
    if (m.got) globalThis.gotPages(m.got, m.end);
  } catch (x) { postMessage({ error: String(x && x.message || x) }); }
};
// a formula that stands inside a sentence is read with that sentence, never a second time by itself
function tidy(X) { X.S.forEach((s, i) => { const c = X.S[i - 1], a = c && c.r[0], b = s.r[0]; if (a && b && (s.k === 'q' || s.k === 'p') && c.k === 'cap' && a[0] === b[0] && s.t.length < 160 && /^(?:fig(?:ure)?|table)\.?\s*[\d.\-]+$/i.test(c.t) && b[2] - a[2] < 18 && b[2] > a[2] && (Math.abs(a[1] + a[3] - b[1] - b[3]) < 6 || Math.abs(a[1] - b[1]) < 6)) s.k = 'cap'; });
  X.S.forEach(s => { if (s.k === 'eq' && s.i !== undefined && X.S[s.i]) s.k = 'in'; }); return X; }
