/* The book map: where am I in this chapter? Short and silent: a few seconds, then the lecture.
   The real pages rise (kept small and soft: headings read, body text does not), the topics light up on them,
   and a small contents box in the corner lists them. Lists are never read out.
     chapterOpener  the first page of every section, with the sections in the box
     sectionOpener  the section's pages, with its topics in the box; the box folds into the rail
     chapterRecap   every section with its one key idea, on one page
     bookSpot       inside a lesson: a small lens on the page, when the book has something worth pointing at */
import { W, MUTE, GREY, C, clamp, lerp, eo5, eio, tint } from './core.js';
import { rich, draw, text, mono, measure } from './type.js';
import { image, pageFile } from './assets.js';
import { rail, chip, contents } from './stage.js';

const ASPECT = 783 / 612, BOX = { x: 74, y: 150, w: 1246, h: 830 };

function grid(n, b = BOX) {
  const cols = n <= 4 ? n : n <= 6 ? 3 : 4, rows = Math.ceil(n / cols), gap = 22;
  const pw = Math.min((b.w - gap * (cols - 1)) / cols, (b.h - gap * (rows - 1)) / rows / ASPECT), ph = pw * ASPECT;
  const tw = cols * pw + (cols - 1) * gap, th = rows * ph + (rows - 1) * gap;
  const x0 = b.x + (b.w - tw) / 2, y0 = b.y + (b.h - th) / 2;
  return Array.from({ length: n }, (_, i) => ({ x: x0 + (i % cols) * (pw + gap), y: y0 + Math.floor(i / cols) * (ph + gap), w: pw, h: ph }));
}

// v2: a drawn card (no book page images): rounded outline draws on, then three short text strokes
function card(g, s, u) {
  if (u <= 0) return;
  const L = 2 * (s.w + s.h), d = eio(clamp(u / .55)) * L, k = clamp((u - .35) / .65);
  g.save(); g.strokeStyle = C.blue; g.lineWidth = 1.6; g.setLineDash([d, L]); g.beginPath(); g.roundRect(s.x, s.y, s.w, s.h, 8); g.stroke(); g.restore();
  g.save(); g.strokeStyle = GREY; g.lineWidth = 3; g.lineCap = 'round';
  [.3, .5, .7].forEach((f, i) => { const w = (s.w - 28) * (i === 2 ? .6 : 1) * eo5(clamp(k * 3 - i)); if (w > 0) { g.beginPath(); g.moveTo(s.x + 14, s.y + s.h * f); g.lineTo(s.x + 14 + w, s.y + s.h * f); g.stroke(); } });
  g.restore();
}

// one page: its outline draws on, then the page unrolls down from the top edge
export function sheet(g, n, s, u) {
  if (u <= 0) return;
  const im = image(pageFile(n));
  const k = clamp((u - .2) / .8), L = 2 * (s.w + s.h), d = eio(clamp(u / .55)) * L;
  if (im && k > 0) {
    g.save(); g.beginPath(); g.rect(s.x, s.y, s.w, s.h * eio(k)); g.clip();
    g.imageSmoothingQuality = 'high'; g.drawImage(im, s.x, s.y, s.w, s.h); g.restore();
  }
  g.save(); g.strokeStyle = GREY; g.lineWidth = 1.1; g.setLineDash([d, L]); g.strokeRect(s.x, s.y, s.w, s.h); g.restore();
}

// a stroke of highlighter across a heading, left to right
function marker(g, s, b, u) {
  if (u <= 0) return;
  const x = s.x + b.x * s.w - 3, y = s.y + b.y * s.h - 2, w = (b.w * s.w + 8) * u, h = b.h * s.h + 4;
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = tint(C.blue, .36);
  g.beginPath(); g.roundRect(x, y, w, h, Math.min(3, h / 3)); g.fill(); g.restore();
}

// pages, then the lights running over them; a slow push in keeps the few seconds alive
function spread(g, T, pages, slots, marks, stagger) {
  const z = 1 + .05 * clamp(T.t / T.dur), cx = BOX.x + BOX.w / 2, cy = BOX.y + BOX.h / 2;
  g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy);
  pages.forEach((n, i) => sheet(g, n, slots[i], clamp((T.t - .02 - i * stagger) / .7)));
  marks.forEach(m => marker(g, slots[pages.indexOf(m.page)], m, clamp((T.t - m.t) / .32)));
  g.restore();
}


