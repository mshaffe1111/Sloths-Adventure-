# Release 0.10.18: Nothing Climbs My Cliffs (4-9). World 4 is complete

**Candidate:** `release-0.10.18`, frozen at **`42186957efb178af582ff53ee19060d5d9e5502e`** (12-22; a first freeze, `d98094742`, was red and is replaced). Commits after it are report-only (`[skip ci]`). Its full
candidate run: **51118811566, "completed success", 31 of 31 jobs**. Built on main `db5991b36` (0.10.17, PR #94).

## What a player gets
- **A new stage, 4-9, Nothing Climbs My Cliffs: the last of World 4.** The Sky Sovereign's tower turns as Pokey climbs round it: the foot
  in white cloud, six rings, then her ledge and her door. Each ring asks one thing: ferns that grow while he stands still, ledges that
  crumble, a vine strung over a gap, gusts the chimes warn of, a ledge that comes round under a glide, and doors through the tower to the
  far side, where the falls pour past. A miss lands on the ring below, never a life. Petals lead round to the doors, and before the
  first glide Dot says how: "Jump, jump, then hold the leaf."
- **The view looks down.** Near the top a short story panel plays, then the view runs down the tower to the cloud and comes back. With the
  phone's less-motion setting it cuts there and back.
- **At the top of a vine he goes to its ledge**, in every world. Where only one side has a ledge, a thumb still held the other way no longer
  throws him off. A push or flick made at the top is still meant.
- **Jumping off a ledge by the top of a vine, the vine does not grab him.** A jump pressed a moment after the ledge's end counts as a jump.
  A vine that goes on up past the ledge still takes him.
- **Tidier ground in all ten worlds:** no more small square gaps showing the sky where a bank meets a step.
- **What's New, 0.10.18, "Round and round her tower"** (the lead's words): "New stage: Nothing Climbs My Cliffs. Her tower turns as I
  climb, all the way to her door." / "On her tower, the view looks down to show me how high I've climbed." / "At the top of a vine, I step
  onto the ledge I was heading for." / "When I jump off a ledge by the top of a vine, the vine doesn't grab me now." / "Tidied the ground: no
  more little gaps where a bank meets a step."

## What else moves, and why (every stage, 16 layouts, both settings, against live main: 97 of 102 identical)
- **4-9**: new.
- **9-3, 9-5, 10-3**: petals and the hidden find sit elsewhere in 6 of their 96 builds; no platform moves. The level check now refuses a
  sealed pocket there, which shifts where the find is dealt. Every moved pickup was flown in the real engine and can be taken (the
  ENG-AIRREACH lane's check). Accepted by the lead.
- **1-7**: one of its 100 layouts (seed 8). The same 15 sections; four rest stops trade places in pairs. The old list refused this
  layout's first roll for a quiet stretch measured along a route that walked through a 55 px step; the new check sees the step, so the first
  roll stands. Every bot finishes it on both settings, 0 rescues. Accepted by the lead; picture:
  `reference/qa-reports/REL-50/stills/1-7-seed8-old-and-new.jpg`.

## Known, and left for later (named, none holds this release)
- On 4-9 Dot's "A door! Slide your thumb up to go through." keeps its read time, so it is still up for a moment after he is through.
- **Starting a stage still costs a little more than on the live game.** The level check now asks whether there is air between a take-off
  and a landing. A phone no longer asks that again when it lays a layout our checks already proved (below), but the checks after the
  layout still do. Timed here against live main, 30 starts of 1-1 each in turn: Normal 215.5 / 191.0 ms = 1.13x,
  Easy 242.0 / 207.5 = 1.17x, so about 25 to 35 ms. (LOADFAST's own reading, against the code before any air test and before the fix
  below: 1.23x and 1.21x on 60 starts, line 1.25x, accepted by the lead.) It is once at the stage's start, not per frame. ENG-AIRREACH's cheaper air test follows in the next release.
- LOADFAST's second owed run (one CI test shard timed 3x3 here) was **not run**, dropped by the lead: it measures our checks' time, nothing a
  player feels. CI's own shard minutes: 0.10.17 34.2 / 32.4 / 31.9 / 30.8 / 23.7 / 15.4; this one 60.4 / 43.3 / 35.3 / 29.2 / 24.1 / 21.4 (the new test files moved the slow ones together in CI's file order; dealing them by length is noted for a later release), so the publish run after the merge takes about an hour.
- Carried from 0.10.17: way.4-7 can show twice; soilseam.cjs reads 1-1's lip band just over its line (0.51 against 0.5, the same on live main).
- One test's floor is lower, for a true reason: groundwork.test asked for at least 2 hand-built stages with a count in Worlds 1 to 4 and now asks for 1,
  because 4-9 is no longer one (it has no count; its goal, her door, is judged in directLevel49.test).
- On 4-9 upright, Dot's glide line lies across the shelf behind him for a moment as it fades in.
- Not checked on a real phone from this container.

## Merged into this branch (by hash; each line ONE commit whose only parent is the head before it)
| | Commit | What |
|---|---|---|
| M1a | `e9faaaec6` | 4-9 and the tower engine: t-eng-spirefoot `77bac77b2` |
| M1b | `7763ff0fe` | the test bots and the vine-top ledge: t-eng-bots2 `289d05816` |
| M2a | `176c13690` | twelve petals on 4-9, the tower's far layer, three tests: ENG-49REDS `09946ccd0` |
| M2b | `640e1e998` | the jump beside a vine: ENG-EDGEJUMP `1515cb701` |
| M2c, M2d | `409e875ba`, `6ee7da79f` | the level check's air bound, flown on the engine: ENG-AIRREACH `9d05f3e3d`, then `86fcc9c0e` (no game code; nine test-bot runs recorded again) |
| M3 | `800127b6b` | the ground at the foot of steps, drawing only: ENG-STEPFOOT `5eca5adf1` |
| | `a7c27eb25` | 1-7's one list entry |
| | `24cab4ba7` | Dot's glide line on 4-9 (the lead's words) |
| | `58cda3ab3` | a listed stage's replay no longer asks the air test |
| | `0734ca2ca` and three more | VERSION 0.10.18, What's New |

