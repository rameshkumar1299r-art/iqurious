// Render every block to its own clip; a clip is reused while nothing it depends on has changed.
// A clip depends on: its block file, the previous block file (its opening snap shows that block's last frame),
// all of lib/, both blocks' voice timings, and the render settings.
//   node tools/render.mjs              â†’ render what is missing or stale
//   node tools/render.mjs --only 02,03 â†’ just these (number or id prefix)
//   node tools/render.mjs --force      â†’ ignore the cache for the chosen blocks
//   node tools/render.mjs --dry        â†’ only list what would be rendered
//   node tools/render.mjs --res 2160   â†’ resolution: 1080, 1440 (2K) or 2160 (4K); default lecture.js render.res
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { CH, SRC, CHAP, GEN, CLIPS, BOOK, srcURL } from './paths.mjs';
import { openRenderer } from './chrome.mjs';
import { start } from './serve.mjs';
import { execSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : null; };
const cfg = (await import(srcURL('lecture.js'))).default;
const CAPS = (await import(srcURL('captions.js'))).default;
// H.264 level by size at 60 fps: 1080p â†’ 4.2, 1440p â†’ 5.1, 2160p â†’ 5.2
const RES = +(opt('res') || (cfg.render && cfg.render.res) || 1080);
const PROFILE = { 1080: { codec: 'avc1.64002A', bitrate: 16e6 }, 1440: { codec: 'avc1.640033', bitrate: 18e6 }, 2160: { codec: 'avc1.640034', bitrate: 34e6 } }[RES];
if (!PROFILE) { console.log('res must be 1080, 1440 or 2160'); process.exit(1); }
const SCALE = RES / 1080;
const SETTINGS = { w: Math.round(1920 * SCALE), h: RES, fps: cfg.fps, bitrate: PROFILE.bitrate, codec: PROFILE.codec, captions: true, v: 6 };

const read = f => (fs.existsSync(f) ? fs.readFileSync(f) : Buffer.from(''));
const libHash = crypto.createHash('sha1');
for (const f of fs.readdirSync(path.join(SRC, 'lib')).filter(f => f.endsWith('.js')).sort()) libHash.update(f).update(read(path.join(SRC, 'lib', f)));
libHash.update(read(path.join(CHAP, 'topics.js'))).update(read(path.join(SRC, 'render.html'))).update(read(path.join(SRC, 'vendor', 'mp4-muxer.mjs')));
for (const f of fs.readdirSync(path.join(SRC, 'fonts')).sort()) libHash.update(f);
// a change to any picture (book pages, dot portraits) makes the clips stale
for (const d of [path.join(BOOK, 'pages'), path.join(SRC, 'art')]) if (fs.existsSync(d)) for (const f of fs.readdirSync(d).sort()) libHash.update(f + fs.statSync(path.join(d, f)).size);
const LIB = libHash.digest('hex');
const readTimeline = () => (fs.existsSync(path.join(GEN, 'timeline.json')) ? JSON.parse(fs.readFileSync(path.join(GEN, 'timeline.json'), 'utf8')) : { blocks: {} });
let timeline = readTimeline();

function clipKey(i) {
  const h = crypto.createHash('sha1').update(LIB).update(JSON.stringify(SETTINGS)).update(String(cfg.fps)).update(JSON.stringify([cfg.lead, cfg.gap, cfg.tail, cfg.voice, cfg.eleven]));
  for (const j of [i - 1, i]) {
    if (j < 0) continue;
    const id = cfg.blocks[j];
    h.update(id).update(read(path.join(CHAP, 'blocks', id + '.js')));
    h.update(JSON.stringify(timeline.blocks[id] ? [timeline.blocks[id].sig, timeline.blocks[id].dur, timeline.blocks[id].cues] : null));
    if (j === i) h.update(JSON.stringify(CAPS[id] || null)).update(JSON.stringify(timeline.blocks[id] ? timeline.blocks[id].lines.map(l => [l.t0, l.t1]) : null));
  }
  return h.digest('hex').slice(0, 12);
}

