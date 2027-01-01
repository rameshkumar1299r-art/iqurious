/* 1.1 board 01. 1 + 3 + 5 + ... makes squares, because each odd number is a strip round a corner. */
import { clamp, back } from '../../lib/core.js';
import { rich, math, draw } from '../../lib/type.js';
import { PAL } from '../../lib/space.js';

const M2 = '#8A8A90', COL = [PAL.blue, PAL.green, PAL.violet, PAL.coral], S = 130, X0 = 1120, Y0 = 860;
// a soft light on what is being said, about one second
const glow = (T, at) => { const s = T.since(at); return s > 0 && s < 1.6 ? clamp(s / .25) * (1 - clamp((s - 1) / .6)) : 0; };
const lit = (g, T, at, x, y, w, h, c) => { const a = glow(T, at); if (!a) return; g.save(); g.globalAlpha = .16 * a; g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 10); g.fill(); g.restore(); };
function tile(g, i, j, c, u, on = 0) {
  if (u <= 0) return;
  const s = (S - 12) * u, x = X0 + i * S + S / 2 - s / 2, y = Y0 - j * S - S / 2 - s / 2;
  g.save(); g.fillStyle = c; g.globalAlpha = .16 + .5 * on; g.beginPath(); g.roundRect(x, y, s, s, 12); g.fill();
  g.globalAlpha = 1; g.strokeStyle = c; g.lineWidth = 3; g.stroke(); g.restore();
}
// the k-th strip (k = 0, 1, 2, ...): up the right side, round the corner, back along the top
const strip = k => [...Array.from({ length: k }, (_, j) => [k, j]), [k, k], ...Array.from({ length: k }, (_, i) => [k - 1 - i, k])];

export default {
  sec: '1.1', title: 'Why odd numbers build squares', name: 'Odd numbers build a square', topic: 0, tail: 2,
  lines: [
    'Here is a small surprise. Add up the odd numbers, one at a time, and watch the totals.',
    '[[a]] One. [[b]] One plus three is four. [[c]] One plus three plus five is nine.',
    '[[sq]] One, four, nine. These are the square numbers. Is that luck, or is there a reason?',
    '[[t1]] Let us draw it. The number one is a single tile.',
    '[[t2]] Now add three tiles, wrapped around the corner. We get a square, two by two.',
    '[[t3]] Add five more, around the corner again. The square is now three by three.',
    '[[arms]] Look at the last strip. It has two equal arms, [[corner]] and one tile in the corner.',
    '[[why]] Two equal arms always make an even number. The corner tile makes the strip odd.',
    '[[t4]] Each arm is one tile longer than before, so each strip is the next odd number. Here comes seven.',
    '[[rule]] So it was not luck. The first n odd numbers always add up to n squared.',
  ],
  sfx: [['t1', 'pop', .5], ['t2', 'swish', .5], ['t3', 'swish', .5], ['t4', 'swish', .5], ['rule', 'chime', .5]],
  draw(g, T) {
    const H = rich('Odd numbers', 46, { weight: 600 });
    draw(g, H, 96, 180, { reveal: T.p(0, .7) });
    draw(g, rich('build squares', 46, { color: M2 }), 96 + H.w + 18, 180, { reveal: T.p(.3, .7) });

    // left: the sums
    const grey = T.on('t1') && !T.on('rule') ? M2 : undefined;
    [['a', '1 = 1', 300], ['b', '1 + 3 = 4', 390], ['c', '1 + 3 + 5 = 9', 480]].forEach(([at, tex, y], i) => {
      const L = math(tex, 56, { color: grey }); lit(g, T, 'sq+' + i * .55, 84, y - 54, L.w + 26, 76, PAL.blue); draw(g, L, 96, y, { reveal: T.p(at, .7) });
    });
    draw(g, math('1 + 3 + 5 + 7 = 16', 56), 96, 570, { reveal: T.p('t4+3', .9) });
    draw(g, rich('strip $=$ two equal arms $+$ one corner', 36), 96, 700, { reveal: T.p('why', 1) });
    const R = math('1 + 3 + \\cdots + (2n - 1) = n^2', 60, { color: PAL.blue });
    lit(g, T, 'rule+1.6', 84, 800, R.w + 26, 100, PAL.blue); draw(g, R, 96, 860, { reveal: T.p('rule', 1.2) });

    // right: the tiles; an empty place for the first one is there from the start
    g.save(); g.globalAlpha = T.p(0, .6); g.strokeStyle = '#D2D2D7'; g.lineWidth = 2; g.setLineDash([8, 8]); g.beginPath(); g.roundRect(X0 + 6, Y0 - S + 6, S - 12, S - 12, 12); g.stroke(); g.restore();
    ['t1', 't2', 't3', 't4'].forEach((at, k) => strip(k).forEach(([i, j], m) => {
      const arm = k === 2 && i !== j, cor = k === 2 && i === j;
      tile(g, i, j, COL[k], T.p(`${at}+${(m * .14).toFixed(2)}`, .45, back), arm ? glow(T, 'arms+1') : cor ? glow(T, 'corner') : 0);
    }));
    ['1', '3', '5', '7'].forEach((n, k) => draw(g, math(n, 46, { color: COL[k] }), X0 + k * S + S / 2, Y0 + 56, { align: 'center', reveal: T.p(`t${k + 1}+.6`, .4) }));
  },
};
