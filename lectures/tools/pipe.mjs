// Voice, render and join, in one go: while one chapter renders, the next is voiced.
//   node tools/pipe.mjs mybook-ch1 [mybook-ch2 …]      log: build/pipe.log
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const chs = process.argv.slice(2);
if (!chs.length) { console.error('usage: node tools/pipe.mjs mybook-ch1 [mybook-ch2 …]'); process.exit(1); }
process.env.IQ_CH = chs[0];
const { SRC, BUILD } = await import('./paths.mjs');
try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch { /* not allowed here */ }
fs.mkdirSync(BUILD, { recursive: true });
const LOG = path.join(BUILD, 'pipe.log'), t0 = Date.now();
const say = s => { const l = `${((Date.now() - t0) / 60000).toFixed(1)} min  ${s}`; console.log(l); fs.appendFileSync(LOG, l + '\n'); };
const run = (tool, ch, ...a) => new Promise(res => { const p = spawn(process.execPath, [`tools/${tool}.mjs`, '--ch', ch, ...a], { cwd: SRC }); p.stdout.on('data', d => fs.appendFileSync(LOG, d)); p.stderr.on('data', d => fs.appendFileSync(LOG, d)); p.on('close', res); });
const tries = async (label, f, n) => { for (let k = 1; k <= n; k++) { say(`${label}${k > 1 ? ', try ' + k : ''}`); if (await f() === 0) return true; } say(`${label} FAILED, see ${LOG}`); process.exitCode = 1; return false; };
// Windows: keep the computer awake until the work is done
const awake = process.platform === 'win32' ? spawn('powershell', ['-NoProfile', '-Command', `Add-Type -Namespace W -Name P -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);'; while (Get-Process -Id ${process.pid} -ErrorAction SilentlyContinue) { [W.P]::SetThreadExecutionState(2147483649) | Out-Null; Start-Sleep 30 }`], { stdio: 'ignore', windowsHide: true }) : null;
let renders = Promise.resolve();
for (const ch of chs) {
  if (!await tries(`${ch} voice`, () => run('voice', ch), 2)) continue;
  renders = renders.then(async () => { if (await tries(`${ch} render`, () => run('render', ch), 3) && await tries(`${ch} join`, () => run('assemble', ch, '--master-only'), 1)) say(`${ch} finished: ${path.join(BUILD, ch.replace(/-ch\d+$/, ''), ch, 'out')}`); });
}
await renders;
if (awake) awake.kill();
