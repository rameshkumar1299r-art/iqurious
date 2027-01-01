/* IQurious Studio: the desk around the engine. The engine (lang, board, scenes) knows nothing about this file. */
import { F } from './lib/fonts.js'; import { RENDER } from './lib/core.js'; import { paper, wordmark } from './lib/stage.js';
import { parse, prompt, sentences } from './lang.js'; import { Board } from './board.js'; import { guardSlowly } from './guard.js'; import { auto } from './auto.js'; import { direct as dressUp } from './art.js'; import { look, LOOKS } from './look.js'; import { SCREEN, deviceScreen } from './screens.js'; import './scenes.js'; import { LIVE } from './scenes-story.js'; import { PICS } from './pics.js'; import { MEDIA, pool } from './media.js'; import { SCENES } from './kit.js'; import * as Doc from './doc.js'; import * as Me from './learner.js'; import { grow, wake, wanted, home, judge, sheetOf, swapSketch } from './grow.js'; import { drawingFor, PLATES } from './plate.js'; void F;
const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let toastT; const toast = s => { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 4200); };

/* ---------- document ---------- */
const doc = { src: '', book: null, extra: [] };          // extra: answers given mid-lecture, {after, src}
let S = { boards: [], notes: [] }, B = [], start = [], total = 0, i = 0, t = 0, play = false, lite = false, sample = null, tts = null, busy = null;
const sig = b => JSON.stringify([b.z, b.title, b.qual, b.says.map(s => s.text), b.els.map(e => [e.k, e.raw, e.name, e.mean, e.why, e.box, (e.beats || []).map(q => q.raw)])]), old = new Map();
const fitScreen = () => { const v = $('screen').value; return v === 'auto' ? deviceScreen(cv.getBoundingClientRect().width) : v; };
/* ---------- the look: the learner's own choice, or one that suits the topic, differs from the last lessons and then stays with this one ---------- */
const kept = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, keepIt = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private window */ } };
let worn = { id: '', look: '' };
function chooseLook(P, keep) {
  const pick = $('look').value; if (pick !== 'auto') return pick; if (keep && worn.id) return worn.look; const b = P.boards[0]; if (!b) return 'paper';
  const id = (b.title + '|' + (b.says[0] ? b.says[0].text : '')).slice(0, 90), all = kept('iq-looks', []), was = all.find(z => z[0] === id); if (was && look(was[1])) { worn = { id, look: was[1] }; return worn.look; }
  const T = P.boards.slice(0, 6).map(z => ({ title: z.title, says: z.says, els: [] })); if (doc.topic) T.unshift({ title: doc.topic, says: [{ text: doc.topic }], els: [] }); const l = P.look || dressUp({ boards: T }, { seen: { looks: all.slice(-6).map(z => z[1]) } }).look;
  worn = { id, look: l }; keepIt('iq-looks', [...all, [id, l]].slice(-80)); return l;
}
// the learner's choice goes over everything; otherwise what the lesson itself asks for comes first
function dress(P, l) { if ($('look').value !== 'auto') { P.look = l; P.boards.forEach(b => { delete b.look; }); } return dressUp(P, { look: l }); }
function build(keep) {
  SCREEN.now = fitScreen();
  S = parse(doc.src, doc.book ? { book: doc.book, all: true } : {}); const wear = chooseLook(S, keep), keys = new Map(), note = P => { P.boards.forEach(b => keys.set(b, JSON.stringify(b.els.map(e => e.art || 0)))); dress(P, wear); P.boards.forEach(b => keys.set(b, keys.get(b) + (b.L && (b.L.words || b.L.name)))); }; note(S); let L = S.boards.map(b => ({ b }));
  for (const x of [...doc.extra].reverse()) { const P = parse(x.src); note(P); S.notes.push(...P.notes); L.splice(Math.min(L.length, x.after + 1), 0, ...P.boards.map(b => ({ b, ans: true }))); }
  const was = B; B = L.map(({ b, ans }) => { const k = sig(b) + keys.get(b); let o = was.find(z => z.key === k && !z.used); if (o) { o.used = true; return o; } o = new Board(b, { lite }); o.key = k; o.ans = ans; return o; }); B.forEach(b => { b.used = false; });
  let n = -1; B.forEach(b => { if (!b.ans && !b.b.cont) n++; b.head = n; }); start = []; total = 0; B.forEach(b => { start.push(total); total += b.dur; });
  if (!keep) { i = 0; t = 0; } i = clamp(i, 0, Math.max(0, B.length - 1)); t = Math.min(t, B[i] ? B[i].dur : 0); film(); info(); paint(); checks(); controls(true); dirty = tdirty = true;
}
let more = false;   // boards are still being written, so the last one is held
const setSrc = (src, book = null, keep) => { doc.src = src; doc.book = book; if (!keep) { doc.extra = []; worn = { id: '', look: '' }; } $('src').value = src; build(keep); };
function info() { const s = B.reduce((a, b) => a + b.b.says.length, 0); $('info').textContent = `${B.length} boards, ${s} sentences, ${mmss(total)}`; $('tok').textContent = `${doc.src.length.toLocaleString()} characters, about ${Math.round(doc.src.length / 3.6).toLocaleString()} tokens`; }

