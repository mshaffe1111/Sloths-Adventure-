# One commit that makes a World 8 level whole (the pattern is 8-7; ENG-W6MUD, Fri 12-25)
Base: your branch with main f4ea3b3b5 and `world8.ts` (9720453e4) in it. Hand over one hash. Everything below is in it, or your message says what is not, and why.

| | Where | 8-7 as the example |
|---|---|---|
| 1 | **The level's file:** `src/game/direct/level8N.ts`, `LEVEL_8N`. The painted layout, both settings. No switch, no address word, no `gray` | `sleepPainted('level', s)`, five lines and a head that says what ends it and what the star is for |
| 2 | **Its place:** your two notes in `direct/world8.ts` | |
| 3 | **Its row in `stagePlan.ts`:** kind, name, goal line; `end` (what the goal card says after "This stage:"); `travel`; and only if you need them `untimed`, `noTrail`, `asides: false` | kind `stealth` (its music sneaks), `end: 'get them to bed'`, `travel: 'stay'`, all three |
| 4 | **What opens the end.** Either the shrine, with nothing counted, or `endsSelf` and your piece's `ends()`. **Never the kinds `harvest`, `purge` or `gauntlet`:** they lock the door until petals or animals are gathered that you do not lay | Dot is in bed |
| 5 | **The third star.** With `untimed` it is for hearts and lives, and for one thing the level can give, if your piece has `readonly star` (true: he did it). Never for a run | all seven brought home by him |
| 6 | **Words:** journal (`pokeyJournal.ts`), clue (`stageClue.ts`), wayside and hurt lines (`wayside.ts`). SCOUT-W7's `w8-words.md` has them; then LOOK at each on the screen at the moment it comes | Pokey's old line stood under Dot's hint and was not true there: out |
| 7 | **Its find,** if it has one (note 8-2, snail 8-3, keepsake 8-5, map 8-6, album 8-8): laid with `finds`, and its hint in `finds.ts` in 11 words or fewer, Dot's voice, true for the level as it is now. **Send me the hint too, I collect the five for the lead** | none |
| 8 | **Its sky:** your number in `FAR_BY_STAGE[8]` | `w8night` stood there already |
| 9 | **Its first loads:** `RECORD=1 BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <dist>`, then `node tools/perf/recordfiles.mjs <dist> --only 8-N`. Read what came and went | 21 pictures of the old climb's animals out, 2 in |
| 10 | **A test of its place:** `directLevel8N.test.ts` (copy 8-7's): it is the painted one, nothing is asked that is not laid, what ends it, what the star asks | 4 tests |
| 11 | **What named the old stage:** `git grep "'8-N'"`. A test that needs an old-style stage gets the next one that still is; say which. Delete what only the old stage used, or name it and leave it to me | `castEngine.test.ts` now asks 9-2 |
| 11b | **The rules every hand-made level is held to** (found with 8-7; run them early, not last): | |
| | `npx tsx tools/inspect/wayPace.ts --stage 8-N --setting normal` and `easy`: two minutes or more for the quick player, never over 4 s with nothing to do. No bot can play your level: put your own hand into `tools/inspect/wayHands.ts` (`quick` and `typical`). If the reader calls something idle that is play, teach it in `tools/inspect/wayMovers.ts` and say so | `playSleep`; 109 s on Normal, so the level grows |
| | `zones.test.ts`: a level of World 8 has one thing of its world's own. Put your row into `NIGHT_ROWS` there (my tree has it) | `sleepwalk` |
| | `levels.test.ts`: a fall must end. No water below: a proof of its own in your level's test, and the lead's word | he catches himself in every gap |
| | `helpVoice.test.ts`: your goal words in its list, if you set `end` | |
| 12 | **Your toy page** stays until World 8 ships. Its number is not the level's | |
| 13 | **THE MONARCH'S SHADOW IS A BAT'S, everywhere** (the lead, 12-25, 3:56 PM): one outline for all of World 8, from DIRECT-62's sheet of her (286ccd984798585916d7baf647b5449bad2bad2b): `herWings` and `herWrapped` in `src/game/herShade.ts`. Never a butterfly, never a bat of your own. `her-shadow.jpg` shows who draws her how today; the list is in `HER-SHADOW.md` | not in it |
| 14 | **A test that counts hearts must be able to go red.** `RealPlay` keeps him from every hurt; `r.safe = false; r.p.invincibleTimer = 0;` lets him be hurt (the first alone is not enough once he stands); and `p.health` does not exist, his hearts are `p.hp`. Plant a sure hurt once (the engine's own `damagePlayer(1, x)`, in the middle of the run) and see it fail. Falls take a heart either way | see `HEARTS.md` |
| 15 | **A flag that lights up and is not taken:** with `travel: 'stay'` the game never thinks he is further on. `flagsMet: true` on the layout (ENG-W6LIGHTS) | no flag in it |
| 16 | **Dot's line for who is lost** needs a key that begins with `struggle:lost`, or the setting "reminders" shuts it out. The test asks the setting itself: `helpAllows(engineGuideLine(text, id, { lost: { key } }), 'reminders', new Set())` must be true. Then look for it on the screen (DIRECT-65) | |
| 17 | **Lean** is set for all nine in `direct/world8.ts`. Leave it out of your level; a test of yours that looks at the layout expects `lean: true` | |
| 18 | **The small text on the map's card** (`desc` in your `stagePlan.ts` row) tells YOUR level, not the old one (the lead, 12-25). Still the old ones: 8-1 "The fireflies will show the way", 8-2 "Gather the pale night blooms by firefly light", 8-4 "Carry the firefly jar", 8-9 "Fight through the Monarch's wood". With the last level laid there comes a test: no card of World 8 names a thing its level does not have | "Get the little sleepwalkers home to bed." |
| 19 | **The map's word and small picture** are in one table, `W8_MAP`; leave them out of your row. The kind goes on choosing the music and the door. With `untimed` the card names no best time | "Bedtime" |
| 20 | **Run every test that names your level** (DIRECT-65, on 8-2): `grep -rnE "'8-N'" src --include=*.test.ts`, and run EVERY file it names. For 8-2 it was dotBox, gen2/curate, gen2/doubleTaught, gen2/w8Game, gen2/walkedPath, gen2/worlds/w8, gen2/worlds/w8Fair, rootCreep, ropeCatch, petals, stageBackdrops. And without its name: finds, flowerReach, levels, zones, helpVoice, climbTime, weatherDrift: there the general check has to understand the new level | climbTime, weatherDrift |
| 21 | **Two tests that name no level and still bite** (ENG-W5E, on 8-3): `easyMode.test.ts` (a piece that takes a heart must say `neverOnEasy`; on Easy a fall costs nothing) and `fallEnds.test.ts` (a piece that sets him back must forget the old place when something else puts him down). Also `dotLines.test.ts`: every aside of your level needs its approved line in `dotLines.ts` | |

**Then play it to the END CARD, by touch, both ways up, in the game itself** (dev server, `__play('8-N', 1)`), and look at the card. On 8-7 that found a star nobody could win: the live 7-8 had the same fault.

**What to send me:** the hash; what you CHECKED and what was NOT run; the stills you looked at (goal card, middle, end card, both ways up); your hint, if you have a find; what your third star asks.

## Third stars, my proposals. The builder knows better
| | Kind | The star |
|---|---|---|
| 8-1 | sprint, untimed | all the petals round the leaf that folds: only who has understood the leaf gets there |
| 8-2 | stealth, untimed | hearts alone, or the fruit the tapir did not need. DIRECT-65 says |
| 8-3 | vine_runner, untimed | every little one that comes to HIM is thrown on to its mother |
| 8-4 | sprint, untimed | all seven lights home to bed |
| 8-5 | vine_runner, untimed | all four petals round her neck |
| 8-6 | sprint, untimed | nobody woken: the goal says it already |
| 8-7 | stealth, untimed | all seven brought home by him (built) |
| 8-8 | stealth, untimed | nobody he put to bed gets up again |
| 8-9 | stealth, untimed | Dot has slept through |
