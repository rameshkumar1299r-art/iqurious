// One big lecture from many chapters: joins each chapter's finished 1080p60 file (no re-encode, so it is quick)
// and merges the YouTube chapter list and the subtitles with the right time offsets.
//   node tools/joinbook.mjs mybook-ch1 mybook-ch2 … [--name mybook-part-1]
// Out: build/<book>/book/<name>-1080p60.mp4, <name>.srt, <name>.vtt, <name>-chapters.txt
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { FFMPEG, SRC, BUILD, slugOf } from './paths.mjs';

const args = process.argv.slice(2);
const ni = args.indexOf('--name'); const chs = args.filter((a, i) => /-ch\d+$/.test(a) && i !== ni + 1);
const name = ni >= 0 ? args[ni + 1] : `${chs[0]}-${chs[chs.length - 1].match(/\d+$/)[0]}`;
const P = path.join(BUILD, slugOf(chs[0])), OUT = path.join(P, 'book'); fs.mkdirSync(OUT, { recursive: true });

// each chapter's main share copy: not a part, not a draft, not a sample
const parts = chs.map(ch => {
  // Chapter 5 was built on its own, early on
  const dir = [path.join(SRC, ch, 'out'), path.join(P, ch, 'out')].find(d => fs.existsSync(d)) || path.join(SRC, ch, 'out'), f = fs.existsSync(dir) && fs.readdirSync(dir).find(x => /-1080p60\.mp4$/.test(x) && !/part|draft|sample|preview/.test(x));
  if (!f) throw new Error(`${ch}: no finished 1080p60 file in ${dir}`);
  const base = f.replace(/-1080p60\.mp4$/, '');
  const probe = spawnSync(FFMPEG, ['-hide_banner', '-i', path.join(dir, f)], { encoding: 'utf8' }).stderr;
  const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(probe); if (!m) throw new Error(`${ch}: no duration`);
  return { ch, dir, mp4: path.join(dir, f), base, dur: +m[1] * 3600 + +m[2] * 60 + +m[3] };
});

const list = path.join(OUT, name + '-list.txt');
fs.writeFileSync(list, parts.map(p => `file '${p.mp4.replace(/\\/g, '/')}'`).join('\n'));
const mp4 = path.join(OUT, name + '-1080p60.mp4');
console.log(`joining ${parts.length} chapters (${(parts.reduce((s, p) => s + p.dur, 0) / 3600).toFixed(2)} h) → ${mp4}`);
execFileSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', mp4], { stdio: 'inherit' });

const hms = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? `${h}:${String(m).padStart(2, '0')}` : `${m}`) + ':' + String(x).padStart(2, '0'); };
const toS = t => { const [h, m, s] = t.replace(',', '.').split(':'); return +h * 3600 + +m * 60 + +s; };
const ts = (s, sep) => { const ms = Math.round(s * 1000), h = Math.floor(ms / 3600e3), m = Math.floor(ms / 60e3) % 60, x = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}${sep}${String(ms % 1000).padStart(3, '0')}`; };
const fromYT = t => t.split(':').reduce((a, v) => a * 60 + +v, 0);

let off = 0, n = 0; const chapters = [], srt = [], vtt = ['WEBVTT', ''];
for (const p of parts) {
  const cf = path.join(p.dir, p.base + '-chapters.txt');
  if (fs.existsSync(cf)) for (const ln of fs.readFileSync(cf, 'utf8').split(/\r?\n/)) {
    const m = /^([\d:]+) (.*)$/.exec(ln.trim()); if (!m) continue;
    // keep the chapter's own headings, drop each chapter's repeated IQurious opener after the first
    if (chapters.length && /^IQurious$/.test(m[2])) continue;
    chapters.push(`${hms(off + fromYT(m[1]))} ${m[2]}`);
  }
  const sf = path.join(p.dir, p.base + '.srt');
  if (fs.existsSync(sf)) for (const blk of fs.readFileSync(sf, 'utf8').split(/\r?\n\r?\n/)) {
    const m = /^\d+\r?\n([\d:,]+) --> ([\d:,]+)\r?\n([\s\S]+)$/.exec(blk.trim()); if (!m) continue;
    const a = off + toS(m[1]), b = off + toS(m[2]); n++;
    srt.push(String(n), `${ts(a, ',')} --> ${ts(b, ',')}`, m[3].trim(), '');
    vtt.push(`${ts(a, '.')} --> ${ts(b, '.')}`, m[3].trim(), '');
  }
  off += p.dur;
}
fs.writeFileSync(path.join(OUT, name + '-chapters.txt'), chapters.join('\n') + '\n');
fs.writeFileSync(path.join(OUT, name + '.srt'), srt.join('\n'));
fs.writeFileSync(path.join(OUT, name + '.vtt'), vtt.join('\n'));
console.log(`done: ${hms(off)} long, ${chapters.length} chapter marks, ${n} subtitle lines`);
