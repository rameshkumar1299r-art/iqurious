/* Brand fonts, served from ./fonts so renders never depend on the network.
   Geist for words, Instrument Serif for mathematics (as on iqurious.in), Noto Serif Display for
   the Greek letters Instrument Serif lacks (π, θ), Geist Mono for small numbers. */
export const F = { sans: 'Geist', serif: 'Instrument Serif', greek: 'Noto Serif Display', mono: 'Geist Mono' };

const LIST = [
  ['Geist', 'Geist-latin.woff2', { weight: '100 900' }],
  ['Geist Mono', 'GeistMono-latin.woff2', { weight: '100 900' }],
  ['Instrument Serif', 'InstrumentSerif-latin.woff2', { style: 'normal', weight: '400' }],
  ['Instrument Serif', 'InstrumentSerif-Italic-latin.woff2', { style: 'italic', weight: '400' }],
  ['Noto Serif Display', 'NotoSerifDisplay-greek.woff2', { style: 'normal', weight: '400' }],
  ['Noto Serif Display', 'NotoSerifDisplay-Italic-greek.woff2', { style: 'italic', weight: '400' }],
];

export async function loadFonts(base = './fonts/') {
  await Promise.all(LIST.map(async ([fam, file, desc]) => {
    const ff = new FontFace(fam, `url(${base}${file})`, desc);
    await ff.load(); document.fonts.add(ff);
  }));
  // warm the glyph caches so the first frame lays out with real metrics
  const c = new OffscreenCanvas(64, 64).getContext('2d');
  for (const f of ['400 40px Geist', '600 40px Geist', '400 40px "Instrument Serif"', 'italic 400 40px "Instrument Serif"', '400 40px "Noto Serif Display"', 'italic 400 40px "Noto Serif Display"', '500 40px "Geist Mono"']) { c.font = f; c.fillText('Aπθ1', 0, 40); }
}
