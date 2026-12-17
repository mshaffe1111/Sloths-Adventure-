# DIRECT-48 REPORT: 4-8 "Her Cliff, Floor by Floor", laid as data

**NEXT STEP (if I stop):** when ENG-48F (the horn's shoo back behind the last veil) lands, merge it, re-run castBots 4-8 seeds 1-40 both
settings and the hide-OFF plant (`npx tsx tools/inspect/skills48.ts hide kid normal 1`): the kid with hide OFF must be slower than with it,
or fail. The lead's ruling, 5:07 PM.

Started 3:57 PM ET (Thu 12/17). Plan sent 4:02 PM, GO 4:05 PM. Base 24cd71195 (t-eng-48a), ENG-48B f5787fc93 merged at 9b47407f3.
Branch t-direct-48. Every row below was CHECKED by me (DIRECT-48), each with its log, unless it says REPORTED.

## The level (src/game/direct/level48.ts)
Five floors climbing left to right (the lead's ruling 1, 4:05 PM), each ending in a stair RISE 280 with its notch I-V. Each floor meets its
gatekeeper twice, taught then turned over that floor's own reprise (the lead's ruling, 4:55 PM: one KIND of gatekeeper a floor). The taught
one guards an OUTCROP mid-floor (up RISE, 300 across, down again to the same floor), so the five numbered stairs stay the stairs.

| Floor | y | Beats |
|---|---|---|
| I | 2000 | Dot's rocks teach at 560; four rocks on two rhythms (4 s / 6 s) with two overhangs (4-1's lip, the cliff face behind the first); the collar teach at 2850; lookout 1 (taught) at the outcrop's climb 3300; lookout 2 (turned) at stair I with a rock between its tree and its stair |
| II | 1720 | the wind WITH him over two rocks (its push carries him into their columns: he goes in its quiet spells); guard 1 (taught) at the outcrop, whose way up is a BUD (4-3's patience piece) in that guard's own lane; guard 2 (turned) at stair II with a rock 50 short of the climb |
| III | 1440 | a headwind (dir -1); the taught winch-gate; an outcrop whose way up is a bud; two winch-gates in a row on one clock, the second 3 s behind |
| REST | 1160 | flag, heart, the panel 'cliff.rest' (plate w4-day), the find (w4_book in a fern) |
| IV | 1160 | the pair (guard + lookout, 4-63's spacing) taught at the outcrop; the pair turned at stair IV with a rock between the guard and the tree. Easy: the lookouts alone |
| V | 880 | the horn lookout's stretch: six veils, three walks of 330 (taught), then three of 480 (turned) |
| TOP | 600 | the horn lookout fumbles as he climbs stair V; Dot's ending line; the exit; the lip at 18520, the mist in the gap |

**The spire view (the lead's ruling 5, ENG-48C's row):** her spire across the gap with her nest and two eaglets peeking, in the ending line's
upright screen. The ending line fires at x 18200 on the top (y 600); an upright view there spans about x 17980-18420 (PORTRAIT_VIEW_W 440),
sideways about x 17780-18620. The lip is at 18520 and the gap runs 18520-19420 (mist from y 1000). So the view must stand in the sky over
the gap and the top's right end: x about 18350-18700, y about 150-560 (over the top floor's line), to sit inside the upright screen at the
line; its foot behind the mist. Today the upright still at the line (stills-final/17-top-normal-up) shows the top's rock to the right edge:
the gap itself is just off screen upright. The level does not ship without the view.

## Words (each in ONE place, pinned in src/game/directLevel48.test.ts)
- stage row (stagePlan.ts world 4 row 8): 'sprint' (by definition: types.ts "Reach exit totem"; 'ascent' is a vertical climbing challenge;
  the lead agreed 4:42 PM), 'Her Cliff, Floor by Floor', 'Her cliff, five floors. A lookout on every one.'
- dotLinesData.ts: say.4-8.rocks "Rocks again! Wait under the ledge till they fall." (teach), say.4-8.collar "That collar. That's his."
  (teach), say.4-8.spire "Her spire. That's where we're going, isn't it?" (story, Dot)
- storyStage.ts 'cliff.rest': P "Five floors of his lookouts. And we're only on three." / D "Then we're over halfway. I'm counting that as winning."
- pokeyJournal.ts '4-8': "Five floors of lookouts. The last one dropped its horn into the mist."
- stageClue.ts '4-8': 'Eaglets' / "Her chicks peek over the nest. They've never seen a sloth before." (the lead's new words)
- finds.ts DOT_HINTS w4_book: "Her cliff hides more than lookouts. Peek in the ferns." (the lead's)
- The horn lookout, the gatekeepers and the guard: the kit's own lines (W4Host.tip must); nothing laid. Wayside: World 4 has no stage-8 line.
- The old 4-8's hint rows (hint.4-8.*, w4.blowOff): none shows; the stage's hints are exactly the three lines above (directLevel48.test 2).

## Tests that pinned the old 4-8 (each re-found or re-counted)
- storyNoTwice.test.ts: the panel list holds 'cliff.rest' (as DIRECT-44 did for hands.rest).
- groundwork.test.ts: the hand-count floor 3 -> 2 (4-8 has no count now; DIRECT-33G/39's precedent).
- w4Runtime.test.ts "a freed chick": found BY PROPERTY (the World 4 stage laying a cliff nest); it THROWS: no stage lays one now (ENG-48C
  retires w4Nests, the lead's ruling 3).

## Reds left named (the lead's rulings, 4:46 PM)
| Red | Owner |
|---|---|
| rollGuard 4-8: the route model reads 63 s (no keep waits) | ENG-48D |
| w4Runtime "Dot explains each piece": cannot hear the kit's tips on a non-loop stage (now stops at monkeys, x 2260) | ENG-48C |
| w4Runtime "a freed chick": no stage lays a cliff nest | ENG-48C |
| fonts.test: notchPiece.ts uses a retired face (the base's) | ENG-48C |

## The bar (on the final layout fcffab75c; report-only commits since)
| Item | Counts line | Log |
|---|---|---|
| castBots 4-8 seeds 1-40 both settings | 360/360 shrine, 359 PASS, 0 under 2:00 (min 145.9), 1 rescue, 0 strands, 1 life lost (child N); kid median 166.9 N / 160.1 E, adult 188.0/181.0, expert 195.8, middle 223.8/204.2, child 323.1/237.4 | logs/cast-fcffab75c-s1-40.txt |
| the rescue, named | kid Easy seed 20, once, x 17153: at veil 5's near edge before the turned 480 walk; the bots' hide dash (170 px/s + 0.4 s) needs 3.98 s of the 4 s turn-away from there. A BOT rescue under the carried hide-dash mismatch (the lead, 5:12 PM: keep the 480 walks) | same |
| KEEP skills on 4-8 (fake) | fruit OFF: middle N fails at both floor-I lookouts (rescued x4); hide OFF: passes (kid N 135.8 s vs 166.9 with it; the horn's penalty is ENG-48F's) | logs/skills48-plants*.txt, skills48-r7.txt |
| directLevel48.test.ts | `# pass 7 # fail 0` | (run with every change) |
| levelCheck both settings | ok, no errors | (directLevel48 test 7) |
| tsc | 0 | |
| seedlist --check | `seedlist: no listed stage "4-8"` (a direct level has no seed list) | logs/seedlist-check-3e6a5fe0e.txt |

## Rough spots, plainly
- The kit's chime/zone card "Gusts blow on a beat. Watch the leaves." shows on 4-8, where nothing shows leaves (stills-final, sideways).
- The cliff face behind floor I's first overhang ends in hard straight edges (a rectangle) both ways up; without it the shelf read as a rock
  in the sky.
- Upright, the top's gap and the spire's spot are just off the right edge at the ending line (the view row must reach into the screen).
- About 40% of an upright screen under Pokey is plain cliff rock on every floor (the camera's framing).

## Learned
- Measure what a quick player CAN skip before counting seconds: a hazard a player can walk through (rocks, wind, the horn today) buys no
  time; only waits nobody skips (a lookout's meal, a guard's gust, a gate's clock, a bud) do. A skill-off plant on the level itself shows it in
  one run (tools/inspect/skills48.ts).
- Dense cover defeats an aimed hazard: the horn's rock is moved out of every veil, so at 330 px walks it found no one.
