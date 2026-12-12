/**
 * The test files a branch's change can reach (ENG-36R, the lead 12-11: a member's "touched" run missed stagePlanGoals.test.ts, which
 * imports worldsData.ts, because its list was hand-picked). Prints every test file that DIRECTLY imports a source file changed between
 * <base> and HEAD, plus every test file the change itself touched, one per line (sorted), then the count.
 *   npx tsx tools/team/touched.ts <base-hash>                     the list
 *   npx tsx --test --test-concurrency=3 $(npx tsx tools/team/touched.ts <base> | grep -v '^#')   run them
 * Direct imports only: a test that reaches a changed file through another module is not listed (the release's full suite runs those).
 * The list is read from the HEAD COMMIT (its tree and its files), not the working tree (ENG-TOOLS, 12-12: tools/team/accept.ts holds a
 * lane's touched log to this same list at the lane's code hash).
 */
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const isTest = (f: string) => /\.test\.tsx?$/.test(f);
const isCode = (f: string) => /\.(ts|tsx|mts|js|mjs)$/.test(f);
const noExt = (f: string) => f.replace(/\.(tsx?|mts|js|mjs)$/, '');

/** each path's text at <rev> (one `git cat-file --batch`); a path not in that tree is left out */
export function readAt(rev: string, files: string[], cwd?: string): Map<string, string> {
  const out = new Map<string, string>();
  if (!files.length) return out;
  const buf = execFileSync('git', ['cat-file', '--batch'], { cwd, input: files.map((f) => `${rev}:${f}`).join('\n') + '\n', maxBuffer: 1 << 30 });
  let at = 0;
  for (const f of files) {
    const nl = buf.indexOf(10, at);
    const head = buf.subarray(at, nl).toString('utf8');
    at = nl + 1;
    if (head.endsWith(' missing')) continue;
    const size = Number(head.split(' ')[2]);
    out.set(f, buf.subarray(at, at + size).toString('utf8'));
    at += size + 1;
  }
  return out;
}

/** the files a test imports (static `from '...'`, side-effect `import '...'` and dynamic `import('...')`), resolved, without extension */
function imports(file: string, text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/(?:from\s+|import\s*\(\s*|^\s*import\s+)['"]([^'"]+)['"]/gm)) {
    if (!m[1].startsWith('.')) continue;
    out.push(noExt(path.posix.normalize(path.posix.join(path.posix.dirname(file), m[1]))));
  }
  return out;
}

/** the touched list for base..head in the repo at cwd: the changed source files (no extension) and the test files, sorted */
export function touchedTests(base: string, head = 'HEAD', cwd?: string): { sources: string[]; tests: string[] } {
  const git = (...a: string[]) => execFileSync('git', a, { cwd, encoding: 'utf8', maxBuffer: 1 << 28 });
  const changed = git('diff', '--name-only', `${base}...${head}`).split('\n').filter((f) => f && isCode(f) && (f.startsWith('src/') || f.startsWith('tools/')));
  const sources = new Set(changed.filter((f) => !isTest(f)).map(noExt));
  const tests = git('ls-tree', '-r', '--name-only', head, '--', 'src', 'tools').split('\n').filter(isTest);
  const text = readAt(head, tests, cwd);
  const hit = new Set<string>(changed.filter(isTest).filter((f) => text.has(f)));
  for (const t of tests) if (text.has(t) && imports(t, text.get(t)!).some((i) => sources.has(i))) hit.add(t);
  return { sources: [...sources], tests: [...hit].sort() };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const base = process.argv[2];
  if (!base) { console.error('usage: npx tsx tools/team/touched.ts <base-hash> [head]'); process.exit(2); }
  const head = process.argv[3] ?? 'HEAD';
  const headHash = execFileSync('git', ['rev-parse', head], { encoding: 'utf8' }).trim();
  const { sources, tests } = touchedTests(base, head);
  console.log(`# touched.ts ${base}..${headHash}: ${sources.length} changed source files (${sources.map((s) => path.posix.basename(s)).join(', ')})`);
  for (const t of tests) console.log(t);
  console.log(`# ${tests.length} test files`);
}
