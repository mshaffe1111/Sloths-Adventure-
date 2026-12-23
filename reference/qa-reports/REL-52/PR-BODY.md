# Release 0.10.20: her tower, and the orchids, done properly (4-9 rebuilt; 5-1 to 5-4 repaired)

**Candidate:** `release-0.10.20`, frozen at `4f2bc17107e68a3a81bffe6f2932220d0468a828`. Its full candidate run: 51244576384, **completed success**. What the branch holds after that commit is this text, the report and its logs, all under `reference/`. Built on 0.10.19 (PR #96, main `88d80496dd59e30cd42f8ec00318cedcddba80fa`).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
- **4-9, Nothing Climbs My Cliffs: the tower looks like one place.** It is round, its ledges run all the way around it, and each ring has a face of
  its own: moss, flowers, broken rooms, banners, barred windows, her nest. Every way up is a braided vine ladder with red rungs. What stops him is a wall
  of the tower's own stone standing on the ledge. The fern bridges are as long as their gaps, and the last door sits in the wall.
- **5-1 and 5-2: the light and the mist.** The drops go down into mist, and the evening comes in slowly.
- **5-2: the chairs are carved chairs**, in a dining room. An armchair he stands on no longer sinks under him (it did on 0.10.19 too).
- **5-3: the feast is baked again**: jellies, cookies and cake on laid tables, in three cloths.
- **5-4: his next leaf has a gold rim and a soft gold light**, the web he is at is lit, and the boughs hang by silk.
- **5-1 to 5-4: a flag he has not reached glows with a plain gold rim**, as in every other world; on 0.10.19 it had a dark hole in the middle.
- **World 5's ground**: the rock beside the pits goes over softly into the earth.
- **What's New, 0.10.20, "Her tower, and the orchids, done properly"** (the lead's words): "Her tower is round now, and the ledges go all the way
  around it." / "On her tower I can see where to climb next." / "5-1: the drops go down into mist, and the evening comes in slowly." / "5-2: the chairs
  are proper carved chairs. Still creepy." / "5-3: jellies, cookies and cake, all baked again." / "5-4: my next leaf glows gold." / "5-1 and 5-2 run
  smoother."

## What else changes
- **No other level's layout moves.** The layout lock, 3,264 builds against 0.10.19: 99 of 102 stages identical. The three that differ:
  - 4-9: 18 ledges moved an edge. Eleven are longer behind a wall he cannot pass. Seven are 70 px longer at the top of a ladder, so he can step off to the left too. No gap, jump, ladder or timer changed.
  - 5-4: which floors are lit or hang by silk, one lump of earth that is now two mossy stumps. No floor moved.
  - 5-3: a drawing mark on its 20 cookies, so a breaking cookie throws its own crumbs and no brown earth. No position, size, type or count differs on any of the 16 layouts, both settings.
- **In every world** the ground just off the screen is painted a little at a time as he runs, and a stage's first earth is painted under its title card.

## Known, and left for later
**Frame times**, live 0.10.19 > this candidate, whole walks at his run, full picture size, each game in its own browser, taken in turns (REL-51's readings, 5-3 this lane's, both with `e3d276853`'s pairwalk; one walk
each). A software renderer, not a phone; 4-3 read four times moved by a tenth either way, so a tenth is the machine. Our bar is 1.2 times 4-3's middle frame. (The first figures were
read with all the games in one shared browser, which made long frames of its own; they were thrown away and replaced by these.)

