// Voices lines for the hub (voicehub.mjs): takes a line, makes the audio, sends it back. It never plays sound.
//   node voiceworker.mjs <hub address> [workers] [threads each]
// Needs only Node and kokoro-js (in this folder, or the folder named in IQ_MODULES).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fork } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const me = fileURLToPath(import.meta.url), [hub, n = '1', th = '2', child, slot = '0'] = process.argv.slice(2);
const sleep = ms => new Promise(r => setTimeout(r, ms));
try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { }
if (!child) {
  const local = /127\.0\.0\.1/.test(hub);
  // the first worker fetches the voice model (once, about 330 MB); the others start when it has loaded
  let started = 0, crashes = 0;
  const more = () => { while (started < +n) { started++; start(); } };
  const start = (slot = started) => {
    const p = fork(me, [hub, '1', th, 'child', String(slot)], { windowsHide: true });
    p.on('message', more);
    p.on('exit', code => { if (code && (!local || ++crashes <= 5)) setTimeout(start, 20000, slot); });
  };
  started = 1; start();
} else {
  const req = createRequire(path.join(process.env.IQ_MODULES || path.dirname(me), 'package.json'));
  const dir = path.dirname(req.resolve('kokoro-js'));
  // a few threads that sleep when idle: several small workers beat one big one, and the computer stays usable
  const ort = createRequire(createRequire(path.join(dir, 'kokoro.js')).resolve('@huggingface/transformers'))('onnxruntime-node');
  const create = ort.InferenceSession.create.bind(ort.InferenceSession);
  ort.InferenceSession.create = (m, o, ...x) => create(m, { ...o, intraOpNumThreads: +th, interOpNumThreads: 1, extra: { session: { intra_op: { allow_spinning: '0' } } } }, ...x);
  const { KokoroTTS } = await import(pathToFileURL(path.join(dir, 'kokoro.js')).href);
  const load = () => KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
  let model = null; const local = /127\.0\.0\.1/.test(hub);
  const say = async job => {
    if (!model) { model = await load(); process.send?.('loaded'); }
    const a = await model.generate(job.text, { voice: job.voice, speed: job.speed });
    const pcm = Buffer.alloc(a.audio.length * 2);
    for (let i = 0; i < a.audio.length; i++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(a.audio[i] * 32767))), i * 2);
    return { pcm, rate: a.sampling_rate };
  };
  const who = encodeURIComponent(os.hostname());
  const give = async (id, rate, pcm) => (await (await fetch(`${hub}/done?id=${id}&rate=${rate}&who=${who}`, { method: 'POST', body: pcm, signal: AbortSignal.timeout(120000) })).json()).ok;
  // On another computer: take a bundle, keep it and its audio on disk, and go on whether or not the connection holds.
  // Each finished line is sent until the hub says it has it; after a restart the work goes on where it stopped.
  if (!local) {
    const box = path.join(path.dirname(me), 'waiting', String(slot)); fs.mkdirSync(box, { recursive: true });
    const todo = path.join(box, 'bundle.json'), read = () => { try { return JSON.parse(fs.readFileSync(todo, 'utf8')); } catch (e) { return []; } };
    const write = (f, d) => { fs.writeFileSync(f + '.part', d); fs.renameSync(f + '.part', f); };
    (async () => {
      for (; ;) {
        for (const f of fs.readdirSync(box).filter(f => f.endsWith('.pcm'))) {
          const [id, rate] = f.slice(0, -4).split('_');
          try { if (await give(id, rate, fs.readFileSync(path.join(box, f)))) fs.rmSync(path.join(box, f)); } catch (e) { await sleep(20000); break; }
        }
        await sleep(2000);
      }
    })();
    for (; ;) {
      let jobs = read();
      if (!jobs.length) {
        try { jobs = (await (await fetch(`${hub}/bundle?n=40&who=${who}`, { signal: AbortSignal.timeout(30000) })).json()).jobs || []; } catch (e) { }
        if (!jobs.length) { await sleep(15000); continue; }
        write(todo, JSON.stringify(jobs));
      }
      while (jobs.length) {
        const r = await say(jobs[0]);
        write(path.join(box, `${jobs[0].id}_${r.rate}.pcm`), r.pcm);
        jobs.shift(); write(todo, JSON.stringify(jobs));
      }
    }
  }
  for (; ;) {
    let job;
    try { job = await (await fetch(hub + '/job?who=' + encodeURIComponent(os.hostname()), { signal: AbortSignal.timeout(30000) })).json(); }
    catch (e) { if (local) process.exit(0); await sleep(20000); continue; }
    if (job.stop && local) process.exit(0);
    if (!job.text) { await sleep(local ? 2000 : 10000); continue; }
    const r = await say(job);
    for (let k = 0; k < 4; k++) try { await give(job.id, r.rate, r.pcm); break; } catch (e) { await sleep(3000); }
  }
}
