import fs from 'node:fs';
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')) as Record<string, Record<string, string>>);
const n = { identical: 0, nowBuilds: 0, threwBoth: 0, nowThrows: 0, changed: 0, missing: 0 };
const by: Record<string, string[]> = {};
const stages = new Set<string>();
for (const k of Object.keys(a)) {
  stages.add(k.split(' ')[0]);
  const x = a[k], y = b[k];
  if (!y) { n.missing++; (by[k.split(' ')[0]] ??= []).push(`${k}: missing in candidate`); continue; }
  const ex = 'error' in x, ey = 'error' in y;
  if (ex && ey) { n.threwBoth++; if (x.error !== y.error) (by[k.split(' ')[0]] ??= []).push(`${k}: threw on both, error text differs`); continue; }
  if (ex && !ey) { n.nowBuilds++; (by[k.split(' ')[0]] ??= []).push(`${k}: threw on base (${x.error.slice(0, 70)}), builds now`); continue; }
  if (!ex && ey) { n.nowThrows++; (by[k.split(' ')[0]] ??= []).push(`${k}: built on base, THROWS now (${y.error.slice(0, 70)})`); continue; }
  const diff = [...new Set([...Object.keys(x), ...Object.keys(y)])].filter((p) => x[p] !== y[p]);
  if (diff.length) { n.changed++; (by[k.split(' ')[0]] ??= []).push(`${k}: CHANGED ${diff.join(',')}`); } else n.identical++;
}
console.log(`lockdiff: ${Object.keys(a).length} builds of ${stages.size} stages: identical ${n.identical}, threw-on-base-builds-now ${n.nowBuilds}, threw-on-both ${n.threwBoth}, built-on-base-throws-now ${n.nowThrows}, CHANGED ${n.changed}, missing ${n.missing}`);
for (const [s, l] of Object.entries(by)) for (const line of l) console.log('  ' + line);
