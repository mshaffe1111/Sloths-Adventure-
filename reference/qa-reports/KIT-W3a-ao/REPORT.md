# KIT-W3a-ao: the old 3-1 kit reds and clipcheck on the landed World 3 line (content/kit, Opus 5.5 high). Branch t-kit-w3a-ao, cut from the merge 3c2afb81e

## EXACT NEXT STEP (box ao; written 4:13 PM Wed 12-02 ET by `TZ=America/New_York date`, at the line; branch t-kit-w3a-ao)
HEAD: the hash in the last '@parent' message. No game code changed: every commit is tests and logs (src/game/gen2/**/*.test.ts only;
the two plants lived in scratch worktrees, never committed).
LEFT (in this order, nothing else first):
 1. darkBots.test.ts named tests still to run, EACH ALONE by --test-name-pattern (whole file ~40 CPU-min: its own container per
    gates.md): the walled-catch three ('the way down off a walled catch goes off its OPEN end', 'no rescue at the walled catch', 'the climb
    vine down read through the seam rule'), the woken-light three ('a dark stop's light that has WOKEN', 'the give-up taken on a WOKEN
    light too', 'a woken light is waited for on the same toy rim'). A by-shape search that finds no case on the toy: classify
    by shape (the shape it wanted, what the rolls lay instead), never pin back to a roll number.
 2. dark.test.ts:355 (C) alone: NOT RUN this box.
 3. finishProbe.test's seed-36 Easy-only plant (kit item 5): find another Easy-only no-way seed by box ak's survey, or the lead drops it.
    NOT STARTED.
 4. clipcheck ALONE, no time limit (node tools/perf/clipcheck.mjs): NOT STARTED this box (no verdict line: not a pass).
DONE (t-kit-w3a-ao), each with its count (logs/ here):
 - a7005778e: darkHarness.test.ts:36 (item 2). WHAT MOVED THE TOY ROLL (found before any hash was rewritten): bisected on the kit's
   first-parent history from the pins' own commit ab7069797 (seed 1 normal = 2fd3ad18cb14453f, the old pin) to d9109fb91: first bad
   1f9d31163, the merge of t-eng-main31 401f4fca2 (main 0.10.5 into the World 3 line: main's pipeline.ts and tower.ts), 47310da7f
   before it rolls the old pin (logs/darkHarness-bisect.txt). Not box ak's b0901083c, not fdec67a47. The line c8a6ee28d moved the same
   way: there darkHarness.test is the twin test (toy == live draft), '# tests 1 # pass 1 # fail 0' (logs/darkHarness-on-c8a6ee28d).
   The 12 rewritten from the line's draft on c8a6ee28d, equal to the toy's 12 on the merge, 12 of 12 (logs/fp12-*.txt), as the header's
   rule says (its own base's draft, the same commit). Alone on the merge: '# tests 3 # pass 3 # fail 0' (expected 3), the pool-frozen
   plant test 3 included. Was red: '# tests 3 # pass 2 # fail 1' (logs/darkHarness-on-3c2afb81e).
 - THE HURT SHELF on the toy row (item 1; the lead's ruling 12-02): boxam's draft copied over the test, run ALONE with no limit:
   '# tests 3 # pass 3 # fail 0', 534 s (logs/w3HurtShelf-toyrow.tap.txt); test 2 'toy laid true' on 6 of 6 (normal and easy 1-3), one
   hurt bed each. PLANTS, both RED: A, pipeline.ts:1749's hurtShelf tag dropped (the shelf laid plain): test 1 'normal 1: the toy's hurt
   shelf was laid with no bed or no zone at its top', test 2 'hurt beds 0' (logs/w3HurtShelf-PLANT-A-*); B, verdicts.ts:211's hurt-shelf
   descent refusal dropped: test 2 'normal 1: descents onto the bed x 253..407 y 1435' (logs/w3HurtShelf-PLANT-B-*). Test 2 now ASSERTS
   the toy laid (was only logged): alone '# tests 3 # pass 3 # fail 0', laid 6 of 6 (logs/w3HurtShelf-final.tap.txt; a1d0cc832).
 - towerBeds.test.ts (new from the line; not named in the brief, the same pattern): test 2 called readyDraft('3-1'), which throws on the
   kit; with rollByNumber it ran and judged 3-1's REAL hollow (LISTED['3-1'].kit() is kitLib31 on the kit): 'normal 1: the bed at x
   602 has lips [[412,192,2343],[366,236,2694],[694,208,2694]] 3 !== 2' (a storey 351 px over the bed ends on its edge;
   logs/towerBeds.tap.txt). Re-homed on darkKit (the standing ruling: a piece's tests sit on the frozen toy; the hurt shelf's move),
   every assertion unchanged: '# tests 2 # pass 2 # fail 0' (logs/towerBeds-toyrow.tap.txt). ACCEPTED by the lead. The real-string
   finding CLASSIFIED (b), harmless (logs/bed602-probe.txt): the 'third lip' 412..604@2343 ends 2 px past the bed's edge (602); its
   fall line x 628 lands first on 604..687@2413 (70 px down, 445 px over the bed at 2858); the bed's real lips 366..602 and 694..902
   @2694 are the hollow's own sides.
 - darkBots.test.ts:482 (and 22 more): the merge took the line's side, which brought back 23 `if (readied !== DRAFT) readyDraft(DRAFT)`
   calls; readyDraft('3-1') THROWS on the kit ('draft: 3-1 has no draft row', logs probe). Now rollByNumber(DRAFT) at load (the kit's
   idiom; darkHarness.ts does it at import too); setup lines only (ACCEPTED). Each ALONE by name: 'landed ahead on the way's own floor'
   1/1/0, its plant 'followed by the point over his head' 1/1/0 (:482's pair); 'the way on straight under a run that ends at a side
   wall' 1/1/0, its plant 'no end picked under that run' 1/1/0; 'at the lip over the way on's first point' 1/1/0, its plant 'the lip read as straight under him' 1/1/0 (logs/darkBots-*-pair.tap.txt).
   Six of the named darkBots tests green alone; six left (item 1)
 - lureBots.test.ts (the lead's order): readyDraft('3-1') at load threw; the idiom only: alone '# tests 7 # pass 7 # fail 0' (expected 7:
   5 top-level plus :187 in a loop over two settings) (b5e2a2dc5).
 - sporeBots.test.ts :71 / :157 (all 7 tests): '# tests 7 # pass 0 # fail 7' on the merge, every one 'the draft's roll 1 has its dark drop
   at (846, 927), its landing's light asleep' (3-1's own string has no such rim; logs/sporeBots-on-3c2afb81e). Every test now plays on
   the toy row (onDarkToy; the harness's rule: a dark test that pins an x or y plays on the toy; the toy == the line's draft, 12 of 12):
   alone '# tests 7 # pass 7 # fail 0' (3cccbce9d). ACCEPTED.
 - tsc EXIT 0 on each step (logs/tsc.txt).
ROUGH SPOTS: none seen on screen (no stills this box: every change is a test).
POLISH CHECK: nothing claimed on screen; no proof stills (no draw or look change). Every claim above is a count.
LESSONS APPLIED: D151 (a moved roll is found by property: the bisect named the cause before a hash was rewritten), D175 (the bar never
 moved: no assertion changed; plants proved both hurt-shelf tests still bite), D167 (silence is not a pass: 'toy laid' asserted).
LEARNED: (1) A merge that takes one side's test file can bring back a call the other side removed (readyDraft('3-1') x23): after a merge,
 grep the merged tests for helpers the kit retired (readyDraft of a listed stage) before reading any red as a judge's. (2) A test pinned
 to "the draft's roll 1" on the line judges 3-1's own string on the kit: three files (hurt shelf, towerBeds, sporeBots) had the same root;
 the toy row is their home. (3) A fingerprint pin is bisected cheaply with a 15-line probe and `git bisect run --first-parent` (8 steps,
 ~3 min). (4) A lip count by '3 px from the bed's edge' counts a storey far above whose end happens to line up: read the fall line
 before calling a third lip a fault.
PROPOSED RULE (level.md, the lead's call): "After merging a line into a kit, every test that names a stage the kit LISTS is grepped for
 readyDraft/draft-row calls, and every test pinned to that stage's draft roll moves to its toy row in the same commit."
