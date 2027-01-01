/* linear algebra / statistics arithmetic against known answers */
import assert from 'node:assert/strict'; import '../scenes.js'; import * as L from '../scenes-linear.js';
const near = (a, b, t = 1e-6) => [a].flat(3).forEach((v, i) => assert.ok(Math.abs(v - [b].flat(3)[i]) < t, `${a} != ${b}`));
near(L.mul2([0, -1, 1, 0], [1, 1, 0, 1]), [0, -1, 1, 1]);
for (const M of [[2, 1, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [1, 0, 0, -1]]) { near(L.morph(M, 0), [1, 0, 0, 1]); near(L.morph(M, 1), M); }
let S = L.spaces([[1, 2, 3], [2, 4, 6], [1, 0, 1]]); near(S.rank, 2); near(S.nul, [[-1, -1, 1]]);
S = L.spaces([[1, 2, 1], [2, 4, 2], [1, 2, 1]]); near(S.rank, 1); assert.equal(S.nul.length, 2);
near(L.spaces([[0, 0], [0, 0]]).rank, 0);
near(L.eig2([.8, .3, .2, .7]).l, [1, .5]); assert.equal(L.eig2([0, -1, 1, 0]).kind, 'complex'); near(L.eig2([0, -1, 1, 0]).th, Math.PI / 2); assert.equal(L.eig2([1, 1, 0, 1]).kind, 'one'); assert.equal(L.eig2([3, 0, 0, 3]).kind, 'every');
near(L.ap(L.inv2([2, -1, 1, 1]), [3, 3]), [2, 1]); assert.equal(L.inv2([1, 2, 2, 4]), null);
near(L.posterior(.1, .9, .2), 1 / 3); near(L.Phi(1.959964), .975, 1e-6); near(L.zFor(.05), 1.644854, 1e-5);
near(L.binom(10, .5)[5], 252 / 1024); near(L.binom(120, .3).reduce((a, b) => a + b, 0), 1);
const C = L.cloud(90, 5); for (const r of [-.9, 0, .6, 1]) near(L.corr(C.x, L.withR(C, r)), r);
const Q = L.sampling(25, 500, 11), m = Q.means.reduce((a, b) => a + b, 0) / 500, sd = Math.sqrt(Q.means.reduce((a, v) => a + (v - m) ** 2, 0) / 500);
near(m, Q.mu, .08); near(sd / (Q.sd / 5), 1, .1);
console.log('linstat ok; means', m.toFixed(3), 'vs', Q.mu.toFixed(3), 'spread', sd.toFixed(3), 'vs', (Q.sd / 5).toFixed(3));