// v2 title card for section and chapter openers: two-tone heading on a fixed grid, a blue rule draws on,
// then the list rises in one item at a time. No book pages.
function titleCard(g, T, o) {
  const X = 160, ink = (u) => eo5(clamp(u));
  const a = ink((T.t - .03) / .32), b = ink((T.t - .12) / .38), r = ink((T.t - .3) / .42);
  text(g, o.over, X, 300 + (1 - a) * 18, 30, { color: MUTE, alpha: a, weight: 500 });
  const nw = o.num ? measure(`500 72px "Geist Mono"`, o.num).w : 0;
  if (o.num) mono(g, o.num, X, 400 + (1 - b) * 26, 72, { color: GREY, alpha: b });
  const tx = X + (o.num ? Math.max(nw, 72 * .62 * o.num.length) + 34 : 0), tsz = Math.min(72, 72 * 1500 / Math.max(1, measure(`600 72px Geist`, o.title).w + tx - X));
  text(g, o.title, tx, 400 + (1 - b) * 26, tsz, { weight: 600, alpha: b });
  g.save(); g.strokeStyle = C.blue; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(X, 450); g.lineTo(X + 220 * r, 450); if (r > 0) g.stroke(); g.restore();
  const n = o.items.length, two = n > 6, per = two ? Math.ceil(n / 2) : n, dy = Math.min(62, 400 / per), size = n > 10 ? 28 : 32;
  o.items.forEach((it, i) => {
    const u = ink((T.t - o.t0 - i * o.step) / .3); if (u <= 0) return;
    const x = X + (two && i >= per ? 820 : 0), y = 540 + (i % per) * dy + (1 - u) * 16;
    mono(g, it.tag, x, y, size * .78, { color: i === o.at ? C.blue : MUTE, alpha: u });
    text(g, it.name, x + (it.tag.length > 2 ? 86 : 56), y, size, { alpha: u, weight: 450 });
  });
}

export function sectionOpener(o) {
  const slots = grid(o.pages.length), n = o.topics.length, step = Math.min(.26, 2.3 / n);
  const marks = o.topics.map((b, i) => ({ ...b, t: 1.05 + i * step }));
  return {
    sec: o.sec, title: o.title, name: `Map of ${o.sec}`, topic: 0, rail: false, map: true,
    captions: false, minDur: o.minDur ?? 3.6, lines: o.lines, lead: .35, tail: .2,
    images: [], sfx: [['start+.5', 'glide', .35]],
    draw(g, T) {
      titleCard(g, T, { over: o.chapter, num: o.sec, title: o.title, t0: .45, step: Math.min(.12, 1.3 / Math.max(1, o.topics.length)),
        items: o.topics.map((t, i) => ({ tag: String(i + 1).padStart(2, '0'), name: t.name })) });
    },
  };
}

export function chapterOpener(o) {
  const slots = grid(o.pages.length), n = o.secs.length, step = Math.min(.24, 3 / n);
  const marks = o.secs.map((b, i) => ({ ...b.head, page: b.page, t: 1.05 + i * step }));
  return {
    sec: String(o.ch), title: o.title, name: `Map of Chapter ${o.ch}`, map: true, rail: false,
    captions: false, minDur: o.minDur ?? 3.6, lines: o.lines, lead: .35, tail: .2,
    images: [], sfx: [['start+.5', 'glide', .35]],
    draw(g, T) {
      titleCard(g, T, { over: `${o.book ? o.book + '  ·  ' : ''}Chapter ${o.ch}`, num: String(o.ch), title: o.title, t0: .45, step: Math.min(.14, 1.6 / Math.max(1, o.secs.length)),
        items: o.secs.map(s => ({ tag: s.sec, name: s.name || s.title })) });
    },
  };
}

/* The end of a chapter: every section with its one key idea, all on one page. It builds in a few seconds and stays.
   Key lines must fit one row: no tall fractions. */
