/* The reader's own Google Drive as the place where books and lectures are kept. Everything the app makes stands in one folder, "iQurious Books", and the app never touches any other file. A file cannot be changed there, only made anew, so a new version goes up first and the old one is binned after. */
const NAME = 'iQurious Books', FOLDER = 'application/vnd.google-apps.folder', BIG = 3e6, SMALL = 7e5, NO = /^(not_in_manifest|blocked_by_policy|approval_required|consent_required|not_granted|capability_disabled|capability_removed|server_not_connected|needs_reauth|selection_required|held_export)$/;
export const unpack = r => { if (r && r.structuredContent) return r.structuredContent; if (r && r.payload) return r.payload; const c = r && r.content; const t = Array.isArray(c) ? (c.find(q => q.type === 'text') || {}).text : typeof r === 'string' ? r : null; if (t) try { return JSON.parse(t); } catch { return t; } return r || {}; };
const b64 = blob => new Promise((yes, no) => { const f = new FileReader(); f.onload = () => yes(f.result.slice(f.result.indexOf(',') + 1)); f.onerror = () => no(f.error); f.readAsDataURL(blob); });
export const bytes = r => { const p = unpack(r), b = typeof p === 'string' ? p : p.content || p.data || p.blob || (p.resource && p.resource.blob); if (typeof b !== 'string') throw new Error('empty'); const s = atob(b.replace(/\s/g, '')), o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return o; };
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
export const drive = {
  m: null, off: '', offAt: 0, piece: 0, now: null, tell() {},
  async start(m) { this.m = m; if (!m) return; try { this.files = !!(await m.listTools()).fileArgs; } catch { this.files = false; } },
  // a refusal is not for ever: a minute later it is tried again
  get on() { if (this.off && Date.now() - this.offAt > 60000) this.off = ''; return !!this.m && !this.off; },
  again() { this.off = ''; this.root = null; this.tell(); },
  // a slow or busy moment is waited out: five tries, longer apart each time
  async sure_(f) { for (let k = 0; ; k++) try { return await f(); } catch (e) { if (NO.test(e.code) || k >= 4) throw e; await new Promise(r => setTimeout(r, 1500 * 2 ** k + Math.random() * 600)); } },
  async call(tool, args) { try { return await this.m.callTool('Google Drive', tool, args); } catch (e) { if (NO.test(e.code)) { this.off = e.code; this.offAt = Date.now(); this.root = null; this.tell(); } throw e; } },
  // the app's folder: found by its name, made the first time
  folder() { return this.root ||= (async () => { const F = unpack(await this.call('search_files', { query: `title = '${NAME}' and mimeType = '${FOLDER}' and owner = 'me'`, excludeContentSnippets: true, pageSize: 5 })).files || []; const id = F.length ? F[0].id : unpack(await this.call('create_file', { title: NAME, contentMimeType: FOLDER })).id; if (!id) throw new Error('Drive made no folder.'); return id; })().catch(e => { this.root = null; throw e; }); },
  async one(parentId, title, blob, file) { const r = unpack(await this.call('create_file', { title, parentId, contentMimeType: 'application/octet-stream', disableConversionToGoogleType: true, base64Content: file ? { $file: { data: blob, name: 'piece.bin', type: 'application/octet-stream' } } : await b64(blob) })); if (!r.id) throw new Error('Drive kept nothing.'); return r.id; },
  // a file in pieces; the first large piece ever sent is read back, and if that fails everything goes in small ones
  async put(name, blob, have, step) {
    const at = await this.folder(), L = have && have.of === blob.size ? [...have.L] : []; let size = L.length ? have.size : 0;
    if (!size) { if (!this.piece) this.piece = this.files ? BIG : SMALL; if (this.piece === BIG && !this.sure && blob.size > SMALL) { let id; const p = blob.slice(0, BIG); try { id = await this.one(at, `${name} 1`, p, true); if (!same(await this.get(id), new Uint8Array(await p.arrayBuffer()))) throw new Error('changed'); this.sure = true; L.push(id); } catch (e) { if (this.off) throw e; if (id) this.bin(id); this.piece = SMALL; } } size = blob.size > SMALL ? this.piece : SMALL; if (L.length && step) await step({ of: blob.size, size, L: [...L] }); }
    const n = Math.max(1, Math.ceil(blob.size / size)); for (let i = L.length; i < n; i++) { this.now = { name, i, n }; this.tell(); try { L.push(await this.sure_(() => this.one(at, n > 1 ? `${name} ${i + 1}` : name, blob.slice(i * size, (i + 1) * size), size > SMALL))); } finally { this.now = null; this.tell(); } if (step) await step({ of: blob.size, size, L: [...L] }); } return L.join(',');
  },
  async get(id) { return bytes(await this.call('download_file_content', { fileId: id })); },
  async read(ids, type) { const L = []; for (const id of ids.split(',')) L.push(await this.sure_(() => this.get(id))); return new Blob(L, { type }); },
  bin(ids) { if (this.on) for (const id of String(ids || '').split(',')) if (id) this.call('trash_file', { fileId: id }).catch(() => {}); },
};
