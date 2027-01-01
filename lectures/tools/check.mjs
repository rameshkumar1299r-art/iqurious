// Every check for one section in one command, so a writer spends one step per round instead of five.
//   node tools/check.mjs --ch mybook-ch3 3.2            → round picked automatically (r1, r2, …)
//   node tools/check.mjs --ch mybook-ch3 3.2 --no-stills  → only the fast text checks
// Checks: the sec file loads; every listed block file exists and loads; one caption per narration line;
// captions have balanced $…$; lint (errors, unknown cues, ink at edges / caption band / label / contents corner);
// then the last frame of each board and a cue contact sheet of each board, in a fresh folder per round.
// Prints only problems and the PNG paths, to keep the writer's context small.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CH, BOOKDIR } from './paths.mjs';   // paths.mjs takes --ch out of argv
import { sheet } from './sheet.mjs';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const ch = CH;
const noStills = args.includes('--no-stills'); if (noStills) args.splice(args.indexOf('--no-stills'), 1);
const sec = args[0];
if (!ch || !sec) { console.log('usage: node tools/check.mjs --ch mybook-ch1 <sec> [--no-stills]'); process.exit(1); }

const problems = [];
const fresh = f => pathToFileURL(f).href + '?t=' + Date.now();
let mod;
try { mod = (await import(fresh(path.join(SRC, ch, 'sec', sec + '.js')))).default; }
catch (e) { console.log(`FAIL sec file ${ch}/sec/${sec}.js does not load: ${e.message}`); process.exit(2); }

const ids = mod.blocks || [];
const allSaid = [];
for (const id of ids) {
  const f = path.join(SRC, ch, 'blocks', id + '.js');
  if (!fs.existsSync(f)) { problems.push(`${id}: block file missing`); continue; }
  let b;
  try { b = (await import(fresh(f))).default; } catch (e) { problems.push(`${id}: does not load: ${e.message}`); continue; }
  const lines = b.lines || [], caps = (mod.captions || {})[id];
  if (!/-00-map$/.test(id)) {
    if (!caps) problems.push(`${id}: no captions entry`);
    else if (caps.length !== lines.length) problems.push(`${id}: ${lines.length} narration lines but ${caps.length} captions`);
  }
  if (!/-00-map$/.test(id)) {   // teaching rules a script can see (BRIEF.md)
    const said = lines.map(l => String(l).replace(/\[\[[^\]]*\]\]/g, '')).join(' ');
    if (b.topic === undefined) problems.push(`${id}: no topic: k`);
    if (lines.length < 6) problems.push(`${id}: teaching: only ${lines.length} narration lines (8–16: one micro-step per line)`);
    if (lines.length > 18) problems.push(`${id}: teaching: ${lines.length} narration lines; split into two boards`);
    if (said.length > 2900) problems.push(`${id}: teaching: narration is ${said.length} characters; split into two boards`);
    if (/\bvideos?\b/i.test(said) || /\b(this|our|next|last|in) class\b|\bclass(room|mates?)\b/i.test(said)) problems.push(`${id}: narration says "class" or "video"; say "lecture"`);
    if (/[$\\]/.test(said)) problems.push(`${id}: narration has TeX ($ or backslash); narration is spoken words only`);
    allSaid.push(said);
  }
  if (b.sec !== undefined && b.sec !== sec) problems.push(`${id}: sec is '${b.sec}', expected '${sec}'`);
  (caps || []).forEach((c, i) => {
    if (c === null) return;
    const d = (String(c).replace(/\\\$/g, '').match(/\$/g) || []).length;
    if (d % 2 || /NaN|\$undefined|undefined\$/.test(c)) problems.push(`${id} caption ${i + 1}: unbalanced $ or NaN: ${String(c).slice(0, 100)}`);
  });
}
if (allSaid.length && !/pause and try it/i.test(allSaid[allSaid.length - 1])) problems.push('teaching: the last board has no check-yourself question (a line ending "Pause and try it.", then the worked answer)');
if (!mod.key) problems.push('sec file: no key'); else if (String(mod.key).length > 60) problems.push(`sec file: key is ${String(mod.key).length} characters (max 60: one formula or fact)`);
const rw = String(mod.recap || '').trim().split(/\s+/).filter(Boolean).length;
if (!mod.recap) problems.push('sec file: no recap'); else if (rw < 12 || rw > 25 || /[$\\]/.test(mod.recap)) problems.push(`sec file: recap is ${rw} words (12–25, one spoken sentence, no TeX)`);
// blocks of this section on disk that the sec file no longer lists
for (const f of fs.readdirSync(path.join(SRC, ch, 'blocks'))) {
  const id = f.replace(/\.js$/, '');
  if (id.startsWith(sec + '-') && !/-00-map$/.test(id) && !ids.includes(id)) problems.push(`${id}: on disk but not listed in the sec file (delete it)`);
}

