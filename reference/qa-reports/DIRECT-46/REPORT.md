# DIRECT-46 REPORT: 4-6 "Mid-Dive", the whole level as data

**NEXT STEP:** none of mine. 4-6 is laid and proven on the merged head 0b394726b (+ data/log commits to 42b5a70d8 and this report). The
release (REL-46) unions it with 4-5 (which brings zones.test #14 green, ENG-45A e89490b44). Open with others, by the lead's rulings:
ENG-46E (stageQuality 1 and 8, the time model), ENG-46B (the four touch-input rows below), the twist camera and the falls join (to route).

Branch t-direct-46. Base 4609d2d7a (t-eng-46a). Brief 12-17 12:22 PM ET, plan sent 12:28 PM, GO 12-17 12:29 PM; this report 4:14 PM (pasted from
date). 3 h 45 min from GO (budget 2 h; three re-briefs: the bot fault, two lengthenings, two engine merges). Cost $26.17 (get_session).
Merged: t-eng-46a 287a22ed3 + 879bc6b6f (ENG-46A), t-eng-46r ae671ac5d (the eaglets' nests retired), t-eng-46b 5ba0b91c7 (ENG-46B), t-eng-46c
a22375c48 (ENG-46C). All merges clean.

## What changed (data only, plus tests that pinned the old 4-6 re-found by property)
- `src/game/direct/level46.ts` (new): nine beats in the design's order. Her falls. The first ride (the feather rides each wake). Her line on
  H1 with its lip. The wall: five wakes up, her dives closer each step (periods 9 / 8.6 / 8.2 / 7.8 / 7.5), and her line again on H2. The
  rest (panel 'dive.rest'). The crosswind twice. Her line a third time on the far shelf. Let go early (the line alone on calm ground), then
  the twist. Her great dive, above the mist. Every dive is its toy's shape and clock (4-90..4-94), moved. Easy is lay.ts diveEasy plus a heart
  by every flag. 20,400 x 6,800, 14 dives, flagsMet (the bar reads the climb along the flags).
- `direct/registry.ts`, one line. `dotLinesData.ts`: four rows, say.4-6.ride|line|drop|gone (the lead's words). `storyStage.ts`: the panel
  'dive.rest' (two lines, plate w4-day). `stagePlan.ts`: 'Mid-Dive'. `pokeyJournal.ts` '4-6'. `wayside.ts` way 4-6: `pokey('half', …)`, the
  words kept. `stageSheets.ts`: 4-6's row gone (it draws no prop sheet).
- Tests: `directLevel46.test.ts` (new, 8). `storyNoTwice` holds dive.rest. Re-found BY PROPERTY (each throws when nothing is found):
  `directLevel32` (World 4's old-builder sample), `walkUnderSlot` #6 (the planted plank), `w4Runtime` 'the eaglets' (later retired with
  the piece, t-eng-46r).

## Proof table (logs under reference/qa-reports/DIRECT-46/logs/, final/ = the merged head 0b394726b)
| check | result | log |
|---|---|---|
| tsc | clean on every merged head | final/, r3/ |
| directLevel46 + climbTime + w4RealReach + diveRow | 45 pass 0 fail (one standing TODO, 4-3's) on 4dff5344d | r3/named.txt |
| time model, 4-6 as played | Normal 118.9 s, Easy 120.1 s; rollGuard quick 119.4 s (floor 100) | r3/time.txt |
| castBots 4-6 1-40 both settings, fake input | **360/360, 0 rescues**, none under the floor; quick medians kid N 135.7 / E 130.9, adult N 135.7 / E 131.0 s | final/castbots.txt |
| castBots 4-6, touch input | 356/360: middle N 8, 17, 22, expert N 29, one rescue each (rows below); RULED the bot's (to ENG-46B) | final/castbots-touch*.{txt,jsonl} |
| dive bots, the five toys | fake 540/540 PASS 540/540 CLEAN; touch 540/540 / 540/540 | final/divebots-*.txt |
| realReach 4-6 (traps), both settings | exit reached, traps NONE, dieOnly 0; both basins the bots fell in are left and on | r2/realreach-traps.txt |
| lines trace, real page, lessons off, fresh save | adult N upright 2:28, adult N sideways 2:28, kid E sideways 2:10: shrine, 0 rescues, 0 hits, 0 errors, BAR PASS each; every line once at its spot; way.4-6 once at x 10252-10340 (spot 10200, H6 before the roof) | trace/run-final/ |
| lock vs 4609d2d7a's record (16 layouts) | 101/102 unchanged, ONLY 4-6 | final/lock-check.txt |
| drawcheck 4-6 alone, both ways | PASS | final/drawcheck-46.txt |
| paintcheck 4-6 | PASS (32 builds) | paintcheck-46.txt |
| stageSheets, registrycheck 4-6, storyNoTwice, thread, groundwork, coveragecheck, knowncheck | green / clean / PASS | r3/, logs/ |
| seedlist --check | a direct level has no list ('no listed stage "4-6"', as 4-5 and 4-2) | r2/seedlist.txt |
| zones #14 | red on my head, green on base: the OLD type rule. ENG-45A e89490b44 (on t-direct-45) judges a direct level by its data; with its hunk 21/0. Arrives with REL's union | final/zones-slot-*.txt |
| stageQuality 1 and 8 | the time model's: ENG-46E, by ruling | |
| whole unit suite | first run (pre-merge head) stopped at its 90-min limit after 3161 tests; its 3 reds read and fixed (artUse, climbTime, directLevel32); not re-run whole on the final head | suite-first.txt |

Touch rows (final/castbots-touch-rows.jsonl): middle N 8 x 16442; middle N 17 x 11602, 16444; expert N 29 x 16444, 16628; middle N 22 x 12347
'fell back down 8 times'. These are the twist's lip, H6's lip, C1's basin and the twist basin's edge.

## Pictures (stills-final/: the real game on 0b394726b, 390x844 and 844x390, Normal and Easy, 24 beats each; SHEET-*.jpg)
01 the feather, 02 the first ride, 03-04 her line told / dived (he is out of it), 05 under the lip, 06-07 the wall, 08 her line again, 09 the
wall's top, 10 halfway, 11 the rest and its panel, 12-13 the crosswind twice, 14 her line a third time, 15 the drop teach, 16/16a-c the
twist's second line (pinned where a rider is during the tell), 17 dropped out, 18 the great dive's spray, 19 the great ride, 20 above the
mist, 21 the exit. falls-join-twist.jpg: the seam, boxed.

## Rough, said plainly
- The twist's second line is NOT on the screen upright while it is told (16a-c). The data is toy 4-92's: it crosses 829 px over the basin
  floor. The camera keeps feet 55% down, about 366 world px clear under the HUD, and trails a rise. Sent to the lead with an engine
  recommendation (frame a told line).
- A horizontal seam in the falls behind the twist (the falls' tile join). Shown, to route.
- ENG-46A's two rough spots, the wake as a white fall and her second line faint, are fixed by ENG-46C's art except the twist camera
  above. So are the lip draw and the rest nook.
- Shooter only, not the game: Dot's cards carry between stills (the shooter teleports him).

## Found, not mine
The castBots leaf learning (fixed, ENG-46A A1). The bot's route into a wake from flat ground (fixed, ENG-46B). The time model's dives
(ENG-46A F2). The eaglets' nests in no stage (retired, t-eng-46r). On the page, the kit's chime and gust lines never show (lessons off)
while Pokey's halfway bubble holds for about 18 s with "+1/+2" waiting: raised to the lead, unjudged.

## Learned
- Ask the time model and the bots for the length BEFORE laying: the level was laid twice more to reach 100 s. A 30-second `t46time`
  probe (climbTime modelPlayed) on the first draft would have set the length at the plan.
- A new combination of proven pieces (two crosswinds back to back, a thin shelf joined to ground) can break a bot that passed each toy.
  Run castBots kid+adult on 4 seeds right after laying, before anything else.
- Trace a stall with a 20-line diveStep probe (pad, target, phase every 3 s): it found the bot's dir flip in one run.
- Paste the clock. I typed it three times and was wrong each time.
