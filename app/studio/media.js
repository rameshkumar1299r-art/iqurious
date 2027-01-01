/* The picture library: photographs, paintings, maps, animated GIFs and film from Wikipedia and Wikimedia Commons.
   Free licences only, always with a credit. The sites are asked for a subject by name and are never told anything about the reader.
   One request at a time, with a pause between; when a site says "too busy" we wait. Nothing is fetched until a board needs it. The last 500 answers and pictures are kept for replay and for offline; older ones go.

   pool('Woolsthorpe Manor')   a growing list of pictures of one subject        best(items, sentence)   the one that fits what is being said
   bitmap(item)                the picture itself, or null while it loads       frame(item, t)          the frame of a film or GIF at time t      */
import { stem, content } from './say.js';

export const MEDIA = { on: false, onload: null, gap: 320, asked: 0, busy: '', most: 500 };
const EN = 'https://en.wikipedia.org/w/api.php', CO = 'https://commons.wikimedia.org/w/api.php', zz = ms => new Promise(r => setTimeout(r, ms)), told = k => { if (MEDIA.onload) MEDIA.onload(k); };
const opt = { referrerPolicy: 'no-referrer', credentials: 'omit' }, KEEP = 'iq-media-1'; let shelf; const box = () => (shelf ??= typeof caches === 'undefined' ? Promise.resolve(null) : caches.open(KEEP).catch(() => null));
const kept = async u => { const c = await box(); return c ? c.match(u).catch(() => null) : null; }, keep = async (u, r) => { const c = await box(); if (!c) return; await c.put(u, r).catch(() => {}); if (++puts % 25 === 0) { const K = await c.keys(); for (const k of K.slice(0, Math.max(0, K.length - MEDIA.most))) await c.delete(k); } }; let puts = 0;

/* ---------- asking politely ---------- */
let tired = 0, rest = 0, busy = false; const mem = new Map(), Q = [];
// the subject asked for first is finished first
const turn = async () => { if (busy) return; busy = true; while (Q.length) { Q.sort((a, b) => a.pri - b.pri); await Q.shift().go(); } busy = false; };
export function ask(base, q, pri = 0) {
  const u = base + '?' + new URLSearchParams({ format: 'json', formatversion: 2, origin: '*', ...q }); if (mem.has(u)) return mem.get(u);
  const p = (async () => {
    const old = await kept(u); if (old) return old.json(); if (!MEDIA.on) throw Error('off'); if (q.gsrsearch && Date.now() < tired) throw Error('search is resting');
    return new Promise((ok, no) => { Q.push({ pri, go: async () => { try { ok(await (async () => {
      for (let k = 0; ; k++) {
        const w = rest - Date.now(); if (w > 0) await zz(w); MEDIA.asked++; let r, j = null; try { r = await fetch(u, opt); j = await r.clone().json(); } catch (e) { MEDIA.last = String(e); if (!r) { if (typeof navigator !== 'undefined' && navigator.onLine === false) { rest = Date.now() + 1500; throw Error('no connection'); } r = { status: 429, headers: new Headers() }; } }
        const slow = r.status === 429 || r.status >= 500 || (j && j.error && /busy|ratelimit|maxlag/.test(j.error.code)); if (slow && q.gsrsearch) { tired = Date.now() + 45000; rest = Date.now() + 700; throw Error('search is busy'); } rest = Date.now() + (slow ? Math.max(+(r.headers.get('retry-after') || 0) * 1000, 4000 * 2 ** k) : MEDIA.gap);
        if (slow && k < 3) { MEDIA.busy = 'The picture library is busy. Waiting a moment.'; continue; } MEDIA.busy = ''; if (slow || !j || j.error) throw Error((j && j.error && j.error.info) || 'http ' + r.status); await keep(u, r); return j;
      }
    })()); } catch (e) { no(e); } } }); turn(); });
  })(); mem.set(u, p); p.catch(() => mem.delete(u)); return p;
}