/* ---------- filmstrip: one small board per idle moment ---------- */
let filmJob = 0;
function film() {
  const f = $('film'), job = ++filmJob; f.replaceChildren(...B.map((b, k) => { const x = document.createElement('button'); if (b.ans) x.className = 'ans'; const n = document.createElement('span'), e = document.createElement('em'); n.textContent = k + 1; e.textContent = (b.ans ? 'Answer: ' : '') + (b.b.title || 'Untitled') + (b.b.cont ? ', continued' : ''); let c = old.get(b.key); if (!c) { c = document.createElement('canvas'); c.width = 288; c.height = 162; c.todo = b; } x.append(n, c, e); x.onclick = () => seek(k, 0); b.cell = x; b.thumb = c; return x; }));
  // never while the lecture plays: a small picture must not cost the big one a frame
  const next = () => { if (job !== filmJob) return; const b = play ? null : B.find(z => z.thumb && z.thumb.todo); if (!b) { setTimeout(next, 400); return; } const c = b.thumb; c.todo = null; thumbnail(b, c); if (old.size > 400) old.clear(); old.set(b.key, c); setTimeout(next, 12); }; setTimeout(next, 30); mark();
}
/* ---------- the layout check runs ahead of the picture, in small turns ---------- */
let job = null; const redo = new Set();
const recheck = b => { if (b) { redo.add(b); if (job && job.b === b) job = null; } };   // after a slider, a turn or a new photo: the old repair stays until the new one is ready
function checkAhead() {
  if (!B.length) return; if (job && !B.includes(job.b)) job = null;
  if (!job) { let b = B[i] && redo.has(B[i]) ? B[i] : null; for (let k = 0; !b && k < B.length; k++) { const z = B[(i + k) % B.length]; if (z.G === undefined || redo.has(z)) b = z; } if (!b) return; redo.delete(b); job = guardSlowly(b); }
  const end = performance.now() + (play ? 5 : 24); if (job.turn(() => performance.now() < end)) { const b = job.b; job = null; if (b === B[i]) dirty = true; if (b.G && (b.G.F.size || b.G.fits.length) && b.thumb) b.thumb.todo = b; }
}
setInterval(checkAhead, 30);
let marked = -1; function mark() { B.forEach((b, k) => b.cell && b.cell.setAttribute('aria-current', k === i)); const c = B[i] && B[i].cell, f = $('film'); if (c && marked !== i) { const r = c.getBoundingClientRect(), q = f.getBoundingClientRect(); if (r.top < q.top || r.bottom > q.bottom) f.scrollTop += r.top - q.top - 40; if (r.left < q.left || r.right > q.right) f.scrollLeft += r.left - q.left - 40; } marked = i; }

/* ---------- stage ---------- */
const cv = $('stage'), g = cv.getContext('2d'); let dirty = true, tdirty = true, ghost = null, ghostAt = 0, cost = 0, slow = 0;
let cap = 3840, calm = 0; const fitStage = () => { const r = cv.getBoundingClientRect(), w = Math.round(Math.min(cap, r.width * Math.min(3, devicePixelRatio || 1))); if (w && w !== cv.width) { cv.width = w; cv.height = Math.round(w * 9 / 16); dirty = true; } }; new ResizeObserver(fitStage).observe(cv); setInterval(() => { if (!play) return; if (slow > 7 && cv.width > 1920) { cap = cv.width > 2560 ? 2560 : 1920; slow = 0; calm = -40; fitStage(); } else if (cap < 3840 && cost < 4.5) { if (++calm > 40) { calm = 0; cap = cap < 2560 ? 2560 : 3840; fitStage(); } } else calm = Math.min(calm, 0); }, 200);   // up to 4K; steps down while frames are slow, back up when there is plenty of time
function render(now) {
  const b = B[i]; RENDER.scale = cv.width / 1920; paper(g); if (!b) return; const t0 = performance.now(); g.save(); b.draw(g, !play && t < .01 ? b.dur - .1 : t); g.restore(); wordmark(g, 1716, 1030, 26, '#C7C7CC');
  const u = (now - ghostAt) / 350; if (ghost && u < 1) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - clamp(u, 0, 1); g.drawImage(ghost, 0, 0, cv.width, cv.height); g.restore(); dirty = true; } else ghost = null;
  const d = performance.now() - t0; cost += (d - cost) * .08; if (play) { slow = d > 15 ? slow + 1 : Math.max(0, slow - .5); if (slow > 24 && !lite) { lite = true; B.forEach(z => { z.o.lite = true; z.S = {}; }); slow = 0; } }
}
function fade() { const w = B[i]; if (w && w.thumb && w.thumb.todo && t > w.dur * .9) { w.thumb.todo = null; const q = w.thumb.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(cv, 0, 0, w.thumb.width, w.thumb.height); old.set(w.key, w.thumb); } const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); ghost = c; ghostAt = performance.now(); }

/* ---------- voice: the clock waits for the voice, never the other way round ---------- */
const V = { kind: 'off', tok: 0, cur: -1, done: true, aim: null,
  on() { return this.kind !== 'off' && !this.dead; },
  stop() { this.tok++; this.done = true; this.aim = null; try { if (this.kind === 'device') speechSynthesis.cancel(); else if (tts) tts.stop(); } catch (e) { /* nothing was playing */ } },
  begin() {
    this.stop(); if (this.kind === 'off' || !B[i]) return; const L = B[i].lines, tok = this.tok, rate = +$('rate').value; let a = L.findIndex(l => l.t1 > t + .15); if (a < 0) { this.cur = L.length - 1; return; } if (t > L[a].t0) t = L[a].t0; this.cur = a - 1; this.done = false;
    const fail = e => { if (tok !== this.tok) return; this.stop(); this.kind = 'off'; $('voice').value = 'off'; toast(e && e.code === 'rate_limited' ? 'Claude’s voice needs a short break. Playing silently.' : 'The voice stopped. Playing silently.'); };
    if (this.kind === 'device') { const one = k => { if (tok !== this.tok) return; if (k >= L.length) { this.done = true; return; } const u = new SpeechSynthesisUtterance(L[k].text); u.lang = 'en'; u.rate = rate; u.onstart = () => { if (tok === this.tok) { this.cur = k; this.aim = null; } }; u.onboundary = e => { if (tok !== this.tok || e.name === 'sentence') return; const n = L[k].text.slice(0, e.charIndex).split(/\s+/).filter(Boolean).length, w = L[k].words[n]; if (w) this.aim = w.t0; }; u.onend = () => one(k + 1); u.onerror = e => { if (!/interrupted|canceled/.test(e.error)) fail(e); }; speechSynthesis.speak(u); this.u = u; }; one(a); }
    else tts.speak(L.slice(a).map((l, k) => ({ text: l.text, id: `${tok}:${a + k}` })), { rate: clamp(rate, .7, 1.5), language: 'en' }).then(() => { if (tok === this.tok) this.done = true; }, fail);
  },
  line(id) { const [k, n] = String(id).split(':').map(Number); if (k === this.tok) this.cur = n; },
  // how far the picture may run this frame
  step(b, dt, rate) { const L = b.lines; if (this.kind === 'off' || !L.length) return t + dt * rate; const c = L[this.cur], n = L[this.cur + 1]; let v = rate; if (c && t < c.t0) v = 7; else if (this.aim !== null) { v = rate * clamp(1 + (this.aim - t) * 1.6, .25, 3); this.aim += dt * rate; } let z = t + dt * v; if (n && !this.done) z = Math.min(z, Math.max(t, n.t0 - .03)); else if (!this.done && c) z = Math.min(z, Math.max(t, c.t1)); return z; } };

