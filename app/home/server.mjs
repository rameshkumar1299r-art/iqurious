/* IQurious Home: one small server on your own computer. No packages to install.
   node home/server.mjs            → http://127.0.0.1:4180
   IQ_DATA=folder  where books and notes live (default: <your home>/IQurious)      IQ_PORT=4180      IQ_FAKE=1  a pretend Claude, for tests
   It answers this computer only. "Use on iPad" (off at every start, turned on from this computer) also answers paired devices on the home network. */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import crypto from 'node:crypto'; import { spawn } from 'node:child_process'; import { Worker } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), DATA = path.resolve(process.env.IQ_DATA || path.join(os.homedir(), 'IQurious')), PORT = +(process.env.IQ_PORT || 4180), FAKE = !!process.env.IQ_FAKE;
const BOOKS = path.join(DATA, 'books'), OUT = path.join(DATA, 'removed'); fs.mkdirSync(BOOKS, { recursive: true });
const TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', pdf: 'application/pdf', txt: 'text/plain; charset=utf-8', bin: 'application/octet-stream', bcmap: 'application/octet-stream', ttf: 'font/ttf', pfb: 'application/octet-stream' };

/* ---------- small files, always whole: written beside, then swapped in ---------- */
const read = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const write = (f, v) => { const t = `${f}.${crypto.randomBytes(4).toString('hex')}.tmp`; fs.writeFileSync(t, JSON.stringify(v)); for (let i = 0; ; i++) { try { fs.renameSync(t, f); return; } catch (e) { if (i > 8) { fs.rmSync(t, { force: true }); throw e; } Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25); } } };
const idOk = id => /^[a-f0-9]{12}$/.test(id), dir = id => path.join(BOOKS, id), meta = id => read(path.join(dir(id), 'book.json'), null);
const save = (id, m) => { const b = { ...meta(id), ...m }; write(path.join(dir(id), 'book.json'), b); tell('book', b); return b; };
const all = () => fs.readdirSync(BOOKS).filter(idOk).map(meta).filter(Boolean).sort((a, b) => (b.opened || b.added) - (a.opened || a.added));

/* ---------- news to every open page ---------- */
const ears = new Set(), tell = (k, v) => { const s = `event: ${k}\ndata: ${JSON.stringify(v)}\n\n`; for (const e of ears) if (!e.far) e.write(s); else if (k !== 'ipad') e.write(k === 'book' ? `event: book\ndata: ${JSON.stringify(plain(v))}\n\n` : s); };
// what another device is told of a book: never a message that may name folders on this computer
const plain = b => (b && b.why ? { ...b, why: 'open it on the PC to see the reason' } : b);
setInterval(() => { for (const e of ears) e.write(': still here\n\n'); }, 25000).unref();

/* ---------- reading a new book, one at a time, off the main thread ---------- */
const queue = []; let reading = null;
const line = id => { if (reading !== id && !queue.includes(id)) queue.push(id); next(); };
function next() {
  if (reading || !queue.length) return; const id = reading = queue.shift(); let done = false; const end = m => { if (done) return; done = true; reading = null; fs.rmSync(path.join(dir(id), 'early.json'), { force: true }); if (meta(id)) save(id, m); next(); };
  if (!meta(id)) { reading = null; return next(); } const w = new Worker(path.join(HERE, 'core/reader.mjs'), { workerData: { pdf: path.join(dir(id), 'book.pdf'), out: path.join(dir(id), 'text.json'), early: path.join(dir(id), 'early.json') } });
  w.on('message', m => { if (m.done) end({ state: 'ready', ...m.done }); else tell('reading', { id, ...m }); }); w.on('error', e => end({ state: 'failed', why: String(e.message).slice(0, 200) })); w.on('exit', c => end({ state: 'failed', why: `stopped (${c})` }));
}
for (const b of all()) if (b.state === 'reading') line(b.id);

