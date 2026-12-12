# ENG-38A: 3-8's glow-bead, half A (P0, P1, P2, P6's bead skill, the builder's toss check, P7 the camera)

Base 98be3f7e7 (t-eng-36r). Branch t-eng-38a. **Final code head e308f42f1** (this report and logs on top). Every log's first line names
its head or tree and its time. Hours: 10:22 AM - 12:16 PM ET (GO 10:26: 1 h 50 m build, inside the 2 h 30 budget). Cost: $20.63
(get_session, 12:15 PM).

## What changed (file:line on the final head)
- **P0** `src/game/direct/lianaHarness.ts` (new): the liana-over-water toy row **3-84** (one liana over deadly water, its sizes 3-8's
  generated roll 1's own). `helpRungFlight.test.ts:23,58,160` flies its 6 liana tests there, assertions unchanged.
- **P1** `src/game/puzzleKit.ts:47,50,65,70,72`: `ItemVariant 'bead'`, `ITEM.bead` (light 200, `carried: 0`, `rollHome`), `BEAD`
  (roll 0.9 s), `itemLight()`. `puzzlePlay.ts lights()` uses it (carried, the bead finds no ledge). `direct/lay.ts Beat.beads` (a drip,
  its bead, its light-only ledges; a kit room appended LAST, so every live room keeps its index and kit platform ids).
- **P2** `puzzlePlay.ts:1034,1049,1077`: mode `'roll'` and `rollStep()` (a lost bead rolls home to his feet, never to its drip, never gone);
  `lose()` sends ONLY a `rollHome` thing there (every other thing as before). `onRespawn()`: a bead rolls home to him at the flag when
  the flag is inside its room, else drips again.
- **P6** `tools/inspect/firsttimer.ts:1136,6020,6122,6168,6176` `SKILLS.bead`, `beadPlan()`, `beadFollow()`, `beadSpotFor()`, `beadLands()`: fetch, carry to
  the nearest spot the game's own flight lands it on the next dark ledge (else on other ground ahead), toss/throw, follow with a hop
  flown by `hopLandsOn` (a run-up when standing will not reach), set down, refetch. `FTRun.beads` counts. `castBots.ts castRun` carries
  it. `tools/inspect/beadBots.ts`: castRun on 3-83, seeds, both settings, put-pasts counted (a put-past fails the run).
- **Builder's check** `src/game/beadCheck.ts` (new), run by `layDirect`: every light-only ledge in a bead room has a toss or throw from
  the room's ground that the game's flight lands on it, lit by the bead lying there; otherwise the level is refused, naming the ledge.
- **Toy 3-83** `src/game/direct/beadHarness.ts`: drip, carry, two-ledge stair to a shelf, a 640 px pit with two light-only ledges.
- **Art** the lead's painted bead: `src/assets/w3-38/glow-bead.webp`, `src/game/beadArt.ts` (baked once at 2x its 26 px), catalog row
  `w3-38#glow-bead`, `inventory/w3.json` emitted (only that row added). The drip's thread is a thin code line (a small touch).
- **P7** (the lead's ruling 11:09 AM) `puzzlePlay.ts:1967,1817 camFocus/beadFocus`: a bead room's exit is its drip, so the room camera leaned to
  the drip all the time and a forward throw landed off the view upright. Now, in a room with a `rollHome` item, the view leans to the bead
  while it is out of his hands (flying, rolling home, lying where it landed; the whole ledge it lit framed) and lets go (null) once he
  holds it; the engine's room blend (0.8 s) eases in and out. Every other room unchanged.
- **Harness** `realPlay.ts useRealInput(holdMs, taps)`: a tap and double tap reach the InputEngine, opt-in (no existing run changes).

## Proof (counts lines copied from the logs, all in reference/qa-reports/ENG-38A/; all on e308f42f1 in a clean worktree unless named)
| bar item | counts line | log |
|---|---|---|
| tsc | `EXIT 0` | tsc.txt |
| generalitycheck | `97 engine files (309 exempt ...), 26 literals, 26 known` `PASS` | generality.txt |
| my own test files, whole | beadHall + beadCheck + beadCamera + helpRungFlight: `# tests 39` `# pass 39` `# fail 0` | own-tests.txt |
| every test touched.ts lists (98be3f7e7..e308f42f1, 272 files) | `# tests 2273` `# pass 2264` `# fail 5`: all 5 in tools/validate/validate.test.ts, INHERITED: the same 5 alone on 98be3f7e7 (`# tests 43` `# pass 38` `# fail 5`), and on e308f42f1 the same | touched-list.txt, touched-run.txt, validate-alone.txt |
| castBots on 3-83, seeds 1-12, both settings | `0 bot/setting lines FAIL`, every line `12/12 PASS`; 108 rows: 108 pass, 0 put-pasts, 0 rescues, 1 life lost (child normal 5); per run fetch 6-8, toss 2-3, throw 3-6, set 0, refetch 0; times 23.8-104.7 s | beadbots-on.txt |
| planted: bead skill off | `skill OFF (planted): 9 bot/setting lines FAIL` (every line 0/12) | beadbots-off.txt |
| planted P0 (the water made teaching water) | 6/6 liana tests RED | p0-planted.txt |
| planted P1 (bead lit full while carried) | P1 tests RED both settings | p1-planted.txt |
| planted P2 (no roll home) | miss tests + the only-the-bead check RED | p2-planted.txt |
| builder's check planted (a ledge over any toss) | refused, named (beadCheck.test.ts, both settings) | own-tests.txt |
| P7 RED at 64640d4ee's camFocus | both settings RED; `390x844 fwd from 2479,490: bead rest at 2773,490; view 1924..2560` | p7-red.txt |
| P7 planted (lean only in flight) | both settings RED | p7-planted.txt |
| lock vs 98be3f7e7 (--layouts 16, 3264 builds) | `lock: 102/102 stages unchanged` (the "gained verdicts" line is the base's own) | lock-base.txt, lock-check.txt |
| drawcheck 3-83, 3-84 alone | `played 4 of 4` `PASS`; note: drawBead shrunkOver2_5x 0.26/frame (the drip's tiny bead; fails over 32) | drawcheck.txt |
| stills upright 390x844 and sideways 844x390 | pics/1-carried, 2-set-down, 3-tossed-flying, 4-tossed-landed, 5-thrown-flying, 6-thrown-landed, 7-drip, `no page errors` | beadshoot.txt, pics/ |

## Polish check (my own look at the stills, as on a phone)
- The painted bead reads as a small teal knot, in his hands, lying, in flight (pics 1, 2, 3, 5). Lit ledges show as the kit's stone
  slabs (ENG-38B's painted light-only ledge replaces that look).
- Upright, a throw's landing is now on screen with him (6-thrown-landed-upright: Pokey at the lip, the bead on its lit ledge across).
- Stage card and Dot's dark-zone line are tapped away before the shots (they covered the first set).

## Found, not mine
- (Found and FIXED as P7 on the lead's ruling: upright a forward throw landed off the view.)
- validate.test.ts's 5 fails (chase outrun, three route, one beats) are inherited from 98be3f7e7.
- I broke "never two long runs side by side" once: the lock check (11:10) ran while I ran beadCamera.test.ts and the stills. The lock
  is deterministic (stage builds), and I re-ran it alone on the final head (lock-check.txt, 12:04): 102/102 unchanged.
- The dark's light pools sit a little under their source (his own glow too): the engine's dark drawing, the same for every light.
- Set down and refetch are counted but 0 on this toy for the bots (no throw misses; nothing makes a bot set it down): both moves are
  proven on the real engine in beadHall.test.ts, not by a bot run.

## Learned
- The first-timer's route is planned before light-only ledges are lit: a skill that lights a way must also own the hops onto it and
  off it, or the route walks him into the pit.
- `tools/art/artuse.mjs` reads any `` `name${i}` `` template as an art name: give kit piece ids as plain words.
- A kit room's camera leans to the room's exit; a room whose exit is a source (pebbles, beads) leans to its pile or drip all the time.
  Check the room camera whenever a new kind of room is made from an old one.