/* ---------- transport ---------- */
function answer(k) { const b = B[i], e = quizAt(b), st = e && b.S[e.i] && b.S[e.i].st; if (!st || !st.O[k]) return false; (b.live[e.i] = b.live[e.i] || {}).pick = k; const ok = st.O[k].ok; Me.result(st.q, ok, b.b.title, st.O.find(o => o.ok).t, st.O.filter(o => !o.ok).map(o => o.t)); toast(ok ? 'Right.' : `Not quite. It is: ${st.O.find(o => o.ok).t}`); dirty = true; learner(); b.dur = Math.max(b.dur, t + 3.2); if (!play) setTimeout(() => { if (B[i] === b && !play) setPlay(true); }, ok ? 500 : 1500); return true; }
function setPlay(p) { if (p && B[i]) { const e = quizAt(B[i]); if (e && e.asked) (B[i].live[e.i] = B[i].live[e.i] || {}).pick = -1; } if (p && B[i] && i === B.length - 1 && t >= B[i].dur - .05) { i = 0; t = 0; mark(); } if (p && !play && t < .01) fade(); play = p && B.length > 0; $('play').textContent = play ? 'Pause' : 'Play'; if (play) V.begin(); else V.stop(); dirty = tdirty = true; }
function seek(k, s) { if (!B.length) return; k = clamp(k, 0, B.length - 1); const ch = k !== i; if (ch) fade(); i = k; t = clamp(s, 0, B[i].dur); if (ch) { mark(); paint(); controls(true); } if (play) V.begin(); dirty = tdirty = true; }
const seekAll = s => { s = clamp(s, 0, total - .01); let k = start.length - 1; while (k > 0 && start[k] > s) k--; seek(k, s - start[k]); };
/* a heavy board that comes next is made ready while nothing else is happening */
let warmed = -1; const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
function warm() { if (warmed === i || !B[i + 1]) return; warmed = i; const at = i, Q = B[i + 1].early();
  // a few ms at a time, between frames
  const go = () => { if (at !== i) return; const end = performance.now() + (play ? 4 : 12); while (Q.length && performance.now() < end) try { if (Q[0]()) Q.shift(); } catch (x) { Q.shift(); } if (Q.length) idle(go, { timeout: 120 }); }; if (Q.length) idle(go, { timeout: 400 }); }
let last = 0, tick = 0;
function frame(now) {
  requestAnimationFrame(frame); step(now, .1); warm(); }
// in a hidden tab the browser stops frames; the lecture must go on for someone who is only listening
setInterval(() => { const n = performance.now(); if (play && last && n - last > 600) step(n, 1.5); }, 250);
const quizAt = b => { const e = b && b.Sc.find(z => z.k === 'ask'); return e && (b.live[e.i] || {}).pick === undefined ? e : null; };
function step(now, most) {
  const dt = clamp((now - last) / 1000, 0, most); last = now; const b = B[i];
  if (play && b && LIVE.quiz) { const e = quizAt(b), last = e && b.lines.length ? b.lines[b.lines.length - 1].t1 : 0; if (e && t > Math.max(e.at + 2, last)) { setPlay(false); toast('Pick an answer: click it, or press 1 to 4. Play skips it.'); e.asked = true; } }
  if (play && b) { t = V.step(b, dt, +$('rate').value); if (t >= b.dur) { if ($('loop').checked) { t = 0; V.begin(); } else if (i < B.length - 1) { fade(); i++; t = 0; mark(); paint(); controls(true); V.begin(); } else if (more) t = b.dur; else { t = b.dur; setPlay(false); } } dirty = tdirty = true; }
  if (dirty) { dirty = false; render(now); } if (tdirty) { tdirty = false; line(); $('clock').textContent = `${mmss((start[i] || 0) + t)} / ${mmss(total)}`; }
  if (now - tick > 400) { tick = now; redrawable(); $('fps').textContent = play ? `${cost.toFixed(1)} ms a frame${lite ? ', light detail' : ''}` : ''; controls(); }
}