/* ---------- Claude, on the user's own sign-in. It gets text in and gives text out: no tools, no files, no memory ---------- */
const TIER = { quick: 'haiku', good: 'sonnet', best: 'opus' }; let running = 0;
function claude(prompt, tier, hand, stop) {
  return new Promise((ok, no) => {
    if (FAKE) return import('./tests/fake-claude.mjs').then(m => m.reply(prompt, hand, stop)).then(ok, no);
    const args = ['-p', '--output-format', 'stream-json', '--verbose', '--include-partial-messages', '--no-session-persistence', '--strict-mcp-config', '--tools', '""', '--model', Object.hasOwn(TIER, tier) ? TIER[tier] : TIER.quick];
    const p = spawn('claude', args, { shell: true, cwd: DATA, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] }); let buf = '', text = '', err = '', bad = '';
    const kill = () => { if (process.platform === 'win32' && p.pid) spawn('taskkill', ['/pid', String(p.pid), '/t', '/f'], { windowsHide: true }); else p.kill(); }, late = setTimeout(kill, 300000); stop.onabort = kill;
    p.stdout.setEncoding('utf8'); p.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); let j; try { j = JSON.parse(l); } catch { continue; } const x = j.type === 'stream_event' && j.event && j.event.delta && j.event.delta.text; if (x) { text += x; hand(x); } if (j.type === 'result') { if (j.is_error) bad = String(j.result || 'Claude could not answer.'); else if (!text && j.result) { text = j.result; hand(text); } } } });
    p.stderr.setEncoding('utf8'); p.stderr.on('data', d => { err = (err + d).slice(-600); }); p.on('error', e => { clearTimeout(late); no(e); }); p.stdin.on('error', () => {}); p.stdin.end(prompt);
    p.on('close', c => { clearTimeout(late); if (stop.aborted) return no(new Error('stopped')); if (bad || (c && !text)) { const m = bad || err || `Claude stopped (${c})`; return no(new Error(/log ?in|logged|auth/i.test(m) ? 'Claude is not signed in on this computer. Open a terminal, run claude, and sign in once.' : /not recognized|not found/i.test(m) ? 'Claude Code is not installed on this computer.' : m.slice(0, 300))); } ok(text); });
  });
}

/* ---------- answers ---------- */
const json = (s, v, c = 200) => { const b = Buffer.from(JSON.stringify(v)); s.writeHead(c, { 'content-type': 'application/json', 'content-length': b.length, 'cache-control': 'no-store' }); s.end(b); };
const body = (q, most = 4e6) => new Promise((ok, no) => { const a = []; let n = 0; q.on('data', d => { n += d.length; if (n > most) { no(Object.assign(new Error('too big'), { code: 413 })); q.destroy(); } else a.push(d); }); q.on('end', () => ok(Buffer.concat(a))); q.on('error', no); });
const ask = async q => { try { const v = JSON.parse((await body(q)).toString('utf8') || '{}'); if (v && typeof v === 'object') return v; } catch (e) { if (e.code === 413) throw e; } throw Object.assign(new Error('that is not JSON'), { code: 400 }); };
function send(q, s, f, extra = {}) {
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) return json(s, { error: 'not here' }, 404); const tag = `"${st.size.toString(36)}-${Math.round(st.mtimeMs).toString(36)}"`, h = { 'content-type': TYPE[f.split('.').pop().toLowerCase()] || 'application/octet-stream', 'accept-ranges': 'bytes', etag: tag, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', ...extra };
    if (q.headers['if-none-match'] === tag) { s.writeHead(304, h); return s.end(); } const r = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || ''); let a = 0, b = st.size - 1, code = 200;
    if (r && (r[1] || r[2])) { if (r[1]) { a = +r[1]; if (r[2]) b = Math.min(b, +r[2]); } else a = Math.max(0, st.size - +r[2]); if (a > b) { s.writeHead(416, { 'content-range': `bytes */${st.size}` }); return s.end(); } code = 206; h['content-range'] = `bytes ${a}-${b}/${st.size}`; }
    s.writeHead(code, { ...h, 'content-length': st.size ? b - a + 1 : 0 }); if (q.method === 'HEAD' || !st.size) return s.end(); const z = fs.createReadStream(f, { start: a, end: b }); z.on('error', () => s.destroy()); s.on('close', () => z.destroy()); z.pipe(s);
  });
}
const FOLDERS = { studio: path.join(ROOT, 'studio'), core: path.join(HERE, 'core'), vendor: path.join(HERE, 'vendor'), atlas: path.join(HERE, 'atlas') };
function page(q, s, u) { const p = u.split('/').filter(Boolean); if (p.some(z => z.startsWith('.') || /[\\:]|[. ]$/.test(z))) return json(s, { error: 'not here' }, 404); const own = Object.hasOwn(FOLDERS, p[0] || ''), base = own ? FOLDERS[p[0]] : path.join(HERE, 'web'), f = path.join(base, ...(own ? p.slice(1) : p.length ? p : ['index.html'])); if (!f.startsWith(base + path.sep)) return json(s, { error: 'not here' }, 404); send(q, s, f); }
const KEEP = { page: 'number', at: 'number', title: 'string', author: 'string', zoom: 'number' }, clip = (v, n) => String(v).slice(0, n);

