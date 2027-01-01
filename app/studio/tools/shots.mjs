// node tools/shots.mjs outDir "name|query|width" ...   renders contact sheets in one browser, in parallel tabs, and prints real frame times
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const [out, ...jobs] = process.argv.slice(2), port = 9400 + Math.floor(Math.random() * 400), prof = fs.mkdtempSync(path.join(os.tmpdir(), 'shots-')), base = process.env.BASE || 'http://127.0.0.1:4177/studio/sheet.html?';
try { await fetch(base.replace('sheet.html?', 'sheet.html'), { signal: AbortSignal.timeout(4000) }); } catch { console.log('the preview server is not running'); process.exit(3); }
const ch = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--mute-audio', '--hide-scrollbars', '--no-first-run', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', `--user-data-dir=${prof}`, `--remote-debugging-port=${port}`, 'about:blank'], { stdio: 'ignore' });
const zz = ms => new Promise(r => setTimeout(r, ms)), J = async (u, o) => (await fetch(`http://127.0.0.1:${port}${u}`, o)).json();
let code = 0; const stop = setTimeout(() => { console.log("TIMEOUT"); ch.kill(); process.exit(2); }, +process.env.LIMIT || 100000);
try {
  for (let i = 0; ; i++) { try { await J('/json/version'); break; } catch (e) { if (i > 80) throw e; await zz(150); } }
  await Promise.all(jobs.map(async j => {
    const [name, q, w = 1940, fixH = 0] = j.split('|'), t = await J('/json/new?about:blank', { method: 'PUT' }), ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
    let id = 0; const wait = {}, errs = []; ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { wait[d.id](d.result || d.error); delete wait[d.id]; } else if (d.method === 'Runtime.exceptionThrown') errs.push((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text); };
    const send = (method, params = {}) => new Promise(r => { wait[++id] = r; ws.send(JSON.stringify({ id, method, params })); }), ev = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result.value;
    await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setFocusEmulationEnabled', { enabled: true }); await send('Emulation.setDeviceMetricsOverride', { width: +w, height: 900, deviceScaleFactor: 1, mobile: false }); await send('Page.navigate', { url: /^http/.test(q) ? q : base + q });
    let ok = false; for (let i = 0; i < (/media=/.test(q) ? 850 : 500) && !errs.length; i++) { if (await ev('document.title') === 'done') { ok = true; break; } if (i === 90 && !/run=|media=/.test(q)) { console.log(name, 'stalled, loading again'); await send('Page.reload'); } await zz(120); } if (!ok) { console.log(name, 'NOT DONE'); code = 1; }
    const h = +fixH || Math.min(8000, await ev('document.documentElement.scrollHeight')), s = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: +w, height: h, scale: 1 } });
    fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(s.data, 'base64')); console.log(name, w + 'x' + h, (await ev('(document.getElementById("log")||{}).textContent') || '').trim().slice(0, +process.env.LOG || 900), errs.join('\n').slice(0, 600)); if (errs.length) code = 1; ws.close();
  }));
} catch (e) { console.log('FAILED', e.message); code = 1; }
clearTimeout(stop); ch.once('exit', () => { setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5 }); } catch {} process.exit(code); }, 200); }); ch.kill();
