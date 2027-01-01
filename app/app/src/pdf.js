/* pdf.js, with its letter tables read from our own files instead of a folder on a server */
import './old.js';
const bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
class Maps { async fetch({ name }) { const s = (await import('./pdfjs/cmaps.js')).default[name]; if (!s) throw new Error('No letter table ' + name); return { cMapData: bytes(s), isCompressed: true }; } }
class Faces { async fetch({ filename }) { const s = (await import('./pdfjs/fonts.js')).default[filename]; if (!s) throw new Error('No font ' + filename); return bytes(s); } }
let L = null;
export async function pdfjs() { if (L) return L; const page = typeof document !== 'undefined'; if (!page) globalThis.pdfjsWorker = await import('./pdfjs/pdf.worker.js'); L = await import('./pdfjs/pdf.js'); if (page) { try { L.GlobalWorkerOptions.workerPort = new Worker(new URL('./pdf.worker.js', import.meta.url), { type: 'module' }); } catch { globalThis.pdfjsWorker = await import('./pdfjs/pdf.worker.js'); } } return L; }
export async function openPdf(data, forText) { const l = await pdfjs(); const task = l.getDocument({ data, cMapPacked: true, CMapReaderFactory: Maps, StandardFontDataFactory: Faces, useWorkerFetch: false, verbosity: 0, isEvalSupported: false, ...(forText ? { fontExtraProperties: true, useSystemFonts: false, disableFontFace: true } : {}) }); return task.promise; }
export async function outline(doc) {
  const toc = []; try { const O = await doc.getOutline(), go = async (L, d) => { for (const z of L || []) { let p = null; try { const D = typeof z.dest === 'string' ? await doc.getDestination(z.dest) : z.dest; if (D && D[0]) p = typeof D[0] === 'object' ? await doc.getPageIndex(D[0]) : D[0]; } catch { /* a dead entry */ } if (p !== null && toc.length < 1500) toc.push({ t: String(z.title).trim().slice(0, 160), p, d }); if (d < 2) await go(z.items, d + 1); } }; await go(O, 0); } catch { /* none */ } return toc;
}
const nice = s => (typeof s === 'string' && s.trim().length > 3 && !/untitled|\.(?:pdf|docx?|dvi|indd|qxd|tex)$|^\d+$|microsoft/i.test(s.trim()) ? s.trim().slice(0, 200) : '');
export async function about(doc) { let i = {}; try { i = (await doc.getMetadata()).info || {}; } catch { /* none */ } return { title: nice(i.Title), author: nice(i.Author) }; }
