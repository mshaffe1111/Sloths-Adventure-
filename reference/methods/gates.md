# Method: gates (the automatic checks every change passes)
Last proven: 2026-11-01, kaizen-gates (built clipcheck, playerText.test, knowncheck, CI gates.yml). Owner of the last update: kaizen-gates helper.

## When to use it
- Before every report and every merge: run every gate below, in this order. LAWS.md law 5: never skip, loosen or "expected-fail" one.
- Scoped by what changed (LAWS.md law 5, Matt 2026-11-12 9:51 PM ET): a branch with NO game code change (only reference/ docs or a
  read-only tool; nothing under src/, no seed list, asset, build or CI config) runs the fast gates: tsc, roadmapcheck, knowncheck,
  generality, and the tool's own tests or --check. The full set always runs on the integration head before any test link, PR or release.
- Member branches that touch game code (Matt, 11-14): tsc, the full unit tests, and the checks for what they touched (their stages' seed
  lists, bots, locks; drawcheck/clipcheck/kbdcheck only if drawing, screens or the survey page changed; buildcheck only if the build path
  or a stage's build changed). Every gate runs once on the integration head before Matt sees anything; CI runs all before main.
- **THE FULL SET, named (D96, 11-20):** a final or integration run = every `run:` line in .github/workflows/gates.yml (tsc, artcheck,
  vite build + chunkcheck, knowncheck, generalitycheck, **coveragecheck** (`npx tsx tools/difficulty/coveragecheck.ts`), roadmapcheck,
  **timecheck** (`node tools/timecheck.mjs`; both need `git fetch --unshallow` in a container), clipcheck, kbdcheck, drawcheck, every
  registered seed list (`registrycheck.ts --lists` then seedlist each), **paintcheck parts 0/3 1/3 2/3**, the CI tool line, **tipwalk**
  (`npx tsx tools/engine/tipwalk.ts --layouts 4`), **registrycheck** (`npx tsx tools/engine/registrycheck.ts`), tierBots, buildcheck ALONE)
  + the unit suite in shards + for a level or engine change: lockall vs the integration base with --intended, funcheck, castBots.
  CLAUDE.md's Checks paragraph does not name coveragecheck, registrycheck, tipwalk, paintcheck or timecheck: a packet that says
  'the CLAUDE.md list' MUST add them (BUILD-25b skipped three; ENG-SNAP found coverage + registry red on 2-5).
- When a defect escapes (CONTINUOUS-IMPROVEMENT.md): the countermeasure is a new check here (L3), built with "Adding a new check" below.
- **A look rule reads what was DRAWN, inputs included (D136, CI #87, 11-26):** every input of a paint/look rule (paintcheck, paintFall's soilOvers,
  sideWall, soilShorts) comes from the drawer's own output or its exported regions (e.g. groundSoil's per-region `clip`); an input the rule
  works out for itself is an ASSUMPTION, named as one in the rule's comment, with its own planted case. soilOvers assumed a ceiling clip
  for every region and passed 2-8's porch pillar.

## The gates (what each catches, how long, where)

