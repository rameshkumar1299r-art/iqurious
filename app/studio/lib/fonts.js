/* Brand fonts, served from ./fonts so renders never depend on the network.
   Geist for words, Instrument Serif for mathematics (as on iqurious.in), Noto Serif Display for
   the Greek letters Instrument Serif lacks (π, θ), Geist Mono for small numbers.
   STIX Two (SIL Open Font License, fonts/STIX2-OFL.txt) sets the typeset book page, words and maths alike. */
export const F = { sans: 'Geist', serif: 'Instrument Serif', greek: 'Noto Serif Display', mono: 'Geist Mono' };
/* the textbook face; the same italic file again as 'STIX Greek', enlarged because the maths typesetter draws Greek at .86 */
export const BOOK = { sans: '"STIX Digits", "STIX Book"', serif: 'STIX Book', greek: 'STIX Greek', mono: 'Geist Mono', ready: 0 };

const LIST = [
  ['Geist', 'Geist-latin.woff2', { weight: '100 900' }],
  ['Geist Mono', 'GeistMono-latin.woff2', { weight: '100 900' }],
  ['Instrument Serif', 'InstrumentSerif-latin.woff2', { style: 'normal', weight: '400' }],
  ['Instrument Serif', 'InstrumentSerif-Italic-latin.woff2', { style: 'italic', weight: '400' }],
  ['Noto Serif Display', 'NotoSerifDisplay-greek.woff2', { style: 'normal', weight: '400' }],
  ['Noto Serif Display', 'NotoSerifDisplay-Italic-greek.woff2', { style: 'italic', weight: '400' }],
];
const PAGES = [
  ['STIX Book', 'STIX2Text-Regular.woff2', { style: 'normal', weight: '400' }],
  ['STIX Book', 'STIX2Text-Italic.woff2', { style: 'italic', weight: '400' }],
  ['STIX Book', 'STIX2Text-Bold.woff2', { style: 'normal', weight: '700' }],
  ['STIX Digits', 'STIX2Text-Regular.woff2', { style: 'normal', weight: '400', sizeAdjust: '116.28%', unicodeRange: 'U+2C,U+2E,U+30-39' }],   // the maths typesetter sets figures a little small for the lecture face; here they stand as tall as in the text
  ['STIX Greek', 'STIX2Text-Regular.woff2', { style: 'normal', weight: '400', sizeAdjust: '116.28%' }],
  ['STIX Greek', 'STIX2Text-Italic.woff2', { style: 'italic', weight: '400', sizeAdjust: '116.28%' }],
];
const load = (L, base) => Promise.all(L.map(async ([fam, file, desc]) => { const ff = new FontFace(fam, `url(${base}${file})`, desc); await ff.load(); document.fonts.add(ff); }));
const warm = L => { const c = new OffscreenCanvas(64, 64).getContext('2d'); for (const f of L) { c.font = f; c.fillText('Aπθ1', 0, 40); } };
let book = null;
/* the page face: asked for once, and a page typeset before it arrives is set again (BOOK.ready goes up) */
export const bookFonts = (base = './fonts/') => book || (book = load(PAGES, base).then(() => { warm(['400 40px "STIX Book"', 'italic 400 40px "STIX Book"', '700 40px "STIX Book"', '400 40px "STIX Greek"', 'italic 400 40px "STIX Greek"', '400 40px "STIX Digits"']); BOOK.ready++; }).catch(e => { console.warn('page fonts', e); }));

export async function loadFonts(base = './fonts/') {
  const later = bookFonts(base);
  await load(LIST, base);
  // warm the glyph caches so the first frame lays out with real metrics
  warm(['400 40px Geist', '600 40px Geist', '400 40px "Instrument Serif"', 'italic 400 40px "Instrument Serif"', '400 40px "Noto Serif Display"', 'italic 400 40px "Noto Serif Display"', '500 40px "Geist Mono"']);
  await Promise.race([later, new Promise(r => setTimeout(r, 1500))]);
}
