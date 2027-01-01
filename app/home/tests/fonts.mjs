// node tests/fonts.mjs book.pdf pages  what each font knows about its own letters
import { openPdf } from '../core/pdf.mjs'; const [,, f, a] = process.argv, d = await openPdf(f), seen = {};
for (const n of a.split(',')) { const p = await d.getPage(+n); await p.getOperatorList(); const t = await p.getTextContent(); for (const g of new Set(t.items.map(i => i.fontName))) { let F; try { F = p.commonObjs.get(g); } catch { continue; } if (seen[F.name]) continue; seen[F.name] = 1; const D = Object.entries(F.differences || {}).filter(x => x[1]); console.log(F.name, F.type, 'names', JSON.stringify(D.slice(0, 16)), 'keys', Object.keys(F).join(',').slice(0, 300)); } }
process.exit(0);
