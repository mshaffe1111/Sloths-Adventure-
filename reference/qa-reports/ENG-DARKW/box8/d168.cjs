// D168 set: tests that are, or transitively import, a file changed on either side since the merge base.
// usage: node d168.cjs <repoDir> <changedListFile>
const fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2]);
const changed = new Set(fs.readFileSync(process.argv[3], 'utf8').split('\n').filter(Boolean));
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
    const r = path.posix.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules' && !e.name.startsWith('.')) walk(r); }
    else if (/\.(ts|tsx|mts|mjs|js|cjs)$/.test(e.name)) files.push(r);
  }
})('src'); (function walk(d) {
  for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
    const r = path.posix.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules' && !e.name.startsWith('.')) walk(r); }
    else if (/\.(ts|tsx|mts|mjs|js|cjs)$/.test(e.name)) files.push(r);
  }
})('tools');
const fileSet = new Set(files);
const re = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)/g;
function resolve(from, spec) {
  if (!spec.startsWith('.')) return null;
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(from), spec));
  const cands = [base, base + '.ts', base + '.tsx', base + '.mjs', base + '.js', base.replace(/\.js$/, '.ts'), base + '/index.ts'];
  for (const c of cands) if (fileSet.has(c)) return c;
  return null;
}
const deps = new Map();
for (const f of files) {
  const src = fs.readFileSync(path.join(root, f), 'utf8');
  const out = new Set(); let m; re.lastIndex = 0;
  while ((m = re.exec(src))) { const r = resolve(f, m[1] || m[2] || m[3] || m[4]); if (r) out.add(r); }
  deps.set(f, out);
}
const memo = new Map();
function hits(f, stack = new Set()) {
  if (memo.has(f)) return memo.get(f);
  if (changed.has(f)) { memo.set(f, true); return true; }
  if (stack.has(f)) return false;
  stack.add(f);
  let h = false;
  for (const d of deps.get(f) || []) if (hits(d, stack)) { h = true; break; }
  stack.delete(f);
  if (h || stack.size === 0) memo.set(f, h);
  return h;
}
const tests = files.filter(f => /\.test\.(ts|tsx|mjs|mts)$/.test(f) && (changed.has(f) || [...deps.get(f)].some(d => changed.has(d)))).sort();
process.stdout.write(tests.join('\n') + '\n');
