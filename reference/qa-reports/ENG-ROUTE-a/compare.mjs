// before/after of quick.mts logs: node compare.mjs <baseGlob prefix> <fixGlob prefix>   (files <prefix>-w1.txt ... -w4.txt)
import { readFileSync, existsSync } from 'node:fs';
const [, , B, F, ...names] = process.argv;
const load = (p) => { const m = new Map(); for (const n of names) { const f = `${p}-${n}.txt`; if (!existsSync(f)) continue; for (const l of readFileSync(f, 'utf8').split('\n')) if (l.startsWith('{')) { const j = JSON.parse(l); m.set(`${j.id}|${j.v}|${j.easy}`, j); } } return m; };
const b = load(B), f = load(F);
const by = new Map();
for (const [k, x] of b) { const y = f.get(k); if (!y) continue; const s = by.get(x.id) ?? { n: 0, same: 0, bq: [], fq: [], maxd: 0, rows: [] }; s.n++; if (x.geo === y.geo) s.same++; if (x.threw || y.threw) { s.threw = (s.threw ?? 0) + 1; by.set(x.id, s); continue; } s.bq.push(x.quick); s.fq.push(y.quick); const d = y.quick - x.quick; if (Math.abs(d) > Math.abs(s.maxd)) s.maxd = d; s.rows.push({ v: x.v, b: x.quick, f: y.quick, d, bt: x.traced, ft: y.traced, bp: x.presumed, fp: y.presumed, floor: y.floor }); by.set(x.id, s); }
const med = (a) => { const s = [...a].sort((p, q) => p - q); return s.length ? s[s.length >> 1] : NaN; };
console.log('stage | rolls | same route | quick before (min / median) | quick after (min / median) | largest move | under floor before -> after | traced after');
let moved = 0, all = 0;
for (const [id, s] of by) {
  all++;
  const under = (k) => s.rows.filter((r) => r[k] < r.floor).length;
  if (Math.abs(s.maxd) > 1) moved++;
  console.log(`${id} | ${s.n} | ${s.same}/${s.n} | ${Math.min(...s.bq).toFixed(1)} / ${med(s.bq).toFixed(1)} | ${Math.min(...s.fq).toFixed(1)} / ${med(s.fq).toFixed(1)} | ${s.maxd >= 0 ? '+' : ''}${s.maxd.toFixed(2)} s | ${under('b')} -> ${under('f')} | ${[...new Set(s.rows.map((r) => r.ft + (r.fp ? `(${r.fp} presumed)` : '')))].join(', ')}${s.threw ? ` | threw ${s.threw}` : ''}`);
}
console.log(`COUNTS: stages ${all}, moved by more than 1 s on some roll: ${moved}`);