const node = (...a) => spawnSync(process.execPath, a, { cwd: SRC, encoding: 'utf8', maxBuffer: 1 << 26 });
const lint = node('tools/lint.mjs', '--ch', ch, '--only', sec + '-');
const lintOut = (lint.stdout + lint.stderr).trim();
if (!/no problems found/.test(lintOut)) problems.push('lint:\n' + lintOut.split('\n').map(l => '  ' + l).join('\n'));

console.log(problems.length ? `${problems.length} problem(s):\n- ` + problems.join('\n- ') : 'text checks and lint: no problems found');

// status line and DONE mark written here, so the writer spends no steps on them
const base0 = BOOKDIR;
try {
  fs.mkdirSync(path.join(base0, 'checks', CH, sec), { recursive: true });
  fs.appendFileSync(path.join(base0, 'checks.log'), `${new Date().toLocaleString('en-IN', { hour12: false })}  ${sec} check${noStills ? ' (text)' : ''}: ${problems.length ? problems.length + ' problem(s)' : 'clean'}\n`);
  if (!problems.length) fs.writeFileSync(path.join(base0, 'checks', CH, sec, 'DONE'), new Date().toISOString());
} catch (e) { }
if (!noStills) {
  const base = path.join(base0, 'checks', CH, sec);
  let r = 1; while (fs.existsSync(path.join(base, 'r' + r))) r++;
  const out = path.join(base, 'r' + r);
  const boards = ids.filter(id => !/-00-map$/.test(id));
  if (boards.length) {
    const a = node('tools/still.mjs', '--ch', ch, boards.join(','), 'end-0.3', '--scale', '0.6', '--out', out);
    const b = node('tools/still.mjs', '--ch', ch, boards.join(','), '--sheet', 'cues', '--out', out);
    const pngs = (a.stdout + b.stdout).split('\n').filter(l => l.trim().endsWith('.png'));
    // only this section's page messages: other sections' errors and missing book pages are not the writer's to fix
    const msgs = (a.stdout + b.stdout).split('\n').filter(l => /^\s{2}\S/.test(l) && !l.trim().endsWith('.png') && l.includes('[' + sec + '-'));
    let all = null; try { all = sheet(out); } catch (e) { console.log('contact sheet failed: ' + e.message.slice(-300)); }
    console.log(`\nround r${r}: open this one contact sheet (every board's last frame, numbered):\n${all || pngs.join('\n')}`);
    if (all) console.log(`Close-ups, only for a board that looks wrong on the sheet, in the same folder: <id>@end-0.3.png (last frame), <id>-sheet.png (every cue).`);
    if (msgs.length) console.log('page messages while drawing:\n' + [...new Set(msgs)].slice(0, 10).join('\n'));
    if (a.status || b.status) console.log('stills tool failed:\n' + (a.stderr + b.stderr).slice(-1500));
  }
}
process.exit(problems.length ? 1 : 0);
