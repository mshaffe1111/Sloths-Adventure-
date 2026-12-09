# ENG-35Z: 3-5's pieces on one line (the merge box)

Branch `t-eng-35` from `c5d66fd1a441e5715cff180764be60b4c1f998a4` (t-eng-34's frozen pieces; branch checked free on origin first).
Started 5:06 PM ET. Every claim is CHECKED by me (ENG-35Z) on the log named (`logs/`), unless it says REPORTED.

## EXACT NEXT STEP
The lead freezes 3-5's pieces for the level builder at this branch's head. DIRECT-35 (already started on `710135d8e`) merges this head
(the bot skills, the pebble row and this report) before its castBots line. Open, after tonight (engine line): **the Normal race against
the child tier** (below) and **Dot's 3rd-catch help on open ground** (below).

## What landed (by commit)
| commit | what |
|---|---|
| `29786aa5` | merge t-eng-35h at `d43ba8d1c` (the lead's second hash; it descends from `08f831da`): clean |
| `f5775779` | merge t-eng-35g at `0639752cc`: 6 files conflicted, every one ruled (below); none a contradiction |
| `efd76658` | 35H's fault (the lead's ruling): `railArt.ts` thornArtReady -> railArtReady, engine.ts names no creature |
| `497b6e82` | 35G's fault (same rule): five engine.ts comments named the art's thorns; now the tangle and the border band |
| `b3cd9470` | the joined toy **3-90** (`src/game/direct/huntedHarness.ts`, `?fixture=hunted`) and `src/game/hunted.test.ts` (a-f) |
| `721cbcbb` | **the join: a thrown thing's landing reaches the cast** (`engine.ts` stepCast: each NEW kit 'land' noise ONCE into the channel as `thrownNoise`; the kit's bell is not handed on). The lead's GO, 5:18 PM |
| `46b47689` | `tools/inspect/huntedBots.ts` (the bots on 3-90 by id: castRun + plainPlay through withFixtureConfig), `tools/engine/huntedshoot.mjs` (stills) |
| `8e020ff8` | the bots' roof-rail hunter skill (`firsttimer.ts` railPlan) and 'tangle' in the harm tally; FTRun/CastRun `.catches` |
| `24fcbbe7` | **the pebble row**: `direct/lay.ts` Beat `pebbles?: Array<Spot & { n?: number; say?: string }>`, `src/game/pebbleRow.test.ts` |
| `426d681e` | the bots' pebble skill (pebblePlan); a pile is no puzzle for the bots |
| `c6b0867b` | the bots hide from a hunt in a cover nearer than the lantern, on his side of the head (the lead: stays) |

### The conflicts, and how each was ruled (merge 2)
- `predators/types.ts`: both lanes added `catch?: 'tangle'`; ONE kept (35G's doc).
- `castPlay.ts`: 35G's `def` (a stage's tangle kinds) + 35H's rail ground; 35G's `born` + 35H's `newRail`; **`tangled()` now runs
  `resetRail(def, s, easy)` for a member on a rail** (the join: the hunter asleep at its post after a catch).
