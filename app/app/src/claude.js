/* What Claude gives the app when it runs inside Claude: answers, voice, saving, sync, Drive. Elsewhere each is simply absent. */
const C = window.claude; export const inside = !!C;
export const use = n => C ? C.use(n).catch(() => null) : Promise.resolve(null);
export const ai = { sample: null, ready: null, limits: {} };
const nice = e => ({ rate_limited: 'Claude is busy for a moment. Try again shortly.', cancelled: 'Stopped.', refused: 'Claude would rather not answer that one.', not_granted: 'Claude is turned off for this app. You can turn it on in the app’s Permissions menu.', upstream_error: 'Claude could not be reached. Check the connection.' })[e && e.code] || (navigator.onLine === false ? 'There is no internet, so Claude cannot answer.' : (e && e.message) || 'Claude did not answer.');
ai.ready = use('sample').then(async s => { ai.sample = s; if (s) try { ai.limits = await s.limits() || {}; } catch { /* the usual ones */ } return s; });
/* ask(prompt, { hand(text so far), signal, tier, images }) → the whole answer */
export async function ask(input, o = {}) {
  if (!ai.sample) await Promise.race([ai.ready, new Promise(r => setTimeout(r, 4000))]);
  if (!ai.sample) throw new Error(inside ? 'Claude is not available in this view.' : 'Open the app inside Claude to use this.');
  let all = ''; try { const r = await ai.sample(input, { ...(o.hand ? { onText: ({ text }) => { all = text; o.hand(text); } } : {}), signal: o.signal, ...(o.tier ? { modelTier: o.tier } : {}), ...(o.images && o.images.length ? { images: o.images } : {}) }); return r.text; } catch (e) { const x = new Error(nice(e)); x.code = e && e.code; throw x; }
}
export async function saveFile(filename, data) {
  const d = await use('downloads'); if (d) { try { await d.save({ filename, data }); return true; } catch (e) { if (e.code === 'declined') return false; throw new Error(e.code === 'host_unavailable' ? 'This Claude app cannot save files yet. Open the app in a browser to save.' : 'The file could not be saved.'); } }
  if (inside) throw new Error('Saving is not available in this view.'); const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])), a = document.createElement('a'); a.href = u; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); return true;
}
