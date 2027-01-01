/**
 * The known-list check (LAWS.md law 5, reference/methods/gates.md): every list of known defects a gate carries may only SHRINK.
 *
 *   node tools/perf/knowncheck.mjs                (seconds; exit 1 when a list gained an entry, 2 when a git read failed: it names it)
 *   KNOWN_BASE=<commit> node tools/perf/knowncheck.mjs
 *
 * It compares each list with the same file at the base: KNOWN_BASE if set, else main (origin/main, or main), and when the work is
 * already on main (the deploy run), the commit before it (HEAD^1, the first parent: main before the merge). Any entry the base
 * doesn't have fails: a known list never grows, not on a branch and not in a merge. (The other half of shrink-only, failing a fixed
 * entry that is still listed, is done by each gate itself: clipcheck and playerText.test.ts.)
 * A list that the base doesn't have yet is new: it passes, with a note.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
// each list: its file, and how to read an entry's identity from it
const LISTS = [
  { file: 'tools/perf/clipknown.json', ids: (j) => j.known.map((k) => (k.kind === 'small' || k.kind === 'inset' ? `${k.kind}|${k.sel}` : `${k.kind}|${k.sel}|${k.text.replace(/\d+/g, '#').slice(0, 40)}`)) },
  { file: 'src/game/playerText.known.json', ids: (j) => j.known.map((k) => k.key) },
  { file: 'tools/perf/limits.json', ids: (j) => [...(j.art?.knownOver4096 ?? []).map((f) => `art>4096|${f}`), ...(j.blends?.allowlist ?? []).map((a) => `blend|${a.site}|${a.mode}`)] },
  // (the generality gate's debt, tools/engine/generalitycheck.ts: one id per counted literal, so a raised count is an added id)
  { file: 'tools/engine/generality.known.json', ids: (j) => j.known.flatMap((e) => Array.from({ length: e.count }, (_, i) => `${e.file}|${e.kind}|${e.code}#${i + 1}`)) },
  // (test files no CI workflow runs, src/game/ciTests.test.ts; R-165.143)
  { file: 'src/game/ciTests.known.json', ids: (j) => j.known.map((k) => k.file) },
  // the meter's known coverage gaps (METER-2a, R-165.272): a piece a built stage uses with no bot or no channel, one id per missing half
  { file: 'tools/difficulty/coverage.known.json', ids: (j) => j.known.flatMap((k) => k.missing.map((h) => `${k.id}|${h}`)) },
  // (R-165.292: a painted style drawn through code terrain by its size, tools/engine/paintcheck.ts; one id per stage, style, height, look)
  { file: 'tools/engine/paintcheck.known.json', ids: (j) => j.known },
  // (R-165.487: the soil's depth steps on 2-7 the day 2-6 landed with the gate, tools/engine/paintcheck.ts; one id per stage, setting, seed, strip, bank)
  { file: 'tools/engine/depthSteps.known.json', ids: (j) => j.known.map((k) => k.id) },
  // hero sheets not on the plain pose's fur colour yet (ART-HERO, R-165.378; heroClipsBody.test.ts): one id per sheet
  { file: 'src/game/heroBody.known.json', ids: (j) => j.known.map((k) => k.sheet) },
  // (ENG-SLOT: the live walk-under slots the day levelCheck's rule landed; walkUnderSlot.test.ts fails one that is gone, still listed)
  { file: 'src/game/walkUnderSlot.known.json', ids: (j) => j.known.map((k) => k.id) },
  // (ENG-W5H 12-31: the jumps guardianJumps.test.ts found the day it was written, not cured yet; it fails one that is cured and still listed)
  { file: 'src/game/guardianJumps.known.json', ids: (j) => j.known.map((k) => `${k.id}|${k.round}|${k.part}|${k.from}|${k.kind}|${k.img}`) },
  // (ENG-W5T 12-31: found ways that go down through a floor, tools/validate/wayFaults.test.ts; one id per fault, so a raised number is an added id; and the levels not read)
  { file: 'tools/validate/wayFaults.known.json', ids: (j) => [...j.known.flatMap((k) => Array.from({ length: k.count }, (_, i) => `${k.id}#${i + 1}`)), ...j.notRead.map((q) => `not read|${q.level}`)] },
  { file: 'src/game/artUse.allow.json', ids: (j) => (Array.isArray(j) ? j : Object.keys(j)).map((x) => (typeof x === 'string' ? x : x.id ?? JSON.stringify(x))) },
];

// Every git read answers or FAILS the check by name (ENG-RMCHK-a, 2026-12-02): a swallowed `git show` once read as "a new list" and
// skipped the list, so an added entry passed. git(...) throws a GitReadError naming the command and the error; tryGit(...) is for
// questions git answers "no" to with its exit status (rev-parse --verify --quiet: 1; merge-base with no common ancestor: 1), and
// still throws when the read did not run (no git, a buffer wall, a signal).
class GitReadError extends Error {}
const why = (e) => (e.code ? `${e.code}` : e.signal ? `killed by ${e.signal}` : `exit ${e.status}`) + ((e.stderr ?? '').toString().trim() ? `: ${(e.stderr ?? '').toString().trim().split('\n')[0]}` : '');
const gitRaw = (a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const git = (...a) => { try { return gitRaw(a); } catch (e) { throw new GitReadError(`git ${a.join(' ')} failed (${why(e)})`); } };
const tryGit = (...a) => {
  try { return gitRaw(a); }
  catch (e) { if (!e.code && !e.signal && typeof e.status === 'number') return null; throw new GitReadError(`git ${a.join(' ')} failed (${why(e)})`); }
};
/** the list at the base, or null when git answers that the base doesn't have that path (a new list); any other failure throws */
const atBase = (b, file) => {
  try { return gitRaw(['show', `${b}:${file}`]); }
  catch (e) {
    if (!e.code && !e.signal && e.status === 128 && /does not exist in|exists on disk, but not in/.test(String(e.stderr ?? ''))) return null;
    throw new GitReadError(`git show ${b}:${file} failed (${why(e)})`);
  }
};

