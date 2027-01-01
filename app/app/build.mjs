/* Puts the whole app into dist/: this folder's own files, the reader's core, the lecture engine and pdf.js.
   Every address becomes relative, so the same folder runs inside a Claude artifact, on any web host, or from a small local server. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), OUT = path.join(HERE, 'dist'), STUDIO = process.env.STUDIO || path.join(ROOT, 'studio');
const read = f => fs.readFileSync(f, 'utf8'), put = (f, s) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); if (fs.existsSync(p) && Buffer.compare(fs.readFileSync(p), Buffer.from(s)) === 0) return; fs.writeFileSync(p, s); };
const swap = (s, from, to, name) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(`${name}: "${from.slice(0, 60)}" found ${n} times`); return s.replace(from, () => to); };
const kept = new Set(), keep = (f, s) => { kept.add(f.replace(/\\/g, '/')); put(f, s); };

// this app
const V = JSON.parse(read(path.join(HERE, 'version.json')));
const INTRO = JSON.parse(read(path.join(HERE, 'intro/intro.json'))).card.id;
for (const f of fs.readdirSync(path.join(HERE, 'src')).filter(f => f !== 'kokoro')) { let s = read(path.join(HERE, 'src', f)); if (/\.(js|html|css)$/.test(f)) s = s.replaceAll('%INTRO%', INTRO).replaceAll('%VERSION%', V.version); keep(f, s); }
keep('version.json', JSON.stringify(V));
// the natural voice: its code is here, its large files live beside the app and are fetched only when asked for
for (const f of fs.readdirSync(path.join(HERE, 'src/kokoro'))) keep('kokoro/' + f, fs.readFileSync(path.join(HERE, 'src/kokoro', f)));

// reader core
const H = path.join(ROOT, 'home');
for (const f of ['extract', 'cipher', 'names', 'math2d']) keep(`core/${f}.js`, read(path.join(H, `core/${f}.mjs`)).replace("'./pdf.mjs'", "'../pdf.js'").replace(/(from\s*'\.\/[\w-]+)\.mjs'/g, "$1.js'"));
keep('old.js', read(path.join(H, 'web/old.js')));
keep('pageboard.js', swap(read(path.join(H, 'web/pageboard.js')), 'this.free = true; this.page = P;', 'this.free = true; this.no = p; this.page = P;', 'pageboard.js').replaceAll("'/studio/", "'./studio/"));
{ let s = read(path.join(H, 'web/player.js')).replaceAll("'/studio/", "'./studio/"); const n = 'player.js';
  s = swap(s, "'/pageboard.js'", "'./pageboard.js'", n);
  s = swap(s, "put = (u, v) => fetch('/api/' + u, { method: 'PUT', headers: { 'x-iq': '1', 'content-type': 'application/json' }, body: JSON.stringify(v) }).catch(() => {});", '', n).replace("LEN = 26, \r\n", 'LEN = 26;\n').replace('LEN = 26, \n', 'LEN = 26;\n');
  s = swap(s, "this.saved = fetch(`/api/books/${id}/boards`).then(r => r.json()).catch(() => ({}));", 'this.saved = Promise.resolve(this.boards ? this.boards.all(id) : {}).catch(() => ({}));', n);
  s = swap(s, "put(`books/${id}/boards/${c.ids[0]}`, { src, by: who, v: NEW, n: ids.length, plus: this.plus });", "{ const v = { src, by: who, v: NEW, n: ids.length, plus: this.plus }; (await this.saved)[c.ids[0]] = v; if (this.boards) this.boards.put(id, c.ids[0], v); }", n);
  // one voice for the whole app: it hands back how far the sentence is
  const a = s.indexOf("this.live = this.voice !== 'off' && !!window.speechSynthesis;"), b = s.indexOf('  frame(now) {'); if (a < 0 || b < a) throw new Error('player.js: voice not found');
  s = s.slice(0, a) + `this.live = !!this.speaker; if (!this.live) return; const ahead = () => this.steps.slice(this.k + 1, this.k + 13).map(z => z.voice || z.text).filter(Boolean);
    const full = s.voice || s.text, f1 = this.amid ? this.part() : 0, c = f1 > .03 ? full.lastIndexOf(' ', Math.round(f1 * full.length)) + 1 : 0, g0 = c / Math.max(1, full.length); this.speaker.say(full.slice(c), { ahead, full, rate: this.rate, at: f => { const L = this.line(); if (me === this.tok && L) this.aim = L.t0 + (g0 + (1 - g0) * f) * (L.t1 - L.t0); }, end: () => { if (me === this.tok) { this.aim = null; this.spoken = true; } }, fail: why => { if (me !== this.tok) return; if (/viewer_stopped|hidden|interrupted|time_limit/.test(why)) this.pause(); else this.live = false; } }); }\n` + s.slice(b);
  s = swap(s, "const hush = () => { try { speechSynthesis.cancel(); } catch { /* no voice here */ } }, clean", 'const clean', n);
  // going on to the next sentence must not cut the voice, which already has it lined up
  s = s.replaceAll('hush()', 'this.hush()'); s = swap(s, 'speakNow() { this.hush(); const s', 'hush() { if (this.speaker) this.speaker.stop(); }\n  speakNow() { const s', n);
  s = swap(s, 'const me = ++this.tok, go = this.playing; this.hush(); this.busy = true;', 'const me = ++this.tok, go = this.playing; this.busy = true;', n);
  // play goes on from the word it stopped at, and a jump may land inside a sentence
  s = swap(s, 'hush() { if (this.speaker)', 'part() { const L = this.line(); return L ? Math.max(0, Math.min(1, (this.t - L.t0) / Math.max(.1, L.t1 - L.t0))) : 0; }\n  hush() { if (this.speaker)', n);
  s = swap(s, 'if (L && this.t > L.t1) this.t = L.t0; this.moved = false;', 'if (L && this.t > L.t1) this.t = L.t0; if (this.f0 && L) this.t = L.t0 + this.f0 * (L.t1 - L.t0); this.amid = !!this.f0; this.f0 = 0; this.moved = false;', n);
  s = swap(s, 'play() { if (this.playing || this.before && this.before()) return;', 'play() { if (this.playing || this.before && this.before()) return; this.amid = true;', n); s = swap(s, 'setRate(r) { this.rate = r;', 'setRate(r) { this.rate = r; this.amid = true;', n);
  // from page to page there is no fade: the new page slides in as the old one leaves
  s = swap(s, 'this.fade = 0; } this.board = b;', 'this.fade = 0; this.slide = this.board.free && b && b.free ? (this.board.no === b.no ? 0 : (b.no > this.board.no ? 1 : -1)) : null; if (this.slide === 0) { this.fade = null; this.slide = null; } } this.board = b;', n);
  s = swap(s, 'if (this.fade !== null) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - this.fade;', 'if (this.fade !== null && this.slide) { const e = 1 - (1 - this.fade) ** 3, W = this.canvas.width, H = this.canvas.height, c = this.next1 || (this.next1 = document.createElement("canvas")); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } c.getContext("2d").drawImage(this.canvas, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.old, -this.slide * e * W, 0, W, H); g.drawImage(c, this.slide * (1 - e) * W, 0); g.restore(); } else if (this.fade !== null) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - this.fade;', n);
  // a chosen picture quality
  s = swap(s, 'w = Math.max(320, Math.min(3840, Math.round(r.width * Math.min(3, devicePixelRatio || 1))));', 'w = this.top || Math.max(320, Math.min(3840, Math.round(r.width * Math.min(3, devicePixelRatio || 1))));', n);
  // while a sentence is still being made, the picture waits for it; a new place gets its voice ready
  s = swap(s, 'let v = 1; if (this.live && this.aim) v =', 'let v = 1; if (this.live && this.speaker.waiting) v = 0; else if (this.live && this.aim) v =', n);
  s = swap(s, 'this.on.text(s.text); this.dirty = true; }', 'this.on.text(s.text); this.dirty = true; if (!this.playing && this.speaker) this.speaker.prime(() => this.steps.slice(this.k, this.k + 4).map(z => z.voice || z.text)); }', n);
  // a closed lecture stops drawing
  s = swap(s, 'const f = n => { requestAnimationFrame(f);', 'const f = n => { if (this.dead) return; requestAnimationFrame(f);', n);
  keep('player.js', s); }