export function chapterRecap(o) {
  const n = o.rows.length, one = n <= 5, per = one ? n : Math.ceil(n / 2), dy = Math.min(150, 810 / per), y0 = one ? 220 : 168, tw = 80, th = tw * ASPECT, cw = one ? 1560 : 780;
  const pos = i => ({ x: i < per ? 96 : 992, y: y0 + (i % per) * dy });
  const fit = (s, maxW, size) => { const w = measure(`600 ${size}px Geist`, s).w; return w > maxW ? Math.max(20, size * maxW / w) : size; };
  return {
    sec: String(o.ch), title: o.title, name: `Recap of Chapter ${o.ch}`, minDur: o.minDur ?? (o.voiced ? 0 : n * .32 + 7),
    images: [], lines: o.lines, tail: o.tail ?? 1.2,
    sfx: [['start+0.3', 'glide', .35], ...(o.sfx || [])],
    draw(g, T) {
      o.rows.forEach((r, i) => {
        const u = clamp((o.voiced ? T.since('s' + i) : T.t - .12 - i * .3) / .7), p = pos(i);
        if (u <= 0) { if (o.base) card(g, { x: p.x, y: p.y, w: tw, h: th }, 1); return; }
        card(g, { x: p.x, y: p.y, w: tw, h: th }, u);
        const x = p.x + tw + 22, k = eo5(clamp((u - .1) / .9));
        g.save(); g.beginPath(); g.rect(x - 4, p.y - 4, cw, th + 26); g.clip();
        const dr = (1 - k) * 52;
        mono(g, r.sec, x, p.y + 32 + dr, 24, { color: MUTE });
        text(g, r.title, x + 76, p.y + 32 + dr, fit(r.title, 660, 33), { weight: 600 });
        { const K = rich(r.key, 31, { weight: 430 }), kw = K.w || 0, ks = kw > cw - 30 ? (cw - 30) / kw : 1; g.save(); g.translate(x, p.y + 80 + dr * 1.3); g.scale(ks, ks); draw(g, K, 0, 0, {}); g.restore(); }
        g.restore();
      });
    },
  };
}

/* A lens on the book: from a whole small page in to one spot, when the book has something worth pointing at.
   The raster is small on purpose: the lens shows where it is in the book, not the text. Put the point itself
   beside the lens, in our own words. Find the spot with: node tools/book.mjs find "words" firstPage lastPage
   o: { page, box: [x, y, w, h] as fractions of the page, at, dur, x, y, w, h }. List pageFile(page) in `images`. */
export function bookSpot(g, T, o) {
  const a = T.since(o.at), dur = o.dur ?? 4.5, im = image(pageFile(o.page));
  if (a < 0 || a > dur + .5 || !im) return;
  const W0 = o.w ?? 460, H0 = o.h ?? 300, x = o.x, y = o.y, shown = eio(a / .45) * (1 - eio((a - dur) / .4));
  if (shown <= 0) return;
  const [bx, by, bw, bh] = o.box, iw = im.width, ih = im.height, k = eio(clamp((a - .5) / 1.1));
  const z = Math.exp(lerp(Math.log(H0 / ih), Math.log(Math.min(W0 / (bw * iw), H0 / (bh * ih)) * .88), k));
  const cx = lerp(iw / 2, (bx + bw / 2) * iw, k), cy = lerp(ih / 2, (by + bh / 2) * ih, k);
  chip(g, x, y, W0, H0 * shown, 12, true);
  g.save(); g.beginPath(); g.roundRect(x, y, W0, H0 * shown, 12); g.clip();
  g.translate(x + W0 / 2, y + H0 / 2); g.scale(z, z); g.translate(-cx, -cy);
  g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0);
  const u = clamp((a - 1.4) / .4);
  if (u > 0) { g.strokeStyle = C.blue; g.lineWidth = 2.4 / z; g.beginPath(); g.roundRect(bx * iw - 2 / z, by * ih - 2 / z, (bw * iw + 4 / z) * u, bh * ih + 4 / z, 6 / z); g.stroke(); }
  g.restore();
}
void W;
