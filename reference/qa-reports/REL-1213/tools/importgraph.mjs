// REL-1213: the files an entry loads, following every relative static import / export-from / dynamic import() (and new URL(...)
// is not an import). usage: node importgraph.mjs <root> <target,target,...> <entry> [entry...]  prints, per entry, the targets reached and a path.
import fs from 'node:fs'; import path from 'node:path';
const [root, targets, ...entries] = process.argv.slice(2); const T = targets.split(',');
const EXT = ['', '.ts', '.tsx', '.mts', '.mjs', '.js', '/index.ts', '/index.tsx'];
const res = (from, spec) => { if (!spec.startsWith('.')) return null; const b = path.resolve(path.dirname(from), spec); for (const e of EXT) { const p = b + e; if (fs.existsSync(p) && fs.statSync(p).isFile()) return p; } return null; };
const RE = /(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]/g;
for (const entry of entries) {
  const start = path.resolve(root, entry); const prev = new Map([[start, null]]); const q = [start];
  while (q.length) { const f = q.shift(); let src; try { src = fs.readFileSync(f, 'utf8'); } catch { continue; }
    for (const m of src.matchAll(RE)) { const r = res(f, m[1] ?? m[2] ?? m[3]); if (r && !prev.has(r)) { prev.set(r, f); q.push(r); } } }
  const hit = T.filter((t) => prev.has(path.resolve(root, t)));
  console.log(`${entry}: ${prev.size} files loaded; reaches ${hit.length ? hit.join(', ') : 'NONE of the targets'}`);
  for (const t of hit) { const chain = []; let c = path.resolve(root, t); while (c) { chain.unshift(path.relative(root, c)); c = prev.get(c); } console.log(`   ${chain.join(' -> ')}`); }
}
