# ENG-W6HERD: the neighbours and the herd (piece 8; toys 6-75, 6-76)

**STATE, 2:21 PM ET, 12-23.** Built and accepted (code c6e38ae7b); 6-3 is laid on it (DIRECT-63). Then 6-1's three cut ends, in World 6's drawing (code 39da31a61, on ENG-W6A's 70fc7b877).
**EXACT NEXT STEP:** none of mine is open. ENG-W6A takes 39da31a61 into World 6's join; ART-W6 paints over the stand-ins below.

## What it is
Backs he stands on (manatee, calf, turtle, heron, caiman): still, drifting, or a ride. A row says how long each holds him; the last second it settles, trembles and bubbles, then goes under in white water, and is back. The heron lifts him to a high ledge. A caiman's yawning end is no floor. He stands still and yawns, and it goes along the row. The herd: heard first (rings, birds), then lines of backs that stroll with him, an arch while the next line passes under, the great breath up to a high bank, a row of yawns with the calf last. A back of a line may dive early, come late, lie a long leap off, or be tired: hop quickly over her, or leap her. All the way more of them go by, far off and beside him. For level builders: `LEVEL-BUILDER.md`.

## Where
| what | file |
|---|---|
| the rules, every check of a row | `src/game/neighbours.ts` |
| running it | `src/game/pieces/neighboursPiece.ts` |
| drawing it; one lookup, `put()` | `src/game/neighboursArt.ts`, `src/assets/w6/neighbours.webp`, baked by `tools/art/neighbours/standins.mjs` |
| the toys | `src/game/direct/herdHarness.ts` |
| tests, bots, hand, stills | `src/game/neighbours.test.ts`, `tools/inspect/herdSkill.ts`, `herdHand.ts`, `herdShoot.mjs` |
| hook lines in shared files, marked ENG-W6HERD | `lay.ts`, `stageGenerator.ts`, `pieces/index.ts`, `types.ts` (Rope.held, .shut), `engine.ts` (held at a root's end; `toss`; `frame` passes `foot`), `stagePiece.types.ts`, `ropeArt.ts`, `heroClips.ts` (askYawn), `levelCheck.ts`, `route.ts`, `threadFixtureStage.ts`, `swimBots.ts`, `firsttimer.ts` |

## The bar (CHECKED by me unless it says REPORTED; counts copied from `logs/`)
| what | result | at | log |
|---|---|---|---|
| own tests | 26 of 26; 27 of 27 with the bot's pillar | c6e38ae7b; 39da31a61 | |
| bots, both toys, both settings, touch, seeds 1-12 | 216 of 216 at the door, 213 clean, 3 put-backs in all, nobody helped on | c6e38ae7b | `bots-1-12-c6e38ae7b.txt` |
| the same bots, skill off | 14 of 216 at the door, 2 clean | c6e38ae7b | `bots-no-skill-c6e38ae7b.txt` |
| the shared hand, 10 rows, 300 crossings a hand | sure and ordinary miss nothing but the back that comes late (3 and 6 in 100) and once a drifting calf; child, Normal: 7 there, 5 the last hop to the bank, 4 a drifting calf, 1 the tired calf; no hand misses more on Easy | 7f38daaff | `hand-7f38daaff.txt` |
| the 437 test files that import what I touched | 433 green; `validate` red as known from the start; `zones` red from the join, cured by ENG-W6A (REPORTED 22 of 22); `gen2/darkBots` 42 of 42 and `gen2/game` 12 of 12, in parts, on c6e38ae7b (game's parts 0 and 1 on 2487ec0af) | 72a4458c4 | |
| generality check | pass, 24 known, none new | c6e38ae7b | |
| the lock, 16 layouts, both settings | mine moves no stage: 4-1 to 6-10, 4-D and 5-M the same against the join; the other worlds the same against my older base | af11932a1 | `lock-af11932a1.txt` |
| planted faults, 40 different ones | every one red in the end. One stayed green at first (the herd not put back after a swim): test written, planted again, red | 95aee0dfa to 2487ec0af | `planted-faults.txt` |
| drawcheck, both toys, both shapes | 4 of 4 pass | c6e38ae7b | `drawcheck-c6e38ae7b.txt` |
| what my drawing costs, same view with and without it | 0.8 to 2.9 ms a frame on this machine (4 to 16 %), the most sideways in the running herd | c6e38ae7b | |
| the big herd's cost on 6-3, bar 1.2 times 4-3 | REPORTED by DIRECT-63: upright 1.08, sideways 0.90; a few single frames over 85 ms, not traced | a1cbdda5f | |
| two jumps from her back, flown, 88 for each height | reach 192 px on Normal, 210 on Easy, never 215 | | in `neighbours.test.ts` |
| stills looked at | every state, both shapes; a filmed run of the otter in both | | `*.webp` |

## 6-1's cut ends (DIRECT-61's list; `src/game/w6TrunkArt.ts`, `openWaterArt.ts`, `openWaterPiece.ts` fitBeds)
- The climbing trunk was sawn flat at both ends. Now a broken top, roots that go down into the earth, claw marks up its whole height (the lead: "climb me" looks the same in every level), each level's hour of day on it; under a ledge it stops at the ledge.
- A shelf's sand thins out against its bank; the deep bed runs in under the shelf's side; no end of a bed cuts a stone in half.
- CHECKED: `6-1-cuts-upright-before-after.webp`, `6-1-cuts-sideways-before-after.webp`, `trunk-gray-and-night.webp` (6-8, 6-6); drawcheck on 6-1 and 6-8, 4 of 4 (`logs/drawcheck-6-1-6-8-trunk.txt`); tests `w6Cuts.test.ts`; `climbTop.test.ts` was red at first and right (the break stood up through ledges), and now also reads World 6's trunk picture. The 47 test files that use these drawings, or the herd: all green on 39da31a61.
- Seen, not mine: a faint upright line in the dark earth at x 6,338, where the shelf's bank joins the tall one.
- The bots stood for good on a back whose next lay past a pillar of earth (DIRECT-63's find): fixed, with a test.

## The heron's floor is its painted head (ENG-W5D's find, 12-23, 5:15 PM ET; `heron-floor.webp`)
- It was one flat line, 78 px, at the crown's height: he stood 10 px over the bill and on air behind the crown. Now the head's top line is measured off the sheet (`tools/art/neighbours/headTop.py` writes `heronTop.ts`) and his feet follow it, down the bill and up on to the crown, calm and yawning, at every height of the neck.
- The head is drawn 1.3 times as big, or his landing would have shrunk by a third and the ledge been over a hop away. He can stand with his middle over 81 px of it on Normal (it was 102, 21 of them air), 87 on Easy (108). No row of 6-3 had to move.
- CHECKED: a test walks the whole floor at four heights, both pictures, both settings: feet within 2 px of the paint; 5 of 5 planted faults red; `neighbours.test.ts` 28 of 28; over t-direct-63 79408256f, its own tests and mine 39 of 39; its bots, 120 runs each from x 9,300: 26 tries lost, 34 before, none at a heron.
- Rough, and left: low, the bill's very tip lies in the foam, and he on it is wet to the ankles till she lifts. 8 px higher and two jumps reach the ledge without her.
- When ART-W6 paints the heron: run headTop.py; the test is red until then.

## Fair play: found and closed
- Two jumps skipped the great breath and the heron. A row that allows it throws (215 px or more over her back).
- The line swam on while he was in the air: every gap was about 33 px wider than it looked. Now it all but stops while he leaps, and while his back warns him.
- With the line stopping, a child missed the last hop to the bank 17 times in 100. No bot showed it; the shared hand did. The line strolls at 70 px/s now and the last back brings him in sooner: 5 in 100, Easy 1.
- Leaping a tired calf at the usual spacing fell 25 px short: a trap. Her water has to be narrow, or the row throws.
- The otter reached a boy waiting at the calf's lip on Easy, and could ring in her last second. Neither now.

## Stand-ins, for ART-W6 (game px, wide x high; all on one sheet, by name)
manatee calm, blink, half, wide, chew, in, out 336x176; calf calm, blink, half, wide 221x113; manatee-peek, calf-peek and their -wide 112x96; turtle calm 160x110, wide 181x149, peek 104x96, peek-wide 104x104; caiman calm 258x94, half and wide 262x96; heron body 104x200, calm 86x40, wide 86x46 (its neck is drawn in code); turtle-peek and far ones are drawn by code; far-manatee 118x42, far-turtle 84x40, far-calf 74x32, mist 100x24; bird-up, bird-down 60x44; foam 88x44, tail 74x92, bubble 20x20, puff 30x26, lap 46x12, wake 54x14, tremble 48x14; arch 420x250.
Cut from Matt's sheets: the turtle on its shell, the caimans, the heron. Drawn by code: everything else.

## Owed, and named plainly
- The bots now aim at each back, so they play a herd better than a child. How hard it is, the shared hand says, not they.
- The clips (`clip-*.mp4`) show an older look. The V's prod by `where()` is not tried on a run of mine.
- No sound of its own yet: splashes, a whoosh and a rumble the game already had.

## Found, not mine
- A card in stills stepped by hand stays up too long (ENG-W6MUD's find); `herdShoot.mjs` draws every second step now.

## Hours
10:05 AM to 2:21 PM ET.
