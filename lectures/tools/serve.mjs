// Dev server for the live player: serves this folder, maps /gen/ to the build folder,
// pushes file changes to the page (/__events), and accepts rendered clips (POST /__save).
// node tools/serve.mjs [port]   — or import { start } for the renderer
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SRC, GEN, CLIPS, WORK, BOOK, CHAP } from './paths.mjs';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.vtt': 'text/vtt' };

export function start(port = 4500, o = {}) {
  const clients = new Set();
  const send = f => { for (const c of clients) c.write(`data: ${f}\n\n`); };
  const pending = new Map();
  const notify = rel => { clearTimeout(pending.get(rel)); pending.set(rel, setTimeout(() => { pending.delete(rel); send(rel); }, 150)); };
  if (o.watch !== false) {
    fs.watch(SRC, { recursive: true }, (ev, f) => { if (!f) return; const rel = f.replace(/\\/g, '/'); if (/^([^/]+\/)?(blocks|lib)\/.*\.js$|^[^/]+\/lecture\.js$/.test(rel)) notify(rel); });
    void CHAP; fs.watch(GEN, {}, (ev, f) => { if (f === 'timeline.json' || f === 'lecture.json') notify('gen/' + f); });
  }
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/__events') {
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
      res.write(': hi\n\n'); clients.add(res); req.on('close', () => clients.delete(res)); return;
    }
    if (o.jobs && u.pathname === '/__job') { const j = o.jobs.take(u.searchParams.get('w') || '?'); if (!j) { res.statusCode = 204; return res.end(); } res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify(j)); }
    if (o.jobs && (u.pathname === '/__done' || u.pathname === '/__fail')) { o.jobs[u.pathname.slice(3)](u.searchParams.get('id'), u.searchParams.get('w') || '?', u.searchParams.get('msg')); return res.end('ok'); }
    if (req.method === 'POST' && u.pathname === '/__save') {
      const name = path.basename(u.searchParams.get('name') || 'clip.mp4');
      const dir = { gen: GEN, stills: path.join(WORK, 'stills') }[u.searchParams.get('dir')] || CLIPS;
      fs.mkdirSync(dir, { recursive: true });
      const tmp = path.join(dir, name + '.part');
      // big clips arrive in parts (?part=0,1,…&last=1): Chrome never completes one POST over ~200 MB
      const part = u.searchParams.get('part'), last = part === null || u.searchParams.has('last');
      const out = fs.createWriteStream(tmp, { flags: part && part !== '0' ? 'a' : 'w' });
      req.pipe(out); out.on('finish', () => { if (last) fs.renameSync(tmp, path.join(dir, name)); res.end('ok'); });
      return;
    }
    const p = decodeURIComponent(u.pathname);
    const file = p.startsWith('/gen/') ? path.join(GEN, p.slice(5)) : p.startsWith('/book/') ? path.join(BOOK, p.slice(6)) : path.join(SRC, p === '/' ? 'index.html' : p);
    if (![SRC, GEN, BOOK].some(d => path.resolve(file).startsWith(path.resolve(d)))) { res.statusCode = 403; return res.end(); }
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) { res.statusCode = 404; return res.end('not found'); }
      const type = TYPES[path.extname(file)] || 'application/octet-stream';
      const range = req.headers.range;
      if (range) {
        const m = /bytes=(\d*)-(\d*)/.exec(range); const a = m[1] ? +m[1] : 0, b = m[2] ? +m[2] : st.size - 1;
        res.writeHead(206, { 'content-type': type, 'content-range': `bytes ${a}-${b}/${st.size}`, 'accept-ranges': 'bytes', 'content-length': b - a + 1, 'cache-control': 'no-store' });
        fs.createReadStream(file, { start: a, end: b }).pipe(res); return;
      }
      res.writeHead(200, { 'content-type': type, 'content-length': st.size, 'accept-ranges': 'bytes', 'cache-control': 'no-store' });
      fs.createReadStream(file).pipe(res);
    });
  });
  // o.hosts: also listen on these addresses (the Tailscale IP, so other devices can reach it; never 0.0.0.0)
  for (const h of o.hosts || []) http.createServer(server.listeners('request')[0]).listen(port, h);
  return new Promise(resolve => server.listen(port, '127.0.0.1', () => resolve(server)));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = +(process.argv[2] || process.env.PORT || 4500);
  await start(port);
  console.log(`lecture player on http://localhost:${port}`);
}
