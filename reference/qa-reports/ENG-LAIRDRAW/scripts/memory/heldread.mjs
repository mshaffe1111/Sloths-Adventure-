import fs from 'node:fs';
const each = JSON.parse(fs.readFileSync(process.argv[2])); const top = Number(process.argv[3] || 30);
const at = process.argv[4] ? Number(process.argv[4]) - 1 : each.reduce((b, q, i) => (q.mb > each[b].mb ? i : b), 0);
const { x, mb, list } = each[at]; const place = at + 1, urls = new Set(); let twice = 0;
for (const q of list) if (q.name !== 'baked') { if (urls.has(q.name)) twice += q.mb; urls.add(q.name); }
const by = new Map(); for (const q of list) { const k = q.name === 'baked' ? 'BAKED ' + q.site : q.name; const v = by.get(k) || { mb: 0, n: 0, old: 0, never: 0 }; v.mb += q.mb; v.n++; if (q.last < 0) v.never += q.mb; else if (q.last < place) v.old += q.mb; by.set(k, v); }
const S = (f) => list.filter(f).reduce((a, q) => a + q.mb, 0).toFixed(1);
console.log(`place ${place} x ${x}: held ${mb} (same file twice ${twice.toFixed(1)}); sheets ${S((q) => q.name !== 'baked')}, baked ${S((q) => q.name === 'baked')}; NOT drawn at this place: sheets ${S((q) => q.name !== 'baked' && q.last < place)}, baked ${S((q) => q.name === 'baked' && q.last < place)}`);
for (const [k, v] of [...by].sort((a, b) => b[1].mb - a[1].mb).slice(0, top)) console.log(`${v.mb.toFixed(1).padStart(7)} MB  n ${String(v.n).padStart(3)}  not here ${v.old.toFixed(1).padStart(6)}  never drawn ${v.never.toFixed(1).padStart(6)}  ${k}`);
