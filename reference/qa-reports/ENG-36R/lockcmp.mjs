// the lock's own --check comparison (tools/engine/lockall.ts), over two records: base and head
import fs from 'node:fs';
const [a, b] = process.argv.slice(2);
const was = JSON.parse(fs.readFileSync(a, 'utf8')), out = JSON.parse(fs.readFileSync(b, 'utf8'));
const byStage = {};
for (const [k, parts] of Object.entries(out)) {
  const w = was[k]; if (!w) { (byStage[k.split(' ')[0]] ??= new Set()).add('(no base build)'); continue; }
  for (const p of new Set([...Object.keys(parts), ...Object.keys(w)])) if (parts[p] !== w[p]) (byStage[k.split(' ')[0]] ??= new Set()).add(p);
}
for (const k of Object.keys(was)) if (!out[k]) (byStage[k.split(' ')[0]] ??= new Set()).add('(no head build)');
const stages = new Set(Object.keys(out).map((k) => k.split(' ')[0]));
console.log(`lock: ${Object.keys(out).length} head builds, ${Object.keys(was).length} base builds; ${stages.size - Object.keys(byStage).length}/${stages.size} stages unchanged`);
for (const [s, ps] of Object.entries(byStage)) console.log(`  ${s}: ${[...ps].join(', ')}`);
