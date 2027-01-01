/* One topic, one board. Everything said stays on the page, so nothing has to be remembered from an earlier slide.
   The camera goes close to the part being taught and comes back; the last seconds show the whole board.
     const v = focus(g, T, [{ at: 'cue', box: [x, y, w, h] }, { at: 'cue2' }]);   // no box = the whole board
     … draw the board …
     g.restore();
   Keys are in time order. A block normally ends with { at: 'end-2.4' } and tail: 2 so the whole board holds at the end. */
import { W, MUTE, INK, lerp, eio, mix } from './core.js';

const STAGE = { x: 96, y: 136, w: 1728, h: 880 };
const WHOLE = { z: 1, fx: W / 2, fy: 540, tx: W / 2, ty: 540 };
const key = b => ({ z: Math.min(STAGE.w / b[2], STAGE.h / b[3]), fx: b[0] + b[2] / 2, fy: b[1] + b[3] / 2, tx: STAGE.x + STAGE.w / 2, ty: STAGE.y + STAGE.h / 2 });
const blend = (a, b, u) => ({ z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), u)), fx: lerp(a.fx, b.fx, u), fy: lerp(a.fy, b.fy, u), tx: lerp(a.tx, b.tx, u), ty: lerp(a.ty, b.ty, u) });

export function focus(g, T, keys, o = {}) {
  let p = WHOLE;
  for (const k of keys) { const u = eio((T.t - T.c(k.at)) / (o.dur ?? .9)); if (u <= 0) break; p = blend(p, k.box ? key(k.box) : WHOLE, u); }
  g.save();
  g.beginPath(); g.rect(0, 122, W, 1071 - 122); g.clip();   // keeps a close view off the caption band and the section label
  g.translate(p.tx, p.ty); g.scale(p.z, p.z); g.translate(-p.fx, -p.fy);
  return p;
}

// what was taught earlier stays, in grey: ink until `cue`, grey after it
export const past = (T, cue) => mix(INK, MUTE, T.p(cue, .5));
