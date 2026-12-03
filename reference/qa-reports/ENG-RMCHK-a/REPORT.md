# ENG-RMCHK-a: the roadmap check reads its whole history (REPORT)

**EXACT NEXT STEP (stamped Wed 12/2 5:55 PM ET):** the lead rules (1) copying t-tool-rmchk-lead @ 8e419d8ad's five files onto its branch, (2) taking
t-tool-rmchk @ (this commit) into the line's next daily batch, and (3) the named-not-fixed reads in the "Spread" table (none changes a CI verdict).
Separately: the lead's branch fails roadmapcheck on REAL lines (FAIL (14): PR #77, #78, #81 are merged on origin/main but not into
ccr-44890de1-9ymp4v; identical before and after this fix, logs/lead/L4, L5). That is a merge-from-main job, not a tool defect.

## What was wrong
tools/roadmapcheck.mjs read `git log --format=%s HEAD` with Node's default 1 MiB maxBuffer and swallowed every git error (tryGit).
At c8a6ee28d (9025 commits, 1,095,468 B of subjects) the read threw ENOBUFS, the merged set came back empty, and 38 false
"PR #N has no merge commit" lines printed. Root cause: a read whose failure changes a verdict was allowed to fail silently.

## The fix (two branches)
- **t-tool-rmchk** (from c8a6ee28d): red 83e6c280b, fix 190343c68, knowncheck red 16be5c274, fix 23382e761, test on shared lists 466893c8f.
- **t-tool-rmchk-lead** (from origin/ccr-44890de1-9ymp4v ab690139a): 8e419d8ad, ONLY tools/roadmapcheck.mjs, tools/roadmapcheck.test.mjs,
  tools/perf/knowncheck.mjs, tools/perf/knowncheck.test.mjs, .github/workflows/gates.yml (:100). The lead's own roadmapcheck (its
  shallow-clone noProofs path) and knowncheck (its shorter LISTS) were patched in place, not overwritten.

roadmapcheck now reads `git log --merges --format=%s HEAD` (84,995 B on c8a6ee28d; 256 MiB buffer) and every git read either answers
or FAILS by name (exit 2), stopping check 5 so no proof line is ever built from a read that did not answer.

### Every git call site in tools/roadmapcheck.mjs
| Read | Could a swallowed failure change a verdict? | Now |
|---|---|---|
| rev-parse HEAD | it read as "not a git checkout" (exit 2): loud, but a git that would not start was misnamed | ask([128]): 128 = not a checkout (same message); anything else FAILs naming the read |
| rev-parse --is-shallow-repository | YES: null read as "not shallow", so proofs were judged on a cut history (false row lines) | git(): a failure FAILs by name |
| log --format=%s HEAD | YES: the defect (38 false lines) | log --merges, 256 MiB buffer; a failure FAILs by name |
| merge-base --is-ancestor s HEAD | YES: a failed read read as "not an ancestor" (a false "commit not in history") | ask([1]): 0 yes, 1 no, anything else FAILs |
| cat-file -e s^{commit} | YES, same false line | ask([1,128]), asked first: 128 = no such commit (same verdict as before for an unknown sha) |
| for-each-ref --contains s | YES: null read as "on no branch" | git(): a failure FAILs by name |

## Proof (each with its counts line; logs under logs/)
- RED, roadmapcheck.test.mjs on c8a6ee28d's tool: **0 pass 2 fail**, both print the false "PR #7 has no merge commit" (01).
- GREEN: **2 pass 0 fail** (02).
- c8a6ee28d full history (`git fetch --unshallow`): old tool **FAIL (38), 38 no-merge lines, EXIT 1** (03-old-tool-c8a6ee28d) -> fixed
  **PASS, 0 no-merge lines, EXIT 0** (04-fixed-tool-c8a6ee28d). No real failure is left on the line.
- origin/main d64312fb (8197 commits, 955,443 B): old **PASS EXIT 0** -> fixed **PASS EXIT 0** (03/04-*-origin-main).
- --merges loses nothing: the PR-number set from all subjects equals the --merges set on both bases (79 merges each).
- tsc **EXIT 0** (05, 12; 4.5 s); ciTests.test.ts alone **4 pass 0 fail** (06, 11), and **3 pass 1 fail** with the gates.yml line removed,
  naming tools/roadmapcheck.test.mjs (06b): it sees the new file.
