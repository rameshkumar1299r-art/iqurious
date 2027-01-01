/* Pictures a block needs (book pages, dot portraits), loaded once before the first frame.
   A block lists them in `images`; drawing never waits, so every frame comes out the same. */
const IMG = new Map();

export async function loadImages(base, urls) {
  await Promise.all(urls.filter(u => !IMG.has(u)).map(async u => {
    const r = await fetch(base + u);
    if (!r.ok) { console.error('image missing: ' + u); return; }
    IMG.set(u, await createImageBitmap(await r.blob()));
  }));
}
export const image = u => IMG.get(u);
export const pageFile = n => `book/pages/p${String(n).padStart(4, '0')}.jpg`;
