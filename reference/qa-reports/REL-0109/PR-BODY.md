# Release 0.10.9: two new World 3 stages, The Humming Glowworms (3-4) and Sleeping Vines (3-5), and Dot's help when you're stuck

**Candidate:** `release-0.10.9` @ `50c78ed4180323a9c4faed09eb72c5f9b6b79a0b` (the frozen head). Commits after it on the branch are report-only
(`reference/qa-reports/REL-0109`, `[skip ci]`). Its full candidate run, **48448210839, is {{CI_RESULT}}**, with head_sha = that commit.

**Built on 0.10.8** (`release-0.10.8` @ `6cfa973e8`, PR #84). If #84 is merged first, this PR shows only 0.10.9's changes; if not, it carries
0.10.8 too (ENG-33V, the giant's gait on 3-3), which has its own green candidate run (48218200099).

## What's new for a player, in plain words
- **New stage 3-4, The Humming Glowworms.** Glowworm threads hang in the cave and hum when Pokey bumps them. On a glowing ledge he stands
  still and they show him their tune, low to high; then he creeps along and plays it back, one hum a step. Hum a phrase right and its
  threads turn gold. Lianas swing on the stage's beat; the fall home ends in front of a painted grotto. Dot's and Pokey's lines are
  Matt's, word for word. (`src/game/direct/level34.ts`, the hum pieces `thread.ts`, `phrase.ts`, `ledgeGlow.ts`, `humArt.ts`.)
- **New stage 3-5, Sleeping Vines.** An old thorn vine sleeps along the cave roof. Its head drifts along its rail with its eyes shut; a
  noise wakes it. Pokey hides in moss curtains, creeps over dry leaves (every step on them is a noise), runs for the lanterns (it will not
  come into their light) and tosses a pebble to send it to look somewhere else. Matt's lines, word for word. A keepsake hides by a fern in
  the warm hollow; its clue: "Sleeping Vines: where the glowworms are still awake." (`src/game/direct/level35.ts`; the head
  `predators/rail.ts`, `railArt.ts`; the hunted ground `hush.ts`, `hushArt.ts`.)
- **Dot helps when you're stuck, on every stage.** If Pokey is set back three times at the same spot (a fall, a splash, a lost life),
  Dot says, once, the line the game already teaches for that move. No new words. (`helpRung.ts`; 1-1 keeps its own help ladder.)
- **What's New, 0.10.9, "Glowworms and sleeping vines"** (dated 2026-12-09; the lead's words): "New stage: The Humming Glowworms. They hum
  when I bump them." / "I stand still on a glowing ledge, and they show me their tune." / "Then I creep along and play it back. Hum it right
  and they turn gold." / "New stage: Sleeping Vines. An old thorn vine sleeps on the cave roof." / "I hide in the moss, creep over dry leaves
  and run to the light." / "I toss a pebble, and the vine goes to look where it landed." / "If I slip up three times in one spot, Dot
  reminds me how to get past it." Each line checked against the code by file:line (REPORT).
- **Nothing else in the game moves.** The lock builds every stage, 16 layouts on both settings, against 0.10.8: 3264 of 3264 builds,
  **100 of 102 stages identical**; only 3-4 and 3-5 change.

## Merged into this branch (--no-ff, by hash, never rebased)
- `release-0.10.8` `6cfa973e8` (0.10.8 = main `bdd0b7720` + ENG-33V): the base
- `t-eng-help` `318f8c806` (ENG-HL1, Dot's help ladder) -> `4901eef12`
- `t-eng-grow` `39c9256e` (ENG-GROW: the growth check and climb times read the stages as played) -> `61ebb307a`
- `t-direct-34` `34833a217` (3-4) -> `bcddfe1ce`; its petal fix `f880f81f8` (code `b6e45cbb6`) -> `37fdc3d7f`
- `t-direct-35` `1c3746363` -> `624e7de21`, then its later heads on top, each data only (`level35.ts`): `2413f4448` -> `c38d1a11a`,
  `369eb79d6` -> `b9ec0b2a3`, `64f660fe2` -> `3cdcaaa0b`, `6c561ccc9` -> `4592d9ad2`, **`627fbf902` (FINAL)** -> `0029c62a8`
- Conflicts: only list unions, both sides kept (`direct/registry.ts` 3-4 and 3-5 rows; `stageSheets.ts` 3-4 and 3-5 rows).
  `tools/inspect/firsttimer.ts` auto-merged each time; CHECKED it is 3-5's file plus exactly 0.10.8's one ENG-33V hunk.

## Fixed on the candidate, each at its root, one commit each (each a red a check found; the lead's rulings)
| Commit | What | Found by |
|---|---|---|
| `f9b19f639` | thread.test holds 3-4 to its own hum threads, no fuse, no eye pair (stricter) | thread.test, '3-4 lays one' |
| `4564bafaf` | realPlay.test checks every direct level as the game builds it (it read 3-4's dead sinkhole plan) | realPlay.test, flowers past a shrine at 2390 |
| `1bb8f0e12` | 3-4's preload row: its painted threads, drips, grotto and caps (it still named the old stage's sheet) | stageSheets.test (blank waits) |
| `db8963488` | the Old Thorn's painted pieces preload under their own key `rail`, as the giant's `giant` | stageSheets.test, `foe:oldThorn` |
| `1da030ebc`, `caadf0f8a` | the fork-mix test measures the old generator's own population, fixed to 0.10.7's 31 stages | stageQuality.test, 5 of 9 lone forks |
| `1e3d3ab80` | w3Puzzles' two awake-vine cases play the old hand-built 3-5 explicitly | w3Puzzles.test |
| `9b79720d9` | paintcheck.known.json loses the old 3-5's breach (shrink-only list) | paintcheck part 0 |
| `13186c5aa` | hushArt's dev labels in the game's UI face | fonts.test |
| `313ab41db` | meter-coverage.json gains the Old Thorn | coveragecheck |
| `bc559954f` | the quick-route time model knows a sleeping roof-rail head over dry leaves (`railTime.ts`, like `gaitTime.ts`) | rollGuard, 3-5 at 107 s |
| `2f842ed92` | a direct level's find is hidden or plain by its own kind (the keepsake by a fern) | finds.test |
| `aaa906c41` | DIRECT-34's report heading dated the day it happened | timecheck |

## The gate, on 50c78ed41 (candidate run 48448210839; the local checks on 50c78ed41)
{{GATE_TABLE}}

## Google Play: PLAY-STORE-RULES §6
{{PLAYSTORE_TABLE}}

## Rough spots, named
{{ROUGH}}

## After the merge
1. Three runs on the merge commit must pass: "Publish game to the gh-pages branch" (deploy.yml: 6 test shards plus gates.yml, then
   publish), "pages build and deployment", and "Build Sloths Adventure Android APK".
2. The APK doesn't wait for the tests: check that the site deployed AND that "Sloths Adventure v0.10.9 (<the merge day>)" is on
   the Releases page.
3. The live title shows 0.10.9, the testers' `?fresh=1#ctest` link opens the new build, and 3-4 and 3-5 play on the live site. Matt taps
   Refresh on his phone (the PWA keeps the old copy until a reload).
4. Rebuild Matt's test link from the merge commit, so it and the live site are the same build.
5. Every live line takes main the same day (release.md 8).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYKE5Ga9Yqo4dGpnbgp
