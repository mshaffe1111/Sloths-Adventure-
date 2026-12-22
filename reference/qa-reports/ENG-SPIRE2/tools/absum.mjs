// ENG-SPIRE2 job 1: the base/head spireprof runs summed per stage and shape: each run's work p95, max and frames over 50 ms (from the
// rows: update + render), the median p95 and the head/base ratio. node absum.mjs <dir of <which>-<shape>-<side>-<rep>/ folders>
import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2];
const runs = {};
for (const d of fs.readdirSync(dir)) {
  const m = /^(.+)-(\d+x\d+)-(base|head)-(\d+)$/.exec(d); if (!m) continue;
  const f = fs.readdirSync(path.join(dir, d)).find((x) => x.endsWith('.json')); if (!f) continue;
  const { rows } = JSON.parse(fs.readFileSync(path.join(dir, d, f), 'utf8'));
  const w = rows.map((r) => r[1] + r[2]).sort((a, b) => a - b);
  const q = (p) => w[Math.min(w.length - 1, Math.floor(p * w.length))];
  ((runs[`${m[1]} ${m[2]}`] ??= { base: [], head: [] })[m[3]])[+m[4] - 1] = { p50: q(0.5), p95: q(0.95), max: w[w.length - 1], over50: w.filter((x) => x > 50).length, frames: w.length };
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
for (const [k, r] of Object.entries(runs)) {
  const line = (side) => r[side].map((x) => x ? `${x.p95.toFixed(1)}/${x.max.toFixed(1)}/${x.over50}` : '-').join('  ');
  const mb = med(r.base.filter(Boolean).map((x) => x.p95)), mh = med(r.head.filter(Boolean).map((x) => x.p95));
  const ob = r.base.filter(Boolean).reduce((s, x) => s + x.over50, 0), oh = r.head.filter(Boolean).reduce((s, x) => s + x.over50, 0);
  const xb = Math.max(...r.base.filter(Boolean).map((x) => x.max)), xh = Math.max(...r.head.filter(Boolean).map((x) => x.max));
  console.log(`${k}: work p95/max/frames-over-50 per rep\n  base ${line('base')}\n  head ${line('head')}\n  median p95 base ${mb.toFixed(1)} head ${mh.toFixed(1)} = ${(mh / mb).toFixed(3)}x; worst frame base ${xb.toFixed(1)} head ${xh.toFixed(1)}; frames over 50 ms base ${ob} head ${oh}`);
}
