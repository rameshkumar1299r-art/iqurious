// Voices lines for the hub (voicehub.mjs): takes a line, makes the audio, sends it back. It never plays sound.
//   node voiceworker.mjs <hub address> [workers] [threads each]
// Needs only Node and kokoro-js (in this folder, or the folder named in IQ_MODULES).
import os from 'node:os';
import path from 'node:path';
import { fork } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const me = fileURLToPath(import.meta.url), [hub, n = '1', th = '2', child] = process.argv.slice(2);
const sleep = ms => new Promise(r => setTimeout(r, ms));
try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { }
if (!child) {
  const local = /127\.0\.0\.1/.test(hub);
  // the first worker fetches the voice model (once, about 330 MB); the others start when it has loaded
  let started = 0, crashes = 0;
  const more = () => { while (started < +n) { started++; start(); } };
  const start = () => {
    const p = fork(me, [hub, '1', th, 'child'], { windowsHide: true });
    p.on('message', more);
    p.on('exit', code => { if (code && (!local || ++crashes <= 5)) setTimeout(start, 20000); });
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
  for (; ;) {
    let job;
    try { job = await (await fetch(hub + '/job?who=' + encodeURIComponent(os.hostname()), { signal: AbortSignal.timeout(30000) })).json(); }
    catch (e) { if (local) process.exit(0); await sleep(20000); continue; }
    if (job.stop && local) process.exit(0);
    if (!job.text) { await sleep(local ? 2000 : 10000); continue; }
    if (!model) { model = await load(); process.send?.('loaded'); }
    const a = await model.generate(job.text, { voice: job.voice, speed: job.speed });
    const pcm = Buffer.alloc(a.audio.length * 2);
    for (let i = 0; i < a.audio.length; i++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(a.audio[i] * 32767))), i * 2);
    for (let k = 0; k < 4; k++) try {
      await fetch(`${hub}/done?id=${job.id}&rate=${a.sampling_rate}&who=${encodeURIComponent(os.hostname())}`, { method: 'POST', body: pcm, signal: AbortSignal.timeout(120000) }); break;
    } catch (e) { await sleep(3000); }
  }
}
