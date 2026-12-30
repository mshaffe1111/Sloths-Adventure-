// CI's twelve test parts (tools/engine/testshards.ts, REL-52 12-30): every test file the workflows ask for runs in exactly one part, whatever the times say; a new file without a time too; the parts are alike in work; a red
// file, one that runs no test and one that is not there are never passed over.
//   npx tsx --test tools/engine/testshards.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { deal, dealBreaches, partSeconds, readTimes, runPart, UNTIMED, type Ran } from './testshards.ts';

const TOOL = path.resolve('tools/engine/testshards.ts');
/** a workflow's test line: how many parts it asks for, its matrix, and its files as the runner's shell makes them */
function line(f: string): { n: number; matrix: number[]; globs: string; files: string[] } {
  const y = fs.readFileSync(`.github/workflows/${f}`, 'utf8'), all = [...y.matchAll(/^ {6}- run: npx tsx tools\/engine\/testshards\.ts --run \$\{\{ matrix\.shard \}\}\/(\d+) (.+)$/gm)]; assert.equal(all.length, 1, `${f}: one line runs the test files`);
  const matrix = JSON.parse(/^ {8}shard: (\[[\d, ]+\])$/m.exec(y)![1]) as number[], sh = spawnSync('bash', ['-c', `for f in ${all[0][2]}; do echo "$f"; done`], { encoding: 'utf8' });
  return { n: Number(all[0][1]), matrix, globs: all[0][2], files: sh.stdout.trim().split('\n') };
}
const W = line('deploy.yml'), times = readTimes();

