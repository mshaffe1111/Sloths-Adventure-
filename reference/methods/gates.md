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
- **Every look at a picture runs at 412x915 AND at 390x844, both at full sharpness (deviceScaleFactor 2 or more), and sideways** (the lead, 2026-12-31).
  The story stood 15 to 45 px short at the top of 217 pictures at 412x915, a dark band on most big phones, for weeks: at 390x844, or at sharpness 1 or
  1.5, it is not there. clipcheck walks 412x915 at sharpness 1: it judges the words and the buttons, not the pictures.
- When a defect escapes (CONTINUOUS-IMPROVEMENT.md): the countermeasure is a new check here (L3), built with "Adding a new check" below.

## The gates (what each catches, how long, where)

| # | Command | Catches | Time here / in CI |
|---|---|---|---|
| 1 | `npx tsc --noEmit -p .` | type errors | about 2 min / in publish |
| 2 | `npx tsx --test src/audio/*.test.ts src/game/*.test.ts src/components/*.test.ts src/components/**/*.test.ts src/front/*.test.ts src/game/gen2/*.test.ts src/game/gen2/worlds/*.test.ts src/game/art/*.test.ts` | every unit test, including `artUse.test.ts` (art made but never drawn) and `playerText.test.ts` (repeated, look-alike or filler player text; a journal page that repeats a line) | over 25 min in this container (run it in the background) / 6 shards side by side |
| 3 | `BASE_PATH=/Sloths-Adventure-/ npx vite build` | build errors, any asset over 4 MiB. Built with the deploy's base (deploy.yml), so the files measured are the files that ship: the base is written into every picture's address inside the scripts, and a plain build is smaller (D45: 0.9.6 shipped 254 B over the budget while a plain build passed) | about 10 s |
| 3b | `node tools/perf/chunkcheck.mjs` (after the build) | (a) a build whose base is not the deploy's (`CHUNKCHECK_BASE`, default /Sloths-Adventure-/): not the build that ships; (b) a JS file over 3,994,304 B, 200 KB under Workbox's 4 MiB precache limit; (c) a start file that imports the main script, or an import loop among the start files. Prints each file's size and spare. The game is split into layered STATIC files by `tools/perf/chunkplan.mjs` (EN-S, 2026-11-11: main 3,968,909 -> 652,890 B; data, sound, the stage kit, each world's parts, the generators, the runs, the guardians, the puzzle rooms, the story; React is 'vendor'): every file is preloaded by index.html and precached, and a layer imports only the layers under it, so the code runs in the order it did in one file. To add a world, add its layer to `LAYERS` there; `src/game/chunkGate.test.ts` holds the layering, this gate's planted failures, and gates.yml's build to deploy.yml's base. A late `import()` of anything a stage needs must wait for it before the stage is built (as the seed lists do, methods/seed-list.md). `node tools/perf/bundlereport.mjs` prints what each file is made of. `CHUNKCHECK_BUDGET=<bytes>` to try a budget | seconds / gates job |
| 4 | `node tools/perf/artcheck.mjs` | an image over 4096 px on a side | seconds |
| 4b | `node tools/perf/filelist.mjs <dist> --walk` (a build made with `RECORD=1`; without `--walk`: seconds, no browser) | the list of what each level fetches ahead (`src/game/stageFiles.json`) gone stale: a picture the build ships that is on no level's list and not in `tools/perf/filelist.nolevel.json` (pictures no level draws: menus, stories, photographs); and, walked in the game itself, a file that a level this change touches, or one level of each world, asks for off its list (12-25: three new pictures went in with no recording, and nothing was red). Fix: `node tools/perf/recordfiles.mjs <dist> --only <levels>`, never a hand edit to add a file. Not seen: a picture already on one level's list that a level not walked now draws too; the whole list is recorded again at each release (about 17 min) | 2 min 21 s and 2 min 24 s here for 14 levels (4 cores) / in the `gates` job |
| 5 | `node tools/perf/knowncheck.mjs` | a known-defect list that GREW (clipknown, playerText.known, limits.json, artUse.allow, generality.known) compared with main | seconds |
| 5b | `node tools/roadmapcheck.mjs` | open work with no R-id on reference/ROADMAP.md: a defect left for roadmap / next week / later, a known or allow list (and each clipknown group, each playerText.known key), a NEXT.md; a done item whose PR or commit is not in the history; a reused id | seconds / in the gates job (needs fetch-depth 0) |
| 5c | `npx tsx tools/engine/generalitycheck.ts` | engine code that names one stage (R-165.123, D43): a stage id or a world's prefix in a string, a rule keyed to a world or stage number (`worldIndex === 9`, a `switch`, `[3, 4].includes(world)`), a seed number (`seed === 4106`, `layoutSeed: 77`, `setLayoutVariant(31)`), an x position of 1,000 px or more. Engine code = the core files (since PROOF-1 also clock, stageModes, ride, stillness, noise, heroNoise, saveFile; a listed file that is gone fails) and every .ts under src/game/gen2/ and src/game/predators/, minus world data, seed lists, per-stage data and tests (the tool lists each exemption with its reason). Read as tokens: comments and Dot's words never trip it | about 1 s / gates.yml |
| 5d | `node tools/timecheck.mjs` (`--range A..B`, `--since YYYY-MM-DD --rev B`) | a dated ET time a commit added to STATE, LESSONS, a handoff, a packet or a QA REPORT.md that is later than that commit's own time (+2 min grace), judged on the lines still at the head, blamed to the commit that last wrote them; plans and deadlines ("by 7:30 PM", "~9 PM", "box 8:30 PM") are not stamps; fix a breach by correcting the stamp in a later commit, never by rewriting history (R-165.168, LESSONS D30) | seconds / in the gates job (needs fetch-depth 0) |
| 6 | `node tools/perf/clipcheck.mjs` | menu text that overflows or is cut off, tap targets under 44 px, tap targets inside the phone's insets, on every menu screen and pop-up, 412x915 and 915x412, fresh/old/finished saves; the Stage Cleared card judged with nothing scrolled (a scroll box gives its buttons no pass, one off the screen counts) at the walk's size and at 390x844 / 844x390, with a planted 200 px taller card that must be caught every run (PROOF-1 violation 2: `cards: the planted too-tall stage-cleared card was NOT caught` means that rule broke); and the testers' link (`?ctest=1`) on the fresh save: front page, "I'm done" badge, end questions and sent screen, with a planted 26 px button that must be caught every run ("testers: the planted 26 px button was NOT caught" means the small-tap rule itself broke; added 2026-11-06, tester-page) | 270-290 s here / 179 s in CI (gates job about 4.5 min with setup) |
| 6b | `node tools/perf/kbdcheck.mjs` | the testers' page (#ctest): with a phone keyboard taking 30/40/50% upright (412x915) and 50/60% sideways (915x412), each text field (name, looked wrong, note), focused and after three typed lines, lies wholly in the visible part with its count, 16 px or more above the keyboard; a planted failure (keep-in-view off) must go red (added 2026-11-06, tester-page) | about 3 min |
| 7 | `node tools/perf/drawcheck.mjs` | per-frame canvas work over `limits.json` (gradients, shadows, blends, readbacks, full-screen layers, shrunk sheets) | about 6 min / own CI job, about 6.5 min with setup |
| 8 | `npx tsx tools/engine/seedlist.ts 1-1 --check` | a rolled stage's proven-seed list gone stale: a listed seed that no longer lays cleanly on Normal or Easy, or whose replayed plan is not its full search's stage (every part the lock hashes); a list under 300 or with a repeat. Rebuild with `npx tsx tools/engine/seedlist.ts 1-1`. CI checks EVERY proven list (`registrycheck.ts --lists`), split over parallel `seedlists` matrix jobs of at most 4 lists each (R-165.278, 11-18: one job ran ~21 min for 10 lists and hit its limit on 0.9.9's publish): `seedplan` prints the matrix and each shard's lists (`registrycheck.ts --shards --print`); job i runs `--lists --shard i/n`, which exits 1 on a stale plan or an empty shard; `registrycheck.test.ts` proves every list lands in exactly one shard (1-40 lists). A list whose check is measured over `SHARD_MINUTES` (20 min; `CI_LIST_MINUTES`) is checked in PARTS on several jobs (ENG-SPLIT31, 12-06: the plan line `id p/k` runs `seedlist.ts <id> --check --part p/k`, every k-th seed from the p-th; the whole-list checks run in part 1; `tools/engine/listParts.ts` is the one definition, and `--shards` exits 1 on a plan that does not check every seed of every list once). A new list needs no YAML edit | about 2 min a list here / `seedlists` CI jobs |
| 8a | `node tools/joinlists.mjs --check` (`node tools/joinlists.mjs` writes them; the joiner's last step, once a release) | the lists written from the game itself gone stale. Today: the rolled stages' kept plans (`tools/engine/provenKept.ts`), what each proven plan's check did, so Play does not check again (1-6 stood still 11 s on a slowed phone, 12-30). They carry the generator's stamp (`tools/engine/genStamp.mjs`): any change to the builder, a kit or Dot's lines makes them stale; a player then waits as before, and `seedlist --check` (8) is red in CI, which also rebuilds every listed layout both ways and holds them alike. Write them last, after every lane is joined; never by hand | seconds; writing about 6 min on 4 cores / in the seedlists jobs |
| 8b | `npx tsx --test tools/engine/library.test.ts tools/engine/seedlist.test.ts tools/engine/yield.test.ts tools/inspect/travelBots.test.ts` | the engine tools' own tests, outside the suite glob (the section library, the seed-list writer, the seed yield, the travel bots; PROOF-1 violation 5). `src/game/ciTests.test.ts` (in the suite) reads every workflow's `tsx --test` command and fails on a test file no workflow runs, unless it is on its NOT_IN_CI list with a reason (shrink-only) | about 3 s / `rolled` CI jobs: the rolled job's test files and tool steps are UNITS in `tools/engine/rolled.units.json`, split over a matrix by measured minutes (ENG-SPLITROLLED, 12-06: `tools/engine/rolledplan.ts --shards --print` shows the plan; a new engine tools test is a new line in the units file; `libstage.test.ts` runs in parts, `TEST_PART=p/k`) |
| 8c | `npx tsx tools/engine/paintcheck.ts` (`--part i/3` one of three shares as CI runs it; `--stages 1-7,5-1 --layouts 4` a few stages; `--unpainted` / `--known` also list the unpainted and the known) | a block whose style has a painter (a log, a stone, a slab) grown past the sizes its painter draws, so it falls through to code-drawn terrain (R-165.292: 1-7's 53 px log drew as a flat code slab). Also (R-165.434, tools/engine/sideWall.ts) a SIDE-ON WALL: a solid whose side Pokey can meet (open over his 48 px height) that the painted ground paints as bank soil, the backdrop's look, because it is narrower than his body (44 px, his width, not a number read from the painter): an invisible wall (2-6's soft-pit faces at b6a35d7e8, 24 x 94). No known list, every one fails; planted in tools/engine/sideWall.test.ts (rolled job). Every stage, both settings, built as engine.ts builds it with every sheet loaded: a stage with a proven list on every listed seed, the rest on layouts 1-16. A breach line reads: stage, setting, the BUILT seed, x, style, size, what it draws as (the code look) and the heights its painter draws; fix it at the root (lay the block at a painted size, or paint the size), never by listing it. The day-one breaches are `tools/engine/paintcheck.known.json` (429 ids on 21 stages, shrink-only both ways: a new breach fails, and so does a known id no longer seen); `tools/engine/paintFall.test.ts` (on the tool line) holds its planted cases. It never passes on nothing (R-165.330): it prints the stage count of every part (`stages per part 0/3: n, 1/3: n, 2/3: n`) and its builds; a part out of range (parts are 0-based: `--part 3/3` is no part), a run with 0 builds, a stage with 0 builds (`EMPTY:` lines) or a `--stages` id that is no stage FAILS; planted in `tools/engine/paintcheck.test.ts` (on the tool line) | about 18 min in one go here / `paintcheck` CI job in 3 parts, about 6 min each |
| 8d | `npx tsx tools/engine/storyTipScan.ts --check` (a list: drop `--check`; a few stages: `2-1,2-5`) | a line a listed stage LAYS that Dot never says on the default settings (R-165.412, WARN-412): each listed stage's first proven seed, both settings, fresh device, every laid hint put through Dot's guide as the engine sends it (StageHint.warn/teach/story -> engineGuideLine) and Tips' rule (helpAllows; Tips, Normal's default, is the stricter). A breach names the stage, seed, setting, kind and words: lay a warning with `StageHint.warn` (the pipeline's water line), a once-only story beat in the world's `storyTips`, a stage's own coaching in `teachTips`; never loosen Tips' info filter. A line the engine marks heard at the start (never said) is not counted. Its own test plants the escape (2-1's water warning as plain words: RED as info): `tools/engine/storyTipScan.test.ts` | about 1 min / `rolled` CI job |
| 8e | `npx tsx tools/engine/teachFirstScan.ts --check` (a list: drop `--check`; a few stages: `1-1,1-3`; fewer seeds: `--seeds 20`) | a mechanic whose FIRST appearance on a roll is not taught first (Matt's rule; R-165.427, TEACH-11, storyTipScan's twin): every listed stage, every proven seed, both settings, fresh touch phone. Each mechanic Dot teaches with a line (a kit section that `teaches` it carries a tip naming a line) that the roll shows (the brief's `teaches` or a laid section's), unless an earlier stage's lesson, the 1-1 touch coach (touchCoach.ts coachWanted: run, jump) or its own section's lesson card (a teach section with no Dot line: the bounce) teaches it, must have its teach line LAID in the first section that shows it (lay order, never x order: D130) or before, SAID on the defaults (Tips does not drop it, droppedOnTips) as a teach line (`StageHint.teach` or a warning: a plain tip waits out Dot's gap between lines, 30 s on Tips (TIPS_GAP_MS); 1-1's double line came ~1,900 px past the tall bank on seed 15050), and BEFORE the first ask of that move (pipeline laidAsks): none in an earlier section, and in its own section the line stands before the first ask in walking order. A breach names the stage, seed, setting, mechanic and line: lay the teach at its source (the pipeline lays every tip of a `teaches` section as a teach line; the section order is the planner's), never move the check. Its own test plants four reds (the teach after a section that uses it, past the first double in its own section, laid as a plain tip, not laid) and walks the moment (walkSaid: 1-1 rolls late on the base are on time; laid plain, late): `tools/engine/teachFirstScan.test.ts` | CI's `rolled` job: `--check --seeds 20`, 520 rolls, about 3 min (the lead's ruling 11-24); THE FULL SET at release: `--check`, every proven seed (2,822 rolls: about 17 min beside the suite, 8-10 alone) |
| 8f | `npx tsx tools/engine/slotcheck.ts [--layouts 16]` | a WALK-UNDER SLOT (ENG-SLOT, levelCheck.ts walkUnderSlots): a solid shelf under WALL_H (50) whose bottom is level with a floor running into its side, nothing holding him (no floor within 60 px past the joint, no wall at his height there): he walks under it and falls (3-7's roof walk, 12 slots). the generator never judges slots (its rolls pass `slots: false`); a FINISHED stage's own test refuses an unlisted one (validateStage's default), and this gate catches a slot in a live roll: it builds every live stage, layouts 1-16, both settings, and FAILS on a NEW slot or a listed one gone (`src/game/walkUnderSlot.known.json`, the live day-one slots, shrink-only; walkUnderSlot.test.ts checks layouts 1-2). A line reads: stage, joint x, the way he walks, the floor, the shelf, its depth, the builds. Fix the level (a shelf 50 deep, a floor under it), never by listing | about 9 min / `slotcheck` CI job |
| 9 | `node tools/perf/buildcheck.mjs` (`BUILDCHECK_STAGE=1-6,3-1` a few; `BUILDCHECK_SLOW=20` its own proof) | the stage-start build too slow for a phone: every stage with a proven list built as Play does, in the shipped form of the code, Chromium at CPU x4, Normal and Easy, the FIRST build in a fresh browser and the 29 after it; each build counts with its middle time over 5 fresh browsers, over 11 when it lands between 120 and 180 ms; any over 150 ms (2026-12-30: 38-114 ms the first, 1-1 to 3-1). Usual cause: stale kept plans (8a), or the generator no longer compiled as it loads (`tools/perf/compileahead.mjs`; chunkcheck holds that line in the shipped files) | about 3 min here / `rolled` CI job |

**LOOK AT THE SECOND TRY** (12-31): from a level's second start on, its goal stood on a small board made for a number, and 87 of 103 goals in words ran off it, live, for months. Every walk and every player-tester had looked at a FIRST start. Whatever shows only the second time (a retry, a return, a card seen before, a level played again) is a screen of its own: start it twice and look.

**A NEW CHECK IS SEEN TO FAIL FIRST** (12-31): the first look for the strip over the story's paintings asked for "nearly black" and passed 114 looks on a tree that had it 17 times in 20; one kind of it was paler than the painting. Run a new check on the build that HAS the fault before it is trusted. The look that sees it is `tools/perf/storytop.mjs` (20 s; `--all` for all 219 pictures, 6 minutes); the clip check runs it beside its walks.

**clipcheck says `NOT LOOKED AT`** (12-30): a walk broke off or a screen did not open, and what lay there nobody saw. It fails, and says nothing about the known list: never take an entry off it for that. Read `WALKS THAT BROKE OFF` for the reason. `STOPPED FROM OUTSIDE` is a time limit round the command (`timeout 900 node ...`): it needs 500 s on a free machine and 1,333 s at a load of 18, so give it 40 minutes or none. Before, it threw away what the broken walks had found and called every known place "stale".

In CI (`.github/workflows/deploy.yml`): the test shards (twelve, dealt by measured time, the heaviest file first: `tools/engine/testshards.ts`; every file in exactly one, a new one without a time too; new times go into `tools/engine/test.seconds.json` from the `seconds` lines of a run's log; proof: `bash tools/team/shardproof.sh`) and `gates.yml` (artcheck, the build and chunkcheck, knowncheck and clipcheck on one runner; drawcheck in three parts, `--part i/3`, each on its own runner: `tools/perf/drawparts.mjs`) run side by side. `publish` needs all of them, so a failing gate blocks the live site.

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
- **drawcheck**: see PERFORMANCE-RULES §8.1. Each breach names the call sites (file:line).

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
- `tools/validate/wayFaults.known.json` (`id` level, setting and kind, `count`): the ways the way-finder finds that go down through a floor, each level's exact number; `tools/validate/wayFaults.test.ts` fails on one more and on one fewer until the number is taken down. A level laid anew may move its own number: up is the way-finder's fault too, and goes to its owner, never into the list.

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

- 2026-11-19 (GATE-FLAKE, R-165.215/.245/.325): two gates failed under load and passed alone: clipcheck (4 'stale' known on INT-13b's
  head beside 3 suite shards + paintcheck; one screen past its 30 s open timer on ENG-PROWL's) and stageQuality's 'generating a stage is
  quick' (p90 657 ms with 4 jobs running). A gate waits on the code's own state, never on the clock. What each wait became:
  - clipcheck `settle(300..7000 ms)` (30 fixed sleeps) -> `settle()`: until the page is STILL for 12 frames in a row (no request in
    flight from the browser's own request events, every picture loaded, fonts in, no finite animation running, no one-shot timer of
    3 s or less the page set still pending, the DOM unchanged), at most 300 page frames for a page that never goes still.
  - the judge's own "at most 2.5 s" for pictures and pop-in animations -> the same `settle()` (no clock cap).
  - every `waitFor({ timeout: 5-30 s })` open timer -> `opens(selector)`: until it shows; FAILS when the page went still for 240 frames
    without it (nothing loading, pending or moving: nothing left could open it), or after 4,500 frames of a page that never went still.
    A slow screen is told apart from one that never opens by that: a slow one is still loading or moving. A planted never-opening
    screen on every walk must fail as gone still, every run.
  - `waitForFunction(..., { timeout: 8-60 s })` -> `until(what, fn)`: the game's own state, frames until true (4,500 at most).
  - the 7 s "stage started" sleeps (Pause, the testers' link) and 2.5-4 s ones (help offer, Game Over) -> `running()`: the stage's HUD up
    (`data-hud=vine`) and its goal card gone (`data-hud-card`), 10 frames in a row. The 700 ms and 1.5 s sleeps between put-backs and
    kills -> `frames(42)` / `frames(90)`: the page's own frames, which the engine steps on.
  - Counted in frames, every wait stretches with a starved box by itself; the one wall clock left is HANG_MS (10 min: a page that drew
    no frame at all), a hang guard, not a verdict.
  - stageQuality's speed test: wall time -> this thread's CPU time (`process.threadCpuUsage`: p90 103 ms alone, 105-109 beside 8 busy
    processes, while the wall clock read 284-327). The bar is unchanged (p90 500, max 1500); the next test plants a doubled loop
    (`setBuildRepeatForTest`) sized from the same run's p90 and must see it fail, every run.
  - 2026-12-10 (ENG-SPD): thread CPU still moves with the runner (same code: p90 296, 456, 507 FAILED the 0.10.9 deploy, 319 ms; every
    other test in those jobs ran 1.00/1.54/1.65/1.05x as long). Each stage's time is now scaled by the runner's own speed: a fixed
    reference workload (no stage-builder code) runs beside every build, scale = REF.ms (58, the runner of run 48453927816) / their median; a
    part of it is a hand-written sweep so it slows like the builder (V8 optimiser off: ref x6.1, builder x5.4; scaled held within 9%).
    This narrows the runner spread from ~2.9x (raw 175-507) to ~1.5x (scaled 260-387) across the CPU types seen; it is NOT
    machine-independent (AMD EPYC CI runner: ref 43.0 ms, 26% off REF.ms, not adjusted). It prints CPU, reference, raw and scaled, so CI
    collects the pairs for a reference with the builder's memory profile. The bar (scaled p90 500, max 1500) and the planted slowdown are unchanged.

- 2026-12-31 (W8-PITCH-2): **a frame is timed WHOLE, with the browser's own drawing in it.** `performance.now()` round the game's code misses the drawing the browser saves up and does after it, and sometimes does
  early, inside our code (one `restore` of 50 ms). By that clock 10-10's gold ring cost 61 ms against 15 without it; the whole frame was 92 ms against 90. Two cures were built on it, for nothing. Take a trace
  (`browser.startTracing`, category `devtools.timeline`), read `ProxyMain::BeginMainFrame`, and compare WITH, WITHOUT and CURED by turns in one play (`reference/qa-reports/after-0.10.32/whole-frame.mjs` and `.py`).
- 2026-12-31 (W8-PITCH-2): RealPlay's hand cannot be hurt (`safe`) until a test says so: "no heart is lost" passed twice on S-1 and had looked at nothing. Set `safe = false` and `invincibleTimer = 0`, and show in the same test
  that this hand can lose one.

## Tried and didn't work
- Hard-coding unsafe-inset bands and ignoring CSS: headless Chrome's `env(safe-area-inset-*)` is 0, so the game placed things in the bands and every screen "failed". Chrome's CDP `Emulation.setSafeAreaInsetsOverride` (Chromium 153 here) makes `env()` real; use it.
- Counting every text line past an overflow-hidden ancestor: every scrolled list "failed". Stop the ancestor walk at a scroll box on that axis.

## To try
- A nested-scroll check: a scroll box inside a scroll box on the same axis, with text below the inner fold at rest.
- clipcheck at 360x800 as well (the smallest phones).
- Split the playerText Dot-line rule so control-test copies (`ctest.*`) of a lesson are allowed, if the lead agrees they're not player-facing.

## Report gates (run by the helper before it reports, not in CI)
- `node tools/art/icons/checkbase.mjs reference/qa-reports/<job>`: fails an "after" sheet shot on a stale or work-in-progress base (D23). Added 2026-11-02 (icons-painted, R-1.1).
