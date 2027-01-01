/* What the screens share: the speaker, the theme, the way from one screen to the next */
import { Speaker } from './voice.js'; import { kokoro } from './kokoro.js'; import { store, sync } from './store.js'; import { look } from './book.js'; import { toast, closeTop, h } from './ui.js';
export const VERSION = '%VERSION%';
export const app = { speaker: new Speaker(), claude: window.claude || null, dictation: null, screen: null, open: null, go: null, kokoro }; app.speaker.kok = kokoro;
const dark = matchMedia('(prefers-color-scheme: dark)');
export const isDark = () => { const t = store.kv.set?.theme; if (t === 'dark' || t === 'light') return t === 'dark'; const r = document.documentElement.getAttribute('data-theme'); return r ? r === 'dark' : dark.matches; };
export function theme() { const d = document.documentElement, on = isDark(); d.classList.toggle('dark', on); d.style.colorScheme = on ? 'dark' : 'light'; d.style.setProperty('--tz', store.kv.set?.tz || 1); for (const f of app.themed || []) f(); }
// one size for all long text outside the page: answers, summaries, transcript, timestamps
export function textZoom(d) { const v = Math.round(Math.max(.8, Math.min(2, (store.kv.set.tz || 1) + d * .1)) * 10) / 10; store.set('tz', v); document.documentElement.style.setProperty('--tz', v); }
dark.addEventListener('change', theme);
export function voicePrefs() { const s = store.kv.set; app.speaker.kind = s.voiceKind && s.voiceKind !== 'off' && s.voiceKind !== 'auto' ? s.voiceKind : 'claude'; app.speaker.name = s.voice || ''; if (app.speaker.name.startsWith('kokoro:')) kokoro.voice = app.speaker.name.slice(7); }
const hex = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
/* files → books. Each is looked at once; its text is read when it is opened */
export async function addFiles(files, shelf, gid) {
  let last = null, n = 0; for (const f of files) {
    if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) { toast(`“${f.name}” is not a PDF.`); continue; }
    const wait = { id: 'w' + Math.random(), wait: true, title: f.name.replace(/\.pdf$/i, '') }; app.waiting.push(wait); store.tell();
    try { const buf = await f.arrayBuffer(), id = await hex(buf), old = store.book(id); if (old && !old.away && await store.file(id).catch(() => null)) { if (old.archived) await store.card(old, { archived: false }); last = old; toast('This book is already in your library.'); continue; }
      await new Promise(r => setTimeout(r, 30)); const { doc, meta } = await look(new Uint8Array(buf), f.name); doc.destroy(); const blob = new Blob([buf], { type: 'application/pdf' }); await store.keepFile(id, blob); const b = old || { id, added: Date.now(), p: 0, pct: 0, shelf: shelf || store.kv.shelves[0], order: -Date.now() }; await store.card(b, { ...(old ? {} : meta), size: buf.byteLength, away: false, ...(gid ? { gid } : {}) }, true); last = b; n++; if (sync.on) sync.send(b, blob).catch(() => {});
    } catch (e) { console.error(e); toast(/password/i.test(e.message) ? `“${wait.title}” is locked with a password.` : /room/.test(e.message) ? e.message : `“${wait.title}” could not be opened. It may be damaged.`); } finally { app.waiting = app.waiting.filter(w => w !== wait); store.tell(); }
  } return { last, n };
}
app.waiting = [];
export const pick = shelf => { const f = document.getElementById('pick'); f.value = ''; f.onchange = () => addFiles([...f.files], shelf); f.click(); };
/* a cover, or a plain one with the title when the file has none */
// one size for every cover: a different shape is met half by trimming, half by easing, and nothing is padded
const fitted = (r, R = 1.36) => { if (!r || Math.abs(r / R - 1) < .02) return null; if (r / R < .7 || r / R > 1.4) return 'object-fit: contain'; const k = Math.sqrt(Math.max(R / r, r / R)) * 100; return r < R ? `width: ${k.toFixed(1)}%; left: ${(50 - k / 2).toFixed(1)}%` : `height: ${k.toFixed(1)}%; top: ${(50 - k / 2).toFixed(1)}%`; };
export function coverOf(b, cls = '') { const e = h('span.cover' + (cls ? '.' + cls : ''), {}, b.cover ? h('img', { src: b.cover, alt: '', draggable: false, decoding: 'async', style: fitted(b.ratio) }) : h('span.plaincover', {}, b.title)); if (b.done) e.classList.add('done'); if (b.away) e.classList.add('away'); return e; }
/* Back: what is on top closes first, then the book, then the tab */
let guard = false; export function backable() { if (guard) return; guard = true; try { history.pushState({ iq: 1 }, ''); } catch { /* not allowed in this frame */ } }
addEventListener('popstate', () => { guard = false; if (closeTop() || app.screen && app.screen.back()) { if (app.screen) backable(); } });
