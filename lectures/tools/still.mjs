// Still frames for checking a block without rendering video.
//   node tools/still.mjs 02 trace+1 eq+2 end-0.1        → one PNG per time (block given by number or id prefix)
//   node tools/still.mjs 02 --sheet [n]                   → one contact sheet: n frames spread over the block (default 9)
//   node tools/still.mjs 02 --sheet cues                  → one contact sheet: every cue of the block
//   options: --scale 0.5 (stills), --out <dir>
// PNGs go to build/<book>/<chapter>/stills/ ; the paths are printed.
import fs from 'node:fs';
import path from 'node:path';
import { WORK } from './paths.mjs';
import { openRenderer } from './chrome.mjs';

const args = process.argv.slice(2);
if (!args.length) { console.log('usage: node tools/still.mjs <block> [times…] [--sheet [n|cues]] [--scale s]'); process.exit(1); }
const flag = (k, d) => { const i = args.indexOf('--' + k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, v && !v.startsWith('--') ? 2 : 1); return v && !v.startsWith('--') ? v : true; };
const sheet = flag('sheet', null), scale = parseFloat(flag('scale', '1')), outDir = flag('out', path.join(WORK, 'stills'));
fs.mkdirSync(outDir, { recursive: true });
const [which, ...times] = args;

const R = await openRenderer();
try {
 const info = await R.page.evaluate(() => window.info());
 for (const one of which.split(',')) {
  const b = info.find(x => String(x.i).padStart(2, '0') === one || String(x.i) === one || x.id === one || x.id.startsWith(one));
  if (!b) { console.log('no block ' + one); continue; }
  const save = (name, dataUrl) => { const f = path.join(outDir, name); fs.writeFileSync(f, Buffer.from(dataUrl.split(',')[1], 'base64')); console.log(f); };
  if (sheet) {
    let list;
    if (sheet === 'cues') list = Object.entries(b.cues).sort((p, q) => p[1] - q[1]).map(([k]) => k + '+0.8');
    else { const n = sheet === true ? 9 : parseInt(sheet); list = Array.from({ length: n }, (_, k) => +(b.dur * (k + .5) / n).toFixed(2)); }
    if (times.length) list = times.map(t => (isNaN(+t) ? t : +t));
    const url = await R.page.evaluate((i, l) => window.sheet(i, l, 3, 640), b.i, list);
    save(`${b.id}-sheet.png`, url);
  } else {
    const list = times.length ? times : ['end-0.05'];
    for (const t of list) {
      const spec = isNaN(+t) ? t : +t;
      const url = await R.page.evaluate((i, s, sc) => window.still(i, s, sc), b.i, spec, scale);
      save(`${b.id}@${String(t).replace(/[^\w.+-]/g, '_')}.png`, url);
    }
  }
  console.log(`block ${b.id}: ${b.dur.toFixed(2)} s${b.stale ? ' (estimated timing)' : ''}`);
 }
 const errs = [...new Set(R.errors)].filter(e => !/Failed to load resource/.test(e));
 if (errs.length) console.log('page messages:\n  ' + errs.slice(0, 12).join('\n  '));
} finally { await R.close(); }