async function api(q, s, u, url, far) {
  const p = u.split('/').slice(2), m = q.method, id = p[1]; if (far && !mayFar(m, p)) return json(s, { error: 'That is done on the PC.' }, 403); const out = b => (far ? plain(b) : b);
  if (p[0] === 'ipad') return ipad(q, s, m, p);
  if (p[0] === 'news' && m === 'GET') { s.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }); s.write('retry: 2000\n\n'); s.far = !!far; ears.add(s); q.on('close', () => ears.delete(s)); return; }
  if (p[0] === 'books' && !id) {
    if (m === 'GET') return json(s, all().map(out));
    if (m === 'POST') {   // the PDF itself is the body
      const t = path.join(DATA, `in-${crypto.randomBytes(6).toString('hex')}.tmp`), h = crypto.createHash('sha256'), f = fs.createWriteStream(t); let n = 0, head = Buffer.alloc(0);
      try { for await (const d of q) { if (head.length < 1024) head = Buffer.concat([head, d]).subarray(0, 1024); n += d.length; if (n > 1.5e9) throw Object.assign(new Error('That file is too big.'), { code: 413 }); h.update(d); if (!f.write(d)) await new Promise(r => f.once('drain', r)); } await new Promise((ok, no) => f.end(e => (e ? no(e) : ok()))); if (!head.includes('%PDF-')) throw Object.assign(new Error('That is not a PDF.'), { code: 415 }); } catch (e) { f.destroy(); fs.rm(t, { force: true }, () => {}); throw e; }
      const k = h.digest('hex').slice(0, 12), old = meta(k); if (old) { fs.rmSync(t, { force: true }); return json(s, { ...out(old), had: true }); }
      fs.mkdirSync(dir(k), { recursive: true }); fs.renameSync(t, path.join(dir(k), 'book.pdf')); const name = clip(url.searchParams.get('name') || 'Book', 200).replace(/\.pdf$/i, '').replace(/_+/g, ' ').trim() || 'Book'; const b = save(k, { id: k, title: name, author: '', size: n, added: Date.now(), page: 0, at: 0, state: 'reading' }); line(k); return json(s, b, 201);
    }
  }
  if (p[0] === 'books' && id) {
    if (!idOk(id) || !meta(id)) return json(s, { error: 'no such book' }, 404); const D = dir(id);
    if (!p[2]) {
      if (m === 'GET') return json(s, out(meta(id)));
      if (m === 'PATCH') { const v = await ask(q), o = {}; for (const k in KEEP) if (typeof v[k] === KEEP[k] && v[k] === v[k]) o[k] = typeof v[k] === 'string' ? clip(v[k], 300) : v[k]; if (v.opened) o.opened = Date.now(); return json(s, out(save(id, o))); }
      if (m === 'DELETE') { if (reading === id) return json(s, { error: 'This book is still being read. Try again in a moment.' }, 409); fs.mkdirSync(OUT, { recursive: true }); fs.renameSync(D, path.join(OUT, `${id}-${Date.now()}`)); tell('gone', { id }); return json(s, { ok: true }); }   // moved aside, never destroyed
    }
    if (p[2] === 'pdf' && (m === 'GET' || m === 'HEAD')) return send(q, s, path.join(D, 'book.pdf'));
    if (p[2] === 'text' && m === 'GET') return send(q, s, path.join(D, fs.existsSync(path.join(D, 'text.json')) ? 'text.json' : 'early.json'));
    if (p[2] === 'again' && m === 'POST') { const b = save(id, { state: 'reading' }); line(id); return json(s, b); }
    if (p[2] === 'cover' && m === 'GET') return send(q, s, path.join(D, 'cover.webp'));
    if (p[2] === 'cover' && m === 'PUT') { const b = await body(q, 6e5); if (b.subarray(8, 12).toString() !== 'WEBP') return json(s, { error: 'not a picture' }, 415); fs.writeFileSync(path.join(D, 'cover.webp'), b); return json(s, out(save(id, { cover: Date.now() }))); }
    if (p[2] === 'notes') { const f = path.join(D, 'notes.json'); if (m === 'GET') return json(s, read(f, [])); if (m === 'POST') { const v = await ask(q), L = read(f, []), z = { id: crypto.randomBytes(5).toString('hex'), t: Date.now(), page: +v.page || 0, from: +v.from || 0, to: +v.to || 0, quote: clip(v.quote || '', 2000), text: clip(v.text || '', 20000), colour: clip(v.colour || 'yellow', 12) }; L.push(z); write(f, L); tell('notes', { id }); return json(s, z, 201); } if (p[3]) { const L = read(f, []), i = L.findIndex(z => z.id === p[3]); if (i < 0) return json(s, { error: 'no such note' }, 404); if (m === 'DELETE') L.splice(i, 1); else if (m === 'PATCH') { const v = await ask(q); if (typeof v.text === 'string') L[i].text = clip(v.text, 20000); if (typeof v.colour === 'string') L[i].colour = clip(v.colour, 12); if (v.seen) { L[i].seen = Date.now(); L[i].times = (L[i].times || 0) + 1; } } else return json(s, { error: 'no' }, 405); write(f, L); tell('notes', { id }); return json(s, { ok: true }); } }
    if (p[2] === 'boards') { const f = path.join(D, 'boards.json'); if (m === 'GET') return json(s, read(f, {})); if (m === 'PUT' && /^\d{1,7}$/.test(p[3] || '')) { const v = await ask(q), B = read(f, {}); B[p[3]] = { src: clip(v.src || '', 40000), by: clip(v.by || '', 20), n: +v.n || 0 }; write(f, B); return json(s, { ok: true }); } }
  }
  if (p[0] === 'learner') { const f = path.join(DATA, 'learner.json'); if (m === 'GET') return json(s, read(f, { style: '', log: [], days: {} })); if (m === 'PUT') { const v = await ask(q); write(f, v); return json(s, { ok: true }); } }
  if (p[0] === 'ask' && m === 'POST') {
    const v = await ask(q); if (typeof v.prompt !== 'string' || !v.prompt.trim()) return json(s, { error: 'nothing was asked' }, 400); if (running >= 2) return json(s, { error: 'Claude is busy with two questions. Try again in a moment.' }, 429);
    running++; const C = new AbortController(), stop = C.signal; s.on('close', () => { if (!s.writableEnded) { C.abort(); } }); s.writeHead(200, { 'content-type': 'application/x-ndjson', 'cache-control': 'no-store' });
    try { await claude(clip(v.prompt, 200000), v.tier, x => s.write(JSON.stringify({ x }) + '\n'), stop); s.end('{"end":1}\n'); } catch (e) { if (!s.destroyed) s.end(JSON.stringify({ error: far ? 'Claude could not answer. Ask something on the PC to see why.' : e.message }) + '\n'); } finally { running--; } return;
  }
  json(s, { error: 'not here' }, 404);
}