// lecture engine
const SKIP = /^(?:audit|sheet|clay\.js|sw\.js|studio|icon-|index|bench|manifest|package)|\.(?:md|html|json|webmanifest)$|^(?:tests|tools|samples)$/;
(function copy(d, to) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (SKIP.test(e.name) || to.endsWith("/clay") && e.name.endsWith(".js")) continue; const p = path.join(d, e.name); if (e.isDirectory()) copy(p, `${to}/${e.name}`); else keep(`${to}/${e.name}`, fs.readFileSync(p)); } })(STUDIO, 'studio');

// pdf.js and its data
const P = path.join(H, 'vendor/pdfjs');
keep('pdfjs/pdf.js', read(path.join(P, 'pdf.min.mjs'))); keep('pdfjs/pdf.worker.js', read(path.join(P, 'pdf.worker.min.mjs')));
const pack = (d, re) => Object.fromEntries(fs.readdirSync(path.join(P, d)).filter(f => re.test(f)).map(f => [f.replace(/\.bcmap$/, ''), fs.readFileSync(path.join(P, d, f)).toString('base64')]));
keep('pdfjs/cmaps.js', 'export default ' + JSON.stringify(pack('cmaps', /\.bcmap$/))); keep('pdfjs/fonts.js', 'export default ' + JSON.stringify(pack('standard_fonts', /\.(?:pfb|ttf)$/)));
keep('pdfjs/LICENSE.txt', read(path.join(P, 'LICENSE')));

