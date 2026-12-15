# Release 0.10.13: World 4's second level, First Glide (4-2)

**Candidate:** `release-0.10.13`, frozen at **FREEZE 2 `6f4d441e9e0bf1f0058bc5964bce5ac08dd597df`**. Commits after it are report-only (`[skip ci]`).
Its full candidate run: **49652434550, @@CI_RESULT@@**, with head_sha = that commit. Freeze 1 (`6341276d1`, run 49638616680: 30 of 31 jobs
green) found one red, fixed at its root in freeze 2 (below).

## What's new for a player, in plain words
- **4-2, First Glide** (The Falls). The one where Pokey walks past the gaps he can't cross, a feather shows him how, and then every gap
  he walked past is a way across. Three passes in a loop: the low road east along the foot of the falls (the leaf lesson, a feather
  drifting across the first hollow, Dot's "I've got you.", his first step off with the leaf, tailwind gusts with their chimes); the way
  back west along the high path, seven doors each right over a hollow or gust lane he crossed below (plain, gust, spray, and the
  fence Dot flies first); an optional spray up to World 4's keepsake (half a pink ribbon); then the top of the falls east to the exit.
  A miss always lands soft, with a vine back up. (`src/game/direct/level42.ts`; the drifting feather `pieces/featherPiece.ts` and
  `featherArt.ts`, its painted picture `src/assets/w4-42/feather.webp`.)
- **Standing still at a gap's edge, the view shows where he lands** (ENG-CAM39 job 17, `cameraFollow.ts` REST_LAND: after 0.4 s still,
  the landing's near 200 px and the air over it; a short stop between hops moves nothing).
- **Dot's card never covers a story picture** (ENG-CAM39 jobs 15 and 15b, `dotGuide.ts` storyWaits, `DotGuide.tsx`): while an in-stage
  story panel is up her tips wait (her clock holds), and come back a breath (600 ms) after it closes.
- **The Leaf Glide is now required from 4-2** (it was 4-7; `skills.ts`), and World 4's keepsake moved to 4-2's highest ledge with
  Grandma's note on 4-3 (`finds.ts`).
- **What's New, 0.10.13, "Off the edge, leaf open"** (the lead's words): "New stage: First Glide. A feather shows me how, and I glide
  over the gaps I walked past." / "When I stand still at a gap's edge, I can see where I'll land." / "When a story picture is up, Dot
  waits until it's gone before she talks."
- **Nothing else in the game moves.** The lock builds every stage, 16 layouts on both settings, against 0.10.12's own record (main
  `a8cc5b746`): 3264 of 3264 builds, **99 of 102 stages identical**; only 4-2 (the new level) and 4-3, 4-6 change; 3-9 and 4-1 are
  identical. 4-3 and 4-6 are re-laid by the glide move alone (CHECKED: with only the glide line put back, both lock identical to main).

