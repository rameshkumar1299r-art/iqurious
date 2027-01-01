/* pdf.js, the same copy the page uses */
import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath, pathToFileURL } from 'node:url';
const V = path.join(path.dirname(fileURLToPath(import.meta.url)), '../vendor/pdfjs'); let L = null;
export async function pdfjs() { if (!L) { const w = console.warn, g = console.log; console.warn = console.log = () => {}; L = await import(pathToFileURL(path.join(V, 'pdf.min.mjs')).href); console.warn = w; console.log = g; L.GlobalWorkerOptions.workerSrc = pathToFileURL(path.join(V, 'pdf.worker.min.mjs')).href; } return L; }
export async function openPdf(file) { const l = await pdfjs(); return l.getDocument({ data: new Uint8Array(fs.readFileSync(file)), cMapUrl: path.join(V, 'cmaps') + '/', cMapPacked: true, standardFontDataUrl: path.join(V, 'standard_fonts') + '/', verbosity: 0, fontExtraProperties: true, isEvalSupported: false, useSystemFonts: false, disableFontFace: true }).promise; }