// the book that comes with the app (made by intro/make.mjs)
keep('intro.json', read(path.join(HERE, 'intro/intro.json')));
for (const [f, o] of [['intro.mp4', 'film/out/intro.mp4'], ['intro.jpg', 'film/out/intro.jpg']]) keep(f, fs.readFileSync(path.join(ROOT, o)));

// every file the first screen needs is named in the page, and those of the lecture after it: a chain of a hundred small files is slow on a tablet
{ const walk = (f, seen, dyn) => { if (seen.has(f) || /^pdfjs\//.test(f)) return seen; seen.add(f); for (const m of read(path.join(OUT, f)).matchAll(dyn ? /(?:from|import)\s*\(?\s*'(\.[^']+)'/g : /(?:from|import)\s*'(\.[^']+)'/g)) walk(path.posix.join(path.posix.dirname(f), m[1]), seen, dyn); return seen; };
  const now = walk('main.js', new Set()), later = [...walk('watch.js', new Set())].filter(f => !now.has(f)); keep('index.html', swap(read(path.join(OUT, 'index.html')), '<script type="module" src="./main.js"></script>', [...now].filter(f => f !== 'main.js').map(f => `<link rel="modulepreload" href="./${f}">`).join('') + `<script type="application/json" id="later">${JSON.stringify(['pdfjs/pdf.js', ...later])}</script>\n<script type="module" src="./main.js"></script>`, 'index.html')); console.log(`${now.size} files at once, ${later.length} after`); }

// nothing old stays behind, and every import leads somewhere
(function sweep(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name), r = path.relative(OUT, p).replace(/\\/g, '/'); if (e.isDirectory()) { sweep(p); if (!fs.readdirSync(p).length) fs.rmdirSync(p); } else if (!kept.has(r) && !/^kokoro\/.*\.(?:bin|wasm)$/.test(r)) fs.unlinkSync(p); } })(OUT);
let bad = 0; for (const f of kept) if (/\.js$/.test(f) && !/^(?:pdfjs|kokoro)\//.test(f)) for (const m of read(path.join(OUT, f)).matchAll(/(?:from|import)\s*\(?\s*'((?:\.{1,2})?\/[^']+)'/g)) { const t = m[1].startsWith('/') ? m[1] : path.posix.join(path.posix.dirname(f), m[1]); if (!kept.has(t)) { bad++; console.log('missing', f, '→', m[1]); } }
let size = 0; for (const f of kept) size += fs.statSync(path.join(OUT, f)).size; console.log(`${kept.size} files, ${(size / 1e6).toFixed(2)} MB, ${bad} broken links`); process.exit(bad ? 1 : 0);
