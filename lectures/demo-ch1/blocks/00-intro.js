/* The IQurious intro: dust gathers into the wordmark, then the punch line. */
import { W, H, INK, MUTE, clamp, eo, eo5 } from '../../lib/core.js';
import { grainsOf, ambient } from '../../lib/dust.js';
import { wordmark, statement } from '../../lib/stage.js';

const SIZE = 168, RW = 900, RH = 250, CX = W / 2, CY = 470;
function paintMark(g) {
  g.font = `600 ${SIZE}px Geist`;
  if ('letterSpacing' in g) g.letterSpacing = `${-.045 * SIZE}px`;
  const wI = g.measureText('I').width, wU = g.measureText('urious').width;
  const w = wI + .004 * SIZE + .86 * SIZE - .025 * SIZE + wU;
  wordmark(g, (RW - w) / 2, RH * .68, SIZE, INK);
}

export default {
  name: 'IQurious', chrome: false, trans: 'none', captions: false,
  lead: 2.1, tail: 1.0, minDur: 5,
  lines: ['Quench your thirst of [[cur]] curiosity.'],
  sfx: [[0.15, 'gather', 0.75], ['L0-0.35', 'chime', 0.45]],
  draw(g, T) {
    const t = T.t;
    ambient(g, t, { n: 260, alpha: .16 });
    const gr = grainsOf('iq-mark', RW, RH, paintMark, { ox: CX - RW / 2, oy: CY - RH / 2, dur: .9, life: 1.25, front: 'left', dir: [0, 0], speed: 3.2, seed: 3 });
    gr.in(g, Math.max(0, t - .1));
    // the tagline rises word by word under the mark
    statement(g, 'Quench your thirst of curiosity.', CX, CY + 205, T.p('L0-0.15', 1.2), { size: 58, weight: 450 });
    void clamp; void eo; void eo5; void MUTE;
  },
};
