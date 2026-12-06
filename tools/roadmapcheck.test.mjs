/**
 * The roadmap check's planted failures for its git reads (tools/roadmapcheck.mjs check 5, ENG-RMCHK-a, 2026-12-02).
 *
 * The defect: check 5 read `git log --format=%s HEAD` with Node's default 1 MiB maxBuffer. On the World 3 line (9025 commits, 1,095,468 B
 * of subjects) the read threw ENOBUFS, tryGit swallowed it, the merged-PR set came back EMPTY and the check printed 38 false
 * "PR #N has no merge commit in this history" lines although every merge was there.
 *
 * Each case builds a throwaway git repo holding the smallest reference/ set the check reads, copies the REAL tools/roadmapcheck.mjs into
 * it byte for byte (the tool finds its root from its own path) and runs it with node, so the test runs the tool's own code path:
 *   (a) a history whose subjects pass 1 MiB still finds its merged PR (no false "has no merge commit" line, PASS);
 *   (b) a git read that FAILS (a planted git on PATH that dies on `log`) makes the check FAIL naming the read and git's error, and
 *       prints no row-level proof lines built from the empty answer.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TOOL = path.join(path.dirname(fileURLToPath(import.meta.url)), 'roadmapcheck.mjs');
const PR = 7;

/** a repo with the files the check reads, one done item proven by PR #7, and `fillerBytes` of commit subjects after the merge */
function repo(fillerBytes) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'roadmapcheck-'));
  const put = (f, text) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), text); };
  put('tools/roadmapcheck.mjs', fs.readFileSync(TOOL)); // the real tool, byte for byte
  put('reference/ROADMAP.md', `# Roadmap\n\n## Done\n\n| ID | What | When | Proof |\n|---|---|---|---|\n| A-1 | the planted item | 2026-12-02 | PR #${PR} |\n`);
  put('reference/CONTINUOUS-IMPROVEMENT.md', '# Defects\n');
  put('reference/LESSONS.md', '# Lessons\n');
  put('reference/methods/README.md', '# Methods\n');
  put('src/game/playerText.known.json', '{"known":[]}\n');
  put('tools/perf/clipknown.json', '{"known":[]}\n');
  put('tools/perf/limits.json', '{}\n');
  const git = (args, input) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', input, maxBuffer: 256 * 1024 * 1024 }).trim();
  git(['init', '-q', '-b', 'main']);
  git(['config', 'user.email', 't@example.com']);
  git(['config', 'user.name', 't']);
  git(['config', 'commit.gpgsign', 'false']);
  git(['add', '-A']);
  git(['commit', '-q', '-m', 'the files']);
  // a real merge of a side branch, as GitHub makes it: its subject is what check 5 looks for
  git(['checkout', '-q', '-b', 'side']);
  put('side.txt', 'x\n');
  git(['add', '-A']);
  git(['commit', '-q', '-m', 'side work']);
  git(['checkout', '-q', 'main']);
  git(['merge', '-q', '--no-ff', '-m', `Merge pull request #${PR} from someone/side`, 'side']);
  // then the filler, in one fast-import: enough commits whose subjects together pass fillerBytes (no file changes)
  if (fillerBytes > 0) {
    const head = git(['rev-parse', 'HEAD']);
    const subject = 'filler '.padEnd(4000, 'x');
    const n = Math.ceil(fillerBytes / (subject.length + 1)) + 1;
    let stream = '';
    for (let i = 0; i < n; i++) {
      const msg = `${subject} ${i}\n`;
      stream += `commit refs/heads/main\ncommitter t <t@example.com> ${1764700000 + i} -0500\ndata ${Buffer.byteLength(msg)}\n${msg}`;
      stream += i === 0 ? `from ${head}\n\n` : '\n';
    }
    git(['fast-import', '--quiet', '--force'], stream);
    git(['reset', '-q', '--hard', 'main']);
  }
  return { dir, git };
}

const run = (dir, env = {}) => spawnSync('node', [path.join(dir, 'tools/roadmapcheck.mjs')], { cwd: dir, encoding: 'utf8', env: { ...process.env, ...env } });

test('(a) a history whose commit subjects pass 1 MiB still finds its merged PR', () => {
  const { dir, git } = repo(1_200_000);
  try {
    const bytes = Buffer.byteLength(execFileSync('git', ['log', '--format=%s', 'HEAD'], { cwd: dir, maxBuffer: 256 * 1024 * 1024 }));
    assert.ok(bytes > 1024 * 1024, `the planted history must pass 1 MiB of subjects (it has ${bytes} B)`);
    assert.match(git(['log', '--merges', '--format=%s']), new RegExp(`^Merge pull request #${PR} from`)); // the merge is really there
    const r = run(dir);
    const out = r.stdout + r.stderr;
    assert.doesNotMatch(out, /has no merge commit/, `a false proof line:\n${out}`);
    assert.match(out, /^PASS$/m, out);
    assert.equal(r.status, 0, out);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('(b) a git read that fails makes the check FAIL naming the read and its error, never false row lines', () => {
  const { dir } = repo(0);
  const bin = fs.mkdtempSync(path.join(os.tmpdir(), 'roadmapcheck-bin-'));
  try {
    const realGit = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim();
    // a git that answers every call except `log`, which dies the way a broken read does
    fs.writeFileSync(path.join(bin, 'git'), `#!/bin/sh\nfor a in "$@"; do\n  if [ "$a" = log ]; then echo "fatal: planted read failure" >&2; exit 128; fi\ndone\nexec "${realGit}" "$@"\n`);
    fs.chmodSync(path.join(bin, 'git'), 0o755);
    const r = run(dir, { PATH: `${bin}${path.delimiter}${process.env.PATH}` });
    const out = r.stdout + r.stderr;
    assert.notEqual(r.status, 0, `a failed read must not pass:\n${out}`);
    assert.match(out, /FAIL/, out);
    assert.match(out, /git log\b.*planted read failure/, `the failure must name the read and git's error:\n${out}`);
    assert.doesNotMatch(out, /has no merge commit/, `no row-level line may be built from a read that failed:\n${out}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(bin, { recursive: true, force: true });
  }
});
