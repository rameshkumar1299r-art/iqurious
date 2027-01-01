// Voice every narration line (cached per line), lay the lines out in time, add the sound effects, and write:
//   gen/timeline.json        per block: duration, line and word times, cue times ([[name]] markers)
//   gen/blocks/<id>.voice.wav  the voice alone;  gen/blocks/<id>.wav/.mp3  voice + effects
//   gen/lecture.wav/.mp3     the whole lecture on the frame grid the player and the renderer use
// The engine is chosen in lecture.js (voice.engine: 'eleven' | 'edge').
//   node tools/voice.mjs                 voice what changed
//   node tools/voice.mjs --only 02,03    just these blocks (number or id prefix)
//   node tools/voice.mjs --dry           count the characters that would be sent, send nothing
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { GEN, FFMPEG, req, srcURL } from './paths.mjs';
import { mixBlock, SFX_VERSION, SR } from './sfx.mjs';

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : null; };
const cfg = (await import(srcURL('lecture.js'))).default;
const { sigOf, hashStr, voiceKey } = await import(srcURL('lib/runner.js'));
const { spoken } = await import(srcURL('lib/time.js'));
const engine = cfg.voice.engine;
const only = opt('only') ? String(opt('only')).split(',') : null;
const dry = !!opt('dry');
const sha = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);
const LINES = path.join(GEN, 'lines'), BL = path.join(GEN, 'blocks');

/* ---- engines: each returns { mp3: Buffer, words: [{ text, t0, t1 }] } ---- */
let edge = null;
async function viaEdge(text) {
  const { MsEdgeTTS, OUTPUT_FORMAT } = req('msedge-tts');
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      if (!edge) { edge = new MsEdgeTTS(); await edge.setMetadata(cfg.voice.name, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, { wordBoundaryEnabled: true }); }
      const tmp = fs.mkdtempSync(path.join(GEN, 'tmp-'));
      const r = await Promise.race([edge.toFile(tmp, text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), { rate: cfg.voice.rate, pitch: cfg.voice.pitch }), new Promise((_, no) => setTimeout(() => no(new Error("edge timeout 90s")), 90000))]);
      const mp3 = fs.readFileSync(r.audioFilePath);
      const meta = r.metadataFilePath ? JSON.parse(fs.readFileSync(r.metadataFilePath, 'utf8')) : { Metadata: [] };
      fs.rmSync(tmp, { recursive: true, force: true });
      if (!mp3.length) throw new Error('empty audio');
      return { mp3, words: meta.Metadata.filter(m => m.Type === 'WordBoundary').map(m => ({ text: m.Data.text.Text, t0: m.Data.Offset / 1e7, t1: (m.Data.Offset + m.Data.Duration) / 1e7 })) };
    } catch (e) { console.warn('  edge retry:', e.message); try { edge && edge.close(); } catch (x) { } edge = null; await new Promise(r => setTimeout(r, 1500 * (attempt + 1))); }
  }
  throw new Error('edge TTS failed for: ' + text);
}
// one or more keys (ELEVENLABS_API_KEYS=a,b); when one runs out of characters the next one is used
const KEYS = (process.env.ELEVENLABS_API_KEYS || process.env.ELEVENLABS_API_KEY || '').split(',').map(s => s.trim()).filter(Boolean);
let keyAt = 0;
async function viaEleven(text, prev, next) {
  if (!KEYS.length) throw new Error('No ElevenLabs key (put ELEVENLABS_API_KEY=… in lectures/.env)');
  const E = cfg.eleven;
  const body = { text, model_id: E.model, voice_settings: { stability: E.stability, similarity_boost: E.similarity, style: E.style, use_speaker_boost: true } };
  // neighbouring lines keep the intonation continuous across separately voiced sentences
  if (prev) body.previous_text = prev; if (next) body.next_text = next;
  for (let attempt = 0; attempt < 6; attempt++) {
    if (keyAt >= KEYS.length) throw new Error('All ElevenLabs keys are out of characters for this month');
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${E.voiceId}/with-timestamps?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': KEYS[keyAt], 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (r.status === 429 || r.status >= 500) { await new Promise(res => setTimeout(res, 2000 * (attempt + 1))); continue; }
    if (!r.ok) {
      const msg = await r.text();
      if (/quota|credits|limit/i.test(msg) && (r.status === 401 || r.status === 402 || r.status === 403)) { console.warn(`  key ${keyAt + 1} is out of characters; trying the next key`); keyAt++; continue; }
      throw new Error('ElevenLabs ' + r.status + ': ' + msg.slice(0, 300));
    }
    const j = await r.json();
    const mp3 = Buffer.from(j.audio_base64, 'base64');
    const al = j.alignment || j.normalized_alignment; const words = [];
    if (al) {
      let cur = null;
      al.characters.forEach((ch, i) => {
        if (/\s/.test(ch)) { if (cur) { words.push(cur); cur = null; } return; }
        if (!cur) cur = { text: '', t0: al.character_start_times_seconds[i], t1: al.character_end_times_seconds[i] };
        cur.text += ch; cur.t1 = al.character_end_times_seconds[i];
      });
      if (cur) words.push(cur);
    }
    return { mp3, words };
  }
  throw new Error('ElevenLabs kept refusing (rate limit or server error)');
}

