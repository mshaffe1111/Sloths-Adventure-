// Compare two lockall.ts records (tools/engine/lockall.ts --out): every build and part that moved, then a COUNTS line.
//   node tools/engine/lockdiff.mjs <base.json> <head.json>
import fs from 'node:fs';
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const moved = [], stages = new Set(), parts = new Set();
for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
  const x = a[k] ?? {}, y = b[k] ?? {};
  const diff = [...new Set([...Object.keys(x), ...Object.keys(y)])].filter((p) => x[p] !== y[p]);
  if (diff.length) { moved.push(`${k} ${JSON.stringify(diff)}`); stages.add(k.split(' ')[0]); diff.forEach((p) => parts.add(p)); }
}
for (const m of moved) console.log(m);
const all = new Set([...Object.keys(a), ...Object.keys(b)].map((k) => k.split(' ')[0]));
console.log(`COUNTS builds ${Object.keys(a).length} (head ${Object.keys(b).length}) stages ${all.size} unchanged ${all.size - stages.size}/${all.size} moved ${moved.length} stages moved ${JSON.stringify([...stages])} parts ${JSON.stringify([...parts])}`);
