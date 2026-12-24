# The bots' thumbs on the Jump button (ENG-W6LIGHTS, 12-23)

**What was wrong.** On World 7's chairs, climbing stones and knocked ceilings the bots play by hands of their own (`chairSkill.ts` Thumbs). Those held every press for at least the touch layer's 220 ms, on all three inputs. So `--input pad` and the default counted there as touch did, and a gap a light tap can't clear did not show. Every "three inputs" count of 7-2 and 7-6 sent before 10:21 PM on 12-23 has this hole in those places.

**The cure, not in the code** (the lead, 12-23: it stays out for now): `jump-button-thumbs.patch`, made on b15d0bc22b8b9a1438e33e463cf457b7807f7f89 (`git apply`). A press is held as the bot's testers held theirs at a face they must clear (`flickHold` from `readHold`, the rule the rest of the bot has), never shorter than the input makes it: touch 220 ms, Jump button 80, the default his own. With it two tests of `roadBots.test.ts` failed ("7-2 whole": middle Normal, child Easy; run before `readHold` was in it, not run again since). They play on the default input; they have to name the input they mean.

**What it shows on 7-2** (20 seeds; every bot, both settings). Each stone stands 80 to 95 px over the last. A light tap on the Jump button rises 62. The second tap then carries him past the stone.

| 7-2, Normal | touch: hops missed | touch: hits and lives | Jump button: hops missed | Jump button: hits and lives | middle time, touch / button |
|---|---|---|---|---|---|
| kid | 1.7 | 1.2 | 29.6 | 12.8 | 166 s / 350 s |
| child | 1.6 | 1.2 | 40.4 | 13.0 | 222 s / 432 s |
| middle | 0.3 | 0.1 | 2.2 | 1.6 | 147 s / 182 s |
| adult | 0.05 | 0 | 1.2 | 1.0 | 131 s / 139 s |
| expert | 0 | 0 | 0.05 | 0.1 | 130 s / 130 s |

(All a run.) On Easy nobody loses a heart on either; the kid misses 15.9 hops a run on the button (279 s against 159). At the door: touch 179 of 180, button 176 of 180, default 179 of 180.
These bots do not learn to hold on longer after a miss, as a child would. Read the button's numbers as the worst case.

**7-6** hardly feels it: default (the lightest press) 177 of 180, touch 174 of 180, put back 0.2 to 1.0 a run on both. The Jump button itself was not run. Not traced: the adult on Easy by touch, seeds 4 and 10, stands somewhere till the 1200 s are over.
**The chairs with his own chair** (`--road own`, 20 seeds, before `readHold`): 180 of 180 on each input.
**Not done:** 7-9, and 7-4 (`?fixture=level74`).
