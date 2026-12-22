# DIRECT-53: 5-3 "Not One Crumb"

**STATE (10:50 AM, 12-22):** the whole level is laid and played on ENG-W5D's eae74f9ba, LOCAL ONLY (no code pushed: the base, t-eng-w5join J2, is not out).
**EXACT NEXT STEP:** merge J2 into t-direct-53, commit the level, then move the old 5-3's tests (list below), then the bar on one final head.

## What he plays
Ten places, 35,000 px: the carving and the vine; the card and the first sniff; the hill, the hollow with the snail; jellies; cookies with a road under them;
4f, cookies over jelly (he is thrown up by accident); shells and cream; sugar over cream; the stump under the bough; THE TURN, twice, one on top of
the other; the platter with the third break; the icing, the ribbon.

## Measured on the draft (not the final bar)
- Bots, seeds 1 to 8, both settings, 9 rows: runs 72 pass 72 lives 0 hits 0 rescues 0; adult median 152.4 s Normal, 151.4 s Easy, shortest 150.2 s.
- Played on the real page by pagebot53.mjs, adult Normal and kid Easy: 6 runs, all to the shrine, 0 lives, 0 hits, 0 page errors, 160 to 177 s.
- Shape: two roads on 24% of the way; flat single road 32% (stretches of 400 px or more on one height, less what a piece stands on), 72% if every tread counts.
- 117 petals, at most 6 a screen; 20 flags, 1,020 to 2,210 px apart; roads one over the other within 212 px.
- The cliffs with cookie and jelly gone: 20 tries each (second jump, held leaf), 3 cliffs, both settings: 0 over (directLevel53.test.ts).

## Moved from the brief, the lead's yes 12-22
"It's a whole country of cake." on top of the first hill; "They just had one. Just one." at a third beetle; way.5-3 at 85%; "Not one crumb." as he slides off the cake.

## Owed
- The old 5-3's tests: w5QA6, w5Order, w5Stages, w5Play, w5Lips, w5Sway, w5SpiderView, w5Fair, w5Stage54, footing, stageQuality; its lines (w5Lines s53*) and
  its builder in w5Stages. My test 2 is red until those lines go. gen2/worlds/w5.ts lessons.orchid names '5-3': orchids now stand first in 5-7.
- Light row (gold all the way) once ENG-LIGHT is in the base. The whole bar.
- Art stand-ins, the painter's: sugar, cookie, fork, spoon.

## Found, not mine
- tools/inspect/firsttimer.ts:9463: the bots' rescue can set him inside a block (ENG-BOTS2 has it).
- The bots' shadow of Dot's queue drops `laid`: it reports story lines late or lost that the page says on time. Time lines on the page only.
- On a phone with no lessons seen, the general lesson calls the jelly a mushroom ("Flick up onto the mushroom to bounce.").
