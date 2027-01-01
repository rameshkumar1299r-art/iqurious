/* A person, in dots. Dust gathers into the stipple picture; at rest the picture itself is drawn,
   so fine detail stays sharp. A picture is a PNG on white paper, listed in the block's `images`. */
import { grainsOf } from './dust.js';
import { image } from './assets.js';

export function portrait(g, T, o) {
  const im = image(o.src);
  if (!im) return;
  const [sx, sy, sw, sh] = o.crop || [0, 0, im.width, im.height], h = o.w * sh / sw;
  const gr = grainsOf('pt:' + o.src, o.w, h, c => { c.imageSmoothingQuality = 'high'; c.drawImage(im, sx, sy, sw, sh, 0, 0, o.w, h); },
    { ox: o.x, oy: o.y, dur: o.dur ?? 1.4, life: o.life ?? 1.5, front: o.front || 'left', dir: [0, 0], speed: 2.4, seed: o.seed ?? 5, stride: 1.5, cap: 90000 });
  const a = T.t - T.c(o.at);
  if (a >= 0) gr.in(g, a);
  return gr;
}
