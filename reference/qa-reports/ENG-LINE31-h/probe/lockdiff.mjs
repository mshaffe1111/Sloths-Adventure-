// compare two lockall --out files: the stages (and parts) whose hashes differ, lockall's own count line
import fs from 'node:fs';
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const by = {};
for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
  const s = k.split(' ')[0];
  const A = a[k] ?? {}, B = b[k] ?? {};
  for (const p of new Set([...Object.keys(A), ...Object.keys(B)])) if (A[p] !== B[p]) ((by[s] ??= {})[p] ??= []).push(k.split(' ').slice(1).join(' '));
}
const stages = new Set(Object.keys(a).map((k) => k.split(' ')[0]));
console.log(`lock (fix vs base): ${stages.size - Object.keys(by).length}/${stages.size} stages unchanged`);
for (const [s, ps] of Object.entries(by)) console.log(`  ${s}: ${Object.entries(ps).map(([p, r]) => `${p} (${r.length} rolls: ${r.slice(0, 6).join(', ')}${r.length > 6 ? ', ...' : ''})`).join('; ')}`);