function base() {
  if (process.env.KNOWN_BASE) return process.env.KNOWN_BASE;
  const head = tryGit('rev-parse', 'HEAD');
  for (const ref of ['origin/main', 'main']) {
    const r = tryGit('rev-parse', '--verify', '--quiet', ref);
    if (!r) continue;
    // on main itself (the deploy run): judge this commit against main before it
    if (r === head) return tryGit('rev-parse', '--verify', '--quiet', 'HEAD^1') ?? r;
    return tryGit('merge-base', ref, 'HEAD') ?? r;
  }
  return tryGit('rev-parse', '--verify', '--quiet', 'HEAD^1');
}

let b;
try { b = base(); } catch (e) {
  if (!(e instanceof GitReadError)) throw e;
  console.log(`known-list check: could not find the base: ${e.message}: FAIL`); process.exit(2);
}
if (!b) { console.log('known-list check: no base commit to compare with (a shallow clone? fetch main): FAIL'); process.exit(2); }
console.log(`known-list check against ${b.slice(0, 8)}`);
let added = 0;
for (const l of LISTS) {
  const now = l.ids(JSON.parse(fs.readFileSync(path.join(root, l.file), 'utf8')));
  let was;
  try { was = atBase(b, l.file); } catch (e) {
    if (!(e instanceof GitReadError)) throw e;
    // a read that failed is not a new list: the list was not judged, so the check cannot pass
    console.log(`✗ ${l.file}: NOT JUDGED, the base could not be read: ${e.message}`);
    console.log('FAIL (a git read failed; the known lists were not all compared with the base)');
    process.exit(2);
  }
  if (was === null) { console.log(`  ${l.file}: new list (${now.length} entries), not on the base yet`); continue; }
  const before = new Set(l.ids(JSON.parse(was)));
  const extra = [...new Set(now)].filter((x) => !before.has(x));
  const gone = [...before].filter((x) => !now.includes(x)).length;
  if (extra.length) {
    added += extra.length;
    console.log(`✗ ${l.file}: ${extra.length} entr${extra.length === 1 ? 'y' : 'ies'} ADDED (a known list only shrinks; fix the defect instead):\n    ${extra.join('\n    ')}`);
  } else console.log(`✓ ${l.file}: ${now.length} entries${gone ? `, ${gone} fewer than the base` : ''}`);
}
console.log(added ? 'FAIL' : 'PASS');
process.exit(added ? 1 : 0);
