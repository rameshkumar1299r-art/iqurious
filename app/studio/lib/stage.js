/* The frame around every block: white paper, the section label, the wordmark, and the
   "lyrics" column — key lines that rise through a mask; the line being said is ink, the rest grey. */
import { W, H, INK, MUTE, GREY, LYR, PAPER, C, clamp, lerp, eo, eo5, eio, mix, RENDER } from './core.js';
import { rich, wrap, draw, text, mono, math, measure } from './type.js';
import { line } from './draw.js';

export function paper(g) { const s = RENDER.scale; g.setTransform(s, 0, 0, s, 0, 0); g.fillStyle = PAPER; g.fillRect(0, 0, W, Math.max(H, g.canvas && g.canvas.height ? g.canvas.height / s : H)); }

// the IQurious wordmark: plain Geist with the Q drawn as a ring cut by a straight tail
export function wordmark(g, x, y, size = 30, color = INK, alpha = 1) {
  // geometry from the site's SVG: viewBox 84×120 at 1.2em, sitting .2em below the baseline
  g.save(); g.globalAlpha *= alpha; g.fillStyle = color; g.strokeStyle = color;
  g.font = `600 ${size}px Geist`; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  if ('letterSpacing' in g) g.letterSpacing = `${-.045 * size}px`;
  g.fillText('I', x, y);
  const qx = x + g.measureText('I').width + .004 * size + .01 * size;
  const s = size * .01, top = y - size;
  g.lineWidth = 14.6 * s; g.lineCap = 'butt';
  g.beginPath(); g.ellipse(qx + 42 * s, top + 63.9 * s, 29.6 * s, 30.4 * s, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(qx + 47 * s, top + 70 * s); g.lineTo(qx + 82 * s, top + 108 * s); g.stroke();
  g.fillText('urious', x + g.measureText('I').width + .004 * size + .86 * size - .025 * size, y);
  g.restore();
}

// a piece of paper behind something that sits over the book pages; line: with a hairline edge
export function chip(g, x, y, w, h, r = 12, edge = false) {
  g.save(); g.fillStyle = PAPER; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  if (edge) { g.strokeStyle = GREY; g.lineWidth = 1.2; g.stroke(); }
  g.restore();
}

// top-right: the topics of this section as a rail of dots; done = ink, now = blue, to come = open
export const RAIL = { dot: (i, n) => [W - 96 - (n - 1 - i) * 17, 85] };
export function rail(g, names, at) {
  const n = names.length;
  names.forEach((_, i) => {
    const [x, y] = RAIL.dot(i, n);
    g.beginPath(); g.arc(x, y, i === at ? 5 : i < at ? 3.6 : 3.2, 0, Math.PI * 2);
    if (i > at) { g.strokeStyle = GREY; g.lineWidth = 1.4; g.stroke(); } else { g.fillStyle = i === at ? C.blue : INK; g.fill(); }
  });
  text(g, names[at] || '', RAIL.dot(0, n)[0] - 20, 92, 22, { weight: 500, color: INK, align: 'right' });
}

/* The contents box: small, silent, like a contents page. It opens only when a topic ends and the next begins:
   chapter, section, the section's topics with the new one in blue, then it folds back into the rail.
   info: { head, sec, title, names, tags, at, done }   o: { t0, hold }   returns false when closed. */
export function contents(g, info, t, o = {}) {
  const t0 = o.t0 ?? .25, hold = o.hold ?? 2.2, open = eio((t - t0) / .24) * (1 - eio((t - t0 - .24 - hold) / .22));
  if (open <= 0) return false;
  const names = info.names, rh = 27, pad = 16, w = 416, x = W - 84 - w, y = 48, heads = (info.head ? 24 : 0) + 34;
  const h = pad * 2 + heads + rh * names.length, fit = (s, mw, size, wt = 500) => { const m = measure(`${wt} ${size}px Geist`, s).w; return m > mw ? Math.max(15, size * mw / m) : size; };
  chip(g, x, y, w, h * open, 12, true);
  g.save(); g.beginPath(); g.roundRect(x, y, w, h * open, 12); g.clip();
  let yy = y + pad + 13;
  if (info.head) { text(g, info.head, x + pad, yy, 17, { weight: 500, color: MUTE }); yy += 24; }
  if (info.sec) { mono(g, info.sec, x + pad, yy + 3, 18, { color: MUTE }); }
  const tx = x + pad + (info.sec ? 48 : 0);
  text(g, info.title, tx, yy + 3, fit(info.title, x + w - pad - tx, 20, 600), { weight: 600 });
  yy += 34;
  names.forEach((nm, i) => {
    const now = i === info.at, done = i < info.at || i <= (info.done ?? -1), cy = yy + i * rh;
    g.beginPath(); g.arc(x + pad + 5, cy - 6, now ? 4.6 : 3.2, 0, Math.PI * 2);
    if (now || done) { g.fillStyle = now ? C.blue : INK; g.fill(); } else { g.strokeStyle = GREY; g.lineWidth = 1.3; g.stroke(); }
    let nx = x + pad + 20;
    if (info.tags) { mono(g, info.tags[i], nx, cy, 15, { color: MUTE }); nx += 46; }
    text(g, nm, nx, cy, fit(nm, x + w - pad - nx, 18, now ? 600 : 450), { weight: now ? 600 : 450, color: now || done ? INK : MUTE });
  });
  g.restore();
  return true;
}

// under the section label: one tick for each section of the chapter
function ticks(g, secs, at) {
  secs.forEach((s, i) => { g.fillStyle = i === at ? C.blue : i < at ? INK : GREY; g.fillRect(96 + i * 22, 110, 17, 2.5); });
}

// top-left: "5.1  The Unit Circle" — the section always visible, quietly; top-right: the rail
export function chrome(g, block, t, o = {}) {
  if (block.chrome === false) return;
  const k = o.k ?? 1, map = o.map;
  if (block.sec) {
    mono(g, block.sec, 96, 92, 22, { color: MUTE, alpha: k });
    text(g, block.title || '', 96 + (block.sec.length > 3 ? 62 : 52), 92, 24, { weight: 500, color: INK, alpha: k });
    if (map && block.sec in map) {
      const secs = Object.keys(map);
      ticks(g, secs, secs.indexOf(block.sec));
      // v2 (user, 2026-12-11): no topic rail and no pop-up contents box; the top-left label is enough, flow matters.
    }
  }
  wordmark(g, W - 96 - 128, H - 64, 26, INK, .9 * k);
}

/* Lyrics: lines = [{ at: cue, text: 'rich text' }], drawn as a column. The newest line is ink,
   earlier ones grey; each line rises through its own mask when its cue arrives. */
export function lyrics(g, T, lines, o = {}) {
  const x = o.x ?? 1100, y = o.y ?? 300, size = o.size ?? 40, lead = o.lead ?? size * 1.5, maxW = o.w ?? 720;
  const gapPara = o.para ?? size * .55;
  let yy = y;
  const visible = [];
  lines.forEach((ln, i) => {
    const t0 = T.c(ln.at);
    if (T.t < t0 - 1e-6 && !o.reserve) return;
    const rows = ln.rows || wrap(ln.text, maxW, ln.size || size, { weight: ln.weight || o.weight || 450 });
    visible.push({ ln, i, t0, rows });
  });
  // the active line: the latest whose cue has passed
  let act = -1; visible.forEach((v, j) => { if (T.t >= v.t0) act = j; });
  visible.forEach((v, j) => {
    const sz = v.ln.size || size;
    const p = clamp((T.t - v.t0) / (o.dur ?? .7));
    const dim = o.keep ? 0 : (j < act ? clamp((T.t - visible[act].t0) / .5) : 0);
    const c = v.ln.color || mix(INK, LYR, dim);
    v.rows.forEach((row, r) => {
      const L = rich(row, sz, { weight: v.ln.weight || o.weight || 450, color: v.ln.keepColor ? undefined : undefined });
      const rp = clamp(p * 1.25 - r * .18);
      if (rp > 0) {
        // rise through a mask: clip to the row's own box, slide up from below
        g.save();
        g.beginPath(); g.rect(x - 20, yy - L.asc - 8, maxW + 400, L.asc + L.desc + 18); g.clip();
        draw(g, L, x, yy + (1 - eo5(rp)) * (L.asc + L.desc + 10), { color: c, reveal: 1 });
        g.restore();
      }
      yy += sz * 1.38;
    });
    yy += (v.ln.space ?? gapPara);
    void lead;
  });
  return yy;
}

/* a 2D camera: zoom about a focus point, with a pan. Use cam(g, …) then g.restore(). */
export function cam(g, o = {}) {
  const z = o.zoom ?? 1, fx = o.fx ?? W / 2, fy = o.fy ?? H / 2, tx = o.tx ?? fx, ty = o.ty ?? fy, rot = o.rot ?? 0;
  g.save();
  g.translate(tx, ty); if (rot) g.rotate(rot); g.scale(z, z); g.translate(-fx, -fy);
}

// a thin progress line along the bottom of a block (used only on title cards)
export function hairline(g, u, y = H - 2, color = INK) { if (u <= 0) return; g.fillStyle = color; g.fillRect(0, y, W * clamp(u), 2); }

// the big statement style: one sentence, large, centred, rising through its mask word by word
export function statement(g, str, x, y, u, o = {}) {
  const size = o.size ?? 76, weight = o.weight ?? 560;
  const rows = o.rows || wrap(str, o.w ?? 1400, size, { weight });
  let yy = y - (rows.length - 1) * size * 1.2 / 2;
  rows.forEach((row, r) => {
    const L = rich(row, size, { weight });
    const atoms = L.atoms;
    const rp = clamp(u * 1.2 - r * .2);
    g.save(); g.beginPath(); g.rect(x - L.w / 2 - 40, yy - L.asc - 10, L.w + 80, L.asc + L.desc + 24); g.clip();
    atoms.forEach((a, k) => {
      const v = clamp(rp * 1.6 - (a.ord / Math.max(1, L.n)) * .6);
      if (v <= 0) return;
      g.fillStyle = a.color || o.color || INK; g.font = a.font;
      if (a.kind === 'g') g.fillText(a.text, x - L.w / 2 + a.x, yy + a.y + (1 - eo5(v)) * (L.asc + L.desc + 12));
      else draw(g, { atoms: [a], n: 1, w: L.w, asc: L.asc, desc: L.desc, S: L.S }, x - L.w / 2, yy + (1 - eo5(v)) * (L.asc + L.desc + 12));
    });
    g.restore();
    yy += size * 1.2;
  });
}
export { line };