| | middle, ms | p95, ms | over 33 ms | over 50 ms | over 85 ms | against 4-3, middle / p95 |
|---|---|---|---|---|---|---|
| 5-1 upright | 26.8 > 21.2 | 55.4 > 34.1 | 17.3% > 5.6% | 5.9% > 0.3% | 34 > 0 | 1.08 / 0.97 |
| 5-1 sideways | 28.8 > 23.6 | 52.6 > 36.6 | 19.2% > 7.5% | 5.4% > 0.4% | 31 > 0 | 0.98 / 1.03 |
| 5-2 upright | 23.6 > 18.9 | 43.7 > 31.7 | 12.5% > 3.2% | 3.4% > 0.1% | 5 > 0 | 1.02 / 0.98 |
| 5-2 sideways | 25.6 > 21.8 | 42.7 > 34.2 | 12.7% > 5.6% | 3.0% > 0.4% | 4 > 0 | 0.94 / 0.99 |
| 5-3 upright | 24.5 > 21.6 | 38.7 > 34.0 | 18.4% > 5.6% | 0.6% > 0.3% | 0 > 0 | 1.00 / 0.89 |
| 5-3 sideways | 27.4 > 24.1 | 42.2 > 36.7 | 28.1% > 10.7% | 1.3% > 0.5% | 0 > 0 | 0.95 / 0.88 |
| 5-4 upright | 27.7 > 28.2 | 53.7 > 42.5 | 23.6% > 21.7% | 6.3% > 1.7% | 20 > 2 | **1.42** / 1.15 |
| 5-4 sideways | 28.5 > 26.3 | 48.3 > 39.6 | 20.1% > 14.5% | 4.5% > 1.1% | 13 > 0 | 1.05 / 1.01 |
| 4-9 upright | 16.8 > 24.9 | 28.5 > 38.8 | 1.5% > 11.9% | 0.0% > 0.7% | 0 > 0 | 1.19 / 1.01 |
| 4-9 sideways | 15.7 > 18.2 | 25.7 > 30.2 | 1.0% > 2.8% | 0.0% > 0.1% | 0 > 0 | 0.70 / 0.68 |

- **Open: 5-4 upright is over the bar**, 1.42 times 4-3's middle frame, and no faster than live there; its slow frames are fewer.
- **Open: one stop at the change of light in World 5, on 0.10.19 too.** Between two frames the picture stands still once: 200 to 300 ms in 5-1 upright (267 sideways, one
  run) and 200 to 267 ms in 5-2 upright (REL-51, real clock, one page). The table above counts drawing time and does not show it. The cure is built (100 to 117 ms) and comes
  with the next release.
