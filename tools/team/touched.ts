/**
 * The test files a branch's change can reach (ENG-36R, the lead 12-11: a member's "touched" run missed stagePlanGoals.test.ts, which
 * imports worldsData.ts, because its list was hand-picked). Prints every test file that DIRECTLY imports a source file changed between
 * <base> and HEAD, or READS one as text and names it (touchedReads.ts), plus every test file the change itself touched, one per line (sorted), then the count.
 *   npx tsx tools/team/touched.ts <base-hash>                     the list
 *   npx tsx --test --test-concurrency=3 $(npx tsx tools/team/touched.ts <base> | grep -v '^#')   run them
 * A level's own file (direct/level*.ts, lay.ts) brings the tests that judge every level, and a line that says what else comes first (everyLevel).
 * Direct imports only: a test that reaches a changed file through another module is not listed (the release's full suite runs those).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { everyLevel, readsAsText, readsFolder, runsTool } from './touchedReads.ts';

const base = process.argv[2];
if (!base) { console.error('usage: npx tsx tools/team/touched.ts <base-hash> [head]'); process.exit(2); }
const head = process.argv[3] ?? 'HEAD';
const git = (...a: string[]) => execFileSync('git', a, { encoding: 'utf8' });
const root = git('rev-parse', '--show-toplevel').trim();
const isTest = (f: string) => /\.test\.tsx?$/.test(f);
const isCode = (f: string) => /\.(ts|tsx|mts|js|mjs)$/.test(f);

const changed = git('diff', '--name-only', `${base}...${head}`).split('\n').filter((f) => f && isCode(f) && (f.startsWith('src/') || f.startsWith('tools/')));
const sources = new Set(changed.filter((f) => !isTest(f)).map((f) => f.replace(/\.(tsx?|mts|js|mjs)$/, '')));
const tests = git('ls-files', '--', 'src', 'tools').split('\n').filter(isTest);

/** the files a test imports (static `from '...'`, side-effect `import '...'` and dynamic `import('...')`), resolved, without extension */
function imports(file: string): string[] {
  const text = fs.readFileSync(path.join(root, file), 'utf8');
  const out: string[] = [];
  for (const m of text.matchAll(/(?:from\s+|import\s*\(\s*|^\s*import\s+)['"]([^'"]+)['"]/gm)) {
    if (!m[1].startsWith('.')) continue;
    out.push(path.posix.normalize(path.posix.join(path.posix.dirname(file), m[1])).replace(/\.(tsx?|mts|js|mjs)$/, ''));
  }
  return out;
}

const hit = new Set<string>(changed.filter(isTest).filter((f) => fs.existsSync(path.join(root, f))));
for (const t of tests) if (imports(t).some((i) => sources.has(i))) hit.add(t);
const files = changed.filter((f) => !isTest(f)), levels = everyLevel(files);
for (const t of levels) hit.add(t);
const byText: string[] = [], folders: string[] = [];
for (const t of tests) if (!hit.has(t)) {
  const text = fs.readFileSync(path.join(root, t), 'utf8');
  if (readsAsText(text, files).length) { hit.add(t); byText.push(t); } else if (readsFolder(text) || runsTool(text) || imports(t).some((i) => i.startsWith('tools/') && ['.ts', '.mjs', '.mts', '.js'].some((x) => fs.existsSync(path.join(root, i + x)) && readsFolder(fs.readFileSync(path.join(root, i + x), 'utf8'))))) folders.push(t);
}
console.log(`# touched.ts ${base}..${head}: ${sources.size} changed source files (${[...sources].map((s) => path.posix.basename(s)).join(', ')})`);
for (const t of [...hit].sort()) console.log(t);
if (levels.length) console.log(`# A LEVEL'S FILE CHANGED. Before any push for a run, first of all: ${levels.join(' ')} whole; tools/engine/slotcheck.ts --layouts 16; the level's own test; the lock; its draw check`);
console.log(`# ${hit.size} test files, ${byText.length} of them only because they read a changed file as text`);
if (folders.length) console.log(`# not listed, they read a whole folder or run a tool that may (run them by hand before a join): ${folders.join(' ')}`);
