/* The cut between blocks: a clean, quick crossfade (0.35 s). The old frame's last still fades out
   over the new block, which is already playing underneath. No moving line, no wipe.
   (Previous moving-line cut kept in cut.js.bak-line.) */
import { W, H, RENDER, clamp, eio } from './core.js';

export const CUT = { dur: .35 };

export function lineCut(g, A, u) {
  const a = 1 - eio(clamp(u));
  if (a <= 0) return;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = a;
  g.drawImage(A, 0, 0);
  g.restore();
}