/* ---------- timeline ---------- */
const tl = $('tl'), x = tl.getContext('2d'); let off = 0, tw = 0, th = 0; const css = n => { const c = document.createElement('i'); c.style.color = `var(${n})`; document.body.append(c); const v = getComputedStyle(c).color; c.remove(); return v; }; let K = {};
const skin = () => { for (const n of ['bg', 'pane', 'ed', 'ln', 'ink', 'mute', 'hi', 'acc', 'vio', 'grn', 'cor']) K[n] = css('--' + n); tdirty = true; };
new MutationObserver(skin).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', skin);
new ResizeObserver(() => { const r = tl.getBoundingClientRect(), d = devicePixelRatio || 1; tw = r.width; th = r.height; tl.width = tw * d; tl.height = th * d; x.setTransform(d, 0, 0, d, 0, 0); tdirty = true; }).observe(tl);
const LW = 62, pps = () => { const fit = Math.max(.5, (tw - LW - 12) / Math.max(1, total)); return fit * Math.pow(Math.max(1, 90 / fit), $('zoom').value / 100); };
const cut = (s, w) => { if (w < 14) return ''; if (x.measureText(s).width <= w) return s; let n = Math.max(0, Math.floor(s.length * w / x.measureText(s).width)); while (n > 1 && x.measureText(s.slice(0, n) + '…').width > w) n--; return n > 1 ? s.slice(0, n) + '…' : ''; };
function line() {
  const p = pps(), now = (start[i] || 0) + t, vis = (tw - LW) / p; if (play && (now < off || now > off + vis * .92)) off = now - vis * .1; off = clamp(off, 0, Math.max(0, total + 12 / p - vis)); const X = s => LW + (s - off) * p;
  x.fillStyle = K.pane; x.fillRect(0, 0, tw, th); x.font = '11px Geist, "Segoe UI", sans-serif'; x.textBaseline = 'middle'; const y = [18, 44], rows = Math.max(12, (th - 96) / 3), box = (a, z, top, h, c, s, ink) => { const l = Math.max(LW, X(a)), r = Math.min(tw, X(z) - 1); if (r <= l) return; x.fillStyle = c; x.beginPath(); x.roundRect(l, top, r - l, h, 3); x.fill(); if (s) { x.fillStyle = ink; x.fillText(cut(s, r - l - 8), l + 4, top + h / 2 + .5); } };
  const st = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600].find(q => q * p > 56) || 1200; for (let s = Math.ceil(off / st) * st; X(s) < tw; s += st) { x.fillStyle = K.ln; x.fillRect(X(s), 0, 1, th); x.fillStyle = K.mute; x.fillText(mmss(s), X(s) + 4, 9); }
  B.forEach((b, k) => { const a = start[k]; if (X(a + b.dur) < LW || X(a) > tw) return; box(a, a + b.dur, y[0], 22, k === i ? K.acc : K.hi, `${k + 1}  ${b.b.title}`, k === i ? K.pane : K.ink); b.lines.forEach(l => box(a + l.t0, a + l.t1 + .3, y[1], 20, k === i && t >= l.t0 && t < l.t1 + .3 ? K.hi : K.ed, l.text, K.ink)); const E = b.b.els; E.forEach((e, n) => { const row = e.scene ? 0 : 1 + n % 2, c = e.scene ? K.grn : e.box ? K.vio : K.acc, top = 70 + row * (rows + 3), nx = E.find((z, m) => m > n && (z.scene ? 0 : 1 + m % 2) === row), end = a + (nx ? nx.at : b.dur); x.globalAlpha = .26; box(a + e.at, end, top, rows, c); x.globalAlpha = 1; box(a + e.at, a + e.at + 3 / p, top, rows, c); const l = Math.max(LW, X(a + e.at)) + 7; x.fillStyle = K.ink; x.fillText(cut(`${e.scene || e.k === 'def' ? e.k + ' ' : ''}${e.raw || e.term || e.name || ''}`, Math.min(tw, X(end)) - l - 4), l, top + rows / 2 + .5); (e.beats || []).forEach(q => { const h = X(a + q.at); if (h < LW || h > tw) return; x.fillStyle = c; x.beginPath(); x.moveTo(h, top + rows - 7); x.lineTo(h + 4, top + rows - 3); x.lineTo(h, top + rows + 1); x.lineTo(h - 4, top + rows - 3); x.fill(); }); }); });
  x.fillStyle = K.pane; x.fillRect(0, 0, LW, th); x.fillStyle = K.mute; [['Boards', 29], ['Voice', 54], ['Picture', 70 + rows / 2], ['Writing', 73 + rows * 1.5]].forEach(([s, q]) => x.fillText(s, 10, q)); const h = X(now); if (h >= LW) { x.fillStyle = K.cor; x.fillRect(h - .75, 0, 1.5, th); x.beginPath(); x.moveTo(h - 5, 0); x.lineTo(h + 5, 0); x.lineTo(h, 7); x.fill(); }
}
const at = e => off + (e.clientX - tl.getBoundingClientRect().left - LW) / pps(); let scrub = false;
tl.onpointerdown = e => { scrub = true; tl.setPointerCapture(e.pointerId); tl.was = play; if (play) setPlay(false); seekAll(at(e)); }; tl.onpointermove = e => { if (scrub) seekAll(at(e)); }; tl.onpointerup = tl.onpointercancel = () => { if (scrub && tl.was) setPlay(true); scrub = false; };
tl.addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey || e.metaKey) { const a = at(e); $('zoom').value = +$('zoom').value - e.deltaY * .08; off = a - (e.clientX - tl.getBoundingClientRect().left - LW) / pps(); } else off += (e.deltaX || e.deltaY) / pps(); tdirty = true; }, { passive: false }); $('zoom').oninput = () => { off = (start[i] || 0) + t - (tw - LW) / pps() / 2; tdirty = true; };

