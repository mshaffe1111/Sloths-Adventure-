/**
 * EVERY RELEASE'S APK HAS A NAME OF ITS OWN (.github/workflows/build-apk.yml; Matt, 12-24: the download never finished on their phone, in any browser). All 44 releases called the file app-debug.apk. A
 * phone that keeps the old ones names the next "app-debug (1).apk", "(2)" and so on, and gives up after some thirty: the whole file came down and could not be saved.
 * So the build copies it to sloths-adventure-<version>-<run>.apk, and both places it is put, the run's artifact and the Releases page, take that one file. The step itself is run here, in an empty folder.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const YML = fs.readFileSync(new URL('../../.github/workflows/build-apk.yml', import.meta.url), 'utf8');
/** the workflow's steps, name -> its text */
const steps = new Map(YML.slice(YML.indexOf('    steps:\n')).split(/^ {6}- name: /m).slice(1).map((s) => [s.slice(0, s.indexOf('\n')).trim(), s] as const));
const step = (has: string) => { const all = [...steps].filter(([, s]) => s.includes(has)); assert.equal(all.length, 1, `one step with ${has}`); return all[0]; };
const code = (s: string) => s.split('\n').filter((l) => !/^\s*#/.test(l)).join('\n');

test('the APK is copied to a name with the version and the run in it, and no two runs share one', () => {
  const [name, text] = step('APK_FILE=');
  const run = text.slice(text.indexOf('run: |\n') + 7).split('\n').filter((l) => l.startsWith(' '.repeat(10))).map((l) => l.slice(10)).join('\n');
  const made = (version: string, no: string) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apk-')), env = path.join(dir, 'env'), out = path.join(dir, 'android/app/build/outputs/apk/debug');
    try {
      fs.mkdirSync(out, { recursive: true });
      fs.writeFileSync(path.join(out, 'app-debug.apk'), 'the game');
      fs.writeFileSync(env, '');
      execFileSync('bash', ['-e', '-c', run], { cwd: dir, env: { PATH: process.env.PATH, APP_VERSION_NAME: version, GITHUB_RUN_NUMBER: no, GITHUB_ENV: env } });
      const file = /^APK_FILE=(.+)$/m.exec(fs.readFileSync(env, 'utf8'))![1];
      assert.equal(fs.readFileSync(path.join(dir, file), 'utf8'), 'the game', `${file} is the APK`);
      return path.basename(file);
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  };
  assert.equal(made('0.10.23', '68'), 'sloths-adventure-0.10.23-68.apk');
  assert.notEqual(made('0.10.23', '69'), made('0.10.23', '68'));
  const order = [...steps.keys()], built = order.indexOf(step('assembleDebug')[0]);
  assert.equal(order.indexOf(name), built + 1, 'right after the build');
});

test('the run\'s artifact and the Releases page both take that one file, never app-debug.apk or whatever lies in its folder', () => {
  const [, up] = step('name: sloths-adventure-apk'), [, rel] = step('softprops/action-gh-release');
  assert.match(code(up), /^ {10}path: \$\{\{ env\.APK_FILE \}\}$/m);
  assert.match(code(rel), /^ {10}files: \$\{\{ env\.APK_FILE \}\}$/m);
  for (const [n, s] of steps) if (!s.includes('APK_FILE=')) assert.doesNotMatch(code(s), /app-debug|outputs\/apk\/debug/, n);
});
