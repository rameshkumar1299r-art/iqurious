// node tests/reading.mjs : reading rules checked on made-up pieces (no book needed)
import assert from 'node:assert/strict'; import { accents, rowOf, reduce } from '../core/math2d.mjs'; import { barSign, Cipher } from '../core/cipher.mjs';
const run = (s, x, b, w = 5, h = 10) => ({ x, b, w, h, s, bold: false, ital: true, math: true, fam: '' });
for (const [mark, tex] of [['˙', '\\dot{x}'], ['˜', '\\tilde{x}'], ['~', '\\tilde{x}'], ['ˆ', '\\hat{x}'], ['¨', '\\ddot{x}']]) { const R = accents([run('x', 10, 100), run(mark, 11, 97, 3)]); assert.equal(R.length, 1, mark); assert.equal(R[0].tex, tex); }
assert.equal(accents([run('x', 10, 100), run('.', 16, 100, 2)]).length, 2, 'a full stop stays a full stop');
assert.equal(accents([run('A', 10, 100, 7), run('∼', 20, 100, 6), run('B', 29, 100, 7)]).length, 3, 'A ~ B is a relation');
assert.match(rowOf([run('A', 10, 100, 7), run('T', 17.2, 96, 4, 7)]).s, /^A\^T$/);
// three short bars under one another are one tall bar
assert.equal(reduce([run('|', 10, 100, 3, 11), run('|', 10, 107, 3, 11), run('|', 10, 114, 3, 11)], [], 10).length, 1);
// the limit over a sum is centred as a whole: "n + 1" wider than the sign
const sum = reduce([run('∑', 100, 119, 12, 11), run('n', 105, 113, 5, 7), run('+1', 110.5, 113, 9, 7), run('i=1', 100, 129, 14, 7)], [], 10); assert.match(sum.map(r => r.s).join(''), /∑_\(i=1\)\^\(n\+1\)/);
// limits written beside the sign
assert.equal(rowOf([run('∑', 100, 100, 12, 11), run('n', 112, 95, 5, 7), run('i', 112, 103, 3, 7), run('+1', 117.3, 95, 9, 7), run('=1', 115, 103, 9, 7)]).s, '∑_(i=1)^(n+1)');
assert.equal(barSign('M0.05 0.2L0.5 0.2L0.5 0.26L0.05 0.26L0.05 0.2Z'), '−');
assert.equal(barSign('M0.05 0L0.5 0L0.5 0.02L0.05 0.02Z'), null, 'an underline is not a minus');
assert.equal(new Cipher().read(''), null);
console.log('reading ok');