/* ---------- "Use on iPad": a second door on the home network. Shut at every start; only this computer opens it ---------- */
const TEST = /^127\./.test(process.env.IQ_TEST_LAN || '') ? process.env.IQ_TEST_LAN : '';   // tests stand in a second loopback address; nothing else is accepted here
const PAIRED = path.join(DATA, 'devices.json'), CODE_MS = TEST && +process.env.IQ_TEST_CODE_MS || 300000, LOCK_MS = TEST && +process.env.IQ_TEST_LOCK_MS || 300000, TRIES = 5, STALE = 90 * 864e5, MOST = 10;
const hash = t => crypto.createHash('sha256').update(t).digest('hex'), same = (a, b) => crypto.timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));
export const homeNet = a => { const n = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(a); if (!n || n.slice(1).some(x => +x > 255)) return false; const [x, y] = [+n[1], +n[2]]; return x === 10 || x === 192 && y === 168 || x === 172 && y >= 16 && y <= 31; };
// the address other devices at home can reach: Wi-Fi first, then cable; never a virtual, VPN or public one
export function homeAddress(nets = os.networkInterfaces()) { const L = []; for (const n in nets) for (const a of nets[n]) if ((a.family === 'IPv4' || a.family === 4) && !a.internal && homeNet(a.address) && !/virtual|vethernet|vmware|vbox|docker|wsl|hyper-v|tailscale|zerotier|vpn|tun|tap|bluetooth|\*/i.test(n)) L.push([/wi-?fi|wlan|wireless/i.test(n) ? 0 : /^eth|^en/i.test(n) ? 1 : 2, a.address]); L.sort((a, b) => a[0] - b[0]); return L.length ? L[0][1] : ''; }
let devices = read(PAIRED, []); const paired = () => devices.filter(d => Date.now() - d.seen < STALE), keep = L => { devices = L; write(PAIRED, L); }; // kept in memory: a file that is busy for a moment must not lose the devices
 let door = null, code = null, tries = 0, lockedTo = 0, why = '';