/* ---------- from a file's record to something that can be shown ---------- */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', ndash: '–', mdash: '—' };
export const plain = s => String(s || '').replace(/<(style|script|sup|table)[\s\S]*?<\/\1>/gi, '').replace(/<[^>]*>/g, ' ').replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? ' ')).replace(/\s+/g, ' ').replace(/ ([,.;:)]|['’]s\b)/g, '$1').replace(/\( /g, '(').trim();
const FREE = /^(pd|public domain|cc[ -]|cc0|fal|gfdl|gpl|lgpl|mit|ogl|open government|no restrictions|attribution|copyrighted free|free art|kogl)/i, JUNK = /\b(icon|logo|symbol|pictogram|button|arrow|flag of|coat of arms|blason|flag$|sign (in|at)|plaque|stub|ambox|edit-ltr|question book|padlock|semi-protection|commons|wikisource|wiki\w*|red pog|map marker|speaker|audio|signature|autograph|qr ?code|barcode|location map|relief map|folder hexagonal|portal|nuvola|crystal clear)\b/i;
// things a lecture should not put on the screen unasked
const NOT = /\b(nud(e|es|ity|ism)|naked|topless|erotic\w*|porn\w*|sex|sexual|penis|vulva|vagina\w*|genital\w*|breasts?|bondage|fetish|corpses?|cadavers?|autopsy|mutilat\w*|decapitat\w*|gore)\b/i;
export const tidyName = t => t.replace(/^File:/, '').replace(/\.\w{3,4}$/, '').replace(/_/g, ' ').replace(/\s*[-–(]*\s*geograph(\.org\.uk)?\s*[-–]?\s*\d*\)?/i, '').replace(/\b(DSC|IMG|LEO|PIA|KSC|DSCN|P)[\s-]?\d[\w-]*/g, '').replace(/\b(Wellcome )?[LVM]\d{7}\b/g, '').replace(/\s*\(\d{5,}\)|\s+\d{5,}$/g, '').replace(/\s*\(\d{1,2}\)\s*$/, '').replace(/\s+/g, ' ').replace(/^[\s\-–,.]+|[\s\-–,.]+$/g, '');
const short = (s, n = 110) => { s = s.replace(/^(English|Description)\s*:\s*/i, '').trim(); const a = /^.{12,}?[.!?](?=\s+[A-Z"“]|$)/.exec(s); if (a && !/\b(St|Mr|Dr|c|ca|No|vs|b|d|[A-Z])\.$/.test(a[0])) s = a[0]; s = s.replace(/\.$/, ''); return s.length <= n ? s : cutAt(s, n); };
const cutAt = (s, n) => { const h = s.slice(0, n), c = Math.max(h.lastIndexOf(', '), h.lastIndexOf('; '), h.lastIndexOf(' – '), h.lastIndexOf(' (')); return c > 24 ? h.slice(0, c) : h.replace(/[\s,;(]*\S*$/, '') + '…'; };
function item(p, topic, rank) {
  const v = (p.videoinfo || p.imageinfo || [])[0]; if (!v || !v.url) return null; const m = v.extmetadata || {}, val = k => plain((m[k] || {}).value), lic = val('LicenseShortName'), name = tidyName(p.title), desc = val('ImageDescription').slice(0, 500), mime = v.mime || '';
  if (!FREE.test(lic) || /non-?free|fair use/i.test(lic) || JUNK.test(p.title.replace(/[_-]/g, ' ')) || NOT.test(p.title.replace(/[_-]/g, ' ') + ' ' + desc)) return null;
  const film = /^video|ogg/.test(mime) && (v.duration || 0) > 0, svg = /svg/.test(mime), gif = /gif/.test(mime); if (!film && !/^image\/(jpe?g|png|gif|svg|webp|tiff)/.test(mime)) return null;
  if (!film && !gif && Math.max(v.width, v.height) < (svg ? 250 : 420) || v.width / v.height > 4.5 || v.height / v.width > 3) return null;
  let src = null; if (film) { const D = (v.derivatives || []).filter(d => /webm|mp4/.test(d.type || d.src || '') && !/\.mov$/.test(d.src) && !/audio/.test(d.type || '')).map(d => ({ u: d.src, h: d.height || +(/(\d+)p/.exec(d.transcodekey || d.shorttitle || '') || [])[1] || 0 })).filter(d => d.h && d.h <= 760).sort((a, b) => b.h - a.h); src = (D[0] || {}).u || (/webm|mp4/.test(mime) && v.size < 4e7 ? v.url : null); if (!src) return null; }
  const who = val('Artist').replace(/^\S+\.(?:jpe?g|png|svg|gif|tiff?)\s*:?\s*/i, ''), by = who.length > 40 ? who.slice(0, 40).replace(/[\s,(]*\S*$/, '') + '…' : who;
  return { id: p.title.replace(/_/g, ' '), topic, rank, name, desc, cap: name.length > 9 && !/\d{4,}/.test(name.replace(/\b1\d{3}|20\d\d\b/g, '')) ? short(name, 90) : short(desc || name), url: v.thumburl && !(gif && v.size < 6e6) ? v.thumburl : v.url, w: v.width, h: v.height, kind: film ? 'film' : gif ? 'gif' : svg ? 'drawing' : 'photo', bytes: v.size, src, len: v.duration || 0, credit: [by.replace(/^(.{4,}?) \1$/, '$1'), lic, 'Wikimedia Commons'].filter(Boolean).join(' · ') };
}
const INFO = { prop: 'videoinfo', viprop: 'url|size|mime|derivatives|extmetadata', viurlwidth: 1280, viextmetadatafilter: 'LicenseShortName|Artist|ImageDescription', viextmetadatalanguage: 'en' }, list = j => ((j.query && j.query.pages) || []).slice().sort((a, b) => (a.index || 0) - (b.index || 0));

/* ---------- one subject ---------- */
const POOL = new Map(); export const FILES = new Map();
const add = (P, L, front) => { let n = 0; for (const z of L) { if (!z) continue; const o = P.items.find(q => q.id === z.id); if (o) { if (front && z.cap && z.told) { o.cap = z.cap; o.told = true; } continue; } const q = FILES.get(z.id) || z; FILES.set(z.id, q); P.items.push(q); n++; } if (n) told(P.name); return n; };
export function pool(name, o = {}) {
  name = String(name).replace(/\s+/g, ' ').trim(); const k = name.toLowerCase(); let P = POOL.get(k); if (!P) { P = { n: POOL.size,  name, items: [], ready: false, title: name }; POOL.set(k, P); P.job = MEDIA.on || typeof caches !== 'undefined' ? gather(P).catch(e => { P.err = e.message; if (e.message === 'off') POOL.delete(k); }).then(() => { P.ready = true; told(name); return P; }) : Promise.resolve(P); }
  if (o.film && !P.film) P.film = P.job.then(() => films(P)).catch(() => {}).then(() => { P.filmed = true; told(name); return P; }); return P;
}
async function gather(P) {
  if (/^File:/i.test(P.name)) { const id = P.name.replace(/_/g, ' '); if (!FILES.get(id)) await files([id]); const z = FILES.get(id); if (z) P.items.push(z); return; }
  const get = t => ask(EN, { action: 'query', redirects: 1, generator: 'images', gimlimit: 50, titles: t, ...INFO }, P.n); let j = await get(P.title), L = list(j);
  if (!L.length) { const s = await ask(EN, { action: 'query', list: 'search', srsearch: P.name, srlimit: 1, srprop: '' }, P.n), hit = ((s.query || {}).search || [])[0]; if (hit && over(P.name, hit.title) > 0) { P.title = hit.title; j = await get(P.title); L = list(j); } } else P.title = ((j.query.redirects || []).pop() || {}).to || P.title;
  if (L.length) {
    const its = L.map(p => item(p, P.name, 1)); let C = null; try { C = await captions(P.title, P.n); } catch (e) { /* the file's own words will do */ }
    if (C) { for (const z of its) if (z && C.has(z.id)) { const c = C.get(z.id); z.pos = c.i; if (c.lead) { z.lead = true; z.rank = 1.25; } if (c.t && c.t.length > 6) { z.cap = short(c.t); z.told = true; } } else if (z) z.rank = .55; its.sort((a, b) => ((a && a.pos) ?? 99) - ((b && b.pos) ?? 99)); }
    add(P, its);
  }
  if (P.items.filter(z => z.kind !== 'drawing').length < 9) { const q = P.title.replace(/\s*\(.*\)/, ''); await shelfOf(P, q, 40); if (P.items.length < 6) { const c = await ask(CO, { action: 'query', generator: 'search', gsrnamespace: 6, gsrlimit: 24, gsrsearch: q, ...INFO }, P.n); add(P, list(c).map(p => item(p, P.name, .5)).filter(z => z && over(q, z.name + ' ' + z.desc) >= .6)); } }
}
// the captions an article gives its own pictures, in reading order
const captions = async (t, pri) => { const h = (await ask(EN, { action: 'parse', page: t, prop: 'text', redirects: 1, disableeditsection: 1, disabletoc: 1 }, pri)).parse.text, M = new Map(); let i = 0; const nm = s => { try { s = decodeURIComponent(s); } catch (e) { /* as it is */ } return plain(s).replace(/_/g, ' '); }, top = /class="[^"]*infobox-image[\s\S]{0,900}?\/wiki\/(File:[^"?#]+)[\s\S]*?(?:infobox-caption[^>]*>([\s\S]*?)<\/div>|<\/td>)/.exec(h); if (top) M.set(nm(top[1]), { i: -1, lead: true, t: plain(top[2] || '') }); for (const f of h.matchAll(/<(figure|li class="gallerybox"|div class="thumb)[\s\S]*?(?:<\/figure>|<\/li>|<\/div>\s*<\/div>\s*<\/div>)/g)) { const n = /(?:href|resource)="[^"]*?\/wiki\/(File:[^"?#]+)/.exec(f[0]); if (!n) continue; const id = nm(n[1]); if (M.has(id)) continue; const c = /<figcaption[^>]*>([\s\S]*?)<\/figcaption>|class="gallerytext"[^>]*>([\s\S]*?)<\/div>/.exec(f[0]); M.set(id, { i: i++, t: c ? plain(c[1] || c[2]) : '' }); } for (const f of h.matchAll(/href="[^"]*?\/wiki\/(File:[^"?#]+)/g)) { const id = nm(f[1]); if (!M.has(id)) M.set(id, { i: i++, t: '' }); } return M; };
// the drawer of files Commons keeps for this subject
const shelfOf = async (P, q, n, kind) => { const c = await ask(CO, { action: 'query', generator: 'categorymembers', gcmtitle: 'Category:' + q, gcmtype: 'file', gcmlimit: n, ...INFO }, P.n); return add(P, list(c).map(p => item(p, P.name, .6)).filter(z => z && (!kind || kind.test(z.kind)))); };
const many = w => (/(s|x|ch|sh)$/i.test(w) ? w + 'es' : /[^aeiou]y$/i.test(w) ? w.slice(0, -1) + 'ies' : /no$/i.test(w) ? w + 'es' : w + 's');
export async function films(P) { const q = P.title.replace(/\s*\(.*\)/, ''), low = q[0].toLowerCase() + q.slice(1), mv = /film|gif/, n = () => P.items.filter(z => mv.test(z.kind)).length; for (const c of [`Videos of ${/^[A-Z]\S* /.test(q) && /\d|[A-Z]/.test(q.slice(1)) ? q : many(low)}`, `Videos of ${q}`, `Animations of ${many(low)}`, `Animations of ${q}`, `Animated GIF files of ${many(low)}`]) { if (n() > 2) return; try { await shelfOf(P, c, 30, mv); } catch (e) { /* no such drawer */ } } if (n()) return; for (const s of [`filetype:video ${q}`, `filemime:gif ${q}`]) { const c = await ask(CO, { action: 'query', generator: 'search', gsrnamespace: 6, gsrlimit: 12, gsrsearch: s, ...INFO }); add(P, list(c).map(p => item(p, P.name, .5)).filter(z => z && over(q, z.name + ' ' + z.desc) >= .75)); } }
export async function files(ids) { for (let i = 0; i < ids.length; i += 40) for (const p of list(await ask(CO, { action: 'query', titles: ids.slice(i, i + 40).join('|'), ...INFO }))) { const z = item(p, '', 1); if (z) FILES.set(z.id, z); } }

/* ---------- which picture fits these words ---------- */
const toks = s => content(String(s)).map(stem).filter(t => t.length > 2 || /\d/.test(t)); function over(q, s) { const a = new Set(toks(q)), b = new Set(toks(s)); if (!a.size) return 0; let n = 0; a.forEach(t => { if (b.has(t)) n++; }); return n / a.size; }
export { over };
const bag = z => z.bag || (z.bag = { a: new Set(toks(z.cap + ' ' + z.name)), b: new Set(toks(z.desc)) });
export function rate(items, text) {   // a word every caption has says nothing about which one to choose
  const T = [...new Set(toks(text))], N = items.length || 1, own = new Set(toks((String(text).match(/(?<!^|[.!?] )\b[A-Z][a-z]+|\d{3,4}/g) || []).join(' '))), df = T.map(t => items.filter(z => bag(z).a.has(t) || z.bag.b.has(t)).length); return items.map(z => { bag(z); let s = 0; T.forEach((t, i) => { if (!df[i]) return; const w = Math.log(1 + N / df[i]) * (own.has(t) ? 1.6 : 1); s += z.bag.a.has(t) ? w : z.bag.b.has(t) ? w * .4 : 0; }); return s; });
}
export function best(items, text, used = new Set()) { const S = rate(items, text); let b = null, m = -1e9; items.forEach((z, i) => { const s = S[i] + z.rank * .8 + (z.w >= 1000 ? .25 : 0) + (z.kind === 'drawing' ? -.5 : 0) - (used.has(z.id) ? 4 : 0) - i * .012; if (s > m) { m = s; b = z; } }); return b && { ...{ z: b }, fit: S[items.indexOf(b)] }; }

/* ---------- the picture itself ---------- */
const BM = new Map(); let live = 0; const wait = [];
const next = () => { while (live < 3 && wait.length) { live++; wait.shift()().finally(() => { live--; next(); }); } };
const bytes = async u => { const old = await kept(u); if (old) return old.blob(); for (let k = 0; ; k++) { const r = await fetch(u, opt); if (r.ok) { await keep(u, r.clone()); return r.blob(); } if (k > 2 || !(r.status === 429 || r.status >= 500)) throw Error('http ' + r.status); await zz(2500 * 2 ** k); } };
export function bitmap(z) {
  if (!z) return null; let q = BM.get(z.id); if (q) { q.at = performance.now(); return q.im || null; } if (z.kind === 'film' && !/\.(jpe?g|png)/i.test(z.url)) return null; q = { at: performance.now() }; BM.set(z.id, q);
  wait.push(async () => { try { const b = await bytes(z.url); if (z.kind === 'gif' && typeof ImageDecoder !== 'undefined') await gif(z, q, b); q.im = q.im || await (/svg/.test(b.type) ? pic0(b) : createImageBitmap(b)); q.back = soft(q.im); told(z.id); } catch (e) { q.bad = true; told(z.id); } }); next();
  if (BM.size > 44) { const old = [...BM].filter(([, v]) => v.im).sort((a, b) => a[1].at - b[1].at)[0]; if (old && performance.now() - old[1].at > 8000) { if (old[1].im.close) old[1].im.close(); (old[1].F || []).forEach(f => f.im !== old[1].im && f.im.close()); if (old[1].v) old[1].v.src = ''; BM.delete(old[0]); } }
  return null;
}
export const broken = z => !!(BM.get(z.id) || {}).bad, blurred = z => (BM.get(z.id) || {}).back;
const pic0 = b => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = URL.createObjectURL(b); });
const soft = im => { const c = document.createElement('canvas'), a = document.createElement('canvas'); a.width = 24; a.height = 14; a.getContext('2d').drawImage(im, 0, 0, 24, 14); c.width = 96; c.height = 54; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.filter = 'blur(3px)'; g.drawImage(a, -6, -4, 108, 62); return c; };
async function gif(z, q, b) { const d = new ImageDecoder({ data: await b.arrayBuffer(), type: 'image/gif' }); await d.tracks.ready; await d.completed.catch(() => {}); const n = Math.min(d.tracks.selectedTrack.frameCount, 160), F = []; let T = 0; const px = z.w * z.h * n, st = Math.max(1, Math.ceil(px / 6e7)); for (let i = 0; i < n; i++) { const { image } = await d.decode({ frameIndex: i }), dt = Math.max(.03, (image.duration || 1e5) / 1e6); if (i % st === 0) F.push({ t: T, im: await createImageBitmap(image) }); T += dt; image.close(); } d.close(); if (F.length > 1) { q.F = F; q.T = T; } if (F[0]) q.im = F[0].im; }
// a film follows the lecture's own clock, so it can be paused and scrubbed like everything else
export function frame(z, t) {
  const im = bitmap(z), q = BM.get(z.id) || (BM.set(z.id, { at: performance.now() }), BM.get(z.id)); if (z.kind === 'gif' && q.F) { const u = (t % q.T + q.T) % q.T; let k = q.F.length - 1; while (k > 0 && q.F[k].t > u) k--; return q.F[k].im; } if (z.kind !== 'film') return im;
  if (!q.v && (MEDIA.on || MEDIA.film)) { const v = q.v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous'; v.referrerPolicy = 'no-referrer'; v.src = z.src; v.onloadeddata = v.onseeked = () => told(z.id); v.onerror = () => { q.noFilm = true; told(z.id); }; }
  const v = q.v; if (!v || q.noFilm || v.readyState < 2) return im; const L = v.duration || z.len || 1, want = ((z.len > 40 ? L * .12 : 0) + t) % L, now = performance.now(), run = q.lt !== undefined && t > q.lt && t - q.lt < .2; q.lt = t; clearTimeout(q.off); q.off = setTimeout(() => v.pause(), 260);
  if (run) { if (v.paused) v.play().catch(() => {}); if (Math.abs(v.currentTime - want) > .7 && Math.abs(v.currentTime - want) < L - .7 && now - (q.sk || 0) > 900) { q.sk = now; v.currentTime = want; } } else if (Math.abs(v.currentTime - want) > .12 && !v.seeking && now - (q.sk || 0) > 120) { q.sk = now; v.pause(); v.currentTime = want; } return v;
}
export const sizeOf = im => [im.videoWidth || im.naturalWidth || im.width, im.videoHeight || im.naturalHeight || im.height];
