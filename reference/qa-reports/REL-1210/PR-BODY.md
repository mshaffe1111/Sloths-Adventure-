# Release 0.10.10: a new World 3 stage, Grandma's Things (3-6), where Dot carries the light, and Dot's lines on time

**Candidate:** `release-0.10.10` @ `5d5c2a2e87c1e4755cef478c7fc0c925bb787a5c` (the frozen head). Commits after it on the branch are report-only
(`reference/qa-reports/REL-1210`, `[skip ci]`). Its full candidate run: **48829976904, @@CI_RESULT@@**, with head_sha = that commit.
The freeze before it (`92313b3e0`) was cancelled on the lead's word after its paintcheck (1) found one fixed id still listed (below);
the refreeze differs from it only by that one line (`final/refreeze-diff-92313b3e0-5d5c2a2e8.txt`).

**Built on 0.10.9** (main `717888b01`, PR #85). It carries no other release.

## What's new for a player, in plain words
- **New stage 3-6, Grandma's Things.** Dot hid Grandma's things in the ferns, in a dark cave. A glowworm climbs onto Dot's back and she
  carries the light; her light goes where Pokey goes. Every fern looks the same: in her light the right one glints gold and stays lit,
  a wrong one only flashes its dew once, and a rude one sneezes when he crouches by it. He crouches beside a fern to search it. Two of
  the right ferns are doors: they part, and a hidden hollow opens behind them. Five of Grandma's things (a thimble, spectacles, a button
  tin, a brooch, a locket); the two behind the doors are the stage's goal (each door is the way on), and the end card counts all five (`stagePlan.ts:100-102`). Crumbling shelves over dips, a
  root bridge over soft water, a nook up a vine, and a glowworm grotto at the end. Dot's and Pokey's lines are Matt's, approved by him
  12-11 as written. The trail clue for the stage: "A Glinting Fern: One fern glints in the dark. The rest only look like it." (the lead's
  words, given the level words by Matt 12-11). (`src/game/direct/level36.ts`; Dot's light `dotLamp.ts`, `pieces/lampPiece.ts`,
  `lampCheck.ts`, `lightField.ts`, `lampArt.ts`; the ferns, doors and hollows `fernPiece.ts`, `fernArt.ts`, `thingArt.ts`; 17 painted
  pictures in `src/assets/w3-36/`.)
- **Dot's words come when they should, on every stage.** A line the level lays at its spot now goes before Dot's general tips and the
  wayside's lines, and a tip about something Pokey has already passed is dropped (`dotGuide.ts` ownLine, pastX; ENG-DQ). In 0.10.9 3-5's
  border line came late behind the fern tips, and 3-4's last line could be lost on a fresh save.
- **The sleeping thorn vine never jumps.** On 3-5, a head that fell asleep outside its loop now drifts back to it at its resting speed;
  before, it could jump up to 444 px in one frame (`predators/rail.ts`; ENG-DRIFT).
- **On Easy, the map card and the goal match the setting being played** (a direct level's Easy goal; the card redraws when the setting
  changes; ENG-36R).
- **What's New, 0.10.10, "Ferns in the dark"** (dated 2026-12-11 from `date`; the lead's approval 12-10 7:28 PM, word for word):
  "New stage: Grandma's Things. Dot hid them in the ferns, deep in the dark." / "A glowworm rides on Dot. In her light, the right fern
  glints, and I crouch to look." / "Dot says her words at the right spot now, not after I've walked past." Each line checked against
  the code by file:line on the frozen head (REPORT).
- **Nothing else in the game moves.** The lock builds every stage, 16 layouts on both settings, against 0.10.9: 3264 of 3264 builds,
  **101 of 102 stages identical**; only 3-6 changes.

## Merged into this branch (--no-ff, by hash, never rebased; no conflicts)
- origin/main `717888b01` (0.10.9): the base
- `t-direct-36` `d5b8b8a41` (3-6 on the frozen pieces: ENG-SPD, ENG-36L, ENG-36F, ENG-RAIL, ENG-DQ, ENG-36G, ENG-36H) -> `3bca5696d`
- `t-eng-headdrift` `6080db08e` (ENG-DRIFT) -> `8a56d1857`
- Version 0.10.10 and What's New (`f099e3625`)
- `t-direct-36` `28364721822e` (phase 2: ENG-36K `39708af4b`, DIRECT-36's petal fix, ENG-36R code-final `3aa4ebf5c` holding ENG-DRIFT,
  the clue `1b3d4dae2`) -> `92313b3e0`
