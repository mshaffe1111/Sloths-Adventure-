# Release 0.10.17: World 4's seventh level, Off the Edge (4-7), and World 4's wait help

**Candidate:** `release-0.10.17`, frozen at **FREEZE `bb6206ab33ee8a5e910514957c9c6c1d6b2a98d8`** (12-21). Commits after it are report-only (`[skip ci]`). Its full
candidate run: **50928918351, "completed success", 31 of 31 jobs** (head_sha bb6206ab3, 6:49 PM-7:31 PM ET). Built on main `c5c433d56` (0.10.16, PR #93).

## What's new for a player, in plain words
- **4-7, Off the Edge** (World 4, Mist Cascades). Wet moss all the way down the mountain: Pokey slides, the speed comes from the
  ground, a tap still jumps and a held Jump opens the leaf. Lips throw him in arcs, the leaf crosses a gap, two roads at a lip (jump at
  the edge for the high road), rocks drop across a slope with a shadow first, warm air off the falls lifts the open leaf, a long
  half-pipe, and at the last lip the shrine stands at a sheer edge; he steps off and the leaf carries him down into the white. A rest
  pool halfway: Dot "Pokey, you're going FAST." Pokey "I'm not. The mountain is." (`src/game/direct/level47.ts`; its pieces in
  `src/game/` mossSlide, slideRocks, `pieces/`; the painted set in `src/assets/w4-47/`.) Meeca's clue: "A Green Belly" ("Moss stains
  all down your front. The mountain came with you to the very edge.").
- **World 4's wait places show where to wait** (ENG-WAITHELP, ENG-W4MID: `w4Kit.ts`, `w4Play.ts`, `w4Net.ts`): every place he must
  hang or stand still has the glowing mark (the fronds' and the tangle's are new); kept still near it but off it for 2 s, Dot flies to
  the place, the view eases over and she says where, once a stage ("Stand still right here, by the frond." on 4-3; "Not there! Hang
  still on the glowing spot." / "Over here! Hang still right beside me." on 4-5; "Not there! Stand still on the glowing spot." on 4-9).
  On a knot's spot Dot stays beside him, not over him. 4-5's tear (live in 0.10.16, unannounced) is the same help.
- **Dot's goal tip comes early enough to read** (ENG-47FIX job 2, `lessons.ts`): asked by his distance to the door in both shapes
  (on 0.10.16 it blinked upright on most stages). The climb-down lesson only where a trunk is a way down (`vinePair.ts`); a story card
  cut half-read comes back once whole.
- **Smoother where it was heavy**: a fall's bodies drawn with 'low' smoothing (ENG-FALLFRAME), ground squares stamped by their ink
  box (ENG-PERF47), the soil on its exact lattice with clean lips (ENG-SOILSEAM), World 5's glows made once (ENG-DRAW59).
- **What's New, 0.10.17, "Down the wet moss"** (accepted by the lead): "New stage: Off the Edge. I slide down the mountain on wet moss
  and jump the rocks." / "A glowing spot shows me where to hang or stand still, and Dot flies there if I miss it." / "Dot's tip to
  reach the shrine now comes early enough for me to read it."
- **Nothing else in the game moves**: the lock builds every stage, 16 layouts on both settings, against 0.10.16's own record: **101 of
  102 stages identical**, only 4-7.

## Merged into this branch (by hash, never rebased; each line by SQUASH, one commit whose only parent is the head before it)
main `c5c433d56` (0.10.16) ->
- **M1** `0df436bba`: the 4-7 line (t-eng-soilseam `ef891f607`, code `7bc5507ad`): DIRECT-47B's 4-7 `edbc43824`, ENG-FALLFRAME
  `903a777ac`, ENG-PERF47 `b9b8e3103`, ENG-SOILSEAM `7bc5507ad`; base `f0aef5788`; 9 conflicts, each read on both sides (7 where main
  held REL-48's lifts of the same lanes: the line's later side; 2 reports: main's later side). 489 report pictures left off.
- **M2** `532d984ab`: ENG-47FIX `4dc420844`, from its true base `edbc43824`, 0 conflicts, patch-id equal.
- **M3** `f45382167`: World 4's wait help (ENG-WAITHELP, ENG-W4MID, ENG-DRAW59) `f984986d1`, base `3a6b44868` (REL-48's S), 0 code
  conflicts, patch-id equal.
- `76e0c1c38` 4-7's clue (the lead's words); `f7452080c` VERSION 0.10.17 + What's New; `675b3a3ca` timecheck (the true day of 16
  squashed stamps).
- `0b87cf8f7`, `86afcd6a7`, `8e87dbe60` zones.test (ruling B, below).
- **J1** `22cac686d` ENG-STACKSEAM `56f9b77eb`; **J2** `a7ea1247d` ENG-BREATH `ba9799671`; **J3** `69ad4d9d2` DIRECT-47C `3adb04f04`;
  each from base `a3606cc4f`, 0 conflicts, patch-id equal.
- **FREEZE** `bb6206ab3` (FREEZE.md only). Report-only commits after it.
- Every squash's pictures and files over 1 MiB are left out, each named in its folder's `STILLS-OFF-MAIN.md`.