- CI tool line form, both new tests via tsx --test: **5 pass 0 fail** (13).
- Lead copy (logs/lead/): the tests against the lead's UNCHANGED tools **2 pass 3 fail** (L0); with the change **5 pass 0 fail** (L1);
  ciTests **4/0** (L2); tsc **EXIT 0** (L3); roadmapcheck **FAIL (14) -> FAIL (14), output identical** (L4, L5: real, see the top);
  knowncheck **PASS -> PASS, identical** (L6, L7).

## Spread (step 4): execFileSync/execSync with no maxBuffer in tools/ and src/
| Site | Output today (c8a6ee28d) | Swallowed failure changes a verdict? | Ruling |
|---|---|---|---|
| tools/perf/knowncheck.mjs:61 `git show base:file` (a CI gate) | largest list 36,534 B (src/game/artUse.allow.json); grows with art and stages | **YES: a failed read was "a new list" and the list was SKIPPED, so an added entry PASSED** | FIXED, red first: knowncheck.test.mjs **2/1 red -> 3/0 green** (14, 15); git's own "does not exist in" answer stays a new list; any other failure FAILs naming the read (exit 2); c8a6ee28d output identical before/after (09, 10) |
| tools/perf/knowncheck.mjs base(): rev-parse --verify --quiet x3, merge-base | under 100 B | a "no" is still null (the design); a read that did not run now FAILs by name | FIXED with the above |
| tools/art/icons/checkbase.mjs:20 `git diff --name-only m HEAD -- src` | 2,881 B vs origin/main | no: it throws (not swallowed); no workflow runs it | named, left |
| tools/art/icons/base.mjs (rev-parse, merge-base, status --porcelain src) | under 1 KB | no: throws; not in a workflow | named, left |
| tools/inspect/c1judge.ts:117 tryGit (rev-parse HEAD, merge-base --is-ancestor) | under 100 B | fails CLOSED (a failed read refuses), not a false pass; not in a workflow | named, left |
| tools/validate/world1.ts:305 merge-base swallowed | under 100 B | no: only the report's base label ("?") | named, left |
| tools/validate/mechtable.ts:71, tools/testlink/vite.testlink.config.ts:14,23 (log -1, rev-parse --short) | under 100 B | no: stamps only | named, left |
| 20 non-git calls (ffmpeg/ffprobe/esbuild/python/npx tsx in tools/audio, art, story-delivery, music, inspect/vineFeelClip) | ffmpeg -loglevel error: near 0 B; voices/sample/build.mjs's esbuild bundle and art/slide74 centres JSON are the only real stdout | no: none is a gate, none swallows | named, left |

## Polish check (the check's own output, read as a person would; real runs in logs/16)
- A failed read now says what failed and why, once, instead of a run of false row lines. roadmapcheck (planted git dying on log):
  `✗ the proof checks could not read git, so no done item's PR or commit was judged: git log --merges --format=%s HEAD failed (exit 128: fatal: planted read failure)` then `FAIL (1)`, exit 2.
- knowncheck: `✗ <list>: NOT JUDGED, the base could not be read: git show <base>:<list> failed (exit 128: fatal: planted read failure)` then
  `FAIL (a git read failed; the known lists were not all compared with the base)`, exit 2. Before, the same run printed nine "new list" notes and PASS.
- On every real base the output is byte-identical to before except the 38 false lines gone on c8a6ee28d.

## Learned
- A tryGit that returns null for every failure mixes git's "no" (an exit status) with "the read never ran" (ENOBUFS, ENOENT, a signal).
  Only git's documented exit statuses are answers; a spawn error is never an answer. Read only what the verdict needs (--merges).
- A planted git on PATH is a cheap, real way to make any git read fail in a test, through the tool's own code path.
- Patch the lead's copy in place; copying the line's file over it would have brought back three lists the lead had removed from knowncheck
  (caught by diffing before commit).
- Proposed rule for the gates method (lead's ruling): "a gate's read whose failure can change a verdict FAILs by name; a gate never turns a
  failed read into row lines or a skip."

Lessons applied: D88 (the new behaviour run over every branch's real text: c8a6ee28d, origin/main, the lead's branch), D92 (the CI tool
line's tests and ciTests re-run after each change), the bar (no claim without its counts line; each count names its base).
