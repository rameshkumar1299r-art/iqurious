/* one helper thread: opens the same book and gets the lines of the pages it is handed */
import { workerData as W, parentPort as P } from 'node:worker_threads'; import { openPdf } from './pdf.mjs'; import { onePage } from './extract.mjs';
const doc = await openPdf(W.pdf); P.on('message', async L => { if (!L) process.exit(0); const out = []; for (const i of L) out.push([i, ...await onePage(doc, i)]); P.postMessage(out); }); P.postMessage([]);
