// One contact sheet per round: every board's last frame, numbered in order, on one PNG, so a reviewer opens one image, not twenty.
//   node tools/sheet.mjs <round folder>      → <round folder>/all.png
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { FFMPEG } from './paths.mjs';

export function sheet(dir) {
  const ends = fs.readdirSync(dir).filter(f => /@end-[0-9.]+\.png$/.test(f)).sort();
  if (!ends.length) return null;
  const cols = ends.length > 4 ? 3 : 2, W = 640, H = 360, rows = Math.ceil(ends.length / cols);
  const font = 'C:/Windows/Fonts';
  const ttf = fs.existsSync(font + '/arial.ttf') && 'arial.ttf';
  const label = (i, f) => ttf ? `,drawtext=fontfile='${(font + '/' + ttf).replace(/:/g, '\\:')}':text='${i + 1}  ${f.replace(/@end.*$/, '').replace(/'/g, '')}':x=8:y=8:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6` : '';
  const pad = rows * cols - ends.length;
  const parts = ends.map((f, i) => `[${i}:v]scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=gray${label(i, f)}[v${i}]`);
  for (let k = 0; k < pad; k++) parts.push(`color=c=gray:s=${W}x${H}:d=1[p${k}]`);
  const all = [...ends.map((_, i) => `[v${i}]`), ...Array.from({ length: pad }, (_, k) => `[p${k}]`)];
  const layout = all.map((_, i) => `${(i % cols) * W}_${Math.floor(i / cols) * H}`).join('|');
  const out = path.join(dir, 'all.png');
  const r = spawnSync(FFMPEG, ['-y', '-v', 'error', ...ends.flatMap(f => ['-i', path.join(dir, f)]),
    '-filter_complex', parts.join(';') + ';' + all.join('') + `xstack=inputs=${all.length}:layout=${layout}[o]`, '-map', '[o]', '-frames:v', '1', out], { encoding: 'utf8' });
  if (r.status) throw new Error(r.stderr.slice(-800));
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'))) {
  const dir = process.argv[2];
  if (!dir) { console.log('usage: node tools/sheet.mjs <round folder>'); process.exit(1); }
  console.log(sheet(dir) || 'no end frames in ' + dir);
}
