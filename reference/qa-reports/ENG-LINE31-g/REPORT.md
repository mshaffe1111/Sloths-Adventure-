# ENG-LINE31-g REPORT (t-eng-line31-g, on origin/t-eng-line31-e e87dc135f): (1) the rootTake hold fix, DONE test-first; (2) darkBots :588 traced: a BOT limit (downEnd's seam read at a vine's top), fixed test-first and re-pinned by shape. Stamped Wed Dec 2 12:37 PM ET (`TZ=America/New_York date`)

EXACT NEXT STEP (at the box line; nothing below marked RUNNING is claimed):
1. RUNNING, NOT CLAIMED: the walled pair on this head's tree (PID 2514; logs/darkBots-walled-pair.txt; --test-name-pattern
   "walled catch|noVineDown": #22, the re-pinned :588, and its noVineDown plant).
   - Expected: '# pass 3 # fail 0'. The plant test passes when the plant BITES (he is rescued at the vine's top).
   - If :588 is red, read its rows: a rescue past the vine's top on roll 32 is a NEW stop, so trace it (probe/n32why.mts, n32calls.mts)
     before any change.
2. RUNNING, NOT CLAIMED: darkBots whole on 28fd45f00 (the rootTake fix alone, the OLD test file; PID 1371, frozen worktree
   scratchpad/wt; logs/darkBots-whole-28fd45f00.txt). Expected: 39 tests, with the old :588 still green on roll 22.
3. NOT STARTED: darkBots whole on THIS head (40 tests expected: the plant test is new), in a frozen worktree of the pushed head
   (`git worktree add <dir> <head>; ln -s <repo>/node_modules <dir>/`), about 15 min. Expected '# tests 40 # pass 40 # fail 0'.
   Then tierBots once more on this head (downEnd only runs on a 'down' tower, so 1-1 should not move; run it, do not assume it):
   expected 9/9.
4. For the lead: lureBots :104, :118 and :171 are red on e87dc135f before any change of mine (section (1)). They need an owner.

## (1) rootBots e16: the rootTake hold, DONE (commit 28fd45f00)
- The fix, tools/inspect/firsttimer.ts:
  - `rootHoldFor(r, y)` (beside ROOT_TAKE_IN, :163): the shortest press whose stand-up hop brings his hands into the engine's rope
    catch (engine.ts ~:5743: hands HAND_REACH over his feet, between 12 px over the rope and 30 px under it).
    - Flown with hopFrame (physics.ts takeOffStep, airStep, the cut), in whole frames, with hold + DT as runPress flies it.
    - Judged at the root's HIGHEST point (r.y; ropeYAt only sags below it), so it catches wherever the thumb's lag lands the press.
    - No hard-coded 0.17: on e16's root (y 421, floor 586) it flies 0.117 s (3.5 frames); null when nothing up to 0.45 s reaches.
  - rootTake (:5250 on this head) records `this.rootHold = { hold, t }`, as runUpHold at :2955.
  - startJump holds at least that within 0.5 s, right after the runUpHold block (as :6403-6406). No r() draw added anywhere.
- RED first (this head before the fix, e87dc135f): rootBots `# tests 3 # pass 1 # fail 2`, both e16 seen 116 (logs/rootBots-base-e87dc135f.txt).
- GREEN with the fix: `# tests 3 # pass 3 # fail 0` (logs/rootBots-fix.txt).
- PLANTED (the floor line commented out, restored, `git diff` clean after): `# tests 3 # pass 1 # fail 2`, e16 seen 116 again
  (logs/rootBots-PLANTED.txt).
- tierBots on 28fd45f00: `# tests 9 # pass 9 # fail 0` (logs/tierBots-28fd45f00.txt).
- Every other FT_ADULT test file (13 files plus lureBots; rootBots, darkBots and tierBots run on their own) on 28fd45f00:
  `# tests 193 # pass 190 # fail 3` (logs/ftadult-rest-28fd45f00.txt).
  - The 3 reds are lureBots :104, :118 and :171 (RING TO CALL Normal and Easy, BAIT AND CLIMB Normal).
  - They are NOT this fix: lureBots on e87dc135f (before it) gives `# tests 6 # pass 3 # fail 3` with the SAME rows, number for number
    (logs/lureBots-base-e87dc135f.txt): 'child: rang false cleared 215.57 passed 233.20 hits 0', 'middle: rang true cleared 138.77
    passed 143.10 hits 1'; 'kid: rang false cleared 89.20 ...', 'expert: rang false cleared 88.63 ...'; "child: landed 227.77 cleared -1.00
    ... hits 4".
  - Not in this packet and not traced: named for the lead (D135: a red is never just 'inherited').

## (2) darkBots :588, TRACED: a bot limit, not a game defect
- Re-pinned onto roll 32 (the walled catch's shape), the kid stood "20 s at 977,8059". He was not standing: he went to and fro
  953-977 every 0.6 s, and each turn's thumb travel emptied the pad (probe/n32why.mts; logs/n32why-117.txt).
- A pass-through trace of intend's calls (probe/n32calls.mts) shows the flip: at x 970 `downEnd()` returns -1 (left).
- The cause, firsttimer.ts downEnd (:2606):
  - The way on's first point under him is on vine 18 (x 1055, 8059-8232). That is a climb vine down from his wood: downVines holds
    vine 18 (probe/n32vine.mts).
  - It lies past his own piece's end (#48, 661-1029) but under his run (136-1280: #118, #47, #48, #175, #206).
  - So the seam rule ("a point under his run is no way off that end") sent him to the run's far end, where the way on comes out
    (44, 8406): left.
  - Back under 85 px of the vine, the route's own steer turned him right again. The result was a loop until the rescue.
- It is the bot's read, not the stage: with the read fixed, the kid climbs vine 18 himself (on y 8232 at 118.27 s, not at 137.33 after
  a rescue) and is past the walled catch on y 8406 at 118.97, with no stuck between y 8000 and 8700 (n32.mts `32 135`).
- The fix (tools only): a way-on point at a climb vine down returns its side, d, before the seam rule. The plant is `noVineDown`
  (FirstTimer), which reads it through the seam rule again.
- :588 re-pinned BY SHAPE (D151; law 22: same property, same strength):
  - `walledKid()` runs the kid on every walled catch that `walledCatches()` finds (now roll 32).
  - It asserts no rescue and no stand at the cap from the vine's top to the way off (x across the run and the way off, plus 60 px).
  - `walledCatches()` gains one field, `top` (the vine's topY). #22's assertion is unchanged.
- The plant test: with noVineDown he is rescued at the vine's top (RED by design: the plant must bite).
- Counts:
  - The old bot is exactly the plant (`!noVineDown && ...` false is the old line), so the plant run is the RED-first run.
  - Kid probe on roll 32 with the fix: no stuck in y 8000-8700 (above).
  - The test pair on the tree: RUNNING, NOT CLAIMED (EXACT NEXT STEP 1).
- The old roll-22 band (y 8311-8658) is gone with roll 22's walled catch. The test is not moved onto a red roll: roll 32 is GREEN with
  the fix.
- Seen, NOT traced, out of :588's band: the same kid on roll 32 is also rescued at 911,6450 (t 78.3, "in a dip 173 px deep, the way on
  is 111 px down"). That is under vine 14 (x 1080, 6277-6450), probably the same family. It is a candidate for the next packet.

## (3) The whole files on this head
- rootBots whole on this head's tree: `# tests 3 # pass 3 # fail 0` (logs/rootBots-head.txt).
- darkBots whole on this head: NOT RUN yet (EXACT NEXT STEP 3). On 28fd45f00: RUNNING (EXACT NEXT STEP 2).

## Gates run
- tsc: 0 errors, on 28fd45f00 and on the head.
- rootBots: base 3/1/2, fix 3/3/0, plant 3/1/2.
- tierBots on 28fd45f00: 9/9/0.
- FT_ADULT others on 28fd45f00: 193/190/3, the 3 reds the same on e87dc135f.
- The rest: see (2) and (3).
- NOT RUN (a member branch, tools/ and one test file; LAWS 5 scoped): the build, the perf gates, paintcheck, the suite shards.

## Polish check
- No screen changed: tools/inspect/firsttimer.ts (the bot) and one test file. Nothing draws differently, so there are no stills.

## Learned
- "Stood 20 s" in a stuck row can be a to-and-fro. Read vx and the pad per frame before trusting it.
- Pass-through wrappers on the bot's prototype (probe/n32calls.mts) name the deciding method in one run, with no draw changed. That is
  faster than reading the 1,200 lines of intend.
- A skill hop with an unjudged hold (rootTake) goes red as soon as the stream moves. Judge every skill hop's hold from physics, as
  runPress does.
- I edited a comment in firsttimer.ts while the walled pair run in the main tree was importing it (D115's pattern; the code itself was
  the same). The darkBots whole run on the committed head, in a frozen worktree, is the clean proof.

Lessons applied: D151 (re-pinned by shape, no roll number in an assertion), law 22 (e16 kept, :588's property and strength kept, no
red roll), D135 (lureBots' reds named with their base run), D167 (rootHoldFor read from the engine's real catch), plant first.
