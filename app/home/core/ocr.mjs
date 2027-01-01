/* Pages whose letters are scrambled in the file, or that are only photographs, read by the computer's own text
   reader. Windows has one built in. On another system this returns null and those pages stay pictures. */
import { spawn } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import readline from 'node:readline';
const PS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'ocr.ps1');
export const canOcr = process.platform === 'win32';
/* boxes around ink → runs with a baseline and a letter size, like the ones a clean PDF gives */
export function inkToRuns(J, W, H) {
  const k = W / J.w, out = []; void H; for (const line of J.L || []) { const L = Array.isArray(line[0]) ? line : [line]; const w = L.map(([t, x, y, a, b]) => ({ t: String(t), x: x * k, y: y * k, w: a * k, h: b * k })); if (!w.length) continue;
    const mid = a => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; }, tall = w.filter(z => /[A-Zbdfhklt0-9]/.test(z.t) && !/[gjpqyQ,;()\[\]{}|/]/.test(z.t)), flat = w.filter(z => !/[gjpqyQ,;()\[\]{}|/_]/.test(z.t)); const b = mid((flat.length ? flat : w).map(z => z.y + z.h * (flat.length ? 1 : .8))), h = tall.length ? mid(tall.map(z => z.h)) / .7 : mid(w.map(z => z.h)) / (flat.length ? .5 : .9);
    // the reader sees one bar where the page has "=" (its upper or its lower bar) or a minus sign: how high the bar sits tells which
    w.forEach((z, i) => { if (/^[—–-]$/.test(z.t) && i && z.h < h * .12 && z.w > h * .5 && z.w < h * .74 && !(/[a-z]{3}/.test(w[i - 1].t) && i + 1 < w.length && /[a-z]{3}/.test(w[i + 1].t))) { const g = (b - z.y - z.h) / h; if (g > .29 && g < .365 || g > .1 && g < .175) z.t = '='; else if (g > .195 && g < .27) z.t = '−'; } });
    // a raised "-1" comes back as a macron and a letter: A¯l
    for (let i = 0; i < w.length; i++) { const m = /^(.*[A-Za-z)])¯[lI1](.*)$/.exec(w[i].t); if (!m) continue; const z = w[i], u = z.w / z.t.length, a = m[1].length; w.splice(i, 1, { ...z, t: m[1], w: u * a, tie: 1 }, { ...z, t: '−1', x: z.x + u * a, w: u * 1.6, sup: 1, tie: m[2] ? 1 : 0 }, ...(m[2] ? [{ ...z, t: m[2], x: z.x + u * (a + 2), w: u * m[2].length }] : [])); i++; }
    w.forEach((z, i) => { if (z.sup) { out.push({ x: z.x, b: b - h * .36, w: z.w, h: h * .66, s: '−1' + (z.tie || i === w.length - 1 ? '' : ' '), bold: false, ital: false, math: false, fam: '' }); return; } const up = b - (z.y + z.h) > h * .22 && z.h < h * .6 && !/^[-=+—–−<>~•·*]+$/.test(z.t); out.push({ x: z.x, b: up ? z.y + z.h : b, w: z.w, h: up ? h * .7 : h, s: z.t + (i < w.length - 1 && !z.tie ? ' ' : ''), bold: false, ital: false, math: false, fam: '' }); }); }
  // one size per page for ordinary lines, so tiny errors do not look like headings
  const c = {}; for (const r of out) { const q = Math.round(r.h); c[q] = (c[q] || 0) + r.s.length; } const M = +(Object.entries(c).sort((a, b) => b[1] - a[1])[0] || [10])[0]; for (const r of out) if (Math.abs(r.h - M) < M * .16) r.h = M; return out;
}
/* read many pages of one book, few at a time so the computer stays free */
export function ocrPages(file, pages, sizes, hand, o = {}) {
  if (!canOcr || !pages.length) return Promise.resolve(false); const n = Math.min(o.workers || 2, pages.length); let at = 0;
  const one = () => new Promise(done => { const c = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', PS, path.resolve(file)], { windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] }); const next = () => { if (at < pages.length && !(o.stop && o.stop())) c.stdin.write(pages[at++] + '\n'); else c.stdin.end(); }; c.on('error', () => done(false)); c.on('close', () => done(true)); c.stdin.on('error', () => {});
    readline.createInterface({ input: c.stdout }).on('line', l => { let J; try { J = JSON.parse(l); } catch (e) { return; } if (J.ready) return next(); if (!J.e) { const [w, h] = sizes[J.p]; hand(J.p, inkToRuns(J, w, h)); } next(); }); });
  return Promise.all(Array.from({ length: n }, one)).then(r => r.some(Boolean));
}
