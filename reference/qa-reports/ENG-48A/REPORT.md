# ENG-48A REPORT: 4-8 "Her Cliff, Floor by Floor" pieces. CHECKPOINT (b1): P2 + P1 with their bots

Base B = da6d54f1d (merge only: 5008aae64 + 3d07379e7, ENG-44A's horn clock). Branch t-eng-48a. Plan: PLAN.md (34f73fff9; the lead
accepted it, rulings A / base B / collar as one painted piece at a per-pose neck anchor, 7:32 PM).
Every row below was CHECKED by me (ENG-48A), each with the log it comes from.

**Next step if I stop:** P4 (two on one ledge, data on P1+P2), then P6 (notches), P5 (horn lookout), P3 (winch-gate on 4-4's clock).

## What changed (file:line on the head)
- **Base B** (da6d54f1d): the 5 conflicts kept both sides (threadFixtureStage.ts TOYS and imports; types.ts Platform.art gets 'deck'
  beside 'bud'; CATALOG-MASTER.csv keeps 4-3's and 4-4's rows); the inventory re-emitted by `catalog_master.py --emit`.
- **P2, the guard at the stair-head.** capuchin.ts `CAP.roll`/`CAP.tumble` and `tumbleX`: knocked over, it tumbles at most 70 px the
  wind's way along its own beat (never past it), lies dazed till CAP.down, and paces on from there (no jump back to its post). 4-9's
  blowOff unchanged. w4Play.ts `monkeyDrawn` (the one place a monkey's drawn place is decided; drawMonkey draws exactly it): the roll turns
  about its middle; the old fly-off over the drop (x + 300 px/s, fading) is gone for every guard (new replaces old). A small code-drawn
  dazed spark until the painted dazed pose.
- **P1, the collared lookout, a GATEKEEPER** (ruling A). capuchin.ts `Capuchin.stair` (the climb it keeps), `stare` (Easy twice Normal,
  laid), `collar`; `capBlocks` holds him at a gatekeeper not eating or off after fruit; after its meal it walks back to its post.
  w4Play.ts: seen in the open it bristles (a stand-in shiver until the painted bristle pose), screeches and SHOOS him back a step
  (`CAP.shoo` 240 px/s for 0.3 s, no hurt, never the Sovereign: `h.screech` is only for other lookouts); one bump rule for guards and
  gatekeepers; its tips. The gatekeeper's and guard's lessons are said on every help setting (W4Host.tip `must` -> GuideOpts.warn,
  engine.ts W4 host): on Normal the tip was filtered out and no player could learn to knock fruit (found by the bots).
- **Rows** (direct/cliffKeep.ts, lay.ts Beat.monkeys / Beat.fruit): `guardFaults` (beat over floor all the way; a gust lane over it),
  `lookoutFaults` (a climb at its stair from its floor, within 60 px; a fruit tree in CAP.lure on its floor; the fruit lands >= 80 px from
  the stair; knockable from outside its watch; fruit-to-stair walk + 1.5 s inside its 6 s meal). Every General's capuchin laid collared.
- **The collar** (collarArt.ts `COLLAR_AT`): a neck anchor per pose (read off the gridded frames), and a plain stand-in collar (iron band,
  red tag) drawn there until the lead's painted piece lands.
- **Toys** 4-60 (lookout, direct/lookoutHarness.ts) and 4-61 (guard, direct/guardHarness.ts; its gust 9 s so he meets the guard on its
  feet; both winds proven), on 4-1's config.
- **Bots** (tools/inspect/firsttimer.ts `KEEP_SKILL.fruit`): a gatekeeper ahead, told to knock fruit down: to one side of its tree outside
  its watch, his hesitation, punch; still till it eats; on. The guard needs no skill: measured on 4-61 both winds, every bot pushing on is
  let by when a gust knocks it (a gust skill I wrote changed no run, so it was taken out). castRun `portrait` and `taps` (opt-in: on the
  touch layer his punch is the tap; unset, dropped as before). tools/inspect/bots48.ts + toys48.ts.

## The proof table
| Bar item | Counts line | Log |
|---|---|---|
| Base B green on what its conflicts touch | `tsc EXIT 0`; `# tests 626 # pass 626 # fail 0` | logs/baseB-tests.txt |
| P2 RED on B | `not ok 1 - src/game/guardRow.test.ts` (no monkeyDrawn, no row) `EXIT 1` | logs/p2-red.txt |
| P2 GREEN + 4 plants RED (old fly-off; back to post; no drop check; no gust check) | each plant `# pass 3 # fail 1` | logs/p2-plants.txt |
| P1 RED on B | `# pass 0 # fail 5` `EXIT 1` | logs/p1-red.txt |
| P1 GREEN + 7 plants RED (no block; Easy stare; hurt not shoo; old screech; never back to post; eats-on-stair; no stair) | GREEN `# pass 5 # fail 0`; each plant `# fail 1` | logs/p1-plants.txt |
| Collar anchors + collared lay, 2 plants RED | GREEN `# pass 2`; each plant `# fail 1` | logs/collar-plants.txt |
| P1/P2 tests on 1722f2834 | `# tests 13 # pass 13 # fail 0` `EXIT 0` | logs/p12-tests.txt |
| Bots, fake input, seeds 1-12, 5 bots, both settings, both shapes, 3 toy rows | `bots48 seeds 1-12 input fake: 648/648 PASS` | logs/bots48-fake.txt |
| Bots, TOUCH input (InputEngine, punch as tap), seeds 1-4 | `bots48 seeds 1-4 input touch: 216/216 PASS` | logs/bots48-touch.txt |
| Fruit skill planted off -> the bots never pass the lookout | keepBots.test.ts test 2 `ok` (asserts FAIL with skill off) | logs/p12-tests.txt |
| Page bot on the REAL page (vite dev), 10 runs, both toys, all 5 bots, both settings, both ways up | 10/10 `end shrine`, 0 rescues, 0 lost, 0 page errors | logs/pagebot48.txt (on 1bd2d83d7, before the last bot fix) |
| Tests importing a changed file (P2 head 489abb9b8) | `# tests 893 # pass 893 # fail 0` `EXIT 0` | logs/p2-touched.txt |
| Tests importing a changed file (c0cdbaf09) | running | logs/touched-c0.txt |
| Lock vs B | running | logs/lock-*.txt |

## Pictures (real game, phone size, upright 390x844 and sideways 844x390, Normal)
stills/ (before the collar) and stills-collar/: 4-60 calm, bristle, screech, eating, past; 4-61 pacing, tumble, dazed, past.

## Polish check (looked at, every still)
- Guard: knocked over it stays on its ledge and lies there; Pokey passes in front. ROUGH, named: the dazed stand-in is the "startled" pose
  standing arms up, so it does not yet read as knocked down (the painted dazed pose is on the lead's art list); the 0.6 s roll is too quick
  for a still.
- Lookout: bristle, screech (EEK EEK!, pointing), eating under the tree, all read. ROUGH, named: (1) the bristle is a shiver plus a "?"
  until the painted bristle pose; (2) Dot's two gatekeeper lines are long (19 and 17 words): they have no dotLinesData row, so they show as
  written; (3) upright, the eating monkey is 240 px behind him and off screen while he slips past (the toy's spacing; a level should keep
  the eat spot in an upright view of the stair: a rule for the level line, or a lay check if the lead wants one).
- Collar stand-in: on the neck on bristle, screech, eat and dazed (stills-collar/); the painted collar replaces it at the same anchors.

## For the lead to rule
1. **Dot's words** (the lead decides lines; nothing changed in dotLinesData.ts): the approved new-look `w4.guard` row is "It won't let you
   pass." and drops the lesson ("wait for the wind"). Proposed: `w4.guard` -> "It won't let you pass. Wait for the wind." (8 words);
   new rows `w4.keeper` -> "It's watching its stair. Knock some fruit down!" and `w4.keeper.block` -> "Knock some fruit down, then slip past."
2. The upright view of a gatekeeper's meal (polish item 3): a lay check (the eat spot within ~180 px of its stair) or a level rule.

## Found, not mine
- Dot's bubble on the page bot shows "+1", "+2" and keeps the gatekeeper line up after he has passed (dotGuide's queue; not touched).
- The 4-9 spire seen from floor V has no art (on the lead's art list).

## Learned
- A bot skill must change a run, or it is filler: measure it with the skill on and off before keeping it.
- A one-spot stand target with a hard edge makes a kid's thumb turn for ever; give the place hysteresis.

## Hours and cost
Started 7:25 PM; this checkpoint 8:15 PM (about 0.9 h). Session cost so far $3.31 (get_session usage).
