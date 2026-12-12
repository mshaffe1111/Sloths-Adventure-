# Release 0.10.10: three new World 3 stages: Grandma's Things (3-6), The Hidden Door (3-7) and Throw the Light (3-8)

**Candidate:** `release-0.10.10` @ `4a0c214f02c04599b7a5bcd6bebd784e855402b6` (FREEZE 2, the refreeze; code = `ce4e06fc5`). Commits after it
on the branch are report-only (`reference/qa-reports/REL-1211`, `[skip ci]`). Its full candidate run: **48911206870**, CI_RESULT_PENDING.
Freeze 1 (`f059af149`, run 48900395973: 28 of 31 jobs green) found three reds, each fixed at its root before the refreeze (below).

**Built on 0.10.9** (main `717888b01`, PR #85). It carries no other release. 0.10.10 never shipped alone: 3-6 was held for this one merge
(Matt 12-11 2:49 PM: "3-6 is good to go. Lets wait until later to merge and see how many of these other 3 will make it too.").

## What's new for a player, in plain words
- **3-6, Grandma's Things.** Dot hid Grandma's things in the ferns of a dark cave. A glowworm rides on Dot's back and she carries the light;
  in her light the right fern glints, and Pokey crouches beside it to search. Two of the right ferns are doors to hidden hollows.
  (Unchanged from REL-1210's approved 3-6: the lock shows it byte for byte the same.)
- **3-7, The Hidden Door.** A loop round a hub. Pokey drops in beside a big knot of roots; east, the hall ends at a chasm with a dark,
  humming mouth across it and high up. "Dead ends do not hum." The way on is the long way round: west over a root crawl, up a stair of
  dark threads and ledges that were there all along (faint glints show them from afar, Dot's light plainly), along the roof over the hub,
  down to the far ledge and through the hidden door to a glowing river. Let-down roots make a missed roof catch one climb, never the
  whole loop. (`src/game/direct/level37.ts`; the hum compass, the dark threads and glints, the let-down root, the river door, Dot's help
  when lost; six painted pictures in `src/assets/w3-37/`.)
- **3-8, Throw the Light.** A warm glow-bead: dim in Pokey's hands, it lights where it lands. He tosses it up onto ledges only its light
  shows, throws it across pits and follows its light; a miss rolls back to his feet. Cradles hold the bead to open their gates; eyes in
  the dark leave when its light comes. A climb up a lit shaft, and 40 petals along the way. (`src/game/direct/level38.ts`; the glow-bead,
  cradles, light-only ledges, the shaft; five painted pictures in `src/assets/w3-38/`.)
- **Dot's laid lines come through in a puzzle room** (ENG-HUSH: `dotGuide.ts` roomMaySay); 3-8 is one bead room, and every line it lays
  showed on time on the page.
- **Dot says her words at the right spot** (from 0.10.10's 3-6 work, ENG-DQ) and **the sleeping thorn vine never jumps** (ENG-DRIFT).
- **What's New, 0.10.10, "Deeper into the dark"** (the lead's words 4:29 / 4:31 PM ET 12-11; each line checked by file:line, REPORT):
  "New stage: Grandma's Things. Dot hid them in the ferns, deep in the dark." / "A glowworm rides on Dot. In her light, the right fern
  glints, and I crouch to look." / "Dot says her words at the right spot now, not after I've walked past." / "New stage: The Hidden Door.
  I follow the hum the long way round." / "Dark threads and ledges were there all along. Faint glints show me where." / "New stage: Throw
  the Light. I carry a warm glow-bead." / "I throw it up or across, then follow its light. If I miss, it rolls back to me."
- **Nothing else in the game moves.** The lock builds every stage, 16 layouts on both settings, against 0.10.9: 3264 of 3264 builds,
  **99 of 102 stages identical**; only 3-6, 3-7 and 3-8 change.

## Merged into this branch (--no-ff, by hash, never rebased)
f55b1115b (REL-1210's frozen 3-6 `5d5c2a2e8` + its reports) -> `t-direct-37` `09c55760f` -> What's New (`f91fdcf0d`) -> `t-eng-hush`
`41fc2065f` -> `t-eng-slot` `d465c3eb7` -> `t-eng-tests` `2c04f866c` -> `t-eng-slot` `a00c1dd14` -> `t-eng-slot` `49edfce34` ->
`t-direct-37` `57864a2e3` (3-7's final) -> `t-direct-38` `8c84a38fe` (3-8, with ENG-BEADLINE `afa851f02`) -> What's New 3-8 (`e211e23f7`)
= freeze 1 -> `t-direct-38` `37e5ba40a` (petals) -> ROADMAP R-165.698 (`d4205d9a7`) -> `t-eng-quick` `7a36c9c95` = freeze 2.
Conflicts: only at 3-8 (17 files: the levels' shared lists, backdrop.ts's three kinds, lay.ts, threadFixtureStage.ts, the art catalog and
its re-emitted inventory, two reference cradle cuts), resolved per the lead's rulings and pre-solved on a scratch trial
(`reference/qa-reports/REL-1211/logs/trial38-resolution-cc-*.txt`).

## Fixed on the candidate, at its root (freeze 1's reds; the lead's rulings)
| What | Found by | Fix |
|---|---|---|
| 3-8 laid no petals: one 16,780 px petal-free stretch (Matt's "spread out" rule, petals.test.ts:55) | CI 48900395973 test (3) | DIRECT-38 `37e5ba40a`: 40 petals in 3-8's data |
| `src/game/walkUnderSlot.known.json` (ENG-SLOT's 32 live walk-under slots) cited by no ROADMAP row | CI 48900395973 gates (roadmapcheck) | R-165.698 (the lead's row): ENG-FALL fixes them for the next release |
| rollGuard.test.ts: 3-8's quick-player clock 92 s (needs 120); walk-under slots on sampled 3-1/4-1/4-6 rolls outside layouts 1-16 | CI 48900395973 test (4) | ENG-QUICK `7a36c9c95`: the route clock counts the bead room (3-8 92 -> 139 s); the roll guard judges as on main, naming R-165.698 |
| 3-7's sheet row listed the grotto sheet once 3-8's grotto-only key met it | the scratch trial's stageSheets.test | 3-7's row `['hum-thread']` (the lead's ruling 5:15 PM) |

## The checks
CHECKS_TABLE_PENDING (REPORT.md has every row; filled with run 48911206870's jobs when it ends)

## Google Play: PLAY-STORE-RULES §6
What 0.10.10 changes in the app (`git diff 717888b01 e211e23f7 -- src`, 178 files, `final/playstore-diff-e211e23f7.txt`; freeze 2 adds
level38.ts's petals and stageTime.ts's extraction): three stages, their pieces and 28 painted pictures (`src/assets/w3-36`, `w3-37`,
`w3-38`), bundled through `new URL(..., import.meta.url)`; 3-7's hum (one looping synth hum on the existing effects bus,
`audio/humPointVoice.ts:5-8`). A grep of the added lines for fetch, XHR, beacon, socket, http(s) address, wake lock, visibility,
back/history handlers, indexedDB: 0 hits; AudioContext: 2 hits, localStorage: 4 hits, all in tests (`humPoint.test.ts`,
`dotOnTimeEngine.test.ts`).
| # | Item | Proof / not checked, and why |
|---|---|---|
| 1 | Nothing under the bars, notch, camera hole or nav bar, both ways, foldable size | No new screen or menu (the three new components are tests). clipcheck "PASS (83 known)" on freeze 1 (here) and in CI. The page plays' stills at 390x844 and 844x390 |
| 2 | Back does something sensible | No new screen; Back's code unchanged (0 hits) |
| 3 | Nothing new sent off the phone | build:store "Store build check passed" EXIT 0; 0 hits in the diff |
| 4 | Nothing loads from the web; airplane mode | The new pictures are in the bundle; no new address. **Not checked:** airplane mode on a real phone (no phone here) |
| 5 | Sound stops in the background; nothing keeps the phone awake | 3-7's hum is on the effects bus: the app going to the background suspends the context (conductor.ts:198, :241), and it fades out when not renewed (a pause or a menu stops it): humPointVoice.ts:5-8. No wake lock (0 hits) |
| 6 | Leaving and coming back (and rotating) keeps the place | No save code changed (only tests touch storage); every stage played to the shrine upright and sideways on the page |
| 7 | No dead ends or placeholder screens | No new screen. Every 3-6/3-7/3-8 page play and bot run reached the shrine |
| 8 | Saves survive everything | **NOT RUN:** the "kill it at the worst moment" check needs a real phone |

## Found, not shipped as a fault (the lead's rulings)
- **3-7's bot rescues:** 13 of 360 runs (seeds 1-40) are the bot missing the second roof root into the hall (castBots' route never holds a
  let-down root; a player climbs it, directLevel37.test holds that); kid Normal s35 and s36 are set down three times on a crawl root and
  rescued once each; every run reaches the shrine, 0 lives (DIRECT-37's 6:02 PM final named these 15).
- **3-8's water lives:** kid Normal s8 (pit F, x15309) and child Easy s4 (pit E, x13040) of seeds 1-12: deadly pits doing their job; both
  reach the shrine (DIRECT-38's seeds 1-40: kid N 5, child N 2, child E 4 water lives).
- **R-165.698, 32 live walk-under slots** (1-1's finale x3, 4-1 x21, 4-6 x8, in layouts 1-16; and 3-1 on one sampled roll): live before
  12-11, Matt told 12-11; ENG-FALL fixes them where they are laid, for the next release.
- **huntedBots --pebbles, child Easy 1 of 3** (the rail toy with pebbles, not a stage): as REL-1210, filed on the engine line.

## Rough spots, named
- **3-6, 3-7 and 3-8 are dark caves** by design (Dot's light and the glints are the light); Pokey reads small in them upright.
- **3-7's page trace** does not show the dead-end pair (these bots go west first and never enter the hall) or Pokey's last line (it plays
  at the shrine): ruled by the lead with DIRECT-37.
- **sayspage cannot play 3-6, 3-7 or 3-8** (it plays only a stage whose last giant is a closing); the page plays' line traces stand in.
- **Play Store items 4 and 8** need a real phone: NOT RUN.

## After the merge
The three runs on the merge commit (publish, pages, APK); the live title shows 0.10.10; the testers' #ctest link opens it; the APK on
Releases. Matt's test link rebuilt from the merge commit.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYMngdnRBuxFMedjuz5
