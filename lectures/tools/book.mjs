// The text of your own PDF, section by section, for the writer to read: build/<book>/book/<chapter>.txt
// It stays on your computer: build/ is ignored by git. tools/new.mjs --pdf runs this for you.
//   node tools/book.mjs --ch mybook-ch1
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CH, BOOK, BOOKDIR, req } from './paths.mjs';

const pdfjs = await import(pathToFileURL(req.resolve('pdfjs-dist/legacy/build/pdf.mjs')).href);
const LIST = JSON.parse(fs.readFileSync(path.join(BOOKDIR, 'sections.json'), 'utf8')).filter(s => s[0] === CH);
const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(path.join(BOOK, 'book.pdf'))), useSystemFonts: true, verbosity: 0 }).promise;
let s = '', letters = 0;
for (const [, sec, title, a, b] of LIST) {
  s += `\n\n########## ${sec} ${title} (PDF pages ${a}-${b}) ##########\n`;
  for (let p = a; p <= Math.min(b, doc.numPages); p++) {
    const rows = [];
    for (const it of (await (await doc.getPage(p)).getTextContent()).items) {
      if (!it.str || !it.str.trim()) continue;
      const x = it.transform[4], y = it.transform[5]; let r = rows.find(r => Math.abs(r.y - y) < 3); if (!r) rows.push(r = { y, items: [] }); r.items.push({ x, s: it.str });
    }
    rows.sort((u, v) => v.y - u.y);
    s += `\n===== PDF PAGE ${p} =====\n` + rows.map(r => r.items.sort((u, v) => u.x - v.x).map(i => i.s).join(' ').replace(/\s+/g, ' ')).join('\n') + '\n';
    letters += rows.length;
  }
}
await doc.destroy();
fs.writeFileSync(path.join(BOOK, CH + '.txt'), s);
console.log(`${CH}: ${s.length} characters of text`);
if (!letters) console.log('No text found: this PDF is a scan. Run OCR on it first.');
