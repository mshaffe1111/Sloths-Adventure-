# ENG-W3LOOK-a REPORT (t-eng-w3look; code head d32e52a6, frozen tree f2df5541; base 0060fbd26 by hash)

**EXACT NEXT STEP** (stamped Mon 11/30 10:54 AM ET by `TZ=America/New_York date`): items 2 and 5 are NOT done. Next box, on t-eng-w3look:
(a) item 2: in src/game/dotGuidePerch.ts placeBubble, with the law in force "on him" is his body inset 20 px
(`law.length ? { x0: body.x0 + 20, y0: body.y0 + 20, ... }`), so a wide teach card may sit on his head (TAIL-31-a 10-shaft-woken
upright: Pokey at the right edge, the card's bottom over his head). Plant a test: a down-travel GuideView, Pokey at the right edge,
the 335 px teach card: no spot may cover his head box; then keep the head out of the inset (inset sides and feet only). Then
shoot TAIL-31-a's 07, 08, 09, 11, 12 upright with lessons ON and see whether the card still lands over the landing below him.
Also prove or clear the still-teach REPEAT (TAIL-31-a 10, 10b, 11): shoot with lessons ON, tap the first card (the real tap,
not a still), walk to the shaft, and read `stageHint` + guideN there.
(b) item 5 (the glowworm sky) after (a): an engine piece any stage names (a 'sky' light set with its own wide reach + a camera
pull-out), first working version, then stills to '@parent' before building further.

## What was done (each: planted red first, then the fix, then a still judged by me)
| Item | Fix (every stage, no stage id) | Planted test (red -> green) | Proof on the screen |
|---|---|---|---|
| 1 zone lines in 2-D | dotTips.ts `zoneLineNear` + `ZONE_LINE_REACH_Y` (300 px above/below the zone box; the x lead-in unchanged); engine.ts zone loop calls it with his body y | dotTips.test.ts "a zone line is said only when he is near the zone on BOTH axes": 13/1 -> 14/0 | zones-at-spawn.json: on the real 3-1 build (seed 16847, travel down) at spawn (140,580), the old x-only rule called 3 spore zones "near" (tops 3655, 5446, 6391: 3,000+ px down); the new rule calls none. Lessons ON at spawn, 60 frames: stageHint null (stills not kept: nothing on screen to show) |
| 3 text cut at the edge | labelSafe.ts `safeLabelX` (LABEL_MARGIN_CSS 16, reads the draw transform; a label wider than the screen is centred), used by BOTH "Touch the door!" prompts (sanctuaryDoor.ts, w5Look.ts: every place the pattern lives) | labelSafe.test.ts: 0/1 -> 1/0 | item3-exit-door-label-before-after-upright.jpg: before, 'door!' at the right edge; after, "Touch the door!" whole, 16 css px in, the caret still over the door |
| 4 the dark gives the layout away | zones.ts `glowHoleR`/`glowHoleA`, `GLOW_ASLEEP_R` 12 (was 42), `GLOW_ASLEEP_A` 0.42 (was 0.97); drawDarkness takes an optional per-light `a` (no new draw calls) | zones.test.ts "a sleeping glowworm is a faint small glint": 19/1 -> 20/0 | item4-sleeping-glowworms-dark-before-after-upright.jpg (left: TAIL-31-a's halos show worms and walls; right: faint glints, layout dark), item4-dark-after-sideways.jpg, item4-woken-after-upright.jpg (the reveal on waking unchanged) |
| 2 Dot's card on a down stage | NOT DONE (cause found, above) | - | - |
| 5 the glowworm sky | NOT DONE | - | - |

## Gates (once, on the frozen tree f2df5541; every count pasted from its log)
At the line, machine load average 45-50 on 4 cores (every gate started by 10:54 AM ET, in parallel, so all would start before the line).
| Gate | Result at the line | Counts line |
|---|---|---|
| tsc | PASS | \`npx tsc --noEmit -p .\` exit 0 |
| planted tests (items 1, 3, 4) | PASS | dotTips 14/0, zones 20/0, labelSafe 1/0 (each red first: 13/1, 19/1, 0/1) |
| suite, 3 shards (f2df5541) | RUNNING (restarted 10:53 on the exact tree: the first run straddled item 3's edit) | late: t-eng-w3look-late |
| CI tool line | RUNNING | late |
| tierBots | RUNNING | late |
| lock vs 0060fbd26 (--layouts 16) | RUNNING (base lock past 4-1 of 102) | late |
| drawcheck | RUNNING | late |
| clipcheck | RUNNING | late |
| paintcheck (one go) | RUNNING | late |
| vite build (BASE_PATH) | PASS | exit 0 |
| chunkcheck, artcheck, knowncheck, generalitycheck, kbdcheck | PASS | each exit 0 |
| roadmapcheck, timecheck | PASS (after \`git fetch --unshallow\`: the shallow clone made both exit 2 "couldn't run"; rerun: PASS, PASS) | timecheck: 623 commits, 110 stamps |
| buildcheck (1-1 p95 <= 150 ms at CPU x4) | RED UNDER LOAD, NOT YET JUDGED: normal p95 710 ms, easy p95 450 ms at load ~45. My diff does not touch building a stage; it is rerun ALONE on base and head when the machine is quiet, both counts to -late | late |
| seedlist 1-1 --check | RUNNING | late |
| the 16 ciTests.known files | head: 100/14 (the base freeze's count, 100/14); base run RUNNING; the reds compared line by line on -late | late |


## Polish check
- Item 4 upright dark (item4-...-before-after): the sleeping worms read as faint glints with their 'z', the shelves below stay dark
  until he stands still: passes. Sideways (item4-dark-after-sideways): same: passes. Woken: the full light and the worms, unchanged: passes.
- Item 3 (item3-...): the whole label shows, clear of the edge, caret over the door: passes the cut-off rule. ROUGH, named, not
  fixed: the label is drawn in the world pass and the dark veil after it, so it reads dim yellow on dark green (it did before too).
  A fix draws in-world labels over the dark (a later packet; it is engine-side: Suggestions).
- Item 1: nothing drawn; the proof is the real-build table.
- Not judged: Easy (same code path; the stills tool's Easy set not re-shot), and the exit still sideways (the stills tool ran; the
  upright one is the reported cut).

## Learned
- The stills harness (TAIL-31-a shoot.mjs) steps few frames paused: at the exit the camera was 4,500 px off him; settle 90 frames.
- A per-light option (`a`) on drawDarkness cost nothing in draw calls: the right lever for "asleep vs awake" looks.
- Proposed rule (level.md / STAGE-RULES §5b): "an in-world label is drawn through labelSafe.safeLabelX" (a check: grep for
  fillText of a world label without it). The lead decides.

## Suggestions (outside my WRITE files)
- Draw in-world prompts (the door's "Touch the door!") over the dark veil so they read in a dark stage (engine render order).
- clipcheck covers menus only: an in-world label pass (the exit, Dot's card) on 3-1 upright/sideways would have caught item 3.

## Lessons applied
D15 (the zone probe was checked first: its old rule reproduces TAIL-31-a's finding), D59 (no gate left running unnamed), D159
(lock base by hash 0060fbd26), D167 (no 'same' from silence: old vs new on the real build), D168 (the whole suite, 3 shards, on the
frozen tree), D170 (lock vs base: any moved shipped stage named), CI #93 (counts lines only).
