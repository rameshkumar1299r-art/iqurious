// Catch silly mistakes before they reach the video: draws every block every half second (no encoding) and reports
//   · page errors and cue names that do not exist (an animation that would silently never play)
//   · [[start]] or [[end]] in a narration line: those names are reserved (block start and end), so the cue never fires at the words
//   · drawing that touches the frame edge, sits in the caption band, or runs under the section label
// usage: node tools/lint.mjs [--only 03,24] [--step 0.5]
import { openRenderer } from './chrome.mjs';
import { srcURL } from './paths.mjs';

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const step = +(opt('step') || .5);
const R = await openRenderer();
try {
  await R.page.evaluate(() => {
    window.lintBlock = (i, step) => {
      const lec = window.__lec, b = lec.blocks[i], cv = document.getElementById('cv'), g = cv.getContext('2d', { willReadFrequently: true });
      const out = { id: b.id, edge: [], band: [], label: [], corner: [], blank: null };
      const ink = (x, y, w, h) => { const d = g.getImageData(x, y, w, h).data; let n = 0; for (let k = 0; k < d.length; k += 4) if (Math.min(d[k], d[k + 1], d[k + 2]) < 190 && d[k + 3] > 0) n++; return n; };
      for (let t = 0; t < b.dur; t += step) {
        g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, 1920, 1080);
        lec.paint(g, i, Math.min(t, b.dur - .02));
        g.setTransform(1, 0, 0, 1, 0, 0);
        const e = ink(0, 0, 1920, 14) + ink(0, 1066, 1920, 14) + ink(0, 0, 14, 1080) + ink(1906, 0, 14, 1080);
        if (b.mod.map) continue;
        if (e > 20) out.edge.push([+t.toFixed(1), e]);
        // the contents box needs its corner while it is open, and a cut must reveal a picture, not blank paper
        // v2 2026-12-11: no contents box any more, so the corner check is off
        if (false && b.newTopic && t > .4 && t < 4.5) { const c = ink(1400, 44, 440, 340); if (c > 40) out.corner.push([+t.toFixed(1), c]); }
        if (i > 0 && t >= .5 && t < 1 && out.blank === null) out.blank = ink(0, 120, 1920, 880);
        if (b.mod.captions !== false) { const c = ink(330, 990, 1260, 90); if (c > 60) out.band.push([+t.toFixed(1), c]); }
        if (b.mod.chrome !== false && b.mod.sec) { const l = ink(90, 62, 560, 40); if (l > 40) out.label.push([+t.toFixed(1), l]); }
      }
      return out;
    };
  });
  const info = await R.page.evaluate(() => window.info());
  const pick = opt('only') ? opt('only').split(',') : null;
  let bad = 0;
  for (const b of info) {
    if (pick && !pick.some(p => String(b.i).padStart(2, '0') === p || b.id.startsWith(p))) continue;
    const before = R.errors.length;
    const r = await R.page.evaluate((i, s) => window.lintBlock(i, s), b.i, step);
    const errs = R.errors.slice(before).filter(e => !/Failed to load resource/.test(e));
    const notes = [];
    if (errs.length) notes.push('errors/warnings: ' + [...new Set(errs)].slice(0, 6).join(' | '));
    const mod = (await import(srcURL('blocks/' + b.id + '.js'))).default;
    const reserved = (mod.lines || []).flatMap(l => String(l).match(/\[\[(start|end)\]\]/g) || []);
    if (reserved.length) notes.push(`reserved cue name ${[...new Set(reserved)].join(', ')} in a narration line (fires at block start/end, not at the words)`);
    const span = a => a.length ? `${a.length}× (t=${a[0][0]}…${a[a.length - 1][0]} s, worst ${Math.max(...a.map(x => x[1]))} px)` : '';
    if (r.edge.length) notes.push('touches frame edge ' + span(r.edge));
    if (r.corner.length) notes.push('drawing under the contents box (top right, first 4.5 s) ' + span(r.corner));
    if (r.blank !== null && r.blank < 150) notes.push('blank paper when the cut ends: start the base drawing at t = 0');
    if (r.band.length) notes.push('drawing in caption band ' + span(r.band));
    if (r.label.length) notes.push('drawing under section label ' + span(r.label));
    if (notes.length) { bad++; console.log(`${b.id}\n  - ` + notes.join('\n  - ')); }
  }
  console.log(bad ? `\n${bad} block(s) to look at` : 'no problems found');
} finally { await R.close(); }