/* Gemini speech. It gives no word times, so a word's time comes from its place in the line.
   When Google says to wait, wait and go on; a daily limit stops the run, and the next run picks up at the next line. */
const STYLE = 'Read this exactly, word for word, as a calm, warm, clear mathematics lecturer, at a steady pace: ';
async function viaGemini(text) {
  const G = cfg.gemini, K = process.env.GEMINI_API_KEY;
  if (!K) throw new Error('No GEMINI_API_KEY in the build .env');
  for (let attempt = 0; attempt < 40; attempt++) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${G.model}:generateContent`, { method: 'POST', headers: { 'x-goog-api-key': K, 'content-type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: STYLE + text }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: G.voice } } } } }) });
    const body = await r.text();
    if (r.status === 429 || r.status >= 500) {
      if (/PerDay/i.test(body)) throw new Error('Gemini daily limit reached: ' + body.slice(0, 300));
      const w = +(/retryDelay"?:\s*"?(\d+)/.exec(body) || [])[1] || 30;
      console.log(`  Google says wait ${w} s`);
      await new Promise(res => setTimeout(res, (w + 2) * 1000)); continue;
    }
    if (!r.ok) throw new Error('Gemini ' + r.status + ': ' + body.slice(0, 300));
    const p = JSON.parse(body).candidates?.[0]?.content?.parts?.find(x => x.inlineData)?.inlineData;
    if (!p) { console.log('  no audio in reply; trying again'); continue; }
    const raw = Buffer.from(p.data, 'base64'), wav = raw.slice(0, 4).toString('latin1') === 'RIFF';
    const mp3 = execFileSync(FFMPEG, ['-v', 'error', ...(wav ? [] : ['-f', 's16le', '-ar', '24000', '-ac', '1']), '-i', '-', '-b:a', '128k', '-f', 'mp3', '-'], { input: raw, maxBuffer: 1 << 28 });
    const dur = (wav ? raw.length - 44 : raw.length) / 48000, toks = text.split(/\s+/).filter(Boolean), total = toks.reduce((n, w) => n + w.length + 1, 0);
    let at = 0;
    const words = toks.map(w => { const t0 = dur * at / total; at += w.length + 1; return { text: w, t0, t1: dur * at / total }; });
    return { mp3, words };
  }
  throw new Error('Gemini kept refusing');
}

/* OpenRouter speech (a free voice). One request voices a whole block, which spends the daily free requests
   ~5x more slowly; the reply is cut into its lines at the pauses nearest to where each line should end.
   A rate limit is waited out (until the reset time OpenRouter sends), so a run can go on for days unattended. */
const OR_SR = 44100;
async function orSpeech(input) {
  const O = cfg.openrouter, K = process.env.OPENROUTER_API_KEY;
  if (!K) throw new Error('No OPENROUTER_API_KEY in the build .env');
  for (let attempt = 0; attempt < 500; attempt++) {
    let r;
    try { r = await fetch('https://openrouter.ai/api/v1/audio/speech', { method: 'POST', headers: { authorization: 'Bearer ' + K, 'content-type': 'application/json' }, body: JSON.stringify({ model: O.model, input, voice: O.voice, response_format: 'pcm' }) }); }
    catch (e) { console.log('  network: ' + e.message + '; again in 30 s'); await new Promise(res => setTimeout(res, 30e3)); continue; }
    if (r.status === 429 || r.status >= 500) {
      const reset = +r.headers.get('x-ratelimit-reset'), body = (await r.text()).slice(0, 200);
      const wait = reset > Date.now() ? Math.min(reset - Date.now() + 15e3, 12 * 3600e3) : (r.status === 429 ? 10 * 60e3 : 20e3);
      console.log(`  ${r.status}: waiting ${Math.round(wait / 60e3)} min (${new Date().toLocaleTimeString()}): ${body}`);
      await new Promise(res => setTimeout(res, wait)); continue;
    }
    if (!r.ok) throw new Error('OpenRouter ' + r.status + ': ' + (await r.text()).slice(0, 300));
    const b = Buffer.from(await r.arrayBuffer());
    if (b.length < 4000) { console.log('  short reply; trying again'); continue; }
    return b;
  }
  throw new Error('OpenRouter kept refusing');
}
function cutLines(buf, texts) {
  const n = buf.length >> 1, x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = buf.readInt16LE(i * 2) / 32768;
  const FR = 441, m = Math.floor(n / FR), rms = new Float32Array(m);
  for (let f = 0; f < m; f++) { let e = 0; for (let i = f * FR; i < (f + 1) * FR; i++) e += x[i] * x[i]; rms[f] = Math.sqrt(e / FR); }
  const peak = [...rms].sort((a, b) => a - b)[Math.floor(m * .95)] || .1, thr = Math.max(.003, peak * .06);
  const gaps = []; let run = -1;
  for (let f = 0; f <= m; f++) { const quiet = f < m && rms[f] < thr; if (quiet && run < 0) run = f; if (!quiet && run >= 0) { if (f - run >= 10) gaps.push({ mid: (run + f) / 2 / 100, len: (f - run) / 100 }); run = -1; } }
  const total = m / 100, w = texts.map(t => t.length + 8), sum = w.reduce((a, b) => a + b, 0);
  const cuts = [0]; let acc = 0;
  for (let k = 0; k < texts.length - 1; k++) {
    acc += w[k]; const want = total * acc / sum, prev = cuts[cuts.length - 1];
    let best = null, score = -1e9;
    for (const gp of gaps) { if (gp.mid <= prev + .4 || gp.mid >= total - .4 * (texts.length - 1 - k)) continue; const sc = gp.len * 3 - Math.abs(gp.mid - want); if (sc > score) { score = sc; best = gp; } }
    cuts.push(best ? best.mid : Math.max(prev + .3, want));
  }
  cuts.push(total);
  const out = texts.map((t, k) => { const a = Math.round(cuts[k] * OR_SR) * 2, b = Math.round(cuts[k + 1] * OR_SR) * 2; return buf.subarray(a, Math.min(buf.length, b)); });
  out.cuts = cuts; return out;
}
// voices every not-yet-cached line of a block, a few lines per request
async function voiceBlock(texts) {
  const todo = texts.map((t, i) => ({ t, i, key: sha(voiceKey(cfg) + '|' + t) })).filter(o => !(fs.existsSync(path.join(LINES, o.key + '.mp3')) && fs.existsSync(path.join(LINES, o.key + '.json'))));
  for (let a = 0; a < todo.length;) {
    let b = a, chars = 0; while (b < todo.length && (b === a || chars + todo[b].t.length < 4600)) chars += todo[b++].t.length + 2;
    const part = todo.slice(a, b); a = b;
    process.stdout.write(`  voicing ${part.length} line(s), ${chars} chars: ${part[0].t.slice(0, 50)}…\n`);
    sent += chars;
    // a reply far too short for its text means the voice stopped early: ask again
    const ask = () => orSpeech(part.map(o => o.t).join('\n\n'));
    let raw = await ask();
    for (let k = 0; k < 3 && chars / (raw.length / 2 / OR_SR) > 22; k++) { console.log('  reply too short for its text; asking again'); raw = await ask(); }
    let segs = [raw];
    if (part.length > 1) {
      const xf = new Float32Array(raw.length >> 1); for (let i = 0; i < xf.length; i++) xf[i] = raw.readInt16LE(i * 2) / 32768;
      const rc = repairCuts(xf, part.map(o => o.t), cutLines(raw, part.map(o => o.t)).cuts);
      segs = part.map((o, k) => raw.subarray(Math.round(rc.cut[k] * OR_SR) * 2, Math.round(rc.cut[k + 1] * OR_SR) * 2));
    }
    part.forEach((o, k) => {
      const mp3 = execFileSync(FFMPEG, ['-v', 'error', '-f', 's16le', '-ar', String(OR_SR), '-ac', '1', '-i', '-', '-af', 'highpass=f=70,bass=g=2.5:f=150,treble=g=-1.5:f=7000,aecho=0.9:0.7:17|29:0.06|0.04', '-b:a', '128k', '-f', 'mp3', '-'], { input: segs[k], maxBuffer: 1 << 28 });
      fs.writeFileSync(path.join(LINES, o.key + '.mp3'), mp3);
      const dur = segs[k].length / 2 / OR_SR, toks = o.t.split(/\s+/).filter(Boolean), tot = toks.reduce((s, w) => s + w.length + 1, 0);
      let at = 0; const words = toks.map(w => { const t0 = dur * at / tot; at += w.length + 1; return { text: w, t0, t1: dur * at / tot }; });
      fs.writeFileSync(path.join(LINES, o.key + '.json'), JSON.stringify({ words, dur }));
    });
  }
}

let sent = 0;
/* Kokoro-82M (Apache-2.0), run on this laptop: no keys, no limits, one line per call so nothing needs cutting.
   The full-precision model (about 330 MB) is fetched once from Hugging Face and cached. */
let kokoro = null;
async function viaKokoro(text) {
  if (!kokoro) kokoro = (async () => {
    const { pathToFileURL } = await import('node:url');
    const { KokoroTTS } = await import(pathToFileURL(path.join(path.dirname(req.resolve('kokoro-js')), 'kokoro.js')).href);
    return KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
  })();
  const K = cfg.kokoro || {}, a = await Promise.race([(await kokoro).generate(text, { voice: K.voice || 'af_heart', speed: K.speed || 1 }), new Promise((_, no) => setTimeout(() => no(new Error('kokoro timeout 300s (pipe retries)')), 300000))]);
  const pcm = Buffer.alloc(a.audio.length * 2);
  for (let i = 0; i < a.audio.length; i++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(a.audio[i] * 32767))), i * 2);
  const mp3 = execFileSync(FFMPEG, ['-v', 'error', '-f', 's16le', '-ar', String(a.sampling_rate), '-ac', '1', '-i', '-', '-b:a', '128k', '-f', 'mp3', '-'], { input: pcm, maxBuffer: 1 << 28 });
  const dur = a.audio.length / a.sampling_rate, toks = text.split(/\s+/).filter(Boolean), tot = toks.reduce((s, w) => s + w.length + 1, 0);
  let at = 0; const words = toks.map(w => { const t0 = dur * at / tot; at += w.length + 1; return { text: w, t0, t1: dur * at / tot }; });
  return { mp3, words };
}

// Kokoro gives no word times: a word's time comes from its place in the line
function evenWords(text, dur) {
  const toks = text.split(/\s+/).filter(Boolean), tot = toks.reduce((s, w) => s + w.length + 1, 0);
  let at = 0; return toks.map(w => { const t0 = dur * at / tot; at += w.length + 1; return { text: w, t0, t1: dur * at / tot }; });
}
async function voiceLine(text, prev, next) {
  const key = sha(voiceKey(cfg) + '|' + text);
  const mp3 = path.join(LINES, key + '.mp3'), js = path.join(LINES, key + '.json');
  if (fs.existsSync(mp3) && fs.existsSync(js)) return { key, mp3, ...JSON.parse(fs.readFileSync(js, 'utf8')) };
  sent += text.length;
  if (dry) return null;
  process.stdout.write('  voicing: ' + text.slice(0, 72) + (text.length > 72 ? '…' : '') + '\n');
  const r = engine === 'kokoro' ? await viaKokoro(text) : engine === 'gemini' ? await viaGemini(text) : engine === 'eleven' ? await viaEleven(text, prev, next) : await viaEdge(text);
  fs.writeFileSync(mp3, r.mp3);
  const info = { words: r.words, dur: decode(mp3).length / SR };
  fs.writeFileSync(js, JSON.stringify(info));
  return { key, mp3, ...info };
}
function decode(file) {
  const buf = execFileSync(FFMPEG, ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  return new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4);
}
// the silence an engine leaves before and after a line
function trimInfo(pcm) {
  const thr = 0.008; let a = 0, b = pcm.length - 1;
  while (a < pcm.length && Math.abs(pcm[a]) < thr) a++;
  while (b > a && Math.abs(pcm[b]) < thr) b--;
  return { a: Math.max(0, a - SR * .02) / SR, b: Math.min(pcm.length, b + SR * .06) / SR };
}
// [[cue]] markers take the start of the next spoken word
function cueTimes(say, words, offset, lineEnd) {
  const out = {}; const toks = say.split(/(\[\[[\w.-]+\]\])/);
  let wi = 0; const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const pending = [];
  for (const tok of toks) {
    const m = /^\[\[([\w.-]+)\]\]$/.exec(tok);
    if (m) { pending.push(m[1]); continue; }
    for (const w of tok.split(/\s+/).filter(w => norm(w))) {
      let j = wi; const target = norm(w);
      while (j < words.length && !(norm(words[j].text) && (target.startsWith(norm(words[j].text)) || norm(words[j].text).startsWith(target)))) j++;
      const hit = j < words.length ? j : Math.min(wi, words.length - 1);
      if (pending.length) { for (const p of pending) out[p] = offset + (words[hit] ? words[hit].t0 : 0); pending.length = 0; }
      if (j < words.length) wi = j + 1;
    }
  }
  for (const p of pending) out[p] = lineEnd;
  return out;
}
async function loadBlock(id) { try { return (await import(srcURL('blocks/' + id + '.js'))).default; } catch (e) { if (!/Cannot find module|ERR_MODULE_NOT_FOUND/.test(String(e.code || e.message))) console.warn(`  ${id}: ${e.message}`); return null; } }

const TL = path.join(GEN, 'timeline.json');
const timeline = fs.existsSync(TL) ? JSON.parse(fs.readFileSync(TL, 'utf8')) : { blocks: {} };
timeline.fps = cfg.fps;
const save = () => fs.writeFileSync(TL, JSON.stringify(timeline));
let changed = false;
// Kokoro: the missing lines first, shared between small workers here and on any other computer that is set up
if (engine === 'kokoro' && !dry) {
  const todo = new Map(), K = cfg.kokoro || {};
  for (const [bi, id] of cfg.blocks.entries()) {
    if (only && !only.some(p => String(bi).padStart(2, '0') === p || String(bi) === p || id.startsWith(p))) continue;
    const mod = await loadBlock(id);
    if (mod && !mod.placeholder) for (const l of mod.lines || []) {
      const text = spoken(typeof l === 'string' ? l : l.say), key = sha(voiceKey(cfg) + '|' + text);
      if (text && !(fs.existsSync(path.join(LINES, key + '.mp3')) && fs.existsSync(path.join(LINES, key + '.json')))) todo.set(key, { id: key, text, voice: K.voice || 'af_heart', speed: K.speed || 1 });
    }
  }
  if (todo.size) try {
    const { share } = await import('./voicehub.mjs');
    console.log(`  ${todo.size} line(s) to voice`);
    await share([...todo.values()], (o, pcm, rate) => {
      const mp3 = execFileSync(FFMPEG, ['-v', 'error', '-f', 's16le', '-ar', String(rate), '-ac', '1', '-i', '-', '-b:a', '128k', '-f', 'mp3', '-'], { input: pcm, maxBuffer: 1 << 28 });
      fs.writeFileSync(path.join(LINES, o.id + '.mp3'), mp3);
      fs.writeFileSync(path.join(LINES, o.id + '.json'), JSON.stringify({ words: evenWords(o.text, pcm.length / 2 / rate), dur: decode(path.join(LINES, o.id + '.mp3')).length / SR }));
      sent += o.text.length;
    }, path.resolve(path.dirname(req.resolve('kokoro-js')), '../../..'));
  } catch (e) { console.warn('  sharing failed (' + e.message + '); voicing one by one'); }
}
// OpenRouter: every line of the chapter first, many blocks per request (about 30 requests for all four chapters)
if (engine === 'openrouter' && !dry) {
  const all = [], ids = [];
  for (const [bi, id] of cfg.blocks.entries()) {
    if (only && !only.some(p => String(bi).padStart(2, '0') === p || String(bi) === p || id.startsWith(p))) continue;
    const mod = await loadBlock(id);
    if (mod && !mod.placeholder) for (const l of mod.lines || []) { all.push(spoken(typeof l === 'string' ? l : l.say)); ids.push(id); }
  }
  if (opt('recut')) { const n = recut(all, ids, +opt('since'), !!opt('write')); if (!opt('write') || !n) process.exit(0); }
  else await voiceBlock(all);
}

/* Lines voiced together in one request were cut apart at the pauses nearest to where each line "should" end,
   which sometimes picked a pause inside a line. This rebuilds each request's audio from its line files and cuts it
   again, choosing all cuts at once: long pauses, and line lengths that fit their text. No new requests are made.
   node tools/voice.mjs --ch ch1 --recut --since <ms of the run start> [--write]                                   */
/* Repairs cuts that went to the wrong pause. A line spoken far faster or slower than the rest of its reply has an end
   in the wrong place: its two ends move to the pauses that bring it and its neighbours closest to the usual pace.
   Lines already at the usual pace keep their cuts. */
function repairCuts(x, texts, cuts, label = '') {
  const K = texts.length, FR = 441, m = Math.floor(x.length / FR), rms = new Float32Array(m), total = x.length / OR_SR;
  for (let f = 0; f < m; f++) { let e = 0; for (let i = f * FR; i < (f + 1) * FR; i++) e += x[i] * x[i]; rms[f] = Math.sqrt(e / FR); }
  const peak = [...rms].sort((a, b) => a - b)[Math.floor(m * .95)] || .1, thr = Math.max(.003, peak * .06);
  const gaps = []; let run = -1;
  for (let f = 0; f <= m; f++) { const quiet = f < m && rms[f] < thr; if (quiet && run < 0) run = f; if (!quiet && run >= 0) { if (f - run >= 10 && run > 0 && f < m) gaps.push((run + f) / 2 / 100); run = -1; } }
  const c = [...cuts]; c[K] = total;
  const rate = k => { let f0 = Math.ceil(c[k] * 100), f1 = Math.min(m, Math.floor(c[k + 1] * 100)) - 1; while (f0 <= f1 && rms[f0] < thr) f0++; while (f1 >= f0 && rms[f1] < thr) f1--; return f1 > f0 ? texts[k].length / ((f1 - f0 + 1) / 100) : 1e3; };
  const rs = texts.map((t, k) => t.length >= 25 ? rate(k) : 0).filter(Boolean).sort((a, b) => a - b), med = rs.length ? rs[rs.length >> 1] : 15;
  const lr = k => texts[k].length < 12 ? 0 : Math.log(rate(k) / med), LIM = Math.log(1.45);
  const bad = k => texts[k].length >= 25 && Math.abs(lr(k)) > LIM;
  const cost = k => { let e = 0; for (let i = Math.max(0, k - 1); i <= Math.min(K - 1, k + 1); i++) e += lr(i) ** 2; return e; };
  const count = () => texts.reduce((n, t, k) => n + (bad(k) ? 1 : 0), 0), before = count();
  for (let pass = 0; pass < 3; pass++) {
    let any = false;
    for (let k = 0; k < K; k++) {
      if (!bad(k)) continue;
      const lo = k > 0 ? c[k - 1] : 0, hi = k + 2 <= K ? c[k + 2] : total;
      const A = k > 0 ? gaps.filter(g => g > lo + .3 && g < hi - .6) : [0], B = k + 1 < K ? gaps.filter(g => g > lo + .6 && g < hi - .3) : [total];
      const was = [c[k], c[k + 1]]; let best = cost(k), pick = was;
      for (const a of A) for (const b of B) { if (b < a + .3) continue; c[k] = a; c[k + 1] = b; const e = cost(k); if (e < best - .05) { best = e; pick = [a, b]; } }
      [c[k], c[k + 1]] = pick; if (pick !== was) any = true;
    }
    if (!any) break;
  }
  const still = texts.map((t, k) => bad(k) ? k : -1).filter(k => k >= 0);
  texts.forEach((t, k) => { if (bad(k)) console.log(`  still off-pace${label}: ${rate(k).toFixed(1)} vs ${med.toFixed(1)} chars/s "${t.slice(0, 50)}"`); });
  return { cut: c, rms, thr, m, before, after: count(), still };
}

function recut(all, ids, since, write) {
  const enc = pcm => execFileSync(FFMPEG, ['-v', 'error', '-f', 's16le', '-ar', String(OR_SR), '-ac', '1', '-i', '-', '-b:a', '128k', '-f', 'mp3', '-'], { input: pcm, maxBuffer: 1 << 28 });
  const dec = b => { const o = execFileSync(FFMPEG, ['-v', 'error', '-f', 'mp3', '-i', '-', '-f', 'f32le', '-ac', '1', '-ar', String(OR_SR), '-'], { input: b, maxBuffer: 1 << 28 }); return new Float32Array(o.buffer.slice(o.byteOffset, o.byteOffset + o.length)); };
  // the encoder's delay at the start of every line file
  const probe = new Int16Array(20000); probe[5000] = 30000;
  const pd = dec(enc(Buffer.from(probe.buffer))); let D = 0; for (let i = 1; i < pd.length; i++) if (Math.abs(pd[i]) > Math.abs(pd[D])) D = i; D -= 5000;
  const rec = all.map((t, i) => ({ t, id: ids[i], key: sha(voiceKey(cfg) + '|' + t) })).map(o => ({ ...o, mp3: path.join(LINES, o.key + '.mp3'), js: path.join(LINES, o.key + '.json') }))
    .filter(o => fs.existsSync(o.mp3) && fs.statSync(o.mp3).mtimeMs >= since);
  // a line said twice in one request kept only its later audio, so the earlier place splits the request in two
  const runs = part => { const last = new Map(part.map((o, k) => [o.key, k])), out = [[]]; part.forEach((o, k) => last.get(o.key) === k ? out[out.length - 1].push(o) : out.push([])); return out.filter(r => r.length); };
  const chunks = [];
  for (let a = 0; a < rec.length;) { let b = a, chars = 0; while (b < rec.length && (b === a || chars + rec[b].t.length < 4600)) chars += rec[b++].t.length + 2; chunks.push(...runs(rec.slice(a, b))); a = b; }
  let oddBefore = 0, oddAfter = 0, moved = 0; const redo = new Set();
  for (const part of chunks) {
    const K = part.length;
    if (K < 2) continue;
    const N = part.map(o => Math.round(JSON.parse(fs.readFileSync(o.js, 'utf8')).dur * OR_SR));
    const x = new Float32Array(N.reduce((s, v) => s + v, 0)); let off = 0;
    part.forEach((o, k) => { x.set(dec(fs.readFileSync(o.mp3)).subarray(D, D + N[k]), off); off += N[k]; });
    const old = [0]; N.forEach(v => old.push(old[old.length - 1] + v / OR_SR));
    const total = x.length / OR_SR, chars = part.reduce((s, o) => s + o.t.length, 0);
    if (chars / total > 22) {
      // the voice stopped early and dropped text: voice these lines again, block by block
      console.log(`  SHORT reply: ${K} lines, ${chars} chars in ${total.toFixed(0)} s (${part[0].id} .. ${part[K - 1].id})`);
      for (const o of part) { redo.add(o.id); if (write) { fs.rmSync(o.mp3, { force: true }); fs.rmSync(o.js, { force: true }); } }
      continue;
    }
    const rc = repairCuts(x, part.map(o => o.t), old, ' (' + part[0].id + ')');
    const { cut, rms, thr, m } = rc; oddBefore += rc.before; oddAfter += rc.after;
    // a line counts as moved only when speech crosses one of its ends, not when a cut slides inside the same pause
    const speech = (a, b) => { let n = 0; for (let f = Math.floor(Math.min(a, b) * 100); f < Math.ceil(Math.max(a, b) * 100) && f < m; f++) if (rms[f] >= thr && ++n >= 3) return true; return false; };
    part.forEach((o, k) => {
      if (!speech(cut[k], old[k]) && !speech(cut[k + 1], old[k + 1])) return;
      moved++; redo.add(o.id);
      if (!write) return;
      const seg = x.subarray(Math.round(cut[k] * OR_SR), Math.round(cut[k + 1] * OR_SR)), pcm = Buffer.alloc(seg.length * 2);
      for (let i = 0; i < seg.length; i++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(seg[i] * 32767))), i * 2);
      fs.writeFileSync(o.mp3, enc(pcm));
      const dur = seg.length / OR_SR, toks = o.t.split(/\s+/).filter(Boolean), tot = toks.reduce((s, v) => s + v.length + 1, 0);
      let at = 0; const words = toks.map(v => { const t0 = dur * at / tot; at += v.length + 1; return { text: v, t0, t1: dur * at / tot }; });
      fs.writeFileSync(o.js, JSON.stringify({ words, dur }));
    });
    for (const k of rc.still) for (let i = Math.max(0, k - 1); i <= Math.min(K - 1, k + 1); i++) { redo.add(part[i].id); if (write) { fs.rmSync(part[i].mp3, { force: true }); fs.rmSync(part[i].js, { force: true }); } }
  }
  console.log(`recut: ${chunks.length} requests, lines off-pace ${oddBefore} -> ${oddAfter}, ${moved} lines moved, ${redo.size} blocks${write ? ' to rebuild' : ''}: ${[...redo].join(' ')}`);
  if (write) for (const id of redo) fs.rmSync(path.join(BL, id + '.voice.wav'), { force: true });
  return redo.size;
}
for (const [bi, id] of cfg.blocks.entries()) {
  const mod = await loadBlock(id);
  if (!mod || mod.placeholder) continue;
  if (only && !only.some(p => String(bi).padStart(2, '0') === p || String(bi) === p || id.startsWith(p))) continue;
  const sig = sigOf(mod, cfg);
  const vwav = path.join(BL, id + '.voice.wav');
  let entry = timeline.blocks[id];
  if (!entry || entry.sig !== sig || !fs.existsSync(vwav)) {
    console.log(id);
    const lead = mod.lead ?? cfg.lead, tail = Math.min(mod.tail ?? cfg.tail, cfg.maxTail ?? 1e9);
    let t = lead; const lines = [], cues = {}; const parts = [];
    const L = (mod.lines || []).map(l => (typeof l === 'string' ? { say: l } : l));
    if (engine === 'openrouter' && !dry) await voiceBlock(L.map(o => spoken(o.say)));
    // kokoro: voice this block's uncached lines a few at a time (KOKORO_PAR, default 3); the loop below then reads the cache
    if (engine === 'kokoro' && !dry) { const q = L.map(o => spoken(o.say)); const N = +process.env.KOKORO_PAR || 3; await Promise.all(Array.from({ length: N }, async () => { while (q.length) await voiceLine(q.shift(), '', ''); })); }
    for (let k = 0; k < L.length; k++) {
      const o = L[k];
      t += o.wait || 0;
      const text = spoken(o.say);
      const v = await voiceLine(text, k > 0 ? spoken(L[k - 1].say) : '', k + 1 < L.length ? spoken(L[k + 1].say) : '');
      if (!v) continue;
      const pcm = decode(v.mp3); const tr = trimInfo(pcm);
      const start = t - tr.a;
      parts.push({ pcm, at: start });
      const t1 = start + tr.b;
      Object.assign(cues, cueTimes(o.say, v.words, start, t1));
      lines.push({ t0: +t.toFixed(3), t1: +t1.toFixed(3), text, words: v.words.map(w => [w.text, +(start + w.t0).toFixed(3), +(start + w.t1).toFixed(3)]) });
      t = t1 + (o.gap ?? cfg.gap);
    }
    if (dry) continue;
    const last = lines.length ? lines[lines.length - 1].t1 : lead;
    const dur = Math.max(mod.minDur || 0, last + tail);
    for (const k in cues) cues[k] = +Math.max(0, cues[k] - (cfg.cueLead || 0)).toFixed(3);   // v2: the visual leads its word by cueLead s
    const n = Math.round(dur * SR), voice = new Float32Array(n);
    for (const p of parts) { const o = Math.round(p.at * SR); for (let i = 0; i < p.pcm.length; i++) { const j = o + i; if (j >= 0 && j < n) voice[j] += p.pcm[i]; } }
    writeWav(vwav, voice);
    entry = timeline.blocks[id] = { sig, dur: +dur.toFixed(3), lines, cues, audio: 'blocks/' + id + '.mp3' };
    save(); changed = true;
  }
  // effects: the soft stroke of the line cut at the start (not for the first block) plus the block's own list
  const { Timeline } = await import(srcURL('lib/time.js'));
  const T = new Timeline(entry, id);
  const events = [];
  if (bi > 0 && (mod.trans ?? 'line') !== 'none') events.push({ t: .02, name: 'hair', gain: .5 });
  for (const e of mod.sfx || []) { const [spec, name, gain] = e; events.push({ t: T.c(spec), name, gain: gain ?? 1 }); }
  const mixSig = hashStr(sig + JSON.stringify(events) + SFX_VERSION);
  const wav = path.join(BL, id + '.wav');
  if (entry.mix !== mixSig || !fs.existsSync(wav)) {
    const mixed = mixBlock(readWav(vwav), events);
    writeWav(wav, mixed);
    execFileSync(FFMPEG, ['-v', 'error', '-y', '-i', wav, '-ac', '1', '-b:a', '96k', path.join(BL, id + '.mp3')]);
    entry.mix = mixSig; save(); changed = true;
  }
}
if (dry) { console.log(`characters to send: ${sent} (≈ ${(sent / 1000).toFixed(1)}k credits on ElevenLabs)`); process.exit(0); }
for (const k of Object.keys(timeline.blocks)) if (!cfg.blocks.includes(k)) delete timeline.blocks[k];
save();

// the whole lecture, on the frame grid shared with the player and the renderer
const fps = cfg.fps; let frames = 0; const place = []; let complete = true;
for (const id of cfg.blocks) {
  const b = timeline.blocks[id]; const mod = await loadBlock(id);
  if (!mod || !b || b.sig !== sigOf(mod, cfg) || !fs.existsSync(path.join(BL, id + '.wav'))) { complete = false; break; }
  const f = Math.round(b.dur * fps); place.push({ id, f }); frames += f;
}
if (complete) {
  const sigAll = hashStr(place.map(p => p.id + ':' + p.f + ':' + timeline.blocks[p.id].sig).join('|'));
  const lj = path.join(GEN, 'lecture.json');
  const prevSig = fs.existsSync(lj) ? JSON.parse(fs.readFileSync(lj, 'utf8')).mixSig : null;
  const mixSig = hashStr(place.map(p => p.id + ':' + p.f + ':' + timeline.blocks[p.id].mix).join('|'));
  if (changed || prevSig !== mixSig || !fs.existsSync(path.join(GEN, 'lecture.mp3'))) {
    // stream the blocks into one WAV, each cut or padded to its exact frame length
    const total = place.reduce((s, p) => s + Math.round(p.f / fps * SR), 0);
    const fd = fs.openSync(path.join(GEN, 'lecture.wav'), 'w');
    fs.writeSync(fd, wavHeader(total));
    for (const p of place) {
      const pcm = readWav(path.join(BL, p.id + '.wav')), n = Math.round(p.f / fps * SR), b = Buffer.alloc(n * 2);
      for (let i = 0; i < n; i++) b.writeInt16LE(i < pcm.length ? Math.max(-32768, Math.min(32767, Math.round(pcm[i] * 32767))) : 0, i * 2);
      fs.writeSync(fd, b);
    }
    fs.closeSync(fd);
    execFileSync(FFMPEG, ['-v', 'error', '-y', '-i', path.join(GEN, 'lecture.wav'), '-ac', '1', '-b:a', '96k', path.join(GEN, 'lecture.mp3')]);
    fs.writeFileSync(lj, JSON.stringify({ sig: sigAll, mixSig, file: 'lecture.mp3', dur: frames / fps }));
  }
  console.log(`voice ready: ${(frames / fps / 60).toFixed(1)} min`);
} else console.log('voice partly built (some blocks are not written or not voiced yet)');
if (sent) console.log(`characters sent this run: ${sent}`);
try { edge && edge.close(); } catch (e) { }

function wavHeader(n) {
  const b = Buffer.alloc(44);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 2, 40); return b;
}
function writeWav(file, f32) {
  const b = Buffer.alloc(44 + f32.length * 2); wavHeader(f32.length).copy(b, 0);
  for (let i = 0; i < f32.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(f32[i] * 32767))), 44 + i * 2);
  fs.writeFileSync(file, b);
}
function readWav(file) { const b = fs.readFileSync(file); const n = (b.length - 44) / 2; const f = new Float32Array(n); for (let i = 0; i < n; i++) f[i] = b.readInt16LE(44 + i * 2) / 32767; return f; }
