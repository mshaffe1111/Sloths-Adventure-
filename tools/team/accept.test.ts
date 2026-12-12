// tools/team/accept.ts on a planted lane in a throwaway repo: a level head and an engine head, GREEN, then each RED the lead's
// 12-11 miss could hide behind (a log ending `# fail 1`, a log for another hash, a missing log, a partial suite, code after the hash).
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { accept, ending, kindOf, laneFor, laneOf, suiteFiles } from './accept.ts';

function repo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'accept-'));
  const git = (...a: string[]) => execFileSync('git', a, { cwd: dir, encoding: 'utf8' }).trim();
  const put = (f: string, t: string) => { fs.mkdirSync(path.join(dir, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
  const commit = (m: string) => { git('add', '-A'); git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', m); return git('rev-parse', 'HEAD'); };
  git('init', '-q');
  put('.github/workflows/deploy.yml', '      - run: npx tsx --test --test-shard=1/6 src/game/*.test.ts src/components/**/*.test.ts\n');
  put('src/game/a.ts', 'export const a = 1;\n');
  put('src/game/a.test.ts', "import { a } from './a.ts';\n");
  put('src/game/b.test.ts', '// imports nothing\n');
  put('src/components/ui/c.test.ts', '//\n');
  put('src/components/ui/deep/d.test.ts', '// two levels down: CI\'s bash (no globstar) does not run it\n');
  const base = commit('base');
  put('src/game/a.ts', 'export const a = 2;\n');
  const code = commit('code');
  return { dir, git, put, commit, base, code };
}
const green = (n = 3) => `TAP version 13\nok 1 - x\n1..${n}\n# tests ${n}\n# suites 0\n# pass ${n}\n# fail 0\n# cancelled 0\n# skipped 0\n# todo 0\n# duration_ms 5\nEXIT 0\n`;
const files = (fs: string[]) => fs.map((f) => `# file ${f}\n`).join('');
const LOCK = (h: string) => `# lock ${h} vs base\n1-1 1-2\nlock: 101/102 stages unchanged\n  4-1: platforms\nEXIT 1\n`;

test('the suite is deploy.yml\'s globs as CI\'s bash expands them; the lane and kind come from the branch', () => {
  const r = repo();
  assert.deepEqual(suiteFiles(r.code, r.dir), ['src/components/ui/c.test.ts', 'src/game/a.test.ts', 'src/game/b.test.ts']);
  assert.equal(laneOf('t-eng-fall'), 'ENG-FALL');
  assert.equal(laneOf('origin/t-direct-38'), 'DIRECT-38');
  assert.equal(kindOf('ENG-FALL'), 'engine');
  assert.equal(kindOf('DIRECT-38'), 'level');
  assert.equal(kindOf('REL-1211'), null);
});

test('ending: green only on a finished run whose every `# fail` is 0', () => {
  assert.equal(ending(green()), null);
  assert.match(ending(green().replace('# fail 0', '# fail 1'))!, /# fail 1/);
  assert.match(ending(green().replace('EXIT 0', 'EXIT 1'))!, /EXIT 1/);
  assert.match(ending('TAP version 13\nok 1 - x\n')!, /no `# fail`/);
  assert.match(ending(green(0))!, /no tests ran/);
  assert.match(ending(green() + green().replace('# fail 0', '# fail 2'))!, /# fail 2/);
  assert.match(ending(green().replace('EXIT 0', 'EXIT 0\n' + 'more\n'.repeat(13)))!, /not at its end/);
});

test('LEVEL head: GREEN on a whole-suite log naming the hash; RED on # fail 1, another hash, a missing log, a partial suite, code after', () => {
  const r = repo();
  const lane = 'DIRECT-9', log = `reference/qa-reports/${lane}/logs/unit.txt`;
  const all = ['src/components/ui/c.test.ts', 'src/game/a.test.ts', 'src/game/b.test.ts'];
  const run = (tip: string) => accept({ tip, hash: r.code, lane, kind: 'level', cwd: r.dir });

  let v = run(r.code);
  assert.equal(v.ok, false, 'missing log'); assert.match(v.line, /no unit log/);

  r.put(log, `# unit ${r.code}\n` + files(all) + green());
  v = run(r.commit('green'));
  assert.equal(v.ok, true, v.line); assert.match(v.line, /^accept: PASS DIRECT-9 level head .*unit logs\/unit\.txt \(3 files, # tests 3 # pass 3 # fail 0\)/);
  assert.equal(accept({ tip: r.git('rev-parse', 'HEAD'), hash: r.code.slice(0, 9), lane, kind: 'level', cwd: r.dir }).ok, true, 'a short hash');

  r.put(log, `# unit ${r.code}\n` + files(all) + green().replace('# pass 3\n# fail 0', '# pass 2\n# fail 1'));
  v = run(r.commit('red'));
  assert.equal(v.ok, false); assert.match(v.line, /RED unit logs\/unit\.txt does not end green: `# fail 1`/);

  r.put(log, `# unit ${r.base}\n` + files(all) + green());
  v = run(r.commit('another hash'));
  assert.equal(v.ok, false, 'a log for another hash'); assert.match(v.line, /no unit log/);

  r.put(log, `# unit ${r.code}\n` + files(all.slice(1)) + green());
  v = run(r.commit('partial'));
  assert.equal(v.ok, false, 'a partial suite (the 12-11 miss)'); assert.match(v.line, /misses 1 of 3 files: src\/components\/ui\/c\.test\.ts/);

  r.put(log, `# unit ${r.code}\n` + files(all) + green());
  r.put('src/game/a.ts', 'export const a = 3;\n');
  v = run(r.commit('code after the hash'));
  assert.equal(v.ok, false); assert.match(v.line, /changes code after .*src\/game\/a\.ts/);
});

test('ENGINE head: GREEN on a touched log covering touched.ts\'s list plus a lock line; RED on # fail 1, another hash, no lock, a short list', () => {
  const r = repo();
  const lane = 'ENG-X', dir = `reference/qa-reports/${lane}/logs/`;
  const run = (tip: string, base?: string) => accept({ tip, hash: r.code, lane, kind: 'engine', base, cwd: r.dir });
  const touched = (h: string, list: string[], end = green(1)) => `# touched ${h} base ${r.base.slice(0, 9)}\n# touched.ts ...\n` + files(list) + end;

  r.put(dir + 'touched.txt', touched(r.code, ['src/game/a.test.ts']));
  let v = run(r.commit('touched only'));
  assert.equal(v.ok, false, 'no lock log'); assert.match(v.line, /touched logs\/touched\.txt \(1 files.*RED no lock log/);

  r.put(dir + 'lock.txt', LOCK(r.code.slice(0, 9)));
  v = run(r.commit('lock'));
  assert.equal(v.ok, true, v.line); assert.match(v.line, /lock logs\/lock\.txt \(lock: 101\/102 stages unchanged\)/);
  assert.equal(run(r.git('rev-parse', 'HEAD'), r.base.slice(0, 7)).ok, true, 'the brief\'s base');
  assert.match(run(r.git('rev-parse', 'HEAD'), r.code.slice(0, 7)).line, /not the brief's/, 'another base');

  r.put(dir + 'touched.txt', touched(r.code, ['src/game/a.test.ts'], green(1).replace('# pass 1\n# fail 0', '# pass 0\n# fail 1')));
  v = run(r.commit('red'));
  assert.equal(v.ok, false); assert.match(v.line, /RED touched .* `# fail 1`/);

  r.put(dir + 'touched.txt', touched(r.code, ['src/game/b.test.ts']));
  v = run(r.commit('wrong list'));
  assert.equal(v.ok, false, 'misses touched.ts\'s a.test.ts'); assert.match(v.line, /misses 1 of 1 files: src\/game\/a\.test\.ts/);

  r.put(dir + 'touched.txt', touched(r.code, ['src/game/a.test.ts']));
  r.put(dir + 'lock.txt', LOCK(r.base.slice(0, 9)));
  v = run(r.commit('lock for another hash'));
  assert.equal(v.ok, false); assert.match(v.line, /RED no lock log/);

  r.put(dir + 'lock.txt', LOCK(r.code.slice(0, 9)));
  r.put(dir + 'touched.txt', touched(r.base, ['src/game/a.test.ts']));
  v = run(r.commit('touched for another hash'));
  assert.equal(v.ok, false); assert.match(v.line, /RED no touched log/);

  r.git('checkout', '-q', '-b', 'side', r.base);
  r.put('x.txt', 'x');
  v = run(r.commit('off the branch'));
  assert.equal(v.ok, false); assert.match(v.line, /is not on the branch tip/);
});

test('the lane folder: the branch name when it exists, else the ONE qa-reports folder the branch wrote (t-eng-accept -> ENG-TOOLS)', () => {
  const r = repo();
  r.git('branch', 'main');
  r.put('reference/qa-reports/ENG-TOOLS/REPORT.md', 'x');
  const tip = r.commit('logs under the brief\'s name');
  assert.deepEqual(laneFor(tip, 't-eng-accept', { cwd: r.dir, main: 'main' }).lane, 'ENG-TOOLS');
  r.put('reference/qa-reports/ENG-ACCEPT/REPORT.md', 'x');
  const tip2 = r.commit('and one by the branch name');
  assert.equal(laneFor(tip2, 't-eng-accept', { cwd: r.dir, main: 'main' }).lane, 'ENG-ACCEPT', 'the branch name wins when its folder exists');
  r.put('reference/qa-reports/OTHER/REPORT.md', 'x');
  const tip3 = r.commit('two folders');
  const v = laneFor(tip3, 't-eng-nope', { cwd: r.dir, main: 'main' });
  assert.equal(v.lane, null, 'two candidate folders: no guess'); assert.match(v.how, /ENG-ACCEPT, ENG-TOOLS, OTHER|wrote/);
});