- `5d5c2a2e8`: paintcheck.known.json loses the old hand-built 3-6's breach (below)

## Fixed on the candidate, at its root (the lead's ruling)
| Commit | What | Found by |
|---|---|---|
| `5d5c2a2e8` | `tools/engine/paintcheck.known.json` loses `3-6\|moss_stone\|h52\|pillar`: the old hand-built 3-6's breach, gone now 3-6 ships as its direct file (as 3-5 in 0.10.9). A fixed id off a shrink-only list tightens the check | candidate run 48825399288, gates / paintcheck (1): "FIXED, still listed" |

## The checks (on `5d5c2a2e8` unless a row names `92313b3e0`, which differs only by that one JSON line, read by paintcheck and knowncheck alone)
@@CHECK_TABLE@@

## Google Play: PLAY-STORE-RULES §6
What 0.10.10 changes in the app (`git diff 717888b01 5d5c2a2e8 -- src`, 100 files; `final/playstore-diff-5d5c2a2e8.txt`): one stage, its
pieces and 17 painted pictures (`src/assets/w3-36/`, bundled through `new URL(..., import.meta.url)` in fernArt.ts, lampArt.ts,
thingArt.ts), Dot's carried light, Dot's line order, the rail head's drift, and on screens only: the counter and the end card say "Grandma's
things" (the stage's own count words, fernPiece.ts e; `VineHud.tsx`, `StageCleared.tsx`, `ClrParts.tsx`) and a thing by its name, never its id (ENG-36R job 6), the map card's goal follows the setting. A grep of the
added lines for fetch, XHR, beacon, socket, http(s) address, AudioContext, wake lock, visibility, back/history handlers: 0 hits;
localStorage: 2 hits, both `localStorage.clear()` in a test's setup (`dotOnTimeEngine.test.ts`).
| # | Item | Proof / not checked, and why |
|---|---|---|
| 1 | Nothing under the bars, notch, camera hole or nav bar, both ways, foldable size | No new screen or menu; the counter and card text live in existing boxes. clipcheck @@CLIP@@. The page plays' stills at 390x844 and 844x390 (no notch or inset simulated in them) |
| 2 | Back does something sensible on the new screen | No new screen; Back's code is unchanged (0 hits) |
| 3 | Nothing new sent off the phone | build:store "Store build check passed" EXIT 0; 0 hits in the diff |
| 4 | Nothing loads from the web; airplane mode | The new pictures are in the bundle; no new address. **Not checked:** airplane mode on a real phone (no phone here) |
| 5 | Sound stops in the background; nothing keeps the phone awake | No new AudioContext, wake lock or visibility code (0 hits) |
| 6 | Leaving and coming back (and rotating) keeps the place | No save code changed (the only storage lines are a test's setup); both orientations played to the shrine on the page |
| 7 | No dead ends or placeholder screens in the store build | No new screen. Every 3-6 bot run and page play reached the shrine with 0 rescues |
| 8 | Saves survive everything | **NOT RUN:** the "kill it at the worst moment" check on a real phone (it needs a phone) |

## Found, not shipped as a fault
- **`huntedBots.ts --pebbles`, child tier Easy: 1 of 3 to the door, 2 rescues** (stuck at "the puzzle pebbles", x1607 and x1704); 0.10.9 and
  main: 3 of 3. Bisected: it comes with ENG-RAIL (`t-eng-rail` 739b3ffd9), which changed only the bots' skill (`tools/inspect/`), nothing
  in the game. It is the rail toy with pebbles, not a stage; 3-5's castBots seeds 1-40 are clean on the frozen head. The lead's ruling:
  not a release blocker, filed on the engine line.

## Rough spots, named
@@ROUGH@@

## After the merge
The three runs on the merge commit (publish, pages, APK); the live title shows 0.10.10; the testers' #ctest link opens it; the APK on
Releases. Matt's test link rebuilt from the merge commit.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYJYxZ6DEwNe5tRmu7q