| # | Command | Catches | Time here / in CI |
|---|---|---|---|
| 1 | `npx tsc --noEmit -p .` | type errors | about 2 min / in publish |
| 2 | `npx tsx --test src/audio/*.test.ts src/game/*.test.ts src/components/*.test.ts src/components/**/*.test.ts src/game/gen2/*.test.ts src/game/gen2/worlds/*.test.ts src/game/art/*.test.ts` | every unit test, including `artUse.test.ts` (art made but never drawn) and `playerText.test.ts` (repeated, look-alike or filler player text; a journal page that repeats a line) | over 25 min in this container (run it in the background) / 6 shards side by side |
| 3 | `BASE_PATH=/Sloths-Adventure-/ npx vite build` | build errors, any asset over 4 MiB. Built with the deploy's base (deploy.yml), so the files measured are the files that ship: the base is written into every picture's address inside the scripts, and a plain build is smaller (D45: 0.9.6 shipped 254 B over the budget while a plain build passed) | about 10 s |
| 3b | `node tools/perf/chunkcheck.mjs` (after the build) | (a) a build whose base is not the deploy's (`CHUNKCHECK_BASE`, default /Sloths-Adventure-/): not the build that ships; (b) a JS file over 3,994,304 B, 200 KB under Workbox's 4 MiB precache limit; (c) a start file that imports the main script, or an import loop among the start files. Prints each file's size and spare. The game is split into layered STATIC files by `tools/perf/chunkplan.mjs` (EN-S, 2026-11-11: main 3,968,909 -> 652,890 B; data, sound, the stage kit, each world's parts, the generators, the runs, the guardians, the puzzle rooms, the story; React is 'vendor'): every file is preloaded by index.html and precached, and a layer imports only the layers under it, so the code runs in the order it did in one file. To add a world, add its layer to `LAYERS` there; `src/game/chunkGate.test.ts` holds the layering, this gate's planted failures, and gates.yml's build to deploy.yml's base. A late `import()` of anything a stage needs must wait for it before the stage is built (as the seed lists do, methods/seed-list.md). `node tools/perf/bundlereport.mjs` prints what each file is made of. `CHUNKCHECK_BUDGET=<bytes>` to try a budget | seconds / gates job |
| 4 | `node tools/perf/artcheck.mjs` | an image over 4096 px on a side | seconds |
| 5 | `node tools/perf/knowncheck.mjs` | a known-defect list that GREW (clipknown, playerText.known, limits.json, artUse.allow, generality.known) compared with main | seconds |
| 5b | `node tools/roadmapcheck.mjs` | open work with no R-id on reference/ROADMAP.md: a defect left for roadmap / next week / later, a known or allow list (and each clipknown group, each playerText.known key), a NEXT.md; a done item whose PR or commit is not in the history; a reused id | seconds / in the gates job (needs fetch-depth 0) |
| 5c | `npx tsx tools/engine/generalitycheck.ts` | engine code that names one stage (R-165.123, D43): a stage id or a world's prefix in a string, a rule keyed to a world or stage number (`worldIndex === 9`, a `switch`, `[3, 4].includes(world)`), a seed number (`seed === 4106`, `layoutSeed: 77`, `setLayoutVariant(31)`), an x position of 1,000 px or more. Engine code = the core files (since PROOF-1 also clock, stageModes, ride, stillness, noise, heroNoise, saveFile; a listed file that is gone fails) and every .ts under src/game/gen2/ and src/game/predators/, minus world data, seed lists, per-stage data and tests (the tool lists each exemption with its reason). Read as tokens: comments and Dot's words never trip it | about 1 s / gates.yml |
| 6 | `node tools/perf/clipcheck.mjs` | menu text that overflows or is cut off, tap targets under 44 px, tap targets inside the phone's insets, on every menu screen and pop-up, 412x915 and 915x412, fresh/old/finished saves; the Stage Cleared card judged with nothing scrolled (a scroll box gives its buttons no pass, one off the screen counts) at the walk's size and at 390x844 / 844x390, with a planted 200 px taller card that must be caught every run (PROOF-1 violation 2: `cards: the planted too-tall stage-cleared card was NOT caught` means that rule broke); and the testers' link (`?ctest=1`) on the fresh save: front page, "I'm done" badge, end questions and sent screen, with a planted 26 px button that must be caught every run ("testers: the planted 26 px button was NOT caught" means the small-tap rule itself broke; added 2026-11-06, tester-page) | 270-290 s here / 179 s in CI (gates job about 4.5 min with setup) |
| 6b | `node tools/perf/kbdcheck.mjs` | the testers' page (#ctest): with a phone keyboard taking 30/40/50% upright (412x915) and 50/60% sideways (915x412), each text field (name, looked wrong, note), focused and after three typed lines, lies wholly in the visible part with its count, 16 px or more above the keyboard; a planted failure (keep-in-view off) must go red (added 2026-11-06, tester-page) | about 3 min |
| 7 | `node tools/perf/drawcheck.mjs` | per-frame canvas work over `limits.json` (gradients, shadows, blends, readbacks, full-screen layers, shrunk sheets) | about 6 min / own CI job, about 6.5 min with setup |
| 8 | `npx tsx tools/engine/seedlist.ts 1-1 --check` | a rolled stage's proven-seed list gone stale: a listed seed that no longer lays cleanly on Normal or Easy, or whose replayed plan is not its full search's stage (every part the lock hashes); a list under SEED_LIST_MIN (100, src/game/gen2/seedList.ts:29) or with a repeat. Rebuild with `npx tsx tools/engine/seedlist.ts 1-1` | measured 11-28 on 4 cores: 20 s to 4.5 min a list (mean about 2.4), PLUS a one-time cold start: a container's FIRST list took 9.5-13.7 min on 11-28 (TAIL-29e 2-4, TAIL-29g 1-6), later lists 25 s-3.7 min, so budget 14 min for the first list and keep every list of one tail in one warm container; 17 lists one after another is about 45 min; a release run splits them across two or three warm tails / `rolled` CI job |
| 8b | `npx tsx --test tools/engine/library.test.ts tools/engine/seedlist.test.ts tools/engine/yield.test.ts tools/inspect/travelBots.test.ts` | the engine tools' own tests, outside the suite glob (the section library, the seed-list writer, the seed yield, the travel bots; PROOF-1 violation 5). `src/game/ciTests.test.ts` (in the suite) reads every workflow's `tsx --test` command and fails on a test file no workflow runs, unless it is on its NOT_IN_CI list with a reason (shrink-only) | about 3 s / `rolled` CI job |
| 9 | `node tools/perf/buildcheck.mjs` | the stage-start build too slow for a phone: 1-1 built as Play does (a proven seed's plan replayed), Chromium at CPU x4, p95 over 150 ms on Normal or Easy (2026-11-06: 105 / 136 ms) | about 3 min here / `rolled` CI job |

In CI (`.github/workflows/deploy.yml`): the test shards and `gates.yml` (artcheck, the build and chunkcheck, knowncheck and clipcheck on one runner; drawcheck on its own runner) run side by side. `publish` needs all of them, so a failing gate blocks the live site.

## Reading a breach
- **clipcheck**: each line is `✗ <kind> <selector> "<text>" (<detail>)`, then where it was seen: `<screen> @ <up|side>/<fresh|old|done>`.
  - Kinds: `cut` (past an overflow-hidden box, or off the screen's side); `overflow` (bigger than a box that doesn't scroll); `small` (tap area under 44 px; the size is printed); `inset` (a tap target inside the notch, status-bar or gesture band).
  - The contact sheet `<out>/contact.jpg` shows each screen with the breaches outlined and numbered. `breaches.json` has them all.
  - `could not open: ...` (exit 2) means the walk got stuck, and a screenshot of where it stuck is named. Fix the walk step (a new pop-up in the way, a renamed class); never delete the step.
  - Narrow a re-run with `CLIPCHECK_ONLY=journal` (judge only matching screens) or `CLIPCHECK_WALKS=done:side` (one walk). The stale-entry check only runs on a full walk.
- **playerText.test**: the failing test is named `<list>: <rule>` or `journal page World N (<save>): ...`. `PLAYERTEXT_DUMP=1 npx tsx src/game/playerText.test.ts` prints every failure in full: the ids and the line.
  - "differ only in a number or name" means the line repeats with only the world, stage, number or number word changed. Write each line for its item.
- **knowncheck**: `✗ <file>: N entries ADDED` lists them. Remove them and fix the defect; a known list never grows.
- **roadmapcheck**: each `✗` names the orphan (a defect D#, a list file, a clipknown group, a NEXT.md) or the bad proof. Add the R-item (or cite the source on the right one) in reference/ROADMAP.md; never delete the source to get green. Method: reference/methods/roadmap.md.
- **generalitycheck**: `✗ NEW <kind>: <file>:<line>  <code>` is engine code naming one stage: move the fact into world data, the stage brief or a per-stage script, never into the known list. `✗ FIXED, still listed` means a known literal is gone or fewer: lower its `count` (or delete the entry) in `tools/engine/generality.known.json`. `--list` prints every hit with its line. A false positive (a name that is not a place) is renamed in the code, not listed.
- **drawcheck**: see PERFORMANCE-RULES §8.1. Each breach names the call sites (file:line). A PASS covers only the draw paths its scenarios reach (FIX-IDLE 11-20: no scenario stands Pokey still 4 s, so the idle melt was never measured): for a draw change, grep the raw results for the changed function, and measure it with drawcheck's own instrument when no scenario reaches it (R-165.361 adds an idle scenario).

## Known lists: shrink-only (LAWS.md law 5)
A new gate may start with the defects that already exist only if:
- the list can only shrink: `knowncheck.mjs` fails an added entry, and the gate itself fails an entry that no longer shows up ("stale known entry ... delete it");
- every entry carries its group or kind and an owner, and is in the defect log.

The lists:
- `tools/perf/clipknown.json` (`group`, `owner`). Tap and inset entries match by selector, text entries by selector and text.
- `src/game/playerText.known.json` (`key`, `kind`, `owner`).
- `tools/perf/limits.json` (`art.knownOver4096`, `blends.allowlist`).
- `src/game/artUse.allow.json`.
- `tools/engine/generality.known.json` (`file`, `kind`, `code`, `count`, `why`, `owner`): one entry per literal's code in a file, counted; knowncheck sees each counted occurrence as its own id.

When you fix a known defect, delete its entry in the same commit, or the gate fails.

## Adding a new check (the steps that worked for clipcheck and playerText)
1. **Start from the defect log.** Name the defect it would have caught, and write the rule as a pass/fail sentence.
2. **Copy the shape of the nearest gate.** A browser check copies `clipcheck.mjs`:
   - it builds with `vite build` into a temp folder and serves it with `vite preview`. The dev server's thousand modules were too slow for 6 pages at once: goto timeouts.
   - it runs its own server on a free port;
   - it seeds saves from ids read through `tsx` (`clipseed.ts`), so ids never go stale;
   - exit codes: 0 pass, 1 breach, 2 couldn't run.
   A text or data rule is a unit test in `src/game/*.test.ts`, so CI already runs it.
3. **Make the walk/inputs cover every state**: fresh, old (no play records) and finished saves; upright and sideways; scrolled to the end.
4. **Run it on main**, then go through every hit by eye (screenshots) and remove false positives in the rule, not by listing them. Those we hit:
   - text scrolled out of a scroll box is not cut;
   - glyphs poke out of a `line-height: 1` plaque by about a third of the font size;
   - a pop-in `scale()` shrinks the box mid-animation (wait for animations, and size tap targets by `offsetWidth`);
   - a vertical list doesn't scroll out of the sideways notch band.
5. **Run it twice** and compare: anything that comes and goes is a timing bug in the check. Fix it before you freeze the baseline.
6. **Freeze the baseline** as a known list (owner and group per entry). Add the list to `knowncheck.mjs` `LISTS`.
7. **Wire it in:**
   - the CLAUDE.md checks line;
   - this file's table;
   - PERFORMANCE-RULES §8 if it is a perf or screen gate;
   - tools/README.md;
   - `.github/workflows/gates.yml`. Prove the job on a real runner with a temporary `push:` trigger on your branch, then remove the trigger.
8. **Report** the runtime, every breach grouped by screen and cause (ranked by how visible it is on a phone), and the known list by owner.

## The bar
- Example 1: `node tools/perf/clipcheck.mjs` on main prints `PASS (58 known)` in about 270 s, with no "could not open".
- Example 2: on a branch that adds a pop-up with a 33 px Close button, it prints `✗ small ... "Close" (71x33 px tap area)` with the screen and the save.
- Example 3: on the whatsnew + journal-voice merge, it named the one new breach at once (the Satchel tab under the sideways notch).

## Checks before reporting
Every gate in the table, in order. Run the full unit suite in the background (it takes over 25 min here), and only send the report after it ends. Paste each gate's last line into the report.

## Pitfalls we already paid for
- 2026-11-01: `pkill -f "vite --port 4301"` from a Bash call killed the shell running it, because the pattern matched its own command line. Kill by PID, or use a pattern the calling command doesn't contain.
- 2026-11-01: the first clipcheck used the dev server, and 5 of 6 walks timed out on `goto`. Use build + preview.
- 2026-11-01: Playwright's `click()` waited behind a toast over the World Map arrow. Navigation taps use `el.click()` in the page; the check judges what is on screen, not Playwright's hit-testing.
- 2026-11-01: a fresh save opens "Who's exploring?" before the World Map. The walk judges that screen and picks a mode.
- 2026-11-01: the lead's two sightings (find hints, journal numbers sideways) didn't reproduce as cut text: the journal's right page is a small scroll box inside the scrolling Satchel, so the numbers sit below an inner fold. The check treats text you can scroll to as not cut, so a nested scroll box needs a human look (or a future check).

- 2026-11-01: the first CI run showed clipcheck green while it had crashed. Two causes: GitHub's default `run:` shell is `bash -e` with no pipefail, so `| tee` hid the exit code; and vite colours its "Local:" line in CI, so the readiness match never fired. Any step that pipes a gate's output sets `shell: bash` (pipefail), and logs are matched with ANSI codes stripped. Open a new gate's CI log once and read its last line; never trust the green tick alone.

- 2026-11-01: playerText first built each Journal page by calling stageEntry() once per stage. The Satchel builds the page with worldEntries(), which shares one used-lines set across the page, so the gate was judging a page no player sees. **A gate calls the same function the player's screen calls** (find it from the component: JournalBook → worldEntries).
- 2026-11-01: the merge rule for shrink-only lists: a known entry is deleted in the same commit that fixes it. Deleting it on a branch where the defect is still there fails that branch's own gate.

## Tried and didn't work
- Hard-coding unsafe-inset bands and ignoring CSS: headless Chrome's `env(safe-area-inset-*)` is 0, so the game placed things in the bands and every screen "failed". Chrome's CDP `Emulation.setSafeAreaInsetsOverride` (Chromium 153 here) makes `env()` real; use it.
- Counting every text line past an overflow-hidden ancestor: every scrolled list "failed". Stop the ancestor walk at a scroll box on that axis.

## To try
- A nested-scroll check: a scroll box inside a scroll box on the same axis, with text below the inner fold at rest.
- clipcheck at 360x800 as well (the smallest phones).
- Split the playerText Dot-line rule so control-test copies (`ctest.*`) of a lesson are allowed, if the lead agrees they're not player-facing.

## Report gates (run by the helper before it reports, not in CI)
- `node tools/art/icons/checkbase.mjs reference/qa-reports/<job>`: fails an "after" sheet shot on a stale or work-in-progress base (D23). Added 2026-11-02 (icons-painted, R-1.1).

- The suite (CI #85, 11-25): shards with run_in_background AND timeout 7200000, on a tree frozen except src/game/gen2/proven; a shard stopped by a time limit is not a result.
- Test runs on FULL trees (ENG-PLANT-CI-l, 11-25): the CI tool line and the suite read reference/ files; a sparse tree gives false reds. Sparse trees for castBots runs only.

## D168 sets miss tests that read source as TEXT (11-28, LANDER-609 and ENG-THORN-d)
A D168 set sized by imports misses the tests that read engine source as text: hurtFloor.test.ts (the general-by-data grep: no engine line
names what a floor IS; a doc comment saying 'thorn' turns it red) and others. Every engine landing adds them to its D168 set:
`git grep -l -E "readFileSync[(][^)]*(gen2|engine[.]ts|verdicts|pipeline|tower[.]ts|floor)" -- 'src/**/*.test.ts'` plus
src/game/gen2/hurtFloor.test.ts (THAT path: 16 tests on c8a6ee28d; 12-02 ENG-CAM31-a named src/game/hurtFloor.test.ts, a path in no tree, and
reported 208/208 without it; ENG-CAM31-b ran the real set: 224/224). Every test list is guarded before it runs:
`for f in $LIST; do git cat-file -e HEAD:$f || echo MISSING $f; done` prints nothing, and the expected count is written with the list
(11-28 list: hurtFloor, verdicts, judgedTable, seedListChunk, pieceHook, chasePiece, bossTells, bounceAura, movesJournal, w5QA5,
weatherDrift). Twice on 11-28 a comment broke hurtFloor.test (ENG-THORN-d box 4; R-165.609's fix at verdicts.ts:135).
THIRD TIME (12-02, ENG-LINE31-n's chain, caught at ENG-LAND31-a): a doc comment in pipeline.ts saying 'into the thorns' turned
hurtFloor.test #16 red, because the fix box's full suite did not finish in its box. So: ANY box that edits src/game/gen2/*.ts or
src/game/engine.ts runs the text-readers above (seconds each) BEFORE its first push, whether or not its full suite finishes; a box
that cannot say 'text-readers green' does not report its fix as done.
Also every test that ROLLS a toy through pipeline.ts by a harness (darkHarness, lureHarness, rootHarness: darkBots, dark, w3Lure,
lureBots...) joins every D168 set that touches pipeline.ts or its clock (11-28: R-165.615's clock moved darkBots.test:323's plant roll;
the import-sized set missed it). And a plant pinned to a roll must find that roll BY PROPERTY (D151), never by seed.
Long test files (dark.test, darkBots, the CI tool line, seed lists) run as tracked background tasks with a timeout of 90 minutes or more:
the tool's 30-minute default kills them with NO counts (11-28: boxes t and u lost dark.test + darkBots twice). Two at a time on 4 CPUs at most.

## A shard's totals name a file it holds (11-30, TAIL-MOON)
ENG-MOON-c reported shard 3's counts as 'shard 1/3'; the lead told the tail to skip shard 1 on that label, and shard 1's 217 files never
ran. Every shard's totals line now names one test file it holds (from its own log), so a mislabelled or duplicated shard is visible
before anyone trusts it; a landing's freeze carries all three, each with its file.

## A file list is guarded before a run (11-30, ENG-THORN-g)
An empty list handed to `npx tsx --test` runs EVERY test in the repo. ENG-THORN-g's dark-files command read its list from a JSON that failed
to parse, ran the whole repo on both trees for 1 h 43 min, slowed every other gate in the container (envW2.test then hung for 99.8 min
and was killed) and wrote over the dark-file records. Every run that takes a list guards it first: `[ -n "$F" ] || { echo "EMPTY LIST"; exit 1; }`,
and its log's first line prints the count of files it was given. A shard with a killed test is NOT a pass: that shard runs again on a
quiet container (a test that passes alone does not stand in for its shard).

## Every total is checked against the expected count (11-30, ENG-BOTS31-h)
`node --test` given a wrong path runs whatever files it finds and exits 0: a box's importer run read '36/36, EXIT 0' when the set holds 86
tests. A counts line is only proof when its '# tests N' matches the number the set is known to hold: write the expected N next to every
total (from the last good run or the file list), and a mismatch is a red, not a pass.

## A proof still comes from the built page (12-01, KIT-W3a-ai, CI #120)
A still offered as proof of a draw or look change is taken from a FRESH load of the BUILT page (vite build, then a new browser page), never
from a dev server after a hot reload, which can draw live what the built page does not. The report names the build hash beside each still.

## A run longer than the box gets its own container (12-02, ENG-LINE31-m; four boxes in a row lost darkBots whole)
darkBots.test.ts whole runs on ONE CPU for 30-40+ minutes and prints only at the end. A box that starts it beside its fix work either
waits (its tests unrun at the line) or loses the run when its container goes. Any run expected past 20 minutes is its own lane, or is
left to the landing's freeze; a fix box runs the files it changed, each alone, and never waits on such a run.

## Cite a CI line by its command; run the suite glob as CI does (12-02, PROOF31-b; approved by the lead)
A brief names a CI step by its command text (`grep -n 'tsx --test tools/' .github/workflows/gates.yml` on the tree under test), never by a
line number: the lead's 'gates.yml:100' was :157 on the frozen landing. The suite glob runs in plain bash (no `shopt -s globstar`): with
globstar on, src/components/**/ expands to 727 files instead of CI's 706. Print `ls $SUITE | wc -l` first and check it. A shard's red
set is compared only against the files that shard holds (`ls $SUITE | awk 'NR%3==i%3'`); two new files rotate every later file to
another shard, so only the three-shard total compares to an earlier freeze.

## A pushed log is a .txt, checked with ls-files (12-02, PROOF31-c and PROOF31-d)
`*.log` is git-ignored: two proof lanes' first log pushes committed nothing (one re-ran 2-9 from the start). Every run's log is written as
`<name>.txt` (or added with `git add -f`), and after each push `git ls-files <dir>` names it. A brief that says "logs ending 'EXIT n'" means
a .txt file.

## A merge ruling reads what the clean side brings, not only the conflicts (12-02, the lead's KIT-W3a-an ruling)
The lead ruled darkBots.test.ts's five conflicted hunks to the line's side; the auto-merged lines around them called readyDraft('3-1'),
a row the kit had removed (box al moved 3-1 to rollByNumber), so darkBots, towerBeds and lureBots threw on load on the merged kit. tsc
cannot see a row lookup. Before any merge ruling: list what each side REMOVED (`git diff --diff-filter=D` and the deleted exports, rows and
registry keys in `git diff <base>..<side>`), then `git grep` the trial-merged tree (`git merge-tree --write-tree`) for every call into
them. A hit is ruled with the conflicts, in the same message.

## An expected count names its base file, and that file is pushed (12-02, ENG-CAM31-a; the lead's brief)
A brief said 'lockall --check (same set as c8a6ee28d's 89/102)'; the 89/102 came from a lock saved from main d64312fb2 in a proof lane's container
and never pushed, so the member checked an old release lock (0.9.6: 42/102) and proved nothing. Every expected lock, list or suite count in a
brief names the FILE or HASH it was taken against, by path on a pushed branch. A lane that saves a base file to compare against pushes it with
its report. A change meant to move NO layout (a camera, a renderer, a HUD) is proven directly: `lockall.ts --layouts 16 --out` on its own base
and on the fix, then `cmp` the two files: identical, or every differing stage named.

## A gate's read that fails FAILS the gate by name; never row lines or a skip (12-02, R-165.680, ENG-RMCHK-a's proposal, adopted)
roadmapcheck read `git log --format=%s HEAD` through execFileSync's default 1 MiB buffer; on the World 3 line (1,095,468 B of subjects)
the read threw ENOBUFS, a try/catch turned it into an empty answer, and the gate printed 38 false 'PR #N has no merge commit' lines.
knowncheck had the same shape: a failed `git show base:list` read as 'a new list' and SKIPPED the list, a false PASS. The rule for every
gate: a read whose failure can change a verdict (git, a file, a child process) either answers or FAILS the gate with exit 2 naming the
read and its error; a 'no' answer is accepted only by the exact exit status that means 'no'; and a read whose size grows with history or
stage count reads only what it needs, with a buffer sized for it. Each such gate carries a planted test that runs the REAL tool on a
throwaway repo (tools/roadmapcheck.test.mjs, tools/perf/knowncheck.test.mjs; both on gates.yml's CI tool line).
A merge INTO a branch takes its expected count from THAT branch's own last log plus what the merge adds, never from the other side's log
(12-02, KIT-W3a-aq: the lead's brief said 224 from the engine line's readers; the kit's own playerText.test.ts carries 5 more tests, so
229 was right; the member named the difference by file).