## Fixed on the candidate, at its root (the lead's rulings)
| | What | Found by | Fix |
|---|---|---|---|
| Z | zones.test: '4-7: its layout declares no zone' (the new 4-7 lays spray lifts, World 4's warm air, not zone rows; its count 2 vs the generator's 3) | the union's 97 W4 test files; red on 4-7's own head | `0b87cf8f7`, `86afcd6a7`, ruling B `8e87dbe60` (Matt: "Hey, I'll let you decide things like this."; the lead decided): a hand-made level lays at least one of its world's kinds, built and reachable, both settings; generated levels keep the count. Plants 1-5 red by their lines |
| P | petals.test: '4-7: 2640 px from 46750' (and 2,600 / 2,500 px stretches behind it) | the whole suite before the freeze | J3 DIRECT-47C: nine petals, the longest stretch 1,900 px |
| G | groundStack.test 6: six "hard seams" on the out-and-back toy | the whole suite | J1 ENG-STACKSEAM: the test's recorder dropped globalAlpha through save/restore; no seam on the page |
| B | padRide.test 27 (the breath toy, FIX-284; CI's rolled job) | run alone, by ENG-W5A's list | J2 ENG-BREATH: the breath readers back to their live point (heroPoint.ts breathFrom) |
| T | timecheck: 16 undated stamps in squashed reports | the quick gates | `675b3a3ca` |

## The checks (FREEZE `bb6206ab3`; its tree outside reference/ is the joined head `69ad4d9d2`)
| Check | Counts line | Result |
|---|---|---|
| CI candidate 50928918351 | "completed success", 31 of 31 jobs: test shards 1185 / 1055 / 1050 / 1089 / 1003 / 976 = **6,358**, "# fail 0" each, 1 todo (as before); by name vs 0.10.16's run 50673011713: **+225 / -22**, every gone name located (the old 4-7's file and 5 renamed in place). Gates: art 1155 images, chunkcheck, knowncheck, generality 26/26, coveragecheck, roadmap 508/62, timecheck, clipcheck, kbdcheck, drawcheck "played 58 of 58" PASS, paintcheck 0-2 PASS, slotcheck 0 slots, rolled 1-10 PASS, seedlists 1-7 PASS. Result lines in `reference/qa-reports/REL-49/ci-50928918351/` | **success** |
| drawcheck ALONE | "played 58 of 58 asked", "PASS (1293 s)" | EXIT 0 |
| buildcheck ALONE | PASS; normal p95 116 ms, easy p95 87 ms (budget 150) | EXIT 0 |
| clipcheck | "PASS (83 known)" | EXIT 0 |
| BASE_PATH build + chunkcheck; build:store | build EXIT 0; "chunkcheck: PASS"; "Store build check passed" | EXIT 0 x3 |
| tsc, artcheck, knowncheck, generality, roadmapcheck, timecheck, coveragecheck; registrycheck | PASS each; registrycheck 16 hand-made sheets, 4-7 among them | EXIT 0 |
| lock vs 0.10.16's own record (16 layouts x both settings) | "lock: 101/102 stages unchanged" (only 4-7) | EXIT 0 |
| castBots 4-7 s1-40 both, every tier, fake and touch | every tier PASS 40/40, 0 rescues, none under 2:00; 360/360 identical to the level's own lane run | EXIT 0 |
| castBots 4-5 s1-40, the 0.10.16 bot held fixed | 360/360 identical to 0.10.16's own: 4-5 unmoved | EXIT 0 |
| live 4-1..4-6, 4-8 s1-12 both, every tier | every line PASS 12/12 (the moves against 0.10.16 are the test bot's, ENG-BOTS1; 4-3's three child Easy runs +5-8 s are the wait help's) | EXIT 0 |
| 4-7 page plays, fresh saves, lessons on, both shapes | SHRINE 146.2 / 146.5 s, 0 hits, 0 rescues, 0 page / 0 console errors; all 523 stills looked at | SHRINE x2 |
| test page build + smoke (from the pushed freeze) | 433 files (limit 480); "smoke: OK"; not published until the lead's play | EXIT 0 |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1 | Nothing tappable or readable under the insets, both shapes | clipcheck "PASS (83 known)": every menu and pop-up, the Stage Cleared card with 4-7's new clue, upright and sideways, fresh/old/finished saves |
| 2 | Back does something sensible on the new screen | no new screen in this release (a level, Dot's cards and marks, a clue line) |
| 3 | Nothing new sent off the phone | build:store "no tracking, ads, collector, service worker or outside addresses"; the src diff scan c5c433d56..69ad4d9d2: 0 hits in game code (4 in tests) |
| 4 | Nothing loads from the web | build:store (no outside addresses); smoke 0 problems |
| 5 | Sound stops in the background; nothing keeps the phone awake | no file under src/audio changed; the scan finds no new wake, visibility or AudioContext line |
| 6 | Leaving, coming back and rotating keep the place | no save, resume or menu code changed; 4-7 played upright and sideways to the shrine |
| 7 | No dead ends or placeholders | 4-7 reaches its shrine and the clear card ("Next stage 4-8") in both shapes |
| 8 | Saves survive | no save format or save code changed; not checked on a real phone from this container (Matt's closed-test check stands) |

## Known, accepted (named)
- **way.4-7 shown twice on some page runs** (half-read, cut by the first climb tip, back once whole at the long climb): bisected to
  ENG-DRAW59, which changes only drawing; the mechanism is not proven (Dot's cards time on the wall clock). Accepted as named by the
  lead; the root goes to the engine queue. On the freeze's plays: once upright, twice sideways.
- soilseam.cjs (an engine tool, not in CI or the set) reads 1-1's lip band at 0.51 over its 0.5 line: on the engine queue.
- World 5's hand-made thing for zones.test (HAND_KINDS 5) is still the old 'web': the lead rules it when 5-1 is built.
- Carried from 0.10.16: 8-2 kid Easy; 4-2's first updraft (his head in the HUD band at its top); the World 4 props sheet's retired
  eaglet frames; 4-8's clamped off-screen "Touch the door!"; the spire line on the end card; 4-8's fern card coming back.

## After the merge
The three runs on the merge commit (Publish, pages build and deployment, Build APK); the live title shows 0.10.17; the APK on Releases.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYP1u9SYNJU9UZCN6c5