const pick = opt('only') ? String(opt('only')).split(',') : null;
const chosen = cfg.blocks.map((id, i) => ({ id, i, key: clipKey(i) })).filter(b => !pick || pick.some(p => String(b.i).padStart(2, '0') === p || String(b.i) === p || b.id.startsWith(p)));
const todo = chosen.filter(b => opt('force') || !fs.existsSync(path.join(CLIPS, `${b.id}-${b.key}.mp4`)));
console.log(`${chosen.length - todo.length} of ${chosen.length} clips up to date; rendering ${todo.length}`);
if (opt('dry')) {
  // what a run would render, and how long that video is
  const tb = id => (timeline.blocks[id] ? timeline.blocks[id].dur : 0);
  console.log(todo.map(b => b.id.slice(0, 2)).join(' ') + `\n${(todo.reduce((s, b) => s + tb(b.id), 0) / 60).toFixed(1)} min of video`);
  process.exit(0);
}
if (todo.length) {
  const PAR = Math.max(1, Math.min(todo.length, +(opt('par') || process.env.IQ_PAR || 3)));
  const Rs = await Promise.all(Array.from({ length: PAR }, () => openRenderer({ query: 'scale=' + SCALE })));
  const T0 = Date.now();
  try {
    const info = await Rs[0].page.evaluate(() => window.info());
    const stale = info.filter(b => b.stale && !b.placeholder).map(b => b.id);
    if (stale.length) console.log(`note: ${stale.length} block(s) use estimated timing (voice not built): ${stale.slice(0, 6).join(', ')}${stale.length > 6 ? '…' : ''}`);
    let total = 0;
    const order = [...todo].sort((x, y) => (info[y.i].frames || 0) - (info[x.i].frames || 0));
    // one queue for this PC's pages and for other devices (--workers). A block leased to a device that goes quiet is handed out again.
    const jobs = order.map(b => ({ id: b.id, i: b.i, name: `${b.id}-${b.key}.mp4`, bitrate: SETTINGS.bitrate, codec: SETTINGS.codec, state: 0, t: 0, by: null, b }));
    let left = jobs.length;
    const take = who => { const now = Date.now(); const j = jobs.find(j => j.state === 0) || jobs.find(j => j.state === 1 && now - j.t > (j.by === 'local' ? 30 * 60e3 : (j.by.startsWith('local') ? 1 : 12 * 60e3))); if (!j) return null; j.state = 1; j.t = now; j.by = who; return j; };
    const fin = (id, who, ms, frames, mb) => { const j = jobs.find(j => j.id === id); if (!j || j.state === 2) return; j.state = 2; left--; total += frames || 0; for (const f of fs.readdirSync(CLIPS)) if (f.startsWith(id + '-') && f !== j.name && f.endsWith('.mp4')) fs.rmSync(path.join(CLIPS, f), { force: true }); console.log(`  ${id}: done by ${who}${ms ? ` in ${(ms / 1000).toFixed(1)} s` : ''}`); };
    const stats = {};
    let coord = null;
    if (opt('workers')) {
      const ip = execSync('tailscale ip -4').toString().trim().split(/s+/)[0], port = 4700;
      coord = await start(port, { watch: false, hosts: [ip], jobs: { take: w => { const j = take(w); if (j) { j.by = w; stats[w] = stats[w] || 0; } return j && { id: j.id, i: j.i, name: j.name, bitrate: j.bitrate, codec: j.codec }; }, done: (id, w) => { stats[w] = (stats[w] || 0) + 1; fin(id, w); }, fail: (id, w, msg) => { console.log(`  worker ${w} failed ${id}: ${msg}`); const j = jobs.find(j => j.id === id); if (j && j.state === 1) j.state = 0; } } });
      console.log(`workers: open  http://${ip}:${port}/render.html?ch=${CH}&scale=${SCALE}&worker=NAME  (HTTPS needed except in Chrome with the insecure-origin flag; see tailscale serve)`);
    }
    await Promise.all(Rs.map(async (R, k) => {
      const me = 'local' + k;
      for (;;) {
        const j = take(me);
        if (!j) { if (left === 0 || !opt('workers')) break; await new Promise(r => setTimeout(r, 2000)); continue; }
        const t0 = Date.now();
        const dog = setTimeout(() => { console.log(`  ${j.id}: no progress for 30 min; stopping`); process.exit(4); }, 30 * 60e3);
        const r = await R.page.evaluate((i, o) => window.renderBlock(i, o), j.i, { name: j.name, bitrate: j.bitrate, codec: j.codec });
        clearTimeout(dog);
        stats.local = (stats.local || 0) + 1; fin(j.id, me, Date.now() - t0, r.frames);
      }
    }));
    while (left > 0) await new Promise(r => setTimeout(r, 1000));
    if (coord) { console.log('blocks per device: ' + JSON.stringify(stats)); coord.close(); }
    console.log(`rendered ${(todo.reduce((s, b) => s + (info[b.i].frames || 0), 0) / cfg.fps / 60).toFixed(1)} min of video in ${((Date.now() - T0) / 1000).toFixed(0)} s with ${PAR} page(s)`);
    const errs = Rs.flatMap(R => R.errors);
    if (errs.length) console.log('page messages:\n  ' + [...new Set(errs)].slice(0, 12).join('\n  '));
  } finally { await Promise.all(Rs.map(R => R.close())); }
}
// the running order with the current clip names, for the assembler (timings re-read: voice.mjs may have run meanwhile)
timeline = readTimeline();
const index = cfg.blocks.map((id, i) => ({ id, file: `${id}-${clipKey(i)}.mp4` }));
fs.writeFileSync(path.join(CLIPS, 'index.json'), JSON.stringify(index, null, 1));
