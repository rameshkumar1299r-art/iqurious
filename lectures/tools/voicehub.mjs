// Shares the lines of a chapter between workers on this computer and, if they are set up, on your other computers.
// It listens on this computer only. To let others in, put a private network in front of it, for example:
//   tailscale serve --bg --https=8444 http://127.0.0.1:4711
// then run once on each other computer (Windows with Node):   irm https://<this computer>:8444/setup.ps1 | iex
// Settings (environment or .env): IQ_VOICE_WORKERS (on this computer), IQ_VOICE_THREADS (each), IQ_VOICE_PORT.
//   node tools/voicehub.mjs      only serve the setup page and an empty queue, for setting up other computers
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url)), LEASE = 150000;
const setup = base => `$ErrorActionPreference='Stop'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Host 'Install Node from https://nodejs.org first, then run this again.'; return }
$d = Join-Path $env:USERPROFILE 'iqurious-voice'; New-Item -ItemType Directory -Force $d | Out-Null; Set-Location $d
Invoke-WebRequest -UseBasicParsing '${base}/worker.mjs' -OutFile voiceworker.mjs
if (-not (Test-Path package.json)) { '{"private":true,"type":"module"}' | Out-File -Encoding ascii package.json }
cmd /c "npm install kokoro-js --no-audit --no-fund"
$cores = (Get-CimInstance Win32_Processor | Measure-Object NumberOfCores -Sum).Sum
$free = (Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1MB
$n = [int][Math]::Max(1, [Math]::Min([Math]::Floor($cores / 2), [Math]::Floor($free / 1.2)))
Start-Process node -ArgumentList 'voiceworker.mjs','${base}',$n,2 -WorkingDirectory $d -WindowStyle Hidden
Write-Host "Ready: $n worker(s) are waiting for lines. After a restart, run this again."
`;

// items: [{ id, text, voice, speed }];  store(item, pcm, rate) saves one line
export async function share(items, store, modules, keep = false) {
  const port = +process.env.IQ_VOICE_PORT || 4711, left = new Map(items.map(o => [o.id, { ...o, at: 0 }])), made = {};
  const total = left.size, t0 = Date.now(); let finish, secs = 0;
  const done = new Promise(r => finish = r);
  const srv = http.createServer((q, s) => {
    const u = new URL(q.url, 'http://x'), who = u.searchParams.get('who') || '?';
    const json = o => { s.setHeader('content-type', 'application/json'); s.end(JSON.stringify(o)); };
    if (u.pathname === '/worker.mjs') return s.end(fs.readFileSync(path.join(DIR, 'voiceworker.mjs')));
    if (u.pathname === '/setup.ps1') return s.end(setup('https://' + (q.headers['x-forwarded-host'] || q.headers.host)));
    if (u.pathname === '/job') {
      if (!left.size) return json(keep ? {} : { stop: true });
      // a line not back in time (computer switched off, network gone) goes to someone else
      const j = [...left.values()].find(o => Date.now() - o.at > LEASE);
      if (!j) return json({});
      j.at = Date.now(); return json({ id: j.id, text: j.text, voice: j.voice, speed: j.speed });
    }
    if (u.pathname === '/done' && q.method === 'POST') {
      const parts = []; q.on('data', d => parts.push(d)); q.on('end', () => {
        const j = left.get(u.searchParams.get('id')), pcm = Buffer.concat(parts), rate = +u.searchParams.get('rate');
        if (j && rate && pcm.length > rate / 5) {
          try { store(j, pcm, rate); } catch (e) { console.warn('  could not save a line: ' + e.message); j.at = 0; return json({}); }
          left.delete(j.id); made[who] = (made[who] || 0) + 1; secs += pcm.length / 2 / rate;
          const n = total - left.size;
          if (n % 20 === 0 || !left.size) console.log(`  voiced ${n}/${total}, ${(secs / ((Date.now() - t0) / 1000)).toFixed(2)}x real time: ${Object.entries(made).map(([k, v]) => `${k} ${v}`).join(', ')}`);
          if (!left.size && !keep) finish();
        }
        json({});
      }); return;
    }
    s.statusCode = 404; s.end();
  });
  await new Promise((r, no) => srv.once('error', no).listen(port, '127.0.0.1', r));
  const n = keep ? 0 : Math.min(total, process.env.IQ_VOICE_WORKERS ? +process.env.IQ_VOICE_WORKERS : Math.max(1, Math.min(2, Math.floor(os.freemem() / 1e9 / .9))));
  let kid = null;
  if (n) {
    kid = spawn(process.execPath, [path.join(DIR, 'voiceworker.mjs'), 'http://127.0.0.1:' + port, String(n), process.env.IQ_VOICE_THREADS || '2'], { stdio: ['ignore', 'ignore', 'inherit'], windowsHide: true, env: { ...process.env, IQ_MODULES: modules } });
    // every local worker gone and nothing coming in: give up, so the caller can retry
    kid.on('exit', () => { const was = left.size; if (was) setTimeout(() => left.size === was && finish(), LEASE); });
  }
  await done;
  await new Promise(r => setTimeout(r, 2500));   // let the workers see that there is nothing left
  srv.close(); srv.closeAllConnections();
  return left.size;
}
if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) { console.log('Waiting for other computers; stop with Ctrl+C.'); await share([], () => { }, null, true); }
