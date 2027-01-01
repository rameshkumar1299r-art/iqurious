/* Pictures from the internet, asked for by subject name only. Free-licence files from Wikipedia / Wikimedia Commons, with credit.
   Off until something turns it on; every scene that uses it has a drawing to fall back on. Nothing about the reader is ever sent. */
export const PICS = { on: false, ready: new Map(), onload: null };
import { ask, MEDIA } from './media.js';
const API = 'https://en.wikipedia.org/w/api.php', strip = s => String(s || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z#\d]+;/g, ' ').replace(/\s+/g, ' ').trim();
const get = q => { MEDIA.on = MEDIA.on || PICS.on; return ask(API, q); };
const first = j => Object.values((j.query && j.query.pages) || {}).sort((a, b) => (a.index || 0) - (b.index || 0))[0];
async function find(name) {
  const want = { action: 'query', redirects: 1, prop: 'pageimages|description', piprop: 'thumbnail|name', pithumbsize: 960, pilicense: 'free' };
  let p = first(await get({ ...want, titles: name })); if (!p || !p.thumbnail) p = first(await get({ ...want, generator: 'search', gsrsearch: name, gsrlimit: 1 })); if (!p || !p.thumbnail) return null;
  const info = first(await get({ action: 'query', titles: 'File:' + p.pageimage, prop: 'imageinfo', iiprop: 'extmetadata', iiextmetadatafilter: 'Artist|LicenseShortName' })), m = ((info && info.imageinfo) || [{}])[0].extmetadata || {};
  const im = new Image(); im.crossOrigin = 'anonymous'; im.referrerPolicy = 'no-referrer'; im.src = p.thumbnail.source; await im.decode();
  const who = strip((m.Artist || {}).value).replace(/^\S+\.(?:jpe?g|png|svg|gif|tiff?)\s*:?\s*/i, ''), by = who.length > 44 ? who.slice(0, 44).replace(/[\s,(]*\S*$/, '') + '…' : who, lic = strip((m.LicenseShortName || {}).value);
  return { im, title: p.title, about: p.description || '', credit: [by, lic, 'Wikimedia Commons'].filter(Boolean).join(' · ') };
}
// returns the picture if it is here; otherwise starts fetching it (once) and returns null, so a scene can draw something meanwhile
export function pic(name) {
  const k = String(name).trim().toLowerCase(); if (!k) return null; const q = PICS.ready.get(k); if (q) return q.im ? q : null; if (!PICS.on) return null;
  PICS.ready.set(k, { wait: true }); find(String(name).trim()).then(r => { PICS.ready.set(k, r || { none: true }); if (r && PICS.onload) PICS.onload(k); }).catch(() => PICS.ready.set(k, { none: true })); return null;
}
// drawn to fill a rounded box or circle; faces sit high in portraits, so tall pictures are cut from below
export function cover(g, p, x, y, w, h, r = 24, u = 1) { const iw = p.im.naturalWidth || p.im.width, ih = p.im.naturalHeight || p.im.height, k = Math.max(w / iw, h / ih), sw = w / k, sh = h / k; g.save(); g.globalAlpha *= u; g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); g.drawImage(p.im, (iw - sw) / 2, (ih - sh) * .14, sw, sh, x, y, w, h); g.restore(); }