const show = () => { if (code && Date.now() >= code.until) code = null; return { on: !!door, url: door ? `http://${door.ip}:${PORT}` : '', why, code: code ? code.text : '', until: code ? code.until : 0, locked: lockedTo > Date.now() ? lockedTo : 0, devices: paired().map(({ id, name, added, seen }) => ({ id, name, added, seen })) }; };
const newCode = () => { if (!door || lockedTo > Date.now()) { code = null; return; } tries = 0; code = { text: String(crypto.randomInt(1e6)).padStart(6, '0'), until: Date.now() + CODE_MS }; };
function shut(reason = '') { const d = door; door = null; code = null; why = reason; if (d) { d.server.close(); for (const c of d.lines) c.destroy(); } tell('ipad', {}); }
function openDoor() {
  if (door) return Promise.resolve(); const ip = TEST || homeAddress(); why = ''; if (!ip) { why = 'This PC is not on a home network.'; return Promise.resolve(); }
  return new Promise(ok => { const d = { ip, lines: new Set(), server: http.createServer(answer(ip, true)) }; d.server.maxConnections = 60; d.server.headersTimeout = 10000; d.server.on('connection', c => { d.lines.add(c); c.on('close', () => d.lines.delete(c)); }); d.server.on('error', e => { if (door === d) shut('The home network address stopped working.'); else why = `The address could not be opened (${e.code || 'unknown'}).`; ok(); }); d.server.listen(PORT, ip, () => { door = d; ok(); }); });
}
setInterval(() => { if (door && !TEST && homeAddress() !== door.ip) shut('The network changed, so this was turned off.'); }, 5000).unref();
let turn = Promise.resolve();
async function ipad(q, s, m, p) {   // asked from this computer only: mayFar never lets another device in here
  if (m === 'GET' && !p[1]) return json(s, show());
  if (m === 'POST' && !p[1]) { const v = await ask(q); if (typeof v.on !== 'boolean') return json(s, { error: 'on or off?' }, 400); await (turn = turn.then(async () => { if (!v.on) return shut(); if (!door) { await openDoor(); newCode(); } })); tell('ipad', {}); return json(s, show()); }
  if (m === 'POST' && p[1] === 'code') { newCode(); return json(s, show()); }
  if (m === 'DELETE' && p[1] === 'devices' && p[2]) { keep(paired().filter(d => d.id !== p[2])); if (door) for (const c of door.lines) if (c.who === p[2]) c.destroy(); tell('ipad', {}); return json(s, show()); }
  json(s, { error: 'not here' }, 404);
}
// everything a paired device may ask for. What is not written here is refused
const FAR = [['GET', /^(news|books|learner)$/], ['POST', /^(books|ask)$/], ['PUT', /^learner$/], ['GET', /^books\/[^/]+(\/(pdf|text|cover|notes|boards))?$/], ['HEAD', /^books\/[^/]+\/pdf$/], ['PATCH', /^books\/[^/]+$/], ['PUT', /^books\/[^/]+\/(cover|boards\/\d+)$/], ['POST', /^books\/[^/]+\/notes$/], ['PATCH', /^books\/[^/]+\/notes\/\w+$/], ['DELETE', /^books\/[^/]+\/notes\/\w+$/]];
const mayFar = (m, p) => FAR.some(([k, r]) => k === m && r.test(p.join('/'))), farFile = u => !/^\/+(core|studio\/+(tools|tests))(\/|$)/i.test(u);
const who = q => { const t = /(?:^|;\s*)iq_device=([\w-]{43})(?:;|$)/.exec(q.headers.cookie || ''); if (!t) return null; const h = hash(t[1]), d = paired().find(z => z.hash === h); if (d && Date.now() - d.seen > 6e4) { d.seen = Date.now(); try { keep(paired()); } catch { /* only the last-seen time; the next request tries again */ } } return d || null; };
function pairPage(q, s) { const icon = fs.readFileSync(path.join(ROOT, 'studio/icon-180.png')).toString('base64'), b = Buffer.from(fs.readFileSync(path.join(HERE, 'web/pair.html'), 'utf8').replaceAll('ICON', () => `data:image/png;base64,${icon}`)); s.writeHead(200, { 'content-type': TYPE.html, 'content-length': b.length, 'cache-control': 'no-store' }); s.end(q.method === 'HEAD' ? undefined : b); }
async function pair(q, s, d) {
  let v; try { v = JSON.parse((await body(q, 500)).toString('utf8')) || {}; } catch { return json(s, { error: 'Type the code shown on the PC.' }, 400); } if (d) return json(s, { ok: true }); if (!v.code) return json(s, { ok: false });
  const now = Date.now(); if (!door) return s.destroy(); if (lockedTo > now) return json(s, { error: 'Too many wrong codes. Wait five minutes, then make a new code on the PC.' }, 429); if (!code || now >= code.until) { code = null; return json(s, { error: 'That code has run out. Make a new one on the PC.' }, 410); }
  if (!same(String(v.code).replace(/\s/g, ''), code.text)) { if (++tries >= TRIES) { code = null; lockedTo = now + LOCK_MS; tell('ipad', {}); return json(s, { error: 'Too many wrong codes. Wait five minutes, then make a new code on the PC.' }, 429); } return json(s, { error: `That is not the code. ${TRIES - tries} ${TRIES - tries === 1 ? 'try' : 'tries'} left.` }, 403); }
  const L = paired(); if (L.length >= MOST) return json(s, { error: 'Ten devices are paired already. Remove one on the PC.' }, 409); code = null; const t = crypto.randomBytes(32).toString('base64url'), name = clip(v.name || 'Device', 30).replace(/[^\w ]/g, '').trim() || 'Device'; keep([...L, { id: crypto.randomBytes(5).toString('hex'), name, hash: hash(t), added: now, seen: now }]); tell('ipad', {});
  s.setHeader('set-cookie', `iq_device=${t}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Strict`); json(s, { ok: true }, 201);
}