## Merged into this branch (by hash, never rebased)
main `a8cc5b746` (PR #89, 0.10.12) -> **M1** `355911025`: t-direct-42 `5678caf35` by SQUASH from the base 4-1 was squashed at
(`git merge-tree --write-tree --merge-base=575099f29 origin/main 5678caf35`: 4-2, ENG-WIND jobs 1-5, ENG-CAM39 jobs 15, 15b and 17),
its two conflicts resolved by reading both sides (`direct/registry.ts`: both levels; `w4Runtime.test.ts`: every test of both kept, none
weakened, the boulder TODO still a TODO), main its only parent (t-direct-42's history, with its report pictures, is not brought in);
two report logs over 1 MiB left out, each named in its folder's `STILLS-OFF-MAIN.md` -> What's New = **FREEZE** `6341276d1`.
`git diff --stat 5678caf35 355911025 -- . ':!reference'` = exactly what main has that t-direct-42 lacked (0.10.12's release, ENG-CAM39
job 16, 4-1 after the base, ENG-43A): 27 files, each named in REPORT.md.

## Fixed on the candidate, at its root (freeze 1's red; the lead's ruling)
| What | Found by | Fix |
|---|---|---|
| coveragecheck.test pinned `scoreStage('4-2')` to refuse on 'zone:wind', the OLD generated 4-2's wind; the hand-made 4-2 is refused on its spray's lift ('move:draft') first | CI 49638616680 rolled (5), coveragecheck.test.ts:71 (and the same file in my local run of the rolled job's short units) | the test finds its subject by property: the first real stage the meter refuses, its refusal naming a piece that stage lays with no channel and not on the known list; no stage id, no piece name (`6f4d441e9`; plants P1-P6 each red) |

## The checks (REPORT.md has every row with its log)
| Check | Counts line | Result |
|---|---|---|
| CI candidate 49652434550 (freeze 2) | @@F2CI@@ | @@F2CIR@@ |
| CI suite, 6 shards | 926 / 941 / 994 / 918 / 939 / 1016 = **5,734** tests, 0 fail, 3 todo (the same three as 0.10.12); by name vs 0.10.12's 5,684: +54 / -4, all 58 in a test file this release changed | PASS |
| CI gates (freeze 1; freeze 2 changes one tools test) | tsc; "art check: 1096 images"; "chunkcheck: PASS"; knowncheck; generality 26/26 known; "coveragecheck: PASS"; "roadmap: 508 open, 62 done"; timecheck; clipcheck "PASS (83 known)"; kbdcheck; drawcheck "48 of 48 PASS"; paintcheck 0-2; slotcheck; seedlists 1-7 (every listed stage) | success |
| lock vs 0.10.12's own record (`a8cc5b746`), 16 layouts x both settings | "99/102 stages unchanged": only 4-2, 4-3, 4-6 (the glide move); 3-9 and 4-1 identical | EXIT 0 |
| registrycheck | PASS (10 hand-made levels' sheets, 3-2 ... 3-9, 4-1, 4-2) | EXIT 0 |
| castBots 4-2 seeds 1-40, both settings, every tier | 360/360 to the shrine, 0 rescues, 0 lives lost, 0 under 2:00; quickest 143.4 s | EXIT 0 |
| castBots 4-1 seeds 1-12 | identical to 0.10.12's rows (0 of 108 differ) | match |
| castBots 4-3, 4-6 seeds 1-12, beside main | 4-3 even or better; 4-6 shrine 51 -> 47 (see below) | the lead: ship |
| drawcheck alone (the gate's 24 scenarios; and 4-2 alone) | "played 48 of 48", "PASS (1238 s)"; 4-2 "played 2 of 2", "PASS (68 s)" | EXIT 0 |
| clipcheck; vite build + chunkcheck; build:store | "PASS (83 known)"; "chunkcheck: PASS"; "Store build check passed" | EXIT 0 |
| the rolled job's 50 short tool units (freeze 2) | "# tests 428 # pass 427 # fail 0 # todo 1" | EXIT 0 |
| page plays (fresh saves): 4-2 adult Normal upright, adult Normal sideways, kid Easy upright, middle Easy sideways | all four to the SHRINE (145-188 s), 0 lives lost, 0 hits, 0 rescues, 0 page errors, 0 console errors | EXIT 0 x4 |
| test page build + smoke | "test link: 430 files (limit 480, 50 free)"; "smoke: OK" | EXIT 0 x2; NOT published (the lead publishes) |
| sayspage 4-2; seedlist 4-2, 4-3, 4-6 | no closing giant; no seed list (a hand-made level; 4-3, 4-6 have none) | CANNOT RUN, not a pass; the page plays and registrycheck stand in |

## Found, not shipped as a fault (the lead's rulings)
- **4-2's warm-air line never reached Dot's card in the 4 page plays** ("Warm air off the spray! Glide into it and up you go."): on Normal's
  Tips the guide reads it as information chatter (dotGuideHelp.ts helpAllows) because the level lays it without the teach flag; on Easy the
  cause is not traced. @@WARMRULING@@
- **Sideways, after a real flawless clear, the Stage Cleared card's buttons start below the screen** (844x390: buttons at 390-436; the
  card scrolls). **Already live in 0.10.12** (main, the same real play, identical numbers); the card's code is unchanged here. clipcheck
  judges the card through a dev hook that shows its shorter layout, so it never saw this. @@CARDRULING@@
- **4-6 re-laid by the glide move; its bot rows are read again when ENG-WIND job 6 lands.** castBots s1-12 beside main: shrine 51 ->
  47, out of time 57 -> 61 (its 1200 s cap), rescues 429 -> 370, lives 21 -> 16. Shrine -> out of time on the candidate: child Easy
  s3, s8, s10, s11; expert Normal s7; kid Easy s2; kid Normal s9; middle Easy s8 (the pinwheel-lift puzzle x 1472-2734, the mist
  still spot x 2344, fall-backs). CHECKED: the new bots on main's 4-6 layout give main's rows exactly (0 of 108 differ), so the change
  is the layout's. The lead: its out-of-time rows on both trees are the bots' own fault (still spots read by x alone), which ENG-WIND
  job 6 fixes after this release; not a player regression.
- **4-3** (castBots s1-12 beside main): even or better (shrine per tier the same or more, fewer rescues); the old 4-3's many rescues
  are its known way on main too.
- **Seed lists 4-2, 4-3, 4-6:** no list exists, so `seedlist --check` CANNOT RUN (not a pass). No list was rebuilt, so release.md step
  6 (the tests that pin a roll) is not triggered.
- **sayspage 4-2:** "no engine, or the stage's last giant is no closing" (a hand-made level, as 4-1): CANNOT RUN, not a pass; the page
  plays stand in.

## Google Play: PLAY-STORE-RULES §6
What 0.10.13 changes in the app (`git diff a8cc5b746 6341276d1 -- src`: 47 files, 1,852 lines added): one stage and its pieces, one
painted picture (`src/assets/w4-42/feather.webp`, bundled), the camera's at-rest look, Dot's wait for a story panel. A grep of the added
lines for fetch, XHR, beacon, socket, http(s) address, wake lock, visibility, back/history, indexedDB, localStorage, AudioContext,
navigator: **0 hits** (`final/playstore-scan-6341276d1.txt`).
| # | Item | Proof / not checked, and why |
|---|---|---|
| 1 | Nothing under the bars, notch, camera hole or nav bar, both ways | clipcheck "PASS (83 known)" here and in CI; the page plays' stills at 390x844 and 844x390 (the clear card's buttons sideways: see "Found", already live) |
| 2 | Back does something sensible | No new menu screen; no back/history code added (0 hits) |
| 3 | Nothing new sent off the phone | build:store "Store build check passed" EXIT 0; 0 hits in the diff |
| 4 | Nothing loads from the web; airplane mode | The new picture is in the bundle; no new address. **Not checked:** airplane mode on a real phone (no phone here) |
| 5 | Sound stops in the background; nothing keeps the phone awake | No new sound code or AudioContext (0 hits); no wake lock |
| 6 | Leaving and coming back (and rotating) keeps the place | No save code changed (0 storage hits); 4-2 played to the shrine upright and sideways on the page |
| 7 | No dead ends or placeholder screens | Every 4-2 page play and all 360 4-2 bot runs reached the shrine |
| 8 | Saves survive everything | **NOT RUN:** the "kill it at the worst moment" check needs a real phone |

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYPDPhuzMVtqirXprpP
