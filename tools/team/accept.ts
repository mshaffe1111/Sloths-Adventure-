/**
 * The lead's accept check for a lane's head (ENG-TOOLS, 12-12; the lead's change from 12-11's close: a level head was accepted on a
 * partial suite and a release went red). It fetches the lane's branch, reads the lane's logs (reference/qa-reports/<LANE>/, at the
 * branch tip) that name the CODE hash on their FIRST line, and exits 1 unless:
 *   LEVEL head:  a whole-unit-suite log (first line `# unit <hash>`) whose `# file` lines cover every file deploy.yml's test step runs
 *                at <hash>, ending `# fail 0` (and `EXIT 0` if it has an EXIT line);
 *   ENGINE head: a touched-run log (first line `# touched <hash> base <base>`) whose `# file` lines cover touched.ts's list for
 *                base..<hash>, ending `# fail 0`; AND a lock log (first line naming <hash>) with its `lock: N/M stages unchanged` line.
 * Also: <hash> is on the branch, and nothing outside reference/ changed after it (else the logs do not cover the tip's code).
 * Prints ONE line: PASS or FAIL, and which log it read for each part.
 *   npx tsx tools/team/accept.ts <lane-branch> <hash> [--lane NAME] [--kind level|engine] [--base <hash>]
 *   npx tsx tools/team/accept.ts --list unit                 the files a unit log must cover (at HEAD)
 *   npx tsx tools/team/accept.ts --list touched <base>       the files a touched log must cover (base..HEAD)
 * The lane is the branch without `t-`, upper case (t-eng-fall -> ENG-FALL), or, with no such folder, the one qa-reports folder the branch's
 * own commits wrote (laneFor); ENG-* is an engine head, DIRECT-* / LEVEL-* a level head.
 * Writing the logs: reference/methods/gates.md, "Accepting a lane's head".
 */
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { readAt, touchedTests } from './touched.ts';

export type Kind = 'level' | 'engine';
export type Verdict = { ok: boolean; line: string };

const git = (cwd: string | undefined, ...a: string[]) => execFileSync('git', a, { cwd, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'] });

/** the unit suite's globs, read from deploy.yml's test step at <rev> (the one place CI names them) */
export function suiteGlobs(rev: string, cwd?: string): string[] {
  const yml = readAt(rev, ['.github/workflows/deploy.yml'], cwd).get('.github/workflows/deploy.yml') ?? '';
  const line = yml.split('\n').find((l) => /npx tsx --test\b/.test(l));
  if (!line) throw new Error(`deploy.yml at ${rev.slice(0, 9)} has no \`npx tsx --test\` step`);
  return line.split(/\s+/).filter((w) => /\.test\.tsx?$/.test(w));
}
/** a CI glob as bash expands it there (no globstar: `**` is one directory, like `*`) */
const globRe = (g: string) => new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*?/g, '[^/]*').replace(/\?/g, '[^/]') + '$');
/** the unit suite's files at <rev> */
export function suiteFiles(rev: string, cwd?: string): string[] {
  const res = suiteGlobs(rev, cwd).map(globRe);
  return git(cwd, 'ls-tree', '-r', '--name-only', rev).split('\n').filter((f) => f && res.some((r) => r.test(f))).sort();
}

/** the tokens on a line that name <full> (a hex word of 7+ characters that starts it) */
const names = (line: string, full: string) => (line.match(/\b[0-9a-f]{7,40}\b/g) ?? []).some((t) => full.startsWith(t));

/** a test log's ending: every top-level `# fail N` is 0, the last within the last 12 lines, `# tests` > 0, no cancelled, EXIT 0 if any */
export function ending(text: string): string | null {
  const lines = text.split('\n').map((l) => l.trimEnd()).filter((l) => l);
  const fails = lines.map((l, i) => [l.match(/^# fail (\d+)$/), i] as const).filter(([m]) => m);
  if (!fails.length) return 'no `# fail` line (not a finished test run)';
  const bad = fails.find(([m]) => m![1] !== '0');
  if (bad) return `\`${bad[0]![0]}\``;
  if (fails[fails.length - 1][1] < lines.length - 12) return 'its last `# fail 0` is not at its end (cut off, or more after it)';
  const tests = lines.filter((l) => /^# tests \d+$/.test(l));
  if (!tests.length || tests.some((l) => l === '# tests 0')) return 'no tests ran (`# tests 0` or none)';
  const cancelled = lines.find((l) => /^# cancelled [1-9]/.test(l));
  if (cancelled) return `\`${cancelled}\``;
  const exit = lines.filter((l) => /^EXIT \d+$/.test(l)).pop();
  if (exit && exit !== 'EXIT 0') return `\`${exit}\``;
  return null;
}
const counts = (text: string) => {
  const g = (k: string) => [...text.matchAll(new RegExp(`^# ${k} (\\d+)$`, 'gm'))].reduce((s, m) => s + Number(m[1]), 0);
  return `# tests ${g('tests')} # pass ${g('pass')} # fail ${g('fail')}`;
};
const listed = (text: string) => new Set([...text.matchAll(/^# file (\S+)$/gm)].map((m) => m[1]));

type Log = { path: string; text: string; first: string; time: number };

/** the lane's logs at <tip> whose first line names <full>, newest commit first */
function laneLogs(tip: string, lane: string, full: string, cwd?: string): Log[] {
  const dir = `reference/qa-reports/${lane}/`;
  const files = git(cwd, 'ls-tree', '-r', '--name-only', tip, '--', dir).split('\n').filter((f) => /\.(txt|log)$/.test(f));
  const text = readAt(tip, files, cwd);
  const out: Log[] = [];
  for (const [p, t] of text) {
    const first = t.split('\n', 1)[0];
    if (!names(first, full)) continue;
    out.push({ path: p, text: t, first, time: Number(git(cwd, 'log', '-1', '--format=%ct', tip, '--', p).trim()) });
  }
  return out.sort((a, b) => b.time - a.time || a.path.localeCompare(b.path));
}

/** judge a lane's head: <tip> is the fetched branch, <hash> the code hash */
export function accept(o: { tip: string; hash: string; lane: string; kind: Kind; base?: string; cwd?: string }): Verdict {
  const { cwd, lane, kind } = o;
  const say = (ok: boolean, msg: string): Verdict => ({ ok, line: `accept: ${ok ? 'PASS' : 'FAIL'} ${lane} ${kind} head ${full.slice(0, 9)}: ${msg}` });
  let full = o.hash;
  try { full = git(cwd, 'rev-parse', '--verify', `${o.hash}^{commit}`).trim(); } catch { return say(false, `${o.hash} is not a commit here (fetched?)`); }
  try { git(cwd, 'merge-base', '--is-ancestor', full, o.tip); } catch { return say(false, `${full.slice(0, 9)} is not on the branch tip ${o.tip.slice(0, 9)}`); }
  const after = git(cwd, 'diff', '--name-only', full, o.tip).split('\n').filter((f) => f && !f.startsWith('reference/'));
  if (after.length) return say(false, `the branch tip changes code after ${full.slice(0, 9)}, so no log at that hash covers it: ${after.slice(0, 5).join(', ')}${after.length > 5 ? ` (+${after.length - 5})` : ''}`);
  const logs = laneLogs(o.tip, lane, full, cwd);
  const dir = `reference/qa-reports/${lane}/`;
  const short = (p: string) => p.slice(dir.length);

  /** the newest log of a kind, judged: its `# file` lines cover <need>, and its ending */
  const judgeRun = (tag: 'unit' | 'touched', need: string[] | ((log: Log) => string[] | string)): { ok: boolean; msg: string } => {
    const log = logs.find((l) => new RegExp(`^# ${tag}\\b`).test(l.first));
    if (!log) return { ok: false, msg: `no ${tag} log in ${dir} whose first line is \`# ${tag} ${full.slice(0, 9)}...\`` };
    const files = typeof need === 'function' ? need(log) : need;
    if (typeof files === 'string') return { ok: false, msg: `${tag} ${short(log.path)}: ${files}` };
    const have = listed(log.text);
    const missing = files.filter((f) => !have.has(f));
    if (missing.length) return { ok: false, msg: `${tag} ${short(log.path)} misses ${missing.length} of ${files.length} files: ${missing.slice(0, 4).join(', ')}${missing.length > 4 ? ', ...' : ''}` };
    const bad = ending(log.text);
    if (bad) return { ok: false, msg: `${tag} ${short(log.path)} does not end green: ${bad}` };
    return { ok: true, msg: `${tag} ${short(log.path)} (${files.length} files, ${counts(log.text)})` };
  };

  const parts: { ok: boolean; msg: string }[] = [];
  if (kind === 'level') parts.push(judgeRun('unit', suiteFiles(full, cwd)));
  else {
    parts.push(judgeRun('touched', (log) => {
      const base = log.first.match(/\bbase ([0-9a-f]{7,40})\b/)?.[1];
      if (!base) return 'its first line names no `base <hash>`';
      let b: string;
      try { b = git(cwd, 'rev-parse', '--verify', `${base}^{commit}`).trim(); } catch { return `its base ${base} is not a commit here`; }
      if (o.base && !b.startsWith(o.base) && !o.base.startsWith(b)) return `its base ${base} is not the brief's ${o.base}`;
      try { git(cwd, 'merge-base', '--is-ancestor', b, full); } catch { return `its base ${base} is not under ${full.slice(0, 9)}`; }
      return touchedTests(b, full, cwd).tests;
    }));
    const lock = logs.find((l) => /^lock: \d+\/\d+ stages unchanged/m.test(l.text) && !/^# (unit|touched)\b/.test(l.first));
    parts.push(lock
      ? { ok: true, msg: `lock ${short(lock.path)} (${lock.text.match(/^lock: \d+\/\d+ stages unchanged.*$/m)![0]})` }
      : { ok: false, msg: `no lock log in ${dir} naming ${full.slice(0, 9)} on its first line with a \`lock: N/M stages unchanged\` line` });
  }
  const ok = parts.every((p) => p.ok);
  return say(ok, parts.map((p) => `${p.ok ? '' : 'RED '}${p.msg}`).join('; '));
}

export const laneOf = (branch: string) => branch.replace(/^(origin\/)?t-/, '').toUpperCase();
/**
 * The lane's folder at <tip>: the branch's own name (t-eng-fall -> ENG-FALL) when reference/qa-reports/ holds that folder; else the ONE
 * qa-reports folder the branch's own commits (not on <main>) wrote to (t-eng-accept's logs are under ENG-TOOLS, its brief's name; the
 * lead 12-12). Null, with the folders found, when neither settles it (then pass --lane).
 */
export function laneFor(tip: string, branch: string, o: { cwd?: string; main?: string } = {}): { lane: string | null; how: string } {
  const named = laneOf(branch);
  if (git(o.cwd, 'ls-tree', '--name-only', tip, '--', `reference/qa-reports/${named}/`).trim()) return { lane: named, how: 'the branch name' };
  let own: string[] = [];
  try {
    own = [...new Set(git(o.cwd, 'log', '--name-only', '--format=', `${o.main ?? 'origin/main'}..${tip}`, '--', 'reference/qa-reports/').split('\n')
      .map((f) => f.split('/')[2]).filter((d): d is string => !!d && !d.includes('.')))];
  } catch { /* no main here: the branch name only */ }
  return own.length === 1 ? { lane: own[0], how: `the one qa-reports folder the branch wrote (no ${named}/)` } : { lane: null, how: `no ${named}/; the branch wrote ${own.length ? own.join(', ') : 'no qa-reports folder'}` };
}
export const kindOf = (lane: string): Kind | null => (/^ENG-/.test(lane) ? 'engine' : /^(DIRECT|LEVEL)-/.test(lane) ? 'level' : null);

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const argv = process.argv.slice(2);
  const opt = (k: string) => { const i = argv.indexOf(k); if (i < 0) return undefined; const v = argv[i + 1]; argv.splice(i, 2); return v; };
  if (argv[0] === '--list') {
    const files = argv[1] === 'unit' ? suiteFiles('HEAD') : argv[1] === 'touched' && argv[2] ? touchedTests(argv[2], 'HEAD').tests : null;
    if (!files) { console.error('usage: accept.ts --list unit | --list touched <base>'); process.exit(2); }
    for (const f of files) console.log(f);
    process.exit(0);
  }
  const laneArg = opt('--lane'), kindArg = opt('--kind'), base = opt('--base');
  const [branch, hash] = argv;
  if (!branch || !hash) { console.error('usage: npx tsx tools/team/accept.ts <lane-branch> <hash> [--lane NAME] [--kind level|engine] [--base <hash>]'); process.exit(2); }
  try { git(undefined, 'fetch', '--quiet', 'origin', branch.replace(/^origin\//, '')); } catch (e) { console.log(`accept: FAIL ${branch}: could not fetch it: ${String((e as Error).message).split('\n')[0]}`); process.exit(1); }
  const tip = git(undefined, 'rev-parse', 'FETCH_HEAD').trim();
  const found = laneArg ? { lane: laneArg, how: '--lane' } : laneFor(tip, branch);
  if (!found.lane) { console.log(`accept: FAIL ${branch}: which lane? ${found.how}: pass --lane NAME`); process.exit(1); }
  const lane = found.lane;
  const kind = (kindArg ?? kindOf(lane)) as Kind | null;
  if (kind !== 'level' && kind !== 'engine') { console.error(`accept: lane ${lane} is neither ENG-* nor DIRECT-*/LEVEL-*: pass --kind level|engine`); process.exit(2); }
  const v = accept({ tip, hash, lane, kind, base });
  console.log(v.line);
  process.exit(v.ok ? 0 : 1);
}
