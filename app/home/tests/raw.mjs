// node tests/raw.mjs book.pdf page [filter]  what the file really says, font by font
import { openPdf } from '../core/pdf.mjs'; const [,, f, a, q] = process.argv; const d = await openPdf(f); const U = {};
for (const n of a.split(',')) { const p = await d.getPage(+n); await p.getOperatorList(); const t = await p.getTextContent(); for (const i of t.items) { let nm = ''; try { const F = p.commonObjs.get(i.fontName); nm = F.name + ' ' + (F.toUnicode ? 'U' : ''); } catch {} (U[nm] ??= []).push(q ? i.str + '@' + Math.round(i.transform[4]) + '+' + Math.round(i.width) : i.str); } }
for (const k in U) console.log(k, U[k].length, JSON.stringify(U[k].slice(0, q ? 60 : 22)).replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16)).slice(0, 600)); process.exit(0);
