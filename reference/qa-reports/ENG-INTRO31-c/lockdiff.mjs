// Compare two lockall --out files: every stage whose builds move, and which fields moved (stage -> field -> count of moved builds).
import { readFileSync } from 'node:fs';
const [base, fix] = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8')));
const by = new Map();
for (const k of new Set([...Object.keys(base), ...Object.keys(fix)])) {
  const a = base[k], b = fix[k], st = k.split(' ')[0];
  if (!a || !b) { by.set(st, { ...(by.get(st) ?? {}), MISSING: ((by.get(st) ?? {}).MISSING ?? 0) + 1 }); continue; }
  for (const f of new Set([...Object.keys(a), ...Object.keys(b)])) if (JSON.stringify(a[f]) !== JSON.stringify(b[f])) {
    const m = by.get(st) ?? {}; m[f] = (m[f] ?? 0) + 1; by.set(st, m);
    const r = by.get(st + ' rolls') ?? new Set(); r.add(k.split(' ').slice(1).join(' ')); by.set(st + ' rolls', r);
  }
}
console.log(`builds: base ${Object.keys(base).length}, fix ${Object.keys(fix).length}`);
for (const [st, m] of by) if (!st.endsWith(' rolls')) console.log(`${st}: ${Object.entries(m).map(([f, n]) => `${f} ${n}`).join(', ')} | moved builds: ${[...(by.get(st + ' rolls') ?? [])].join('; ')}`);
console.log(`stages moved: ${[...by.keys()].filter((k) => !k.endsWith(' rolls')).length}`);
