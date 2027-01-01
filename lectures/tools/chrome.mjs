// Start a private server and a Chrome page on render.html (shared by render.mjs and still.mjs).
import { req, CHROME, CH } from './paths.mjs';
import { start } from './serve.mjs';

export async function openRenderer(o = {}) {
  const port = o.port || 4600 + Math.floor(Math.random() * 300);
  const server = await start(port, { watch: false });
  const puppeteer = req('puppeteer-core');
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new',
    args: ['--no-first-run', '--no-default-browser-check', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--force-color-profile=srgb'],
    defaultViewport: { width: 1000, height: 600 },
    protocolTimeout: 0,
  });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', m => { const t = m.text(); if (m.type() === 'error' || m.type() === 'warning') errors.push(t); if (o.log) console.log('page:', t); });
  page.on('pageerror', e => errors.push(String(e)));
  // a crashed page never answers; stop instead of waiting forever (render.mjs can simply be run again)
  page.on('error', e => { console.log('page crashed:', String(e)); process.exit(3); });
  await page.goto(`http://127.0.0.1:${port}/render.html?ch=${CH}${o.query ? '&' + o.query : ''}`, { waitUntil: 'load' });
  await page.waitForFunction('window.ready === true', { timeout: 120000 });
  // send big saves in 64 MB parts: a single fetch over ~200 MB is received in full but never answered
  await page.evaluate(() => {
    const f0 = window.fetch, CH = 64e6;
    window.fetch = async (url, o) => {
      if (typeof url !== 'string' || !url.startsWith('/__save') || !(o && o.body && o.body.byteLength > CH)) return f0(url, o);
      const b = o.body;
      for (let k = 0, off = 0; off < b.byteLength; k++, off += CH) {
        const r = await f0(`${url}&part=${k}${off + CH >= b.byteLength ? '&last=1' : ''}`, { method: 'POST', body: b.slice(off, off + CH) });
        if (!r.ok) return r;
      }
      return new Response('ok');
    };
  });
  const close = async () => { await browser.close(); server.close(); };
  return { page, browser, close, errors, port };
}
