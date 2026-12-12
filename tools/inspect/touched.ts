/**
 * touched — every test file that runs a source file you changed, directly or through any chain of imports (ENG-41A: the brief's "the
 * whole test file of every file you touch and EVERY test that imports it"). Reads relative imports only (`./x.ts`, `../y.tsx`), the way
 * the repo writes them.
 *
 *   npx tsx tools/inspect/touched.ts src/game/storyWorlds.ts src/game/engine.ts     (the test files, one a line)
 *   npx tsx tools/inspect/touched.ts --base <commit>                                   (the files changed since <commit>)
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SKIP = new Set(['node_modules', 'dist', '.git']);

function walk(dir: string, out: string[]): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|mjs)$/.test(e.name)) out.push(p);
  }
  return out;
}

const IMPORT = /(?:import|export)\s[^'"]*?from\s*['"](\.{1,2}\/[^'"]+)['"]|import\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)|import\s*['"](\.{1,2}\/[^'"]+)['"]/g;

/** the files `file` imports (absolute paths) */
function importsOf(file: string): string[] {
  const src = fs.readFileSync(file, 'utf8');
  const out: string[] = [];
  for (const m of src.matchAll(IMPORT)) {
    const spec = m[1] ?? m[2] ?? m[3];
    const abs = path.resolve(path.dirname(file), spec);
    for (const c of [abs, `${abs}.ts`, `${abs}.tsx`, path.join(abs, 'index.ts')]) if (fs.existsSync(c) && fs.statSync(c).isFile()) { out.push(c); break; }
  }
  return out;
}

export function touchedTests(changed: string[]): string[] {
  const files = [...walk(path.join(ROOT, 'src'), []), ...walk(path.join(ROOT, 'tools'), [])];
  const usedBy = new Map<string, string[]>();
  for (const f of files) for (const i of importsOf(f)) (usedBy.get(i) ?? usedBy.set(i, []).get(i)!).push(f);
  const seen = new Set<string>();
  const todo = changed.map((c) => path.resolve(ROOT, c));
  while (todo.length) {
    const f = todo.pop()!;
    if (seen.has(f)) continue;
    seen.add(f);
    for (const u of usedBy.get(f) ?? []) todo.push(u);
  }
  return [...seen].filter((f) => /\.test\.tsx?$/.test(f)).map((f) => path.relative(ROOT, f)).sort();
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const b = args.indexOf('--base');
  const changed = b >= 0
    ? execSync(`git diff --name-only ${args[b + 1]} -- src tools`, { cwd: ROOT, encoding: 'utf8' }).split('\n').filter((l) => /\.(ts|tsx)$/.test(l) && fs.existsSync(path.join(ROOT, l)))
    : args;
  for (const t of touchedTests(changed)) console.log(t);
}