0 conflicts in all; each code patch-id equals its lane's own (M1 is proven against a true merge of the same hashes). Report pictures and
files over 1 MiB are left out, each named in its folder's `STILLS-OFF-MAIN.md`.

## Reds found on the way, each fixed at its root
| Red | Cause | Fix |
|---|---|---|
| petals, netKnotTeach, pieceHook (on the lead's first join) | 4-9 itself: bare stretches, a teach with no shipped stage, a count that did not know the tower | ENG-49REDS |
| tierBots, 11 of 200 runs | the first air rule ran 36 to 54 px short and hid real jumps on 1-1 | ENG-AIRREACH |
| seedlist 1-7, seed 8 (CI, on the first full join) | above | `a7c27eb25` |
| buildcheck, 1-1 Normal p95 173 ms, budget 150 (CI, on the first freeze) | the air test, in with 4-9's line, was about a quarter of a phone's build of an already proved layout | `58cda3ab3`: only a listed stage's replay leaves it out; the search and `seedlist --check` ask it as before and compare the two. 3,826 replays, all 18 listed stages, both settings: 0 differ. `replayAir.test.ts` holds who may pass it (three plants red). Read by its owner, ENG-AIRREACH: sound |

## The checks (on `42186957e`)
| Check | Counts | Result |
|---|---|---|
| CI candidate 51118811566 | "completed success", 31 of 31 jobs (12:08 to 1:09 PM ET): test shards 1023 / 980 / 1121 / 1104 / 1286 / 1037 = **6,551**, "# fail 0" each, 1 todo (R-165.312, as always). By name against 0.10.17's run 50928918351: 6,358 -> 6,551, **+196 / -3**, every gone name located: two renamed (gustOnce: one card per gust), one replaced ("4-9's goal says guards", now by property: every goal that counts animals says what it counts). Gates: 1163 images, chunkcheck, knowncheck, generality, coveragecheck, roadmapcheck, timecheck, clipcheck "PASS (83 known)", kbdcheck, drawcheck "played 58 of 58 asked", paintcheck 0-2, slotcheck "3264 builds ... 0 slots found", rolled 1-10 (buildcheck: 1-1 Normal p95 84 ms, Easy 51, budget 150), every seed list | **success** |
| lock against live main db5991b36, 3264 builds | "lock: 97/102 stages unchanged", the five above; against the first freeze only 4-9's hints (the new line) | as ruled |
| buildcheck beside live main, six runs each in turn | 1-1 Normal p95, the middle of six: 106.5 ms, live main 108.5; no run of this release over 150 (its highest 140) | PASS |
| 4-9 page plays, fresh saves, both shapes, both settings, with the lines trace | adult Normal 200.9 s upright, 201.7 s sideways; kid Easy 192.4 s upright, 188.2 s sideways: 0 hits, 0 lives, 0 rescues, 0 page / 0 console errors; every line on time, "BAR PASS" x4. The lead played this head too: door, 200.6 s, no heart lost, both shapes | her door x4 |
| 4-9's frames beside 4-3's, one build, each timed render closed by a readback | p95 medians of 3: 26.5 / 43.7 ms upright = 0.61x, 24.1 / 45.3 sideways = 0.53x (a software renderer; the walk covers the foot and the start of ring 1) | bar 1.2x |
| gen2/darkBots.test.ts alone (M1; CI runs it again here) | "# tests 42 # pass 42 # fail 0" | EXIT 0 |
| 1-7 seed 8, every bot, both settings, fake and touch | 18 of 18 at the exit, 0 rescues, 0 lives | PASS |
| stepfoot.mjs, ten worlds | "1800 feet and 10 plain floors, bad 0" | PASS |
| store build | "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." | EXIT 0 |
| test page build, smoke, 4-9 opened on it both shapes | 433 files (limit 480); 0 problems; not published by this lane | EXIT 0 |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1 | Nothing tappable or readable under the insets | clipcheck (CI): every menu and pop-up, both shapes; What's New has five lines now |
| 2 | Back does something sensible on a new screen | no new screen: a level, Dot's cards, one story panel of the kind World 4 already has |
| 3, 4 | Nothing sent off the phone, nothing loaded from the web | the store build's check; one new fetch in game code (`heldSheet.ts`), of the game's own packed pictures |
| 5 | Sound stops in the background; nothing keeps the phone awake | no file under src/audio changed; no new wake, visibility or AudioContext line |
| 6 | Leaving, coming back and rotating keep the place | no resume code changed; 4-9 played upright and sideways to her door |
| 7 | No dead ends | 4-9 ends at her door with its clear card, both shapes; its one dead-end door leads back out |
| 8 | Saves survive | no save format or save code changed |

The APK's build inputs (`android/`, `capacitor.config.ts`, `public/`, `scripts/`) are untouched; only package.json's version number moves.

## After the merge
The three runs on the merge commit (Publish, pages build and deployment, Build APK); the live title shows 0.10.18; the APK on Releases.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYP7uJg1vyVtaQQLg1w
