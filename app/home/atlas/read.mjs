/* Reads one Atlas map. Used by the server, the page and the checker. */
export function readField(src, id = '') {
  const f = { id, name: '', group: '', about: '', near: [], stages: [], nodes: [], errors: [] }; let st = null, n = null; const list = s => s.split(',').map(z => z.trim()).filter(Boolean);
  String(src).split(/\r?\n/).forEach((raw, i) => {
    const l = raw.trim(); if (!l) return; let m; const err = s => f.errors.push(`line ${i + 1}: ${s}`);
    if ((m = /^##\s*(.+)$/.exec(l))) { const [t, q] = m[1].split('|').map(z => z.trim()); st = { title: t, note: q || '' }; f.stages.push(st); n = null; }
    else if ((m = /^@\s*(.+)$/.exec(l))) { const p = m[1].split('|').map(z => z.trim()); if (!st) err('a subject before any stage'); n = { id: p[0], title: p[1] || p[0], after: p[2] || '', stage: f.stages.length - 1, needs: [], topics: [], hours: 0, books: [] }; if (!/^[a-z0-9-]+$/.test(n.id)) err(`id "${n.id}" must be lower case letters, digits, dashes`); if (f.nodes.some(z => z.id === n.id)) err(`id ${n.id} used twice`); f.nodes.push(n); }
    else if ((m = /^\*\s*(.+)$/.exec(l))) { if (!n) return err('a book outside a subject'); const p = m[1].split('|').map(z => z.trim()); n.books.push({ title: p[0], by: p[1] || '', ed: p[2] || '', role: (p[3] || '').toLowerCase(), course: p[4] || '', link: p[5] || '' }); }
    else if ((m = /^([a-z]+):\s*(.*)$/.exec(l))) { const [, k, v] = m; if (n && k === 'needs') n.needs = list(v); else if (n && k === 'topics') n.topics = v.split(';').map(z => z.trim()).filter(Boolean); else if (n && k === 'hours') n.hours = parseFloat(v) || 0; else if (k === 'field') f.id = v; else if (k === 'near') f.near = list(v); else if (['name', 'group', 'about'].includes(k)) f[k] = v; else err('unknown line ' + k); }
    else err('cannot read: ' + l.slice(0, 50));
  });
  return f;
}
