// Where things live: the one place for settings. One engine (lib, tools, fonts, vendor) and one folder per chapter,
// named <book>-ch<N> (lecture.js, captions.js, topics.js, sec/, blocks/). Every tool takes --ch <book>-ch<N>.
// Heavy files that can be made again (voice, clips, films) go to build/, which git ignores.
// Optional settings (environment, or a line in lectures/.env): IQ_BUILD, IQ_CHROME, and the keys of paid voices.
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envFile = path.join(SRC, '.env');
if (fs.existsSync(envFile)) for (const ln of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) { const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(ln); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, ''); }

const at = process.argv.indexOf('--ch');
export const CH = at >= 0 ? process.argv[at + 1] : (process.env.IQ_CH || 'demo-ch1');
if (at >= 0) process.argv.splice(at, 2);
if (!/^[a-z0-9]+(-[a-z0-9]+)*-ch\d+$/.test(CH)) { console.error(`--ch must look like mybook-ch1 (got ${CH})`); process.exit(1); }
export const slugOf = ch => ch.replace(/-ch\d+$/, '');
export const CHAP = path.join(SRC, CH);
export const BUILD = path.resolve(process.env.IQ_BUILD || path.join(SRC, 'build'));
export const BOOKDIR = path.join(BUILD, slugOf(CH));
export const BOOK = path.join(BOOKDIR, 'book');     // your own PDF and its text: never shared
export const WORK = path.join(BOOKDIR, CH);
export const GEN = path.join(WORK, 'gen');          // voice: timeline.json, per-line and per-block audio
export const CLIPS = path.join(WORK, 'clips');      // rendered block videos, named by content hash
export const OUT = path.join(WORK, 'out');          // the finished film, captions and chapters
export const req = createRequire(path.join(SRC, 'package.json'));
export const FFMPEG = process.env.IQ_FFMPEG || req('ffmpeg-static');
const P = process.env, CHROMES = {
  win32: [P.PROGRAMFILES, P['PROGRAMFILES(X86)'], P.LOCALAPPDATA].filter(Boolean).map(d => path.join(d, 'Google/Chrome/Application/chrome.exe')),
  darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'],
}[process.platform] || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium'];
export const CHROME = P.IQ_CHROME || CHROMES.find(f => fs.existsSync(f)) || CHROMES[0];
export const mkdirs = () => { for (const d of [GEN, CLIPS, OUT, path.join(GEN, 'lines'), path.join(GEN, 'blocks')]) fs.mkdirSync(d, { recursive: true }); };
if (fs.existsSync(CHAP)) mkdirs();
// the chapter's own files, or the shared engine
export const srcFile = p => path.join(/^(lecture\.js|captions\.js|topics\.js|blocks[\\/])/.test(p) ? CHAP : SRC, p);
export const srcURL = p => pathToFileURL(srcFile(p)).href;
