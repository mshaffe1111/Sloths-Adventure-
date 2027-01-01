/**
 * WHICH TESTS MUST RUN FOR A CHANGE: every test whose imports reach a changed file, by however many steps, also through import('...').
 *   node tools/menus/testsfor.mjs <commit>            for all that changed under src/ and tools/ since that commit
 *   node tools/menus/testsfor.mjs src/a.tsx [..]      for these files
 * (1-1: FindReader moved into the menu page; I ran the tests beside the components and those that name a changed data file, and src/game/dotAway.test.ts, which draws FindReader, was neither.)
 * It does not see a test that READS files instead of importing them (artUse.test.ts reads all of src): those are named at the end, and run always.
 */
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const args = process.argv.slice(2), files = execFileSync('git', ['ls-files', 'src', 'tools'], { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n').filter((f) => /\.(ts|tsx|mjs|mts|js)$/.test(f) && !/\.d\.ts$/.test(f)), have = new Set(files);
const changed = args.length === 1 && !have.has(args[0]) ? execFileSync('git', ['diff', '--name-only', args[0], '--', 'src', 'tools'], { encoding: 'utf8' }).split('\n').filter(Boolean) : args;
const find = (from, to) => { const p = path.posix.normalize(path.posix.join(path.posix.dirname(from), to)); return [p, `${p}.ts`, `${p}.tsx`, `${p}.mjs`, `${p}/index.ts`, `${p}/index.tsx`].find((q) => have.has(q)) ?? p; };
const back = new Map(), reads = [];
for (const f of files) {
  const t = fs.readFileSync(f, 'utf8');
  for (const m of t.matchAll(/(?:from|import|import\()\s*['"](\.{1,2}\/[^'"]+)['"]/g)) { const to = find(f, m[1]); if (!back.has(to)) back.set(to, new Set()); back.get(to).add(f); }
  if (/\.test\.(ts|mjs)$/.test(f) && /readdirSync|ls-files|globSync|artuse/.test(t)) reads.push(f);
}
const seen = new Set(changed), todo = [...changed]; while (todo.length) for (const g of back.get(todo.pop()) ?? []) if (!seen.has(g)) { seen.add(g); todo.push(g); }
const hit = [...seen].filter((f) => /\.test\.(ts|mjs)$/.test(f)).sort(); console.log(hit.join('\n')); console.error(`${changed.length} files changed: ${hit.length} tests reach them; and ${reads.filter((f) => !seen.has(f)).length} more read files over the source, run them too:\n${reads.filter((f) => !seen.has(f)).join('\n')}`);