/* ---------- inspector ---------- */
const tab = p => { for (const b of $('tabs').children) { const on = b.dataset.p === p; b.setAttribute('aria-selected', on); $(b.dataset.p).classList.toggle('on', on); } if (p === 'score') paint(); if (p === 'ctl') controls(true); }; $('tabs').onclick = e => e.target.dataset.p && tab(e.target.dataset.p);
function paint() {   // colour the score, and tint the lines of the board on stage
  let n = -1; const h = B[i] ? B[i].head : -1, f = document.createDocumentFragment(); let first = null; for (const l of doc.src.split('\n')) { const z = l.replace(/^\s*\d+\s+/, ''), d = document.createElement('div'); if (/^\s*#/.test(l)) n++; d.className = (/^\s*#/.test(l) ? 't' : /^\s*>/.test(l) ? 'n' : /^!/.test(z) ? 'r' : /^=/.test(z) ? 'm' : /^\+/.test(z) ? 'b' : /^[-"]|^def /.test(z) ? '' : 's') + (n === h && !(B[i] && B[i].ans) ? ' cur' : ''); d.textContent = l || '\u200b'; if (n === h && !first) first = d; f.append(d); }
  $('hl').replaceChildren(f); if (first && document.activeElement !== $('src')) { $('src').scrollTop = Math.max(0, first.offsetTop - 30); } $('hl').scrollTop = $('src').scrollTop;
}
$('src').onscroll = () => { $('hl').scrollTop = $('src').scrollTop; }; let deb; $('src').oninput = () => { doc.src = $('src').value; paint(); clearTimeout(deb); deb = setTimeout(() => { if (play) setPlay(false); build(true); save(); }, 260); };
$('copy').onclick = () => navigator.clipboard.writeText(doc.src).then(() => toast('Score copied.'), () => toast('Select the score and copy it by hand.'));
let ck = ''; function controls(force) {
  if (!$('ctl').classList.contains('on')) return; const b = B[i], k = b ? b.knobs() : [], key = i + '|' + k.map(z => z.el + z.id).join(); const el = $('ctl'), show = z => { const v = z.v ?? z.auto; return (+v).toFixed(z.digits); };
  if (force || key !== ck) { ck = key; el.replaceChildren(...k.map(z => { const l = document.createElement('label'), o = document.createElement('output'), r = document.createElement('input'), s = document.createElement('span'); s.textContent = z.label; r.type = 'range'; r.min = z.min; r.max = z.max; r.step = z.digits ? (z.max - z.min) / 400 : 1; r.oninput = () => { b.live[z.el] = b.live[z.el] || {}; b.live[z.el][z.id] = +r.value; o.textContent = (+r.value).toFixed(z.digits); dirty = true; }; r.onchange = () => recheck(b); l.append(s, o, r); l.k = z.el + ':' + z.id; return l; })); const p = document.createElement('p'); p.textContent = k.length ? 'Drag a slider and the picture and its numbers are worked out again. In 3D, drag the picture to turn it.' : 'This board has nothing to adjust yet. Play it, or pick one with a graph or a machine.'; el.append(p); if (k.length) { const w = document.createElement('div'), r = document.createElement('button'); r.textContent = 'Reset'; r.onclick = () => { b.live = {}; dirty = true; controls(true); }; w.append(r); el.append(w); } }
  for (const l of el.querySelectorAll('label')) { const z = k.find(q => q.el + ':' + q.id === l.k), r = l.querySelector('input'); if (z && r !== document.activeElement) { r.value = z.v ?? z.auto; l.querySelector('output').textContent = show(z); } }
}
function checks() {
  const c = $('chk'), d = document.createElement('dl'), row = (a, b) => { const p = document.createElement('dt'), q = document.createElement('dd'); p.textContent = a; q.textContent = b; d.append(p, q); }; const eq = B.reduce((a, b) => a + b.b.els.filter(e => e.k === 'eq').length, 0), sc = B.reduce((a, b) => a + b.b.els.filter(e => e.scene).length, 0);
  row('Boards', B.length); row('Drawn scenes', sc); row('Lines of maths', eq); row('Corrected or flagged', S.notes.length); row('Score, estimated tokens', Math.round(doc.src.length / 3.6).toLocaleString()); row('Per board, estimated', B.length ? Math.round(doc.src.length / 3.6 / B.length) : 0);
  c.replaceChildren(d, ...(S.notes.length ? S.notes.map(n => { const p = document.createElement('p'), q = document.createElement('code'); q.textContent = n.was; p.className = n.fix ? '' : 'bad'; p.append(`${n.board || 'Board'}: `, q, ` ${n.say}${n.fix ? '. Changed to ' + n.fix : ''}`); return p; }) : [Object.assign(document.createElement('p'), { textContent: 'No line of maths failed its check.' })]));
}

/* ---------- Claude ---------- */
const errText = e => e && e.code === 'rate_limited' ? 'Claude needs a short break. Try again in a few minutes.' : e && e.code === 'not_granted' ? 'This page was not allowed to ask Claude.' : 'Claude did not finish. Nothing was lost.';
function work(on, s) { for (const k of ['dir', 'exp', 'askB', 'teach']) $(k).textContent = on ? 'Stop' : { dir: 'Direct with Claude', exp: 'Explain with Claude', askB: 'Ask', teach: 'Teach me' }[k]; $('busy').textContent = $('busy2').textContent = s || ''; }
const need = () => { if (busy) { busy.abort(); return true; } if (!sample) { toast('Claude is not available in this view. Drawing without AI still works.'); return true; } return false; };
const text = () => $('book').value.trim();
function drawAuto() { const s = text(); if (!s) return toast('Paste some text first.'); setPlay(false); doc.topic = ''; const A = auto(s); setSrc(A.src, A.book); save(); }
async function direct() {   // each stretch of sentences is replaced as its reply streams in; the no-AI boards stand until then
  if (need()) return; if (!text()) return toast('Paste some text first.'); drawAuto(); const book = doc.book, N = 24, base = doc.src, ctl = busy = new AbortController(); let done = '', from = 0; const shift = (s, o) => s.split('\n').map(l => l.replace(/^(\s*#*\s*)(\d+)(?=[\s.):])/, (m, a, n) => a + (+n + o))).join('\n'), rest = n => { const L = base.split('\n'), k = L.findIndex(l => { const m = /^#\s*(\d+)/.exec(l); return m && +m[1] > n; }); return k < 0 ? '' : L.slice(k).join('\n'); };
  try { for (; from < book.length; from += N) { const part = book.slice(from, from + N); work(true, `Directing sentences ${from + 1} to ${from + part.length} of ${book.length}`); let lastB = 0; const r = await sample(prompt(part, { mode: 'book', style: Me.style() }), { modelTier: $('tier').value, signal: ctl.signal, onText: ({ text: s }) => { if (performance.now() - lastB < 500 || !/\n/.test(s)) return; lastB = performance.now(); setSrc(done + shift(s.slice(0, s.lastIndexOf('\n')), from) + '\n' + rest(from + N), book, true); } }); done += shift(r.text.replace(/^```\w*|```$/gm, '').trim(), from) + '\n\n'; setSrc(done + rest(from + N), book, true); } toast('Claude has directed every sentence.'); growAll(); }
  catch (e) { setSrc(done + (from ? rest(from) : base), book, true); if (!ctl.signal.aborted) toast(errText(e)); } busy = null; work(false); save();
}
async function explain(topic) {
  if (need()) return; const teach = typeof topic === 'string', s = teach ? topic : text(); if (!s) return toast(teach ? 'Type what you want to learn.' : 'Paste some text first.'); if (teach) Me.asked(s, 'lesson'); setPlay(false); const was = { ...doc }; doc.topic = teach ? s : ''; const ctl = busy = new AbortController(); more = true; if (teach) $('open').value = 'own'; work(true, teach ? 'Writing your lesson. It starts as soon as the first boards are ready.' : 'Writing the explainer. You can press Play while it writes.'); let n = 0, went = false;
  try { const r = await sample(prompt(teach ? [s] : sentences(s).slice(0, 60), { mode: teach ? 'teach' : 'explain', style: Me.style(), boards: +$('len').value }), { modelTier: $('tier').value, signal: ctl.signal, onText: ({ text: z }) => { if (performance.now() - n < 500 || !/\n#/.test(z)) return; n = performance.now(); setSrc(z.slice(0, z.lastIndexOf('\n#')), null, went); if (!went) { went = true; doc.extra = []; if (teach) setPlay(true); } } }); setSrc(r.text.replace(/^```\w*|```$/gm, '').trim(), null, true); keepLesson(teach ? s : ''); toast(teach ? 'The whole lesson is ready.' : 'The explainer is ready.'); growAll(); }
  catch (e) { if (!S.boards.length) setSrc(was.src, was.book); if (!ctl.signal.aborted) toast(errText(e)); } more = false; busy = null; work(false); save();
}
/* pictures nobody has drawn yet: Claude draws each one once, it is checked, kept, and used by name ever after */
let growing = false, sees = false; const TELL = { drawing: n => `Drawing "${n}"`, looking: n => `Looking at "${n}" for mistakes`, redrawing: n => `Drawing "${n}" again, better` };
const pen = (q, im) => { const o = { modelTier: $('tier').value === 'quick' ? 'default' : $('tier').value }; if (im && im.length) { o.images = im; o.cache = false; } return sample(q, o).then(r => r.text); };
const draws = (name, near, o = {}) => grow(name, pen, near, { see: sees, say: w => toast(TELL[w](name)), ...o });
const fresh = () => { B.forEach(b => { b.key = ''; }); old.clear(); build(true); };   // the same words, but a picture has changed
async function growAll() {
  if (growing || !sample) return; growing = true; redrawable();
  try {
    for (const w of wanted(S.notes).slice(0, 8)) { const b = S.boards.find(z => S.notes.some(n => n.was.includes(w) && n.board === z.title)), r = await draws(w, b ? b.says.map(z => z.text).join(' ') : ''); if (r.ok) { build(true); toast(`"${r.title}" is now in your library`); } }
    // drawings the teacher made inside the lesson: one with a fault is drawn again before the learner gets to it
    for (const b of [...S.boards]) for (const e of b.els) { if (e.k !== 'sketch') continue; const s = sheetOf(b.title || 'Drawing', e.raw), why = s ? judge(s).filter(z => /covers|hidden|empty space|loose|cannot read|unknown word|joined/.test(z)) : []; if (why.length) await again(b, e, `The checker found: ${why.slice(0, 5).join('; ')}`); }
  } catch (e) { /* the lesson stands without it */ } growing = false; redrawable();
}
/* draw a picture again. A drawing written inside the lesson becomes a picture of its own, and the lesson then uses that one */
async function again(b, e, wish) {
  const near = b.says.map(z => z.text).join(' '); if (e.k === 'sketch') { const name = `${b.title || 'Drawing'} sketch`, was = sheetOf(name, e.raw); if (!was) return false; const r = await draws(name, near, { old: was, wish }); if (!r.ok) return false; const line = `plate ${r.title}`, s = swapSketch(doc.src, e.raw, line); if (s !== null) { doc.src = s; $('src').value = s; } else for (const x of doc.extra) x.src = swapSketch(x.src, e.raw, line) ?? x.src; fresh(); save(); return true; }
  const p = PLATES.get(drawingFor(e.raw) || ''); if (!p) return false; const r = await draws(p.title, near, { old: p.src, wish }); if (r.ok) fresh(); return r.ok;
}
const onStage = () => { const b = B[i]; if (!b) return null; const L = b.b.els.filter(e => e.k === 'sketch' ? sheetOf('x', e.raw) : e.k === 'plate' && PLATES.has(drawingFor(e.raw) || '')); return L.filter(e => (e.at || 0) <= t + .5).pop() || L[0] || null; };
function redrawable() { $('redraw').hidden = !sample || !onStage(); $('redraw').disabled = growing; }
$('redraw').onclick = async () => { const e = onStage(), b = B[i]; if (!e || growing || !sample) return; const wish = $('q').value.trim(); setPlay(false); growing = true; redrawable(); $('redraw').textContent = 'Redrawing'; try { const ok = await again(b.b, e, wish); toast(ok ? 'Drawn again. Not right yet? Say what is wrong and press Redraw.' : 'The new drawing was no better, so the old one stays.'); if (ok) { $('q').value = ''; const k = i; seek(k, Math.max(0, (e.at || 0) - .1)); setPlay(true); } } catch (x) { toast(errText(x)); } growing = false; $('redraw').textContent = 'Redraw'; redrawable(); };
async function ask(q) {
  if (need() || !q || !B[i]) return; setPlay(false); const b = B[i], l = b.lines.filter(z => z.t0 <= t).pop(), k = b.head, ctl = busy = new AbortController(); work(true, 'Thinking about your question'); toast('Thinking about your question');
  const near = [B[i - 1], b].filter(Boolean).flatMap(z => z.b.says.map(s => s.text));
  try { Me.asked(q, b.b.title); learner(); const r = await sample(prompt(near, { mode: 'explain', style: Me.style() }) + `\n\nThe learner stopped you on the board "${b.b.title}"${l ? `, just as you said "${l.text}"` : ''}. They ask: "${q}"\nAnswer that question only, in 1 to 3 boards, in the format above. If you are not sure, say so.`, { modelTier: $('tier').value === 'quick' ? 'default' : $('tier').value, cache: false, signal: ctl.signal }); const P = parse(r.text); if (!P.boards.length) throw Error('empty'); const nth = B.slice(0, i + 1).filter(z => !z.ans).length - 1; doc.extra.push({ after: nth, src: r.text, q }); void k; build(true); let z = i + 1; while (B[z] && !B[z].ans) z++; $('q').value = ''; busy = null; work(false); if (B[z]) seek(z, 0); setPlay(true); save(); return; }
  catch (e) { if (!ctl.signal.aborted) toast(errText(e)); } busy = null; work(false);
}

/* ---------- the learner: kept in this browser only ---------- */
function learner() { const m = Me.get(), n = m.right + m.wrong; $('mStat').textContent = n || m.asked.length ? `${m.right} of ${n} questions right. Asked ${m.asked.length} time${m.asked.length === 1 ? '' : 's'}.` : 'Nothing yet. It fills in as you answer and ask.'; $('mWeak').replaceChildren(...m.missed.slice(-6).reverse().map(z => { const l = document.createElement('li'); l.textContent = `${z.q} (${z.a})`; return l; })); $('mWeakH').hidden = !m.missed.length; if (document.activeElement !== $('style')) $('style').value = m.style; $('told').textContent = Me.style() || 'Nothing.'; }
$('style').oninput = () => { Me.set({ style: $('style').value }); $('told').textContent = Me.style() || 'Nothing.'; }; $('forget').onclick = () => { if ($('forget').dataset.sure) { Me.clear(); delete $('forget').dataset.sure; $('forget').textContent = 'Forget everything'; learner(); } else { $('forget').dataset.sure = 1; $('forget').textContent = 'Press again to forget'; } };
$('review').onclick = () => { const s = Me.review(); if (!s) return toast('Nothing missed yet, so nothing to review.'); setPlay(false); doc.topic = ''; setSrc(s); $('open').value = 'own'; setPlay(true); };
$('teachF').onsubmit = e => { e.preventDefault(); const q = $('topic').value.trim(); if (!busy && q && MEDIA.on && ($('as').value === 'film' || !sample)) documentary(q); else explain(q); };
/* a question answered with real pictures: Claude picks the articles and writes the script; without Claude the encyclopedia's own words are used */
async function documentary(q) {
  Me.asked(q, 'documentary'); setPlay(false); const was = { ...doc }; doc.topic = q; const ctl = busy = new AbortController(), N = +$('len').value, say = s => { if (!ctl.signal.aborted) work(true, s); }, stop = () => { if (ctl.signal.aborted) throw Error('stopped'); }; let went = false, n = 0; more = true; $('open').value = 'own'; say('Choosing what to show you');
  const put = (s, end) => { setSrc(s, null, went); if (!went) { went = true; doc.extra = []; ahead(); setPlay(true); } void end; };
  try {
    if (sample) { const o = { modelTier: $('tier').value, signal: ctl.signal }, r = await sample(Doc.pickPrompt(q), o); const A = await Doc.archive(Doc.readTitles(r.text), q, say); stop(); say('Writing the film. It starts as soon as the first boards are ready.');
      const f = await sample(Doc.docPrompt(q, A, { boards: N, style: Me.style() }), { ...o, onText: ({ text: z }) => { if (performance.now() - n < 500 || !/\n#/.test(z)) return; n = performance.now(); put(Doc.settle(z.slice(0, z.lastIndexOf('\n#')), A.items)); } }); put(Doc.settle(f.text.replace(/^```\w*|```$/gm, '').trim(), A.items)); }
    else { say('Opening the encyclopedia'); const A = await Doc.article(q, { boards: N }); stop(); put(A.src); }
    keepLesson(q); toast(sample ? 'The whole film is ready.' : 'Made from the encyclopedia, with no AI.');
  } catch (e) { if (!S.boards.length) setSrc(was.src, was.book); if (!ctl.signal.aborted) toast(sample && e.code ? errText(e) : `Could not make it: ${e.message || 'the site did not answer'}. Try again in a moment.`); } more = false; busy = null; work(false); save();
}
// only this board's pictures and the next one's are fetched
function ahead() { if (!MEDIA.on) return; for (const b of [B[i], B[i + 1]]) if (b) for (const e of b.b.els) if (e.st && SCENES[e.k] && SCENES[e.k].prime) { for (const n of [...e.st.T, ...e.beats.map(z => z.raw).filter(z => /\|/.test(z)).map(z => z.split('|')[0].trim())]) pool(n); try { SCENES[e.k].prime(b.env(e, 0)); } catch (x) { /* not laid out yet */ } } }
setInterval(() => { ahead(); const b = B[i]; if (MEDIA.on && b && b.thumb && b.pic !== b.thumb && t > 1.5 && b.b.els.some(e => /^(photos|film|gallery)$/.test(e.k))) { b.pic = b.thumb; thumbnail(b, b.thumb); } }, 1500);
function thumbnail(b, c) { const g = c.getContext('2d'), s = RENDER.scale; try { RENDER.scale = .15; const d = new Board(b.b, { lite: true }); d.G = b.G || null; d.fit = b.fit || {}; paper(g); g.save(); d.draw(g, d.dur * .8); paper(g); d.draw(g, d.dur - .1); g.restore(); } catch (e) { console.warn(e); } RENDER.scale = s; }
LIVE.quiz = $('quiz').checked; $('quiz').onchange = () => { LIVE.quiz = $('quiz').checked; dirty = true; };
PICS.onload = MEDIA.onload = () => { dirty = true; recheck(B[i]); }; const web = !(window.claude && claude.use); $('picsL').hidden = !web; try { PICS.on = MEDIA.on = web && localStorage.getItem('iq-pics') !== '0'; } catch (e) { /* private window */ } $('pics').checked = PICS.on; $('asL').hidden = !web; $('pics').onchange = () => { PICS.on = MEDIA.on = $('pics').checked; try { localStorage.setItem('iq-pics', PICS.on ? '1' : '0'); } catch (e) { /* private window */ } dirty = true; };
if (web && 'serviceWorker' in navigator && !/^(?:localhost|127\.)/.test(location.hostname)) navigator.serviceWorker.register('./sw.js').catch(() => { /* works online only */ });

/* ---------- wiring ---------- */
const save = () => { try { localStorage.setItem('iq-studio', JSON.stringify(state())); } catch (e) { /* private window */ } }, state = () => ({ src: doc.src, book: doc.book, extra: doc.extra, text: $('book').value, i, t, open: $('open').value });
// lessons made here are kept in this browser and listed in the Open menu, newest first
const shelf = () => { try { return JSON.parse(localStorage.getItem('iq-lessons')) || []; } catch (e) { return []; } };
function keepLesson(topic) { if (!S.boards.length) return; const n = (topic || B[0].b.title || 'Lesson').replace(/\s+/g, ' ').slice(0, 60); try { localStorage.setItem('iq-lessons', JSON.stringify([{ n, src: doc.src }, ...shelf().filter(z => z.n !== n)].slice(0, 60))); } catch (e) { toast('No room left to keep this lesson in the browser.'); } listShelf(); $('open').value = 'my:0'; }
function listShelf() { $('mine').replaceChildren(...shelf().map((z, k) => { const o = document.createElement('option'); o.value = 'my:' + k; o.textContent = z.n; return o; })); $('mine').hidden = !$('mine').children.length; }
async function load(name) { doc.topic = ''; if (/^my:/.test(name)) { const z = shelf()[+name.slice(3)]; if (z) { setPlay(false); setSrc(z.src); } return; } const o = [...$('open').options].find(z => z.value === name), s = await (await fetch(`./samples/${name}.txt`)).text(); setPlay(false); if (o && o.dataset.text) { $('book').value = s; tab('text'); drawAuto(); } else { setSrc(s); tab('score'); } t = B[0] ? B[0].dur * .7 : 0; dirty = tdirty = true; }
$('open').onchange = e => load(e.target.value).then(save, () => toast('That sample could not be opened.')); $('play').onclick = () => setPlay(!play); $('prev').onclick = () => seek(t > 1.5 ? i : i - 1, 0); $('next').onclick = () => seek(i + 1, 0); $('rate').onchange = () => { if (play) V.begin(); };
$('voice').onchange = e => { V.stop(); V.kind = e.target.value; if (V.kind === 'device' && !('speechSynthesis' in window)) { V.kind = 'off'; e.target.value = 'off'; toast('This browser has no voice.'); } if (play) V.begin(); };
$('auto').onclick = drawAuto; $('dir').onclick = direct; $('exp').onclick = () => explain(); $('ask').onsubmit = e => { e.preventDefault(); ask($('q').value.trim()); }; $('book').onchange = save;
$('full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : $('box').requestFullscreen()).catch(() => toast('Full screen is not allowed here.'));
const drop = e => { e.preventDefault(); const f = e.dataTransfer && e.dataTransfer.files[0]; if (!f) return; if (!/^text|\.(txt|md)$/i.test(f.type + f.name)) return toast('Drop a .txt file. PDF pages come with the reader app.'); f.text().then(s => { $('book').value = s; tab('text'); drawAuto(); }); }; addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', drop);
let turn = null; cv.onpointerdown = e => { const b = B[i], r = cv.getBoundingClientRect(); if (!b) return; const qz = quizAt(b), bx = qz && b.S[qz.i] && b.S[qz.i].st.box; if (bx) { const [px, py] = b.into(qz, (e.clientX - r.left) / r.width * 1920, (e.clientY - r.top) / r.height * 1080), k = bx.findIndex(z => px > z[0] && px < z[0] + z[2] && py > z[1] && py < z[1] + z[3]); if (k >= 0) { answer(k); return; } } const s = b.sceneAt((e.clientX - r.left) / r.width * 1920, (e.clientY - r.top) / r.height * 1080, t); if (s && b.S[s.i] && b.S[s.i].sp) { turn = { l: b.live[s.i] = b.live[s.i] || {}, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); } else turn = { tap: true }; };
cv.onpointermove = e => { if (turn && turn.l) { turn.l.yaw = (turn.l.yaw || 0) + (e.clientX - turn.x) * .4; turn.l.pitch = clamp((turn.l.pitch || 0) + (e.clientY - turn.y) * .3, -40, 70); turn.x = e.clientX; turn.y = e.clientY; dirty = true; } else if (B[i]) cv.classList.toggle('grab', B[i].Sc.some(s => B[i].S[s.i] && B[i].S[s.i].sp)); }; cv.onpointerup = () => { if (turn && turn.tap) setPlay(!play); else if (turn) recheck(B[i]); turn = null; };
addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key; if (/^[1-4]$/.test(k) && quizAt(B[i])) { answer(+k - 1); } else if (k === ' ') { if (e.target.tagName === 'BUTTON') return; setPlay(!play); } else if (k === '[') seek(i - 1, 0); else if (k === ']') seek(i + 1, 0); else if (k === 'ArrowLeft' && e.target.type !== 'range') seekAll(start[i] + t - 2); else if (k === 'ArrowRight' && e.target.type !== 'range') seekAll(start[i] + t + 2); else if (k === 'Home') seekAll(0); else if (k === 'f') $('full').click(); else return; e.preventDefault(); });
async function fonts() { await Promise.all([['Geist', 'Geist-latin', '100 900'], ['Geist Mono', 'GeistMono-latin', '100 900'], ['Instrument Serif', 'InstrumentSerif-latin', '400'], ['Instrument Serif', 'InstrumentSerif-Italic-latin', '400', 'italic'], ['Noto Serif Display', 'NotoSerifDisplay-greek', '400'], ['Noto Serif Display', 'NotoSerifDisplay-Italic-greek', '400', 'italic']].map(async ([n, f, weight, style = 'normal']) => { try { const ff = new FontFace(n, await (await fetch(`./fonts/${f}.woff2`)).arrayBuffer(), { weight, style }); await ff.load(); document.fonts.add(ff); } catch (e) { console.warn('font', n, e); } })); }
async function boot(d) {
  wake(); await fonts(); skin(); tab('score'); learner(); listShelf(); let s = d && d.src ? d : null; if (!s) try { s = JSON.parse(localStorage.getItem('iq-studio')); } catch (e) { /* first visit */ }
  if (s && s.src) { doc.extra = s.extra || []; $('book').value = s.text || ''; if (s.open) $('open').value = s.open; setSrc(s.src, s.book || null, true); seek(s.i || 0, s.t || 0); } else await load('derivative'); requestAnimationFrame(n => { last = n; frame(n); }); window.__studio = { B: () => B, V, state };
  if (window.claude && claude.use) { claude.use('sample').then(async z => { sample = z; redrawable(); if (z) try { sees = !!(await z.limits()).images; } catch (e) { /* it draws without looking */ } }); claude.use('db').then(async d => { if (!d) return; const C = d.collection('drawings'); if (await home({ list: async () => (await C.get()).docs.map(z => z.data().src), put: (k, src) => d.doc('drawings/' + k).set({ src, at: Date.now() }) }) && !play) fresh(); }).catch(() => { /* drawings stay in this browser */ }); claude.use('tts').then(z => { tts = z; if (z) { $('voice').querySelector('[value=claude]').hidden = false; z.onLine(e => V.line(e.id)); } }); }
}
const hot = window.claude && claude.hot; if (hot && hot.snapshot) hot.snapshot(state); if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
addEventListener('pagehide', save);
// another screen: the same lesson, cut and drawn again, held at the same sentence
function rescreen() { if (!doc.src || SCREEN.now === fitScreen()) return; const b = B[i], id = b && b.b.says[0] ? b.b.says[0].text : ''; setPlay(false); build(true); const n = id ? B.findIndex(z => z.b.says.some(q => q.text === id)) : -1; seek(n < 0 ? 0 : n, 0); }
{ const G = [['Light', false], ['Dark', true]].map(([n, d]) => { const o = document.createElement('optgroup'); o.label = n; o.append(...LOOKS.filter(k => !!look(k).dark === d).map(k => new Option(k[0].toUpperCase() + k.slice(1), k))); return o; }); $('look').append(...G); try { const v = localStorage.getItem('iq-look'); $('look').value = LOOKS.includes(v) ? v : 'auto'; } catch (e) { /* private window */ } }
$('look').onchange = () => { try { localStorage.setItem('iq-look', $('look').value); } catch (e) { /* private window */ } const k = i, s = t, p = play; build(true); seek(k, s); if (p) setPlay(true); };
try { $('screen').value = localStorage.getItem('iq-screen') || 'auto'; } catch (e) { /* private window */ }
$('screen').onchange = () => { try { localStorage.setItem('iq-screen', $('screen').value); } catch (e) { /* private window */ } rescreen(); }; let rsT; new ResizeObserver(() => { clearTimeout(rsT); rsT = setTimeout(() => { if (!play) rescreen(); }, 300); }).observe(cv);