- **4-9 is slower than 0.10.19's**, 1.48 times upright and 1.16 sideways: the tower has far more on it. Upright it stands just under the bar.
- **4-9's far cloud:** nothing is drawn under its solid part any more; 12 of 241 million pixels differ, by 1 of 255, inside the cloud: no difference a person can see. (REPORTED by ENG-SPIREFOOT, accepted by the lead.)
- **On 5-1 and 5-4 the older test player in this release gives up at two spots; the newer one, run on the same version, finishes 20 of 20.** (The lead, on `4f2bc1710`, Normal, a kid and an adult, seeds 1 to 5: the older one 4 of 10 and 3 of 10 home, stopping at x 2,340 and x 2,415, the two spots 0.10.19's PR named. The newer one comes with the next release.)
- **The test page stands at 440 files, the most its tool allows:** one more picture file and it will not build. Packing comes before the next levels.
- **What 5-4 holds in memory**, at full quality, upright: canvases at most 217 MB (0.10.19: 189), decoded pictures at most 404 MB (0.10.19: 431), both together at most 621 MB (619).
  Our own rule asks for under about 300 MB of decoded pictures a stage: over it on 0.10.19 and here. The count takes every picture the page still holds, so it is a ceiling.

## Merged into this branch
- ENG-W5E `f0c7c1936af189a595b405e5384be6ddd3c9670f` (with ENG-LIGHT's light and mist), ENG-SPIREFOOT `aac81adbc6ee79581d049d29a62e3939037aa78f` (one clash, an import line, both names kept),
  ENG-STEPFOOT `5881719cb0a7f4ebf9a8906677d94d52b683d898` and `5109c5df7a6bb2037b5a0097d86d08414afe9501`, ENG-W5D `2e2493dc2eddcead30631e7397d20510aa1485c4` `b43dfa2ae161fdac002edc1e2ef851165da71c71` (the armchair)
  and `46e91ba5b6a53b2c485e8c7242a83bc9876647f4` (floorsee, a tool), ENG-W5E `e2f01183a27e82c5639c5b1e9c963613d6713ea3` (World 5's light laid once, not stretched every frame),
  ENG-SPIREFOOT `dfdd7742c1aa9899e382d0da7659143222f3202d` (the far cloud).
- Picked: ENG-SPIREFOOT `893164eb2595884e3abbbb7270786eb4ae918f6f` (the buttress picture and one value).
- Mine: one drawing of the silk (protoArt.ts uses hungSilk.ts), two descriptions put right, the unlit flag's glow with its test,
  the version and the words, the walk tool.

## The checks
| Check | Counts | Result |
|---|---|---|
| CI candidate 51244576384 on `4f2bc1710` | 31 of 31 jobs (11:11 PM to 12:00 AM ET): test shards 1305 / 1265 / 1315 / 1303 / 1186 / 1175 = **7,549**, "# fail 0" each, 1 todo (R-165.312, as always). By name against 0.10.19's run 51176614275: **+63 / -10**; eight of the ten rewritten in their own files for the new pictures, two gone with 5-3's old hung far things. Gates: chunkcheck, knowncheck, generalitycheck, coveragecheck, roadmapcheck, timecheck, greencheck, clipcheck "PASS (83 known)", kbdcheck, drawcheck, paintcheck 0-2, slotcheck, rolled 1-10, every seed list | **completed success** |
| the layout lock against 0.10.19, 3,264 builds, on the candidate | "99/102 unchanged": 4-9, 5-4, and 5-3 for its cookies' drawing mark | as ruled |
| 461 test files that use a changed file, each alone, on `b55860112` | 459 green, 0 red, 2 past an 8-minute limit: gen2/game then 12 of 12 alone (709 s), gen2/darkBots 42 of 42 on CI (1,853 s) | green |
| 55 test files of 4-9, World 5, the flag and the light, on the candidate | 55 green | EXIT 0 |
| an unlit flag's glow, every world | 11 of 11; red on World 5 without the cure | EXIT 0 |
| drawcheck 5-1, 5-2, 5-3, 5-4, 4-9, 4-3, 1-1, upright and sideways | PASS each | EXIT 0 |
| clipcheck again here, with the lock file's packages | "PASS (83 known)" | EXIT 0 |
| buildcheck | 1-1: p95 126 ms Normal, 93 Easy, budget 150. **Not run on 4-9 and 5-1 to 5-4**: it builds from a proven seed list and hand-made levels have none. A small timer asked the same of them (30 builds a setting, CPU x4): p95 4 to 22 ms, the slowest build 56 ms | PASS |
| store build, with the lock file's packages | "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." | EXIT 0 |
| test page, with the lock file's packages (built, not published) | 440 files, the most its tool allows | EXIT 0 |
| floorsee (by hand) | 5-1 to 5-4: 0 red; 4-9: 18 places, below | ruled |

floorsee, a new tool not yet in CI, is RED on 4-9 at 18 places: 17 pillar tops that share a line with the ledge they carry, and her own ledge, whose cause is likely
but not proven; the lead has looked at both kinds and played the level. Its cure is owed before it goes into CI. On 5-1 to 5-4, Easy and Normal, both shapes: 0 red, six
places to look at (0.53 to 0.58 of the top changes); the lowest upright and the lowest sideways were opened, and he stands on plainly drawn ground in both.

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1 | Nothing tappable or readable under the insets | clipcheck (CI): every menu and pop-up, both shapes; no menu or screen changed |
| 2 | Back does something sensible on a new screen | no new screen: `src/components` and `App.tsx` are untouched |
| 3, 4 | Nothing sent off the phone, nothing loaded from the web | the store build's check; no new address, fetch or wake line in the diff |
| 5 | Sound stops in the background | no sound or music line changed |
| 6 | Leaving, coming back and rotating keep the place | nothing a save holds was changed |
| 7 | No dead ends | the lead took each level start to finish on the built page of `4f2bc1710` at phone size, both ways up, with a recorded play, and opened every sheet of pictures (REPORTED): every door reached, 0 lives lost. 4-9 194.1 s, 0 hearts; 5-1 176.1 s, 0; 5-2 135.3 s, 1; 5-3 144.8 s, 2; 5-4 207.4 s, 2 |
| 8 | Saves survive | no save field added, changed or removed |

The APK's build inputs (`android/`, `capacitor.config.ts`, `public/`, `scripts/`) are untouched; only package.json's version number moves.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYNkzDVWVCfHCwa76yD
