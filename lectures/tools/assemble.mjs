// Join the block clips (no re-encode), lay the voice + effects under them, and write the deliverables
// to build/<book>/<chapter>/out (a 4K hour is several GB):
//   <name>-4k60.mp4      the clips as rendered (no re-encode), voice at −16 LUFS   (or -1080p60 / -1440p60)
//   <name>-1080p60.mp4   share copy, scaled down (Intel Quick Sync; x264 if that fails)
//   <name>.srt, <name>.vtt, <name>-chapters.txt   
// Run tools/voice.mjs and tools/render.mjs first.
//   node tools/assemble.mjs                 the whole lecture  (name mybook-ch1)
//   node tools/assemble.mjs --range 0-11    a part, e.g. 5.1   (name mybook-ch1-part-00-11)
//   --master-only                           skip the share copy
//   --reuse-master                          keep the master already in out/ (only the share copy and captions are redone)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { GEN, CLIPS, WORK, FFMPEG, srcURL } from './paths.mjs';

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : null; };
const cfg = (await import(srcURL('lecture.js'))).default;
const { sigOf } = await import(srcURL('lib/runner.js'));
const fps = cfg.fps, SR = 48000;
let [a, b] = [0, cfg.blocks.length - 1];
if (opt('range')) [a, b] = String(opt('range')).split('-').map(Number);
const reuse = !!opt('reuse-master');
const name = opt('range') ? `${cfg.id}-part-${String(a).padStart(2, '0')}-${String(b).padStart(2, '0')}` : cfg.id;

const index = JSON.parse(fs.readFileSync(path.join(CLIPS, 'index.json'), 'utf8')).slice(a, b + 1);
const missing = index.filter(c => !fs.existsSync(path.join(CLIPS, c.file)));
if (missing.length) { console.log('missing clips (run tools/render.mjs):', missing.map(m => m.id).join(', ')); process.exit(1); }
const timeline = JSON.parse(fs.readFileSync(path.join(GEN, 'timeline.json'), 'utf8'));
const mods = [];
for (const c of index) { try { mods.push((await import(srcURL('blocks/' + c.id + '.js'))).default); } catch (e) { mods.push(null); } }

// 1. video: stream copy
const list = path.join(WORK, `${name}-concat.txt`);
fs.writeFileSync(list, index.map(c => `file '${path.join(CLIPS, c.file).replace(/\\/g, '/')}'`).join('\n'));
const video = path.join(WORK, `${name}-video.mp4`);
if (!reuse) execFileSync(FFMPEG, ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', video], { stdio: 'inherit' });

// 2. audio: each block's voice + effects, cut or padded to the block's exact frame length
const frames = index.map((c, i) => { const tb = timeline.blocks[c.id]; const fresh = tb && mods[i] && tb.sig === sigOf(mods[i], cfg); return { id: c.id, f: Math.round((fresh ? tb.dur : (tb ? tb.dur : 3)) * fps), fresh }; });
const stale = frames.filter(f => !f.fresh).map(f => f.id);
if (stale.length) console.log('warning: no current voice for', stale.join(', '), '(silent there)');
const total = frames.reduce((s, f) => s + Math.round(f.f / fps * SR), 0);
const wavPath = path.join(WORK, `${name}-audio.wav`);
if (!reuse) {
  const fd = fs.openSync(wavPath, 'w');
  const hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + total * 2, 4); hdr.write('WAVE', 8); hdr.write('fmt ', 12); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(1, 22); hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 2, 28); hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(total * 2, 40);
  fs.writeSync(fd, hdr);
  for (const f of frames) {
    const n = Math.round(f.f / fps * SR), out = Buffer.alloc(n * 2);
    const wf = path.join(GEN, 'blocks', f.id + '.wav');
    if (f.fresh && fs.existsSync(wf)) { const src = fs.readFileSync(wf); src.copy(out, 0, 44, Math.min(src.length, 44 + n * 2)); }
    fs.writeSync(fd, out);
  }
  fs.closeSync(fd);
}

// 3. master and share copy
const FINAL = path.join(WORK, 'out'); fs.mkdirSync(FINAL, { recursive: true });
const probe = (() => { try { execFileSync(FFMPEG, ['-hide_banner', '-i', video], { stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return String(e.stderr); } return ''; })();
const height = +(/Video:.*?\d{3,4}x(\d{3,4})/.exec(probe) || [])[1] || 1080;
const label = { 1080: '1080p60', 1440: '1440p60', 2160: '4k60' }[height] || height + 'p' + fps;
const master = path.join(FINAL, `${name}-${label}.mp4`);
// loudness to the usual web level (−16 LUFS integrated, −1.5 dB true peak)
if (!(reuse && fs.existsSync(master))) execFileSync(FFMPEG, ['-v', 'error', '-y', '-i', video, '-i', wavPath, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', master], { stdio: 'inherit' });
console.log('master:', master, (fs.statSync(master).size / 1048576).toFixed(0) + ' MB');
if (!opt('master-only') && height > 1080) {
  const share = path.join(FINAL, `${name}-1080p60.mp4`);
  const enc = (v) => execFileSync(FFMPEG, ['-v', 'error', '-y', '-i', master, '-vf', 'scale=1920:1080:flags=lanczos', ...v, '-r', String(fps), '-c:a', 'copy', '-movflags', '+faststart', share], { stdio: 'inherit' });
  try { enc(['-c:v', 'h264_qsv', '-preset', 'slow', '-global_quality', '22', '-look_ahead', '1']); }
  catch (e) { console.log('Quick Sync failed; using x264'); enc(['-c:v', 'libx264', '-preset', 'faster', '-crf', '20', '-tune', 'animation', '-pix_fmt', 'yuv420p']); }
  console.log('share copy:', share, (fs.statSync(share).size / 1048576).toFixed(0) + ' MB');
}

// 4. captions and chapters on the same frame grid
const ts = (t, sep) => { const ms = Math.round(t * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60, r = ms % 1000; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${sep}${String(r).padStart(3, '0')}`; };
const yt = t => { const s = Math.floor(t), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60, p = v => String(v).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(x)}` : `${m}:${p(x)}`; };
// captions: cut each spoken line into cues of at most two lines of 42 characters, timed by the voice's own word timestamps
function cues(line, start) {
  const words = (line.words || []).map(w => ({ w: w[0], t0: w[1], t1: w[2] }));
  if (!words.length) return [{ a: start + line.t0, b: start + line.t1, text: line.text }];
  const out = []; let cur = [];
  const flush = () => { if (!cur.length) return; out.push({ a: start + cur[0].t0, b: start + cur[cur.length - 1].t1 + .12, text: cur.map(x => x.w).join(' ') }); cur = []; };
  for (const w of words) {
    const len = cur.map(x => x.w).join(' ').length;
    if (cur.length && (len + 1 + w.w.length > 84 || (w.t1 - cur[0].t0) > 6.5)) flush();
    cur.push(w);
    if (/[.?!]$/.test(w.w) && cur.map(x => x.w).join(' ').length > 30) flush();
  }
  flush();
  return out;
}
const twoLines = s => { if (s.length <= 42) return s; const words = s.split(' '); let best = s, bestD = 1e9; for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '); const d = Math.max(a.length, b.length); if (d < bestD) { bestD = d; best = a + '\n' + b; } } return best; };
let f0 = 0, n = 0; const srt = [], vtt = ['WEBVTT', '']; const chapters = []; let lastSec = null;
index.forEach((c, i) => {
  const tb = timeline.blocks[c.id]; const start = f0 / fps; const mod = mods[i];
  if (mod && (mod.sec || '') !== lastSec) { chapters.push(`${yt(start)} ${mod.sec ? mod.sec + ' ' + mod.title : (mod.name || c.id)}`); lastSec = mod.sec || ''; }
  if (tb && frames[i].fresh) {
    const all = tb.lines.flatMap(l => cues(l, start));
    all.forEach((q, k) => {
      const b = Math.min(q.b, k + 1 < all.length ? all[k + 1].a - .02 : q.b + 1);
      n++; const text = twoLines(q.text);
      srt.push(String(n), `${ts(q.a, ',')} --> ${ts(b, ',')}`, text, '');
      vtt.push(`${ts(q.a, '.')} --> ${ts(b, '.')}`, text, '');
    });
  }
  f0 += frames[i].f;
});
for (const dir of [FINAL]) {
  fs.writeFileSync(path.join(dir, `${name}.srt`), srt.join('\n'));
  fs.writeFileSync(path.join(dir, `${name}.vtt`), vtt.join('\n'));
  fs.writeFileSync(path.join(dir, `${name}-chapters.txt`), chapters.join('\n') + '\n');
}
console.log(`length ${(f0 / fps / 60).toFixed(2)} min · captions and chapters in ${FINAL}`);
