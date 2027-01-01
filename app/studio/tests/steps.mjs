// every written step of a linear equation must have the same answer as the question: node tests/steps.mjs
await import('../scenes.js');
const { solve } = await import('../expr.js');
let seed = 7, bad = 0, n = 0, longest = 0;
const R = (a, b) => { seed = (seed * 1103515245 + 12345) % 2147483648; return a + Math.floor((seed / 2147483648) * (b - a + 1)); };
const num = () => { const v = R(-9, 9); return v || 2; }, sgn = v => (v < 0 ? `- ${-v}` : `+ ${v}`);
const side = [
  () => `${num()}x ${sgn(num())}`, () => `${R(2, 7)}(x ${sgn(num())})`, () => `x/${R(2, 9)} ${sgn(num())}`, () => `(${R(1, 5)}x ${sgn(num())})/${R(2, 6)}`,
  () => `${num()}x ${sgn(num())}x ${sgn(num())}`, () => `${num()}`, () => `x + (${-R(1, 9)})`, () => `${R(1, 9)}.${R(1, 9)}x ${sgn(num())}`, () => `${R(1, 5)}x/${R(2, 7)} + ${R(1, 5)}/${R(2, 7)}`, () => `${num()}`,
];
const pt = (s, x) => { // value of one TeX side at x
  let t = s.replace(/\\left|\\right|\\,/g, '').replace(/\s+/g, ' '); while (/\\frac/.test(t)) { const u = t.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))'); if (u === t) break; t = u; }
  t = t.replace(/(\d|\))\s*(?=x|\()/g, '$1*').replace(/x/g, `(${x})`).replace(/\)\s*\(/g, ')*(').replace(/--/g, '+'); return Function(`return ${t}`)();
};
for (let i = 0; i < 4000; i++) {
  const q = `${side[R(0, 9)]()} = ${side[R(0, 9)]()}`; if (!q.includes('x')) continue; n++;
  let st; try { st = solve(q); } catch (e) { bad++; console.log('CRASH', q, e.message); continue; }
  longest = Math.max(longest, st.length); const last = st[st.length - 1].tex, none = /no solution|true for/.test(last), dec = /\d\.\d/.test(q);
  if (none) { const d = v => { const [l, r] = st[0].tex.split('='); return pt(l, v) - pt(r, v); }; if (Math.abs(d(1) - d(5)) > 1e-6 || (Math.abs(d(1)) < 1e-9) !== /true/.test(last)) { bad++; console.log('WRONG', q, last); } continue; }
  const m = /^x (=|\\approx) (.*)$/.exec(last); if (!m) { bad++; console.log('NO ANSWER', q, last); continue; }
  const v = pt(m[2], 0), slack = dec || m[1] !== '=' ? .02 : 1e-6;
  st.forEach((t, k) => { const [l, r] = t.tex.split(/=|\\approx/), a = pt(l, v), b = pt(r, v); if (Math.abs(a - b) > slack * (1 + Math.abs(a))) { bad++; if (bad < 12) console.log('STEP', q, '|', t.tex, '|', last); } if (k && t.tex === st[k - 1].tex) { bad++; console.log('REPEAT', q, t.tex); } });
  if (/\\frac\{(\d+)\}\{(\d+)\}$/.test(m[2])) { let [a, b] = [+RegExp.$1, +RegExp.$2]; while (b) [a, b] = [b, a % b]; if (a > 1) { bad++; console.log('NOT REDUCED', q, last); } }
}
console.log(`${n} equations, longest ${longest} lines, ${bad} bad`); process.exitCode = bad ? 1 : 0;
