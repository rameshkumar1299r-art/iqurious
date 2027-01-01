// What a writer needs to know about one section, with your PDF's text if there is one.   node tools/sectext.mjs --ch mybook-ch1 1.2
import fs from 'node:fs';
import path from 'node:path';
import { CH, BOOK, srcURL } from './paths.mjs';
const sec = process.argv[2], { SECTIONS } = await import(srcURL('topics.js')), S = SECTIONS[sec];
if (!S) { console.error(`usage: node tools/sectext.mjs --ch ${CH} <section>   sections: ${Object.keys(SECTIONS).join(', ')}`); process.exit(1); }
console.log(`Section ${sec} "${S.title}", folder ${CH}. Chapter sections: ${Object.entries(SECTIONS).map(([k, x]) => `${k} ${x.title}`).join('; ')}.`);
const f = path.join(BOOK, CH + '.txt');
if (!fs.existsSync(f)) console.log('No PDF for this book: plan the section from your own knowledge of the subject.');
else { const t = fs.readFileSync(f, 'utf8'), a = t.indexOf(`########## ${sec} `), b = t.indexOf('\n##########', t.indexOf('\n', a)); if (a >= 0) console.log('Read for facts and order only. Never copy its sentences, examples or figures.\n\n' + t.slice(a, b < 0 ? undefined : b)); }
