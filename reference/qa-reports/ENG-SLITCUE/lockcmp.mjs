// lockall.ts --check's own comparison, on two --out files (base, head): every build's parts, a key missing on one side counted too.
//   node lockcmp.mjs <base.json> <head.json>
import fs from 'node:fs';
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const stages = new Set([...Object.keys(a), ...Object.keys(b)].map((k) => k.split(' ')[0]));
const byStage = {};
for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
  const w = a[k] ?? {}, n = b[k] ?? {};
  const diff = [...new Set([...Object.keys(w), ...Object.keys(n)])].filter((p) => w[p] !== n[p]);
  if (!a[k] || !b[k]) diff.push('missing');
  for (const p of diff) (byStage[k.split(' ')[0]] ??= new Set()).add(p);
}
console.log(`lock: ${stages.size - Object.keys(byStage).length}/${stages.size} stages unchanged (${Object.keys(a).length} builds base, ${Object.keys(b).length} head)`);
for (const [s, ps] of Object.entries(byStage)) console.log(`  ${s}: ${[...ps].join(', ')}`);
process.exit(Object.keys(byStage).length ? 1 : 0);
