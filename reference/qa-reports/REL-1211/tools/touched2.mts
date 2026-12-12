// touched.ts's rule with a TWO-dot diff (tree A vs tree B, where A is not an ancestor of B): every test file that directly imports a
// source file changed between the two trees, plus every changed test file. usage: npx tsx touched2.mts <A> <B>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const [A, B] = process.argv.slice(2);
const git = (...a: string[]) => execFileSync('git', a, { encoding: 'utf8' });
const isTest = (f: string) => /\.test\.tsx?$/.test(f);
const isCode = (f: string) => /\.(ts|tsx|mts|js|mjs)$/.test(f);
const changed = git('diff', '--name-only', `${A}..${B}`).split('\n').filter((f) => f && isCode(f) && (f.startsWith('src/') || f.startsWith('tools/')));
const sources = new Set(changed.filter((f) => !isTest(f)).map((f) => f.replace(/\.(tsx?|mts|js|mjs)$/, '')));
const tests = git('ls-files', '--', 'src', 'tools').split('\n').filter(isTest);
function imports(file: string): string[] {
  const text = fs.readFileSync(file, 'utf8'); const out: string[] = [];
  for (const m of text.matchAll(/(?:from\s+|import\s*\(\s*|^\s*import\s+)['"]([^'"]+)['"]/gm)) { if (!m[1].startsWith('.')) continue; out.push(path.posix.normalize(path.posix.join(path.posix.dirname(file), m[1])).replace(/\.(tsx?|mts|js|mjs)$/, '')); }
  return out;
}
const hit = new Set<string>(changed.filter(isTest).filter((f) => fs.existsSync(f)));
for (const t of tests) if (imports(t).some((i) => sources.has(i))) hit.add(t);
console.log(`# touched2 ${A}..${B}: ${sources.size} changed source files (${[...sources].map((s) => path.posix.basename(s)).join(', ')}); changed tests: ${changed.filter(isTest).join(', ')}`);
for (const t of [...hit].sort()) console.log(t);
console.log(`# ${hit.size} test files`);
