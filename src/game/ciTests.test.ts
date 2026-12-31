/**
 * Every test file in the repo is run by CI (PROOF-1 violation 5: four test files the t-int-engine merge added, tools/engine/library,
 * seedlist, yield and tools/inspect/travelBots, were outside the suite glob and no workflow ran them: a test never run guards nothing,
 * LAWS.md law 5). This reads the real workflow commands (.github/workflows/*.yml, every `tsx --test` line), expands their globs the way
 * the runner's bash does (no globstar: `**` is one folder), and requires each test file to be run by one of them, or to be on
 * NOT_IN_CI (ciTests.known.json) with its reason. It only shrinks: knowncheck fails on an added entry, and an entry that CI now runs, or that is gone, fails here until it is taken off.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/** test files CI does not run, each with why: ciTests.known.json, shrink-only (knowncheck fails on an added entry; R-165.143) */
const NOT_IN_CI: Record<string, string> = Object.fromEntries(
  (JSON.parse(readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'ciTests.known.json'), 'utf8')).known as Array<{ file: string; why: string }>).map((k) => [k.file, k.why]),
);

/** the test-file arguments of every `tsx --test` command in the workflows */
export function ciTestArgs(root = ROOT): string[] {
  const dir = path.join(root, '.github/workflows');
  const out: string[] = [];
  for (const f of readdirSync(dir).filter((n) => /\.ya?ml$/.test(n))) {
    for (const line of readFileSync(path.join(dir, f), 'utf8').split('\n')) {
      // (REL-52 12-30: or a part of them, dealt by time: tools/engine/testshards.ts --run i/n <files>)
      const m = /tsx (?:--test|tools\/engine\/testshards\.ts --run \$\{\{ matrix\.shard \}\}\/\d+)\s+(.*)$/.exec(line.replace(/\s+#.*$/, ''));
      if (m) out.push(...m[1].split(/\s+/).filter((a) => a && !a.startsWith('-') && !a.includes('=')));
    }
  }
  // (ENG-SPLITROLLED 12-06: gates.yml's rolled job runs its test files from the units file, split over a matrix by tools/engine/rolledplan.ts
  // --run; they count only while a workflow really runs that command)
  if (readdirSync(dir).some((n) => /\.ya?ml$/.test(n) && /^\s*- run: npx tsx tools\/engine\/rolledplan\.ts --run /m.test(readFileSync(path.join(dir, n), 'utf8'))))
    out.push(...(JSON.parse(readFileSync(path.join(root, 'tools/engine/rolled.units.json'), 'utf8')).units as Array<{ test?: string }>).flatMap((u) => (u.test ? [u.test] : [])));
  return out;
}

/** a bash glob (no globstar, so `**` matches like `*`: one folder name) as a regex */
const globRe = (g: string) => new RegExp(`^${g.split('/').map((part) => part.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*+/g, '[^/]*')).join('/')}$`);

const tracked = () =>
  execFileSync('git', ['ls-files', '*.test.ts', '*.test.tsx', '*.test.mjs'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter((f) => f && !f.startsWith('reference/'));

test("CI's commands run the four tools tests the t-int-engine merge added", () => {
  const res = ciTestArgs().map(globRe);
  for (const f of ['tools/engine/library.test.ts', 'tools/engine/seedlist.test.ts', 'tools/engine/yield.test.ts', 'tools/inspect/travelBots.test.ts'])
    assert.ok(res.some((r) => r.test(f)), `${f} is run by no workflow`);
});

test("CI runs the meter's coverage gate and its tests (METER-2a, R-165.272)", () => {
  assert.ok(ciTestArgs().map(globRe).some((r) => r.test('tools/difficulty/coveragecheck.test.ts')), 'coveragecheck.test.ts is run by no workflow');
  assert.match(readFileSync(path.join(ROOT, '.github/workflows/gates.yml'), 'utf8'), /^\s+- run: npx tsx tools\/difficulty\/coveragecheck\.ts\s*$/m);
});

test('every test file is run by CI, or is on NOT_IN_CI with its reason (which only shrinks)', () => {
  const res = ciTestArgs().map(globRe);
  const files = tracked();
  const run = (f: string) => res.some((r) => r.test(f));
  assert.deepEqual(files.filter((f) => !run(f) && !NOT_IN_CI[f]), [], 'test files no workflow runs: add them to a workflow (gates.yml) or the suite glob');
  assert.deepEqual(Object.keys(NOT_IN_CI).filter((f) => run(f) || !files.includes(f)), [], 'NOT_IN_CI entries now run by CI, or gone: take them off');
});

test('the glob reader matches bash without globstar', () => {
  assert.ok(globRe('src/components/**/*.test.ts').test('src/components/ui/a.test.ts'));
  assert.ok(!globRe('src/components/**/*.test.ts').test('src/components/a/b/c.test.ts'));
  assert.ok(!globRe('src/game/*.test.ts').test('src/game/gen2/x.test.ts'));
  assert.ok(globRe('tools/engine/yield.test.ts').test('tools/engine/yield.test.ts'));
});

/** what is wrong with a workflow's downloads of the repository: each is two steps, the first cut at a limit and let go, the second only when the first did not bring it, with a limit of its own and no way round it, both for the same thing */
export function checkoutFaults(yml: string): string[] {
  const steps = yml.split(/^ {6}- /m).slice(1), out: string[] = [], what = (s: string) => /^ {8}with:\n(?: {10}.*\n)+/m.exec(s)?.[0] ?? '';
  for (let i = 0; i < steps.length; i++) {
    if (!/^uses: actions\/checkout@/.test(steps[i])) continue;
    const [a, b] = [steps[i], steps[i + 1] ?? ''], n = `checkout at step ${i + 1}`; i++;
    if (!/^ {8}timeout-minutes: \d+$/m.test(a) || !/^ {8}continue-on-error: true$/m.test(a) || !/^ {8}id: got$/m.test(a)) out.push(`${n}: the first try has no limit, or stops the job`);
    if (!/^uses: actions\/checkout@/.test(b) || !/^ {8}if: steps\.got\.outcome != 'success'$/m.test(b)) { out.push(`${n}: no second try`); i--; continue; }
    if (!/^ {8}timeout-minutes: \d+$/m.test(b)) out.push(`${n}: the second try has no limit`);
    if (/continue-on-error/.test(b)) out.push(`${n}: the second try may fail unseen`);
    if (what(a) !== what(b)) out.push(`${n}: the two do not fetch the same`);
  }
  return out;
}

test('every download of the repository in gates.yml and deploy.yml has a limit and one more try (run 52029964590, 12-26: one hung 30 minutes and 0.10.28 was not published; planted)', () => {
  const read = (f: string) => readFileSync(path.join(ROOT, '.github/workflows', f), 'utf8');
  for (const f of ['gates.yml', 'deploy.yml']) { assert.ok(/actions\/checkout@/.test(read(f)), f); assert.deepEqual(checkoutFaults(read(f)), [], f); }
  const good = read('gates.yml'), bad = (from: string | RegExp, to: string) => { const y = good.replace(from, to); assert.notEqual(y, good); return checkoutFaults(y).length; };
  assert.equal(checkoutFaults('    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n').length, 2, 'planted: as it was that night');
  assert.ok(bad(/ {8}timeout-minutes: 12\n/, ''), 'planted: a first try without a limit'); assert.ok(bad(/ {8}timeout-minutes: 15\n/, ''), 'planted: a second without one');
  assert.ok(bad(/( {8}timeout-minutes: 15\n)/, '$1        continue-on-error: true\n'), 'planted: a second try that may fail unseen'); assert.ok(bad(/( {8}timeout-minutes: 15\n) {8}with:\n.*\n/, '$1'), 'planted: a second that fetches less');
});
