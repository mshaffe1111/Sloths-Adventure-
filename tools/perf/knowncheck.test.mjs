/**
 * The known-list check's planted failures for its git reads (tools/perf/knowncheck.mjs, ENG-RMCHK-a, 2026-12-02; the roadmapcheck
 * ENOBUFS defect spread here). It reads each list at the base with `git show <base>:<file>`; a failed read was swallowed and taken as
 * "a new list, not on the base yet", which SKIPS the list: an entry added beside a failed read passed.
 *
 * Each case builds a throwaway repo holding the real list files at the base, copies the REAL tools/perf/knowncheck.mjs into it byte
 * for byte (the tool finds its root from its own path), adds one entry on top and runs it with node:
 *   (control) the added entry FAILs;
 *   (new list) a list the base doesn't have is still a new list (git's own "does not exist" answer), so the check passes with a note;
 *   (failed read) a git that dies on `show` makes the check FAIL naming the read and git's error, never "new list" and never PASS.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..', '..');
const TOOL = path.join(HERE, 'knowncheck.mjs');
const LIST_FILES = [...fs.readFileSync(TOOL, 'utf8').matchAll(/\{ file: '([^']+)'/g)].map((m) => m[1]);
const ADDED = 'src/game/ciTests.known.json'; // its ids are its entries' files (j.known[].file)
const PLANTED = { file: 'tools/planted.test.ts', why: 'planted by knowncheck.test.mjs' };

/** base: the real lists (minus `without`); HEAD: one planted entry added to ADDED (and `without` added back). Returns dir and base. */
function repo(without = null) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'knowncheck-'));
  const put = (f, text) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), text); };
  const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8' }).trim();
  put('tools/perf/knowncheck.mjs', fs.readFileSync(TOOL)); // the real tool, byte for byte
  for (const f of LIST_FILES) if (f !== without) put(f, fs.readFileSync(path.join(ROOT, f)));
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 't@example.com');
  git('config', 'user.name', 't');
  git('config', 'commit.gpgsign', 'false');
  git('add', '-A');
  git('commit', '-q', '-m', 'base');
  const base = git('rev-parse', 'HEAD');
  const j = JSON.parse(fs.readFileSync(path.join(dir, ADDED), 'utf8'));
  j.known.push(PLANTED);
  put(ADDED, JSON.stringify(j, null, 2));
  if (without) put(without, fs.readFileSync(path.join(ROOT, without)));
  git('add', '-A');
  git('commit', '-q', '-m', 'adds an entry');
  return { dir, base };
}

const run = (dir, base, env = {}) => spawnSync('node', [path.join(dir, 'tools/perf/knowncheck.mjs')], { cwd: dir, encoding: 'utf8', env: { ...process.env, KNOWN_BASE: base, ...env } });

test('(control) an entry added to a list FAILs', () => {
  const { dir, base } = repo();
  try {
    const r = run(dir, base);
    const out = r.stdout + r.stderr;
    assert.match(out, new RegExp(`${ADDED.replace(/[.]/g, '\\.')}: 1 entry ADDED`), out);
    assert.equal(r.status, 1, out);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('(new list) a list the base does not have is a new list, and passes with a note', () => {
  const without = 'tools/difficulty/coverage.known.json';
  const { dir, base } = repo(without);
  try {
    // only the new list: take the planted entry back out so the run judges that one answer
    const j = JSON.parse(fs.readFileSync(path.join(dir, ADDED), 'utf8'));
    j.known = j.known.filter((k) => k.file !== PLANTED.file);
    fs.writeFileSync(path.join(dir, ADDED), JSON.stringify(j, null, 2));
    const r = run(dir, base);
    const out = r.stdout + r.stderr;
    assert.match(out, new RegExp(`${without.replace(/[.]/g, '\\.')}: new list`), out);
    assert.match(out, /^PASS$/m, out);
    assert.equal(r.status, 0, out);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('(failed read) a git show that fails makes the check FAIL naming the read and its error, never "new list"', () => {
  const { dir, base } = repo();
  const bin = fs.mkdtempSync(path.join(os.tmpdir(), 'knowncheck-bin-'));
  try {
    const realGit = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim();
    fs.writeFileSync(path.join(bin, 'git'), `#!/bin/sh\nfor a in "$@"; do\n  if [ "$a" = show ]; then echo "fatal: planted read failure" >&2; exit 128; fi\ndone\nexec "${realGit}" "$@"\n`);
    fs.chmodSync(path.join(bin, 'git'), 0o755);
    const r = run(dir, base, { PATH: `${bin}${path.delimiter}${process.env.PATH}` });
    const out = r.stdout + r.stderr;
    assert.notEqual(r.status, 0, `a failed read must not pass:\n${out}`);
    assert.doesNotMatch(out, /^PASS$/m, out);
    assert.match(out, /FAIL/, out);
    assert.match(out, /git show\b.*planted read failure/, `the failure must name the read and git's error:\n${out}`);
    assert.doesNotMatch(out, /new list/, `a failed read is not a new list:\n${out}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(bin, { recursive: true, force: true });
  }
});
