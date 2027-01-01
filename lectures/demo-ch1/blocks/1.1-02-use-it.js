/* 1.1 board 02. Using 1 + 3 + ... + (2n - 1) = n^2: count the terms, then square. Ends with the check-yourself question. */
import { clamp } from '../../lib/core.js';
import { brace, line } from '../../lib/draw.js';
import { rich, math, draw } from '../../lib/type.js';
import { PAL } from '../../lib/space.js';

const M2 = '#8A8A90', X = [150, 300, 450, 600, 750];
const glow = (T, at) => { const s = T.since(at); return s > 0 && s < 1.6 ? clamp(s / .25) * (1 - clamp((s - 1) / .6)) : 0; };
const lit = (g, T, at, x, y, w, h, c) => { const a = glow(T, at); if (!a) return; g.save(); g.globalAlpha = .16 * a; g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 10); g.fill(); g.restore(); };

export default {
  sec: '1.1', title: 'Why odd numbers build squares', name: 'Using the pattern', topic: 1, tail: 2,
  lines: [
    'The rule asks for only one thing. How many odd numbers are we adding?',
    '[[sum]] Take one plus three plus five plus seven plus nine.',
    '[[count]] Count them. One, two, three, four, five. There are five.',
    '[[ans]] So the sum is five squared, which is twenty five. No long addition.',
    '[[last]] The last odd number also gives the count. It is always two n minus one. [[five]] For n equal to five, that is nine.',
    '[[you]] Now your turn. Add all the odd numbers from one to nineteen.',
    'Pause and try it.',
    '[[s1]] The last number is nineteen. So two n minus one is nineteen, [[s2]] and n is ten.',
    '[[s3]] Ten odd numbers, so the sum is ten squared. That is one hundred.',
  ],
  sfx: [['ans', 'stamp', .5], ['s3', 'chime', .5]],
  draw(g, T) {
    const H = rich('Count, then square', 46, { weight: 600 });
    draw(g, H, 96, 180, { reveal: T.p(0, .7) });
    draw(g, rich('nothing else', 46, { color: M2 }), 96 + H.w + 18, 180, { reveal: T.p(.3, .7) });

    // left: the worked example
    ['1', '3', '5', '7', '9'].forEach((n, i) => {
      lit(g, T, `count+${(1 + i * .42).toFixed(2)}`, X[i] - 36, 276, 72, 92, PAL.green);
      draw(g, math(n, 64), X[i], 344, { align: 'center', reveal: T.p(`sum+${(.5 + i * .4).toFixed(2)}`, .35) });
      if (i) draw(g, math('+', 50, { color: M2 }), (X[i] + X[i - 1]) / 2, 342, { align: 'center', reveal: T.p(`sum+${(.3 + i * .4).toFixed(2)}`, .3) });
    });
    brace(g, 776, 392, 124, 392, 26, PAL.green, 3, T.p('count', .9));
    draw(g, rich('$n = 5$ odd numbers', 40, { color: PAL.green }), 450, 486, { align: 'center', reveal: T.p('count+2.6', .7) });
    draw(g, math('n^2 = 5^2 = 25', 64, { color: PAL.blue }), 96, 620, { reveal: T.p('ans', 1) });
    draw(g, rich('last odd number', 36), 96, 780, { reveal: T.p('last', .8) });
    const Z = math('2n - 1', 56, { color: PAL.violet }); lit(g, T, 'five', 84, 812, 420, 90, PAL.violet);
    draw(g, Z, 96, 876, { reveal: T.p('last+2.5', .7) }); draw(g, math('= 9', 56, { color: PAL.violet }), 96 + Z.w + 20, 876, { reveal: T.p('five+1', .5) });

    // right: the question, then its answer
    line(g, 960, 270, 960, 900, '#D2D2D7', 2, { u: T.p('you', .8) });
    draw(g, rich('Your turn', 40, { weight: 600 }), 1040, 320, { reveal: T.p('you', .6) });
    draw(g, math('1 + 3 + 5 + \\cdots + 19 = \\;?', 60), 1040, 430, { reveal: T.p('you+1', 1.1) });
    draw(g, math('2n - 1 = 19', 56, { color: PAL.violet }), 1040, 590, { reveal: T.p('s1+1', .8) });
    draw(g, math('n = 10', 56, { color: PAL.green }), 1040, 700, { reveal: T.p('s2', .6) });
    const A = math('n^2 = 10^2 = 100', 64, { color: PAL.blue }); lit(g, T, 's3+2', 1026, 772, A.w + 28, 100, PAL.blue);
    draw(g, A, 1040, 840, { reveal: T.p('s3+.8', 1) });
  },
};
