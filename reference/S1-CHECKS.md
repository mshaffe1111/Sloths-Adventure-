# The secret stage and the checks that go by the hundred levels

W8-PITCH-2, 12-30, for the lead. S-1 (Thornbark's Hollow) is not in `generateAllLevels()`; it is in `SECRET_LEVELS` (`src/game/direct/registry.ts`) and `THORNBARK_LEVEL` (`src/game/secret.ts`).
Whatever loops over the hundred levels never asks it. Found by reading each file's loop and titles. **Those marked "in" in table 2 ask S-1 since 12-31 (afe96a3e31, 47edfb4630, over e450cdf1fd); the others have not been run with S-1 in them.**

## 1. Checks (tools)
| Check | S-1 today |
|---|---|
| draw check, paintcheck, registrycheck, clipcheck, the lock (`tools/engine/lockall.ts`) | in |
| `tools/perf/recordfiles.mjs`, `anyLayout.ts`, `filelist.mjs` and `src/game/stageFiles.json` | in, since 12-31 9:48 AM (f6dfc23fea, the engine line), see 3 |
| `tools/perf/netsizes.ts`, `slotcheck`, `coveragecheck` | does not apply: no net, no rolled layout, no world's price |

## 2. Tests in `src`
314 test files name the list of levels. Most fetch one level by its number; about 115 go over many. Of those, these ask something that also matters in S-1:

| File (`src/`) | What it would ask of S-1 | Worth |
|---|---|---|
| `game/pieceLoads.test.ts` | its piece asks for its pictures at the start, and no other level asks for them | in; and `levelS1.test.ts`: nothing more is asked for while he is drawn to the end |
| `game/stageManifest.test.ts`, `game/bossFxUse.test.ts` | it asks for what it draws, and for no old boss sheet | in |
| `audio/loops.test.ts` | its music has a recording | in |
| `game/lessonsWait.test.ts` | no first-time lesson over it, and nobody is told to reach a shrine | in; its shrine WOULD be told of at 690 to 820 px if engine.ts lessonTick did not leave secret levels out |
| `game/handMade.test.ts` | nothing that hurts in the first five seconds | in; and `levelS1.test.ts` plays the five seconds four ways. It found that S-1 asked for World 7's kit only as it started (cured, 47edfb4630) |
| `game/pieceHook.test.ts` | each layer drawn exactly once in a frame | next |
| `game/story.test.ts`, `game/playerText.test.ts` | its name and its lines follow the rules for words | next |
| `game/liftAgain.test.ts` | thumb still held after a loss: said, or not needed | next |
| `game/goalLine.test.ts`, `game/labelSafe.test.ts` | its goal line reads right; no word runs off the side | next |
| `game/fxLoad.test.ts` | no old boss sheet on its list of files | in |

Already ask S-1: `components/bossCards`, `game/guardianKeepsSetting`, `game/stageSheets`, `game/settingDials`, `game/badges`, `game/bossAI`, `game/pokeyJournal`, `game/levelS1`, `game/thornHedge`.
The rest do not apply: rolled layouts, pits and flags, petals, climbs, zones, one world's own dressing.

The list is there: `src/game/everyLevel.ts`, `everyLevel()` = the hundred and the secret ones. A file that loops over it asks S-1; a second secret stage goes on `SECRETS` there.

## 3. The list of files
S-1 HAS one in `src/game/stageFiles.json`, and 0.10.32 ships it: the engine line put it there on 12-31 (f6dfc23fea). This page said the opposite till 1:20 PM that day; it was written before and not looked at again.
Checked on a build of a8c6f58726: the running game asks for nothing that is not on it (Normal and Easy), and every picture the build ships is accounted for. `thornbark-bound.webp` and `thornbark-free.webp` are his stories' and stand rightly among those no level fetches.

What it gives, upright, an empty cache, from the last tap ("Let's go!") to the level (`reference/qa-reports/after-0.10.32/s1-slowline.mjs`):

| Line | He | without the list | with it |
|---|---|---|---|
| 1.6 Mbit/s | skips the talk (3 runs each) | 12.1 to 12.2 s | 11.2 to 11.3 s |
| 1.6 Mbit/s | takes 12 s over the talk (2 runs each) | 8.1 s | 2.3 s |
| 4 Mbit/s | skips the talk (1 run each) | 4.1 s | 3.5 s |
| 0.7 Mbit/s, Easy | takes 12 s over the talk (1 run each) | 22.1 s | 16.4 s |

Each time all 54 of its pictures were in as he stood. "Without" is the same build with S-1 taken off the list it is served.