- `direct/lay.ts`: both imports; 35G's `Prowler.tangle` + 35H's `RailRow`. `threadFixtureStage.ts`: both toys (thorn 3-91, hush 3-98).
- `CATALOG-MASTER.csv`: both lanes' five `w3-35#*` rows; `inventory/w3.json` re-emitted: 976 -> 986 rows = base + both (checked as multisets).
- `ways.ts` untouched (neither lane changed it; 'lantern' is not a cast kind, so inWorld drops the lure way; the rail step reads `fears` directly).
- **Nothing lost** (`logs/union-1.txt`): lane lines 18071 + 11245, merged 29314. In the union, not the merge: 6 = the duplicate catch field (2),
  one import grown by resetRail, the one fixture doc line (both lanes' versions and the base line both removed). New: 4 = the join.

### The pebble row (the lead's ask, 3-5's beat 7)
One kit room per pile: a source (look 'pile') and n (1..3) pebbles whose source it is, the floor its ground, reach `PEBBLE_REACH` 520 px either
side (the kit frames that box while he is in it). **Never runs out:** a thrown pebble rests on the floor and is picked up again in the reach;
one lost off the floor comes back to the pile. **Teaching:** a direct level gets the kit's teaching only through the row's `say` (Dot's line
the first time he holds one there, RoomTips.hold); a line with "throw" is the kit's throw tip (puzzlePlay.ts:376). No `say`, no teaching.

## The proof (counts lines copied from the logs)
| bar | item | counts line | log |
|---|---|---|---|
| 1 | tsc | EXIT 0 at every commit | tsc-35h-fault.txt, tsc-35g-fault.txt |
| join | a-f on the real engine, 3-90, both settings | `# tests 12 # pass 12 # fail 0` | hunted-2.txt |
| join | RED on c5d66fd1a | `Cannot find module .../hush.ts` `# pass 0 # fail 1` | hunted-RED-on-base.txt |
| join | (f) RED before the wire (b3cd9470) | `# pass 10 # fail 2` (f, both settings) | hunted-RED-before-wire.txt |
| 1 | 44 test files whole: both lanes' tests, hunted, hurtFloor, ciTests, predator*, castPlay, stillness, heroNoise, help*, dotGuide*, inventory, catalog, hum*/thread/phrase*, lure*, w3Puzzles (list: tests-bar-files.txt) | `# tests 449 # pass 449 # fail 0` EXIT 0; `KEEP THE BEAT: 160/160 runs` | tests-bar-1.txt |
| 1 | the floor check after both fault fixes | `# tests 17 # pass 17 # fail 0` (35H only: 16/17, count 28) | hurtFloor-2.txt, hurtFloor-1.txt |
| 1 | the pebble row: lay + real engine both settings | `# tests 3 # pass 3 # fail 0`; related 8 files `# tests 81 # pass 81` | pebbleRow-1.txt, pebbleRow-related.txt |
| 1 | bot guards at 8e020ff8 (tierBots calibration replay, castBots, hum, lureBots, boaBots, plainBots) | `# tests 65 # pass 65 # fail 0` EXIT 0 | skill-guard-tests.txt |
| 1 | bot guards at 426d681e (+ w3Puzzles) | `# tests 76 # pass 76 # fail 0` EXIT 0 | skill-guard-tests-2.txt |
| 1 | **bot guards at the head that ships**: run at 390b3b7e = c6b0867b's code (the report commit changed no src/tools: `git diff --stat` empty); tierBots calibration replay, castBots, hum KEEP THE BEAT, lureBots, boaBots, plainBots, w3Puzzles, + hunted, pebbleRow | `# tests 91 # pass 91 # fail 0` EXIT 0 | skill-guard-tests-3.txt |
| 2 | bots on 3-90 (seeds 1-3 x both, every tier + careful), head c6b0867b | every tier 3/3 to the door unrescued, 0 strands; lives 0 except child-N 1; catches: child-N 7, all others 0 | huntedBots-curtain2-3-90.txt |
| 2 | the same with the pebble pile | every tier 3/3, 0 strands, 0 lives; catches child-N 3, middle-N 1 | huntedBots-curtain2-pebbles.txt |
| 2 | before the skill (for the record) | child-N stranded: 336.5 s, 3 lives, "set down here 8 times" at x 2333 | huntedBots-1.txt |
| 3 | the lock vs c5d66fd1a (run at 497b6e82; later commits: a DEV toy, a runtime wire, tools) | `lock: wrote 3264 builds of 102 stages` / `lock: 102/102 stages unchanged` | lock-base.txt, lock-check.txt |
| 3 | shipped stages with a puzzle room AND a cast (the wire's reach), 16 layouts x both | none (rooms on 17 stages, casts on 9, overlap 0) | (run in the session; kit-room-exits.txt for rooms) |
| 4 | drawcheck ALONE on 3-90, upright and sideways | `played 2 of 2 asked` `PASS (75 s)` | drawcheck-toy.txt |
| 4 | generalitycheck / knowncheck / artcheck | `26 literals, 26 known` PASS / PASS / PASS | generality.txt, generality-2.txt, knowncheck.txt, artcheck.txt |

## The bots' skill (tools only; the lead's rulings 5:39 and 5:52 PM)
Every tier on its own reaction (stopReact + thumb). It **hunts**: hide in a ground cover nearer than the lantern the way on and on his side of
the head (thumb off, hidden till it has gone), else a steady run to the lantern and stand in its light. It is **awake** (wary, searching): hold
still. **Asleep**, he on dry leaves near it: creep (tapped presses under 30 px/s). A sleeping head over the way on with a **pebble** behind it:
fetch, carry to 150 px short, throw past, go while it is 170+ px ahead. The tangle is filed 'tangle' (was 'pit'). My first curtain cut (any
nearest cover, even under the head) was worse (adult-N 0/3 rescued, child-N 18 catches): huntedBots-curtain-*.txt.

## Found, not mine (open after tonight)
- **The Normal race against the child tier** (the lead ruled it not a stop, after my 6:11 PM trace: an engine follow-up). On 3-90 Normal, child seed 3:
  5 catches, 1 life lost; traced (every catch's frame): 2 in the open while running (head 6 and 27 px behind him), 3 just inside the curtain
  with still=false (vx 285, 268, and 0 not yet settled). **None while still in cover.** The race: chase 300 px/s vs his 285, tell 1.0 s, the
  child's reaction eats the tell when the hunt starts over him; stillness needs 0.5 s once he stops. Easy: 0 lives on every tier.
- **Dot's help ladder does not count tangles (engine.ts:6250 rungPiece needs a landing); on 3-5, 3 catches near one spot bring no help.**
  The lead's ruling: rungPiece is left as it is tonight; a counted catch needs a design (what "past" is for a hunter) and Dot's words (Matt):
  an engine job after 3-5. The rest of (d) is proven (one put-back per tangle, the hunter asleep at its post, a heart on Normal, none on Easy).
  Detail: put-backs at x 1988, 1921, 1921 (N) give help events `[]`: engine.ts:6213
  rungPiece counts a put-back only at a piece (a gap with a landing, a liana, a root, a moving/crumble/drift platform); a flat floor has none.
- Bots' stuck clock notes his deliberate waits (at the pile, in a lantern's light) as "stuck" (not strands; he comes out of them).

## Pictures (the real page, painted art, 2x; `pics/`; huntedshoot.mjs, log huntedshoot-1.txt, `no page errors`)
Good, upright and sideways: 1 the hush past the border; 2 asleep over the leaves; 3 the leaves' rings and it WARY (one eye); 4 the chase
(both eyes, its eye-light on him); 5 hidden in the curtain, the eye-light on the moss, the lantern's glow on the right edge (also Easy).
**Rough, named plainly:** Dot's dark-stage line "So dark. Follow the fireflies." sits over every still (the toy borrows 3-2's config);
sideways the head hangs under the HUD's progress plaque; the leaf rings read as flat gold ellipses. **Not shot:** my script's scenes 6-9
(the lantern stopping it, the tangle and the return, the edge cues) did not stage (it ran past the lantern; the tangle did not fire in its
window); those are proven by hunted.test c, d, e only, not by a picture.

## Learned
- Both piece lanes missed the floor check (gen2/hurtFloor.test.ts) because neither ran the whole suite before pushing (35G ran 165
  related files, not gen2/hurtFloor). A merge box's "both sides" also means both lanes' lines in shared checks.
- The bots' tier models wrap every plan's pad (rhythm, thumbify): a plan that must hold steady sets `steady`, a fine tap sets `figTap`.

## Hours and cost
5:06 PM to the report's first commit (6:12 PM ET): about 1 h 10 min against the 45-minute brief, extended by the lead's added jobs (the wire,
the bot skills, the pebble row; hard stop moved to 6:50 PM). Cost: not shown by get_session for this session.