/* only this computer, and paired devices while the second door is open; and only pages this server itself gave out, may talk to it */
function answer(ip, far) {
  const HOSTS = new Set(far ? [`${ip}:${PORT}`] : [`127.0.0.1:${PORT}`, `localhost:${PORT}`]), FROM = new Set([...HOSTS].map(h => 'http://' + h)), no = (s, c) => { s.writeHead(c, { connection: 'close' }); s.end(); };
  return async (q, s) => {
    try {
      if (!HOSTS.has(q.headers.host)) return no(s, 421); const o = q.headers.origin; if (o && !FROM.has(o) || q.headers['sec-fetch-site'] === 'cross-site') return no(s, 403);
      if (!far && !/^(::ffff:)?127\./.test(q.socket.remoteAddress || '')) return no(s, 403);
      let url, u; try { if (q.url[0] !== '/') throw 0; url = new URL('http://x' + q.url); u = decodeURIComponent(url.pathname); } catch { return no(s, 400); } if (u.includes('\0')) return no(s, 400); const look = q.method === 'GET' || q.method === 'HEAD';
      if (!look && !o && !q.headers['x-iq']) return no(s, 403);
      if (far) {
        s.setHeader('x-frame-options', 'DENY'); const d = who(q); q.socket.who = d ? d.id : null; if (u === '/pair' && q.method === 'POST') return await pair(q, s, d);
        if (!d) { if (look && (u === '/' || u === '/pair')) return pairPage(q, s); s.setHeader('connection', 'close'); return json(s, { error: 'Pair this device first.' }, 401); }
        if (u === '/pair') { s.writeHead(302, { location: '/' }); return s.end(); } if (!u.startsWith('/api/') && !farFile(path.posix.normalize(u.replace(/\\/g, '/')))) return json(s, { error: 'not here' }, 404);
      }
      if (!u.startsWith('/api/')) { if (!look) return no(s, 405); return page(q, s, u); }
      await api(q, s, u, url, far);
    } catch (e) { if (!s.headersSent) json(s, { error: e.code >= 400 ? e.message : 'Something went wrong here.' }, e.code >= 400 ? e.code : 500); else s.end(); if (!(e.code >= 400)) console.error(e); }
  };
}
const server = http.createServer(answer('127.0.0.1', false));
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is taken: IQurious may already be open.` : e.message); process.exit(1); });
server.listen(PORT, '127.0.0.1', () => console.log(`IQurious is open at http://127.0.0.1:${PORT}   books in ${DATA}${FAKE ? '   (pretend Claude)' : ''}`));