test('the publish and the candidate run ask the same files in the same parts, and the matrix has every one of them', () => {
  assert.deepEqual(line('candidate.yml'), W); assert.deepEqual(W.matrix, Array.from({ length: W.n }, (_, i) => i + 1)); assert.ok(W.files.length > 1400, `${W.files.length} files`); assert.ok(W.files.every((f) => fs.existsSync(f)));
  for (const f of ['deploy.yml', 'candidate.yml']) assert.ok(!/--test-shard/.test(fs.readFileSync(`.github/workflows/${f}`, 'utf8').replace(/^ *#.*$/gm, '')), `${f}: nothing deals them by name beside it`);
});
test('every file in exactly one part; planted: one lost, one twice, one nobody asked for and an empty part are named', () => {
  const parts = deal(W.files, W.n, times); assert.deepEqual(dealBreaches(parts, W.files), []); assert.deepEqual(parts.flat().sort(), [...W.files].sort());
  const bad = parts.map((p) => [...p]), lost = bad[3].pop()!; bad[5].push(bad[0][0]); bad[7].push('src/game/nobody.test.ts'); bad[9] = [];
  const said = dealBreaches(bad, W.files); assert.ok(said.includes(`${lost}: in no part`)); assert.ok(said.includes(`${parts[0][0]}: in 2 parts`)); assert.ok(said.includes('src/game/nobody.test.ts: nobody asked for it')); assert.ok(said.includes('part 10 is empty'));
});
test('a new file without a time is in exactly one part, the lightest one when its turn comes; and without any times at all, or with wrong ones, still each file once', () => {
  const NEW = 'src/game/aaaBrandNew.test.ts'; assert.equal(times[NEW], undefined); const files = [...W.files, NEW], parts = deal(files, W.n, times);
  assert.deepEqual(dealBreaches(parts, files), []); assert.equal(parts.filter((p) => p.includes(NEW)).length, 1);
  // (it is dealt after every heavier file: where it went, nobody was lighter then)
  const k = parts.findIndex((p) => p.includes(NEW)), before = parts.map((p) => partSeconds(p.filter((f) => (times[f] ?? UNTIMED) > UNTIMED || (!(times[f] > 0) && f < NEW)), times)); assert.equal(before[k], Math.min(...before));
  for (const t of [{}, { [W.files[0]]: -5, [W.files[1]]: Number.NaN, [W.files[2]]: 1e9, 'src/game/gone.test.ts': 900 }] as Array<Record<string, number>>) { const p = deal(files, W.n, t); assert.deepEqual(dealBreaches(p, files), []); assert.ok(!p.flat().includes('src/game/gone.test.ts')); }
});
test('the parts are alike in work: none is over the middle by more than a tenth, but for one very long file', () => {
  const s = deal(W.files, W.n, times).map((p) => partSeconds(p, times)), mean = s.reduce((a, b) => a + b, 0) / s.length, long = Math.max(...W.files.map((f) => times[f] ?? UNTIMED));
  assert.ok(Math.max(...s) <= Math.max(1.1 * mean, long), `${s.map((q) => Math.round(q / 60)).join(', ')} minutes`);
  // (by name, as it was: the worst part has half as much again)
  const old = Array.from({ length: W.n }, (_, i) => partSeconds([...W.files].sort().filter((_, j) => j % W.n === i), times)); assert.ok(Math.max(...old) > 1.4 * mean, 'and the measure can tell');
});
test('a part runs its heaviest file first, and every file even after a red one', async () => {
  const p = deal(W.files, W.n, times)[2], w = p.map((f) => times[f] ?? UNTIMED); assert.deepEqual(w, [...w].sort((a, b) => b - a));
  const seen: string[] = [], said: string[] = [], all = await runPart(p, 3, async (f): Promise<Ran> => { seen.push(f); return { file: f, ok: f !== p[1], why: 'x', seconds: 1, out: `out of ${f}` }; }, (l) => said.push(l));
  assert.deepEqual(seen, p); assert.equal(all.length, p.length); assert.ok(said.some((l) => l.startsWith(`== ${p[1]}`) && l.includes(`out of ${p[1]}`)), 'a red one is printed whole'); assert.ok(!said.some((l) => l.includes(`out of ${p[2]}`)));
});
test('for real, on five small files: green, red, one that throws, one that runs no test, one that is not there', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'testshards-')), put = (n: string, s: string) => { fs.writeFileSync(path.join(d, n), s); return n; }, T = "import { test } from 'node:test';\n";
  const go = (...a: string[]) => { const r = spawnSync('npx', ['tsx', TOOL, ...a], { cwd: d, encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined, NODE_PATH: path.resolve('node_modules') } }); return { code: r.status, out: r.stdout + r.stderr }; };
  try {
    fs.symlinkSync(path.resolve('node_modules'), path.join(d, 'node_modules')); const a = put('a.test.ts', `${T}test('fine', () => {});\ntest('fine too', () => {});\n`), b = put('b.test.ts', `${T}test('no', () => { throw new Error('planted'); });\n`), c = put('c.test.ts', "throw new Error('at the door');\n"), e = put('e.test.ts', `${T}test('fine', () => {});\n`);
    let r = go('--run', '1/1', a, e); assert.equal(r.code, 0, r.out); assert.match(r.out, /PASS: 2 of 2 files ran, 3 tests, 0 failed/);
    r = go('--run', '1/1', a, b, e); assert.equal(r.code, 1); assert.match(r.out, /FAIL: 3 of 3 files ran/); assert.match(r.out, /red: b\.test\.ts/); assert.match(r.out, /planted/);
    r = go('--run', '1/1', a, c); assert.equal(r.code, 1); assert.match(r.out, /at the door/);
    r = go('--run', '1/1', a, 'gone*.test.ts'); assert.equal(r.code, 2); assert.match(r.out, /no such file: gone\*\.test\.ts/); assert.equal(go('--run', '3/2', a).code, 2); assert.equal(go('--run', '1/2', a).code, 2, 'an empty part'); assert.equal(go('--run', '1/1').code, 2);
    const lists = [1, 2, 3].flatMap((i) => go('--list', `${i}/3`, a, b, c, e).out.trim().split('\n')); assert.deepEqual(lists.sort(), [a, b, c, e]);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
