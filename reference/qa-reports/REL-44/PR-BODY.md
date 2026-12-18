# Release 0.10.14: World 4's third and fourth levels, Not in a Hurry (4-3) and Both Hands (4-4)

**Candidate:** `release-0.10.14`, frozen at **FREEZE 4 `e6d5e1dad94625e960e0a88a37ac20282dbb16b3`**. Commits after it are report-only
(`[skip ci]`). Its full candidate run: **50212390097, "completed success", 31 of 31 jobs** (head_sha e6d5e1dad). Freeze 3 `579a85d8c`
(run 50185521514, 31 of 31) was held by Matt on the test link (4-3's fern bridge and mist, fixed below); freeze 1 `c609c46d2` (run
50161519137) and freeze 2 `261a94d68` (run 50175520613) found the reds fixed below.

## What's new for a player, in plain words
- **4-3, Not in a Hurry** (The Falls). The one where nothing happens for a sloth in a hurry: he stands still and a curled fern unrolls
  into a bridge, a closed bud opens and its pad lifts him a storey, and a bank of mist settles to show the hidden ledges inside it
  and stays settled.
  Meeca's note opens on her leaf; the great bud at the shrine opens last. Two chimed wind lanes, World 4's wind (taught in 4-2).
  (`src/game/direct/level43.ts`; `patience.ts`; the painted buds, pad and leaf in `src/assets/w4-43/`.)
- **4-4, Both Hands** (The Falls). The one with no ground at all: the soldiers' ropes over the white water in a storm, a winch, hung
  decks, and chimes before each gust; Dot teaches the ropes, the chimes and the horn. (`src/game/direct/level44.ts`; the lines,
  `pieces/linePiece.ts`, `lineArt.ts`; the hung decks, `pieces/hungPiece.ts`; the winch, `pieces/winchPiece.ts`.)
- **Dot warns about something new that can hurt him before he gets there** (ENG-QUEUE ruling 1, `dotGuide.ts:508`: a first-time
  hazard lesson comes in over any card up but a must, a warning, another hazard's or the level's own teach card).
- **A story card cut short comes back once, in full** (ENG-MUST (3), `dotGuide.ts:560`).
- **The fern bridge and the mist (Matt's hold on the freeze 3 test link, ENG-43FIX):** the bridge's painting stays under his feet the
  whole way across (it was culled by its root past halfway, and its arched deck rode over him); it is drawn in thin strips so its deck
  lies flat on the bridge he walks on (`w4Art.ts` drawW4Bent, `w4Play.ts` frondSpan and FROND_DECK). A mist that has settled stays
  settled; a part-settled one stops where it is (`patience.ts`). This reaches every mist, so the live old 4-6 and 4-9 too: their mist
  no longer comes back, Dot no longer says "The mist is coming back!" (the row retired), and her mist hints there have the lead's new
  words: "Thick mist! Stand still here and it settles to show the ledges." / "More mist further up. Stand still and it settles again." /
  "Mist again! Stand still at the foot to settle it."
- **4-2's chime teach is one card** (`direct/level42.ts:356`, `thing: 'chimes'`: the kit's chime tip is then not said after it on Tips).
- **CI: the gates job's time cap is 45 minutes, not 30** (`.github/workflows/gates.yml`, the lead's ruling): freeze 2's candidate run
  was cut at 30.2 min (actions/checkout with the whole history took 13.2 min against 2.2; clipcheck 847 s against 611). The job's
  checks are unchanged; main's deploy runs the same job.
- **What's New, 0.10.14, "Slow down, then hold on"** (approved by the lead 3:58 PM): "New stage: Not in a Hurry. When I wait, ferns
  unroll, buds lift me and the mist settles." / "New stage: Both Hands. No ground at all, just the soldiers' ropes in a storm. I hang
  on." / "When something new can hurt me, Dot warns me before I get there." / "If Dot has to stop a story, she tells me the whole thing
  after."
- **Nothing else in the game moves.** The lock builds every stage, 16 layouts on both settings, against 0.10.13's own record (main
  `8939dee94`, built here and self-checked against REL-42's records): 3264 of 3264 builds, **97 of 102 stages identical** on freeze 4:
  4-3 and 4-4 (the new levels), 4-2's hints only (the chimes row; CHECKED: one commit before it, 4-2 locks identical to main), and 4-6's
  and 4-9's hints only: with the three old texts read back in place of the new ones, 64 of 64 of their builds equal the record
  (`tools/hintswap.ts`). Between freeze 3 and freeze 4 only those two moved; 4-3's built stage is unchanged.

## Merged into this branch (by hash, never rebased; each level by SQUASH, no level-branch history and no report picture reaches main)
main `8939dee94` (PR #90, 0.10.13) ->
- **M1** `66a36e9c3`: t-direct-43 `290a39468` by squash (base `ae51d398c`), 11 conflicts resolved by reading both sides (the trial's,
  accepted by the lead; replayed by rerere): both levels registered; both toys' hooks (the frond's patience, the falls' w4); both sides'
  tests kept; the inventory re-emitted from the merged catalog (the row union, checked by script).
- **M2** `f10370774`: t-direct-44 `96fdb6156` by squash (base `2d383f4c4`, the two lines' merge-base), 9 conflicts (4-3 and 4-4 both
  registered; both stage names, story chapters, Dot's rows, bot fields; the flower-row sample by the lead's ruling).
- **F1** `c0887e0dc`: fallsToy.test's pouring water opens the leaf with a flick (the lead's ENG-WIND job 2 ruling, applied to 4-3's copy).
- **M-44E** `8135ef7f6`: ENG-44E `e3b18d996` (realReach rides a rising bud's pad). **M-R5** `5a7a7b908`: ENG-R5 `3ed1927c2` (the
  time model counts the patience wait). **M3** `db328e88b`: ENG-CARD `2a9832329` (a bot loaded in a page no longer replaces its
  matchMedia). **F2** `087d4bc56`: directLevel42.test pins the note's hint in the lead's confirmed words. `402084d31`: 4-2's chimes row.
- `cb888af29`: VERSION 0.10.14 and What's New. **M1b** `6ce526f55`: 4-3's final head `26e76a9aa` (two chimed wind lanes; storyNoTwice
  holds both levels' panels). **M-R6** `995e568a5`: ENG-R6 `7fd5ea20a` (eraRoll's quick model counts the patience wait).
  **M-MISTREST** `9abc4f766`: ENG-MISTREST `f3205c007` (the mist look leaves no trace once over). FREEZE 2 `261a94d68`. `b14a9ba5f`:
  the gates job's 45-minute cap. **M1c** `38d526511`: 4-3's chime teach row (DIRECT-43 `787248b5a` + `d66dd41df`). **FREEZE 3** `579a85d8c`.
- **M-43FIX** `e57aeb80d`: ENG-43FIX `e0c617cdc` by squash from `579a85d8c` (accepted by the lead 9:47 PM): the fern bridge and the mist,
  the three hint texts, w4.mist retired. **FREEZE 4** `e6d5e1dad`.
- Report pictures and files over 1 MiB of every squash are left out, each named in its folder's `STILLS-OFF-MAIN.md`.

## Fixed on the candidate, at its root (the lead's rulings)
| What | Found by | Fix |
|---|---|---|
| fallsToy.test "pouring water": 4-3's copy of the old test held Jump with no press; main's jumpHold drops that hold | the trial union (green on 4-3's own head) | F1: the flick the lead ruled for w4Runtime's copy (7275bc1c8) |
| directLevel42.test pinned the note's hint to the old 4-3's words | the merge (red on the union) | F2: the pin kept verbatim, in the lead's confirmed words |
| zones.test (4-3 declared no wind), storyNoTwice (4-3's panel), rollGuard 4-3 118 s (needs 120) | CI 50161519137 test (2), (5); DIRECT-43 | 4-3's final head (two chimed wind lanes; the panel list), M1b; ENG-R6 (M-R6) |
| w4Runtime "Dot explains each World 4 piece before he first meets it": '4-3: nothing Tips shows says "chime|wind" before the first of chimes at (2440, 1500)' (4-3's two wind lanes came with its final head; no line taught the chimes on Tips) | the lead's clean-worktree run on freeze 2; CI 50175520613 test (2) | M1c: 4-3's chime teach row, the kit's own chime line laid at x 1990 (`thing: 'chimes'`); w4Runtime 16/16 in a fresh process |
| 4-3's fern bridge painting vanished halfway across (he walked on air); the mist came back once he was on the ledges | Matt, on the freeze 3 test link (8:10 PM) | M-43FIX (ENG-43FIX): culled by its whole span, drawn flat under him in strips; a settled mist stays settled. fix43.test RED on freeze 3, green on freeze 4; every frond and mist run filmed every 0.3 s, both shapes, every frame looked at |
| mistLook.test 390x844 "still standing at 14 s, the view is 440 wide, not back to its usual 469": main's at-rest look (ENG-CAM39 job 17, REST_LAND) met ENG-MIST's framing test | CI 50161519137 test (2) #655; red at M1 (main + 4-3), green on 4-3's own head, green with the at-rest look off | ENG-MISTREST on the engine line (the lead: the at-rest look stays; the mist look leaves no trace), M-MISTREST: mistLook 9/9 |

## The checks
| Check | Counts line | Result |
|---|---|---|
| CI candidate 50212390097 (freeze 4) | "completed success", **31 of 31 jobs** (head_sha e6d5e1dad, CHECKED via the runs API), 9:49 PM-10:41 PM ET: test shards 906 / 906 / 991 / 1171 / 988 / 947 = **5,909**, "# fail 0" each, 1 todo (as before); by name vs freeze 3's 5,904: **+7 / -2, every name located** (fix43.test.ts 5 new; patience.test.ts and w4Stage46.test.ts one each, renamed to the new rule; `logs/namediff-located-e6d5e1dad.txt`). Gates (16.4 min): art 1118 images, chunkcheck PASS, knowncheck, generality 26/26, coveragecheck, roadmap 508/62, timecheck "79 commits ... 83 stamps" PASS, clipcheck "PASS (83 known) (607 s)", kbdcheck "PASS (123 s)"; drawcheck "played 48 of 48" "PASS (1237 s)"; paintcheck 0-2 PASS; slotcheck "0 slots found"; rolled 1-10 "# fail 0"; seedlists 1-7 every listed stage PASS. Logs in `ci-50212390097/` | **success** |
| CI candidate 50185521514 (freeze 3) | "completed success", **31 of 31 jobs** (head_sha 579a85d8c, CHECKED via the runs API), 6:42 PM-7:53 PM ET: test shards 866 / 1014 / 1074 / 1102 / 975 / 873 = **5,904**, "# fail 0" each, 1 todo (R-165.312, as 0.10.13); by name vs 0.10.13's 5,734 (REL-42's run 49666795489): **+181 / -11, every name located in a test file this release changed** (`logs/namediff-located-579a85d8c.txt`; the 11 removed are renames: w4Runtime 5, dotOnTime 2, storySeen 2, helpLineWait 1, helpRung 1). Gates (16.7 min, cap 45): tsc; "art check: 1118 images"; "chunkcheck: PASS"; knowncheck PASS; "generality check: ... 26 literals, 26 known"; "coveragecheck: PASS"; "roadmap: 508 open, 62 done"; timecheck "58 commits, ... 76 stamps" PASS; clipcheck "PASS (83 known) (621 s)"; kbdcheck "PASS (123 s)". drawcheck "played 48 of 48", "PASS (1392 s)"; paintcheck 0/1/2 "PASS"; slotcheck "3264 builds ... 0 slots found"; rolled 1-10 "# fail 0" each; seedlists 1-7 every listed stage PASS (1-1 ... 2-9, 3-1 in 4 parts: 18 lists). Every job log in `ci-50185521514/` | **success** |
| CI candidate 50175520613 (freeze 2 `261a94d68`) | 27 success; test (2) the 4-3 chime teach (fixed by M1c); gates cut at its 30-min cap (raised to 45); rolled 1 and 5 cancelled by the freeze 3 push | the red fixed in freeze 3 |
| CI candidate 50161519137 (freeze 1 `c609c46d2`) | 29 of 31 jobs success: every gate (art, build + chunkcheck, knowncheck, generality 26/26, coveragecheck, roadmap, timecheck, clipcheck "PASS (83 known)", kbdcheck), drawcheck "48 of 48" PASS, paintcheck 0-2 PASS, slotcheck 0 slots, rolled 1-10 0 fail, seedlists 1-7 every listed stage PASS; red: test (2) rollGuard 4-3, zones, mistLook 390x844; test (5) storyNoTwice | the 4 reds fixed in freeze 2 |
| lock vs 0.10.13's own record (`8939dee94`), 16 layouts x both settings, freeze 4 | "97/102 stages unchanged": 4-2 hints (the chimes row), 4-3, 4-4, 4-6 hints, 4-9 hints (hintswap: the three new texts only, 64/64); freeze 3: 99/102 | EXIT 0 |
| registrycheck | PASS (12 hand-made levels' sheets, 3-2 ... 3-9, 4-1 ... 4-4) | EXIT 0 |
| every camera test + the files touched since freeze 1 (88 files; freeze 2) | "# tests 833 # pass 833 # fail 0" | EXIT 0 |
| every test naming 4-3, 4-6 or 4-9 or walking World 4, mistLook, fix43, patience, and every test importing a file the fix changed in logic or words (72 files), a fresh process (freeze 4) | "# tests 768 # pass 768 # fail 0" (freeze 3, 24 files: 239/239) | EXIT 0 |
| castBots 4-3 s1-40 both settings, every tier (freeze 4) | 360/360 to the shrine, 0 under 2:00, 0 strands, 0 hits; 16 bot rescues (carried, below), the same per tier as freeze 3 | 360/360 |
| castBots 4-6 and 4-9 s1-12 both, every tier, read at the mist, freeze 4 against freeze 3 | 4-6: runs stuck at a mist spot 69 (71), passes 15/108 (15); 4-9: 32 (32), passes 0 (0, the knot stall, carried): the bots fail at the mist on the hops, before and after | unchanged |
| castBots 4-4 s1-40 both settings, every tier | 360/360 to the shrine, 0 rescues, 0 strands, 0 under 2:00 (quickest 144.8 s); 37 water lives (named) | EXIT 0 |
| castBots 4-1, 4-2 s1-12 both, beside main | identical (0 of 108 rows differ, each) | match |
| drawcheck alone (the gate's 24 scenarios; 4-3 alone) | "played 48 of 48", "PASS (1035 s)"; "played 2 of 2", "PASS (58 s)" | EXIT 0 |
| clipcheck; vite build + chunkcheck; build:store | "PASS (83 known)"; "chunkcheck: PASS" (largest cast 1,811,164 B, 2,183,140 spare); "Store build check passed" | EXIT 0 |
| page plays (fresh saves, lessons ON, every Dot card tapped after its read time): 4-3 adult N upright / sideways, kid E upright, middle E sideways (+ adult N upright and sideways on freeze 2, + the mist stands each second); 4-4 the same four; 4-3 adult N upright and sideways again on freeze 3 | all 14 to the SHRINE (126-177 s), 0 lives lost, 0 hits, 0 rescues, 0 page / 0 console errors; every laid line on Dot's card at its spot (none late); 4-4's chime card once, no kit or zone chime line | SHRINE x14 |
| page plays on freeze 4: 4-3 adult N upright and sideways (a still every 0.3 s over the 5 fronds and both mist runs), upright at DPR 2, and both shapes again with a drawImage counter | all 5 to the SHRINE, 0 lost, 0 hits, 0 rescues, 0 errors; all three laid lines on the card. Every frame looked at: each frond's painting under his feet the whole way, both shapes; each mist settled and stays settled over every ledge, both shapes | SHRINE x5 |
| 4-6 played (upright, freeze 4) and 4-9 PLACED, NOT PLAYED at its mist stand (before and after) | 4-6: SHRINE (15 page-bot rescues on the climb, as before); 4-9: the mist settles and stays settled at the wall (freeze 3: it came straight back) | as ruled |
| drawImage calls per frame, 4-3 played whole, freeze 3 beside freeze 4 | freeze 3 max 290 upright / 317 sideways; freeze 4 max 326 upright / **384 sideways** (bridges r2 and r2b in view); the limit 400 | under, named below |
| test page build + smoke (freeze 3; freeze 4) | "test link: 430 files (limit 480, 50 free)"; "smoke: OK" | EXIT 0 x2; NOT published (the lead publishes) |
| seedlist 4-2, 4-3, 4-4 | no seed list (hand-made levels) | CANNOT RUN, not a pass; the lock and registrycheck stand in |

## Carried, named (the lead's rulings)
- **A lane's chime that hangs past the lane's near edge rings only as he enters it; the engine fix is queued** (the lead, 5:41 PM): a
  chime rings by its distance to its pole (w4Play.ts:515-517, 700 px). 4-3's second lane (a headwind, x 19500-20100) has its chime past
  the far end (x 20160): heard before the lane in 0 of 4 page plays. 4-4's chimes hang 100 px inside lanes 1 and 4 (x 4840 in 4740-5680,
  x 19440 in 19340-19680) and inside lane 2 (x 9650 in 9240-9750); lane 3's stands before it (x 12770, lane from 13150). In the 4-4 plays
  every lane's chime was heard and in view before the lane sideways (2 of 2); upright, lane 2 in 0 of 2 and lane 1 in 1 of 2 (the narrow
  view and the gust's beat). 4-3 lane 1 (chime x 2440, before the lane): 3 of 4 (upright its pole is in view as he walks past it).
  Also 4-2's last two lanes (REPORTED by ENG-CHIME2's test over every built stage's chimes, on 6ce526f55: chimes 3 and 4 hang past their
  lanes' far ends, both settings; live since 0.10.13). The fix (a chime rings by its lane's near edge) is the kit's, for the next
  release; nothing in 4-2, 4-3 or 4-4 changes.
- **4-3's bot rescues (a tools item):** castBots 4-3 seeds 1-40 both settings: every run reaches the shrine, none under 2:00, 0 strands,
  0 hits; **16 rescues** on the final 4-3 (child Normal 3, child Easy 8, middle 1 + 2, expert 2), at the mist stands (x 8640, 16640:
  "set down here 8 times") and one at x 12963: the same per tier as DIRECT-43's own run on its head. The lead's 4-3 bar (none under
  2:00, Normal quick medians 2:20 or more: 143.5 / 143.1 s) is met; the rescues ship as accepted on DIRECT-43.
- **4-4's water lives:** castBots 4-4 seeds 1-40: 360/360, 0 rescues, 0 under 2:00; 37 lives lost, all to water (kid Normal 14, child
  8 + 10, middle 1 + 3, expert 1). Named.
- **4-3's mist, speed (headless):** render + flush median standing upright at the first mist stand on freeze 2: 32.25 ms against 4-2's
  27.18 ms in the same run = **1.19x** (freeze 1: 1.33x; ENG-MIST's head: 1.47x); sideways 1.29x; the second stand 1.27x / 1.26x.
  Headless numbers cannot prove 30 fps on a phone (PERFORMANCE-RULES §5): a phone check of 4-3's mist rooms is owed.

- **The fern deck's lower edge at a phone's density:** from the strips, its outline reads as faintly beaded at 1:1 device pixels (a notch
  every 6 px at DPR 2); the stalk's top edge steps too (`stills/f4-deck-edge-2x-upright-e6d5e1dad.png`). Shown to the lead; not fixed.
- **The bridge frames' draw calls:** 384 drawImage calls in a sideways frame with two fern bridges in view (each bridge is 136 strips),
  under the 400 limit; drawcheck's fixed spots never stand on a bridge. A phone check of 4-3's bridges joins the mist rooms' one.
- **Dot's mist hints on 4-6 and 4-9** did not reach the card in the bot's plays, before or after: a stage hint is said only when he is
  past it and in its height band, and only the last of several due in one frame is said; the bot's rescues and the placement made
  several due at once. The new words are laid (the lock); a real climb meets them one at a time.
- **Old 4-9:** its mist band's ends draw as hard vertical edges, and settled it keeps a thin pale strip at his feet (named); its knot
  stall near x 7400 (every castBots bot stops there first) is carried, not this release's.

## Google Play: PLAY-STORE-RULES §6
What 0.10.14 changes in the app (`git diff 8939dee94 c609c46d2 -- src`: 128 files, 8,120 lines added): two stages and their pieces,
painted pictures in the bundle, Dot's card queue. A grep of the added lines for fetch, XHR, beacon, socket, http(s) address, wake lock,
visibility, back/history, indexedDB, AudioContext, navigator: **0 hits in game code** (every localStorage / `import(` hit is in a
`.test.ts`, one is a TypeScript type) (`logs/playstore-scan.txt`). Freeze 3 to freeze 4 (`git diff 579a85d8c e6d5e1dad -- src`: 13 files,
238 lines added): 0 hits (`logs/playstore-f4.txt`); build:store on freeze 4 "Store build check passed".
| # | Item | Proof / not checked, and why |
|---|---|---|
| 1 | Nothing under the bars, notch, camera hole or nav bar, both ways | clipcheck "PASS (83 known)" here and in CI; the page plays' stills at 390x844 and 844x390 (the end card whole, its buttons on screen, both ways) |
| 2 | Back does something sensible | No new menu screen; no back/history code added (0 hits) |
| 3 | Nothing new sent off the phone | build:store "Store build check passed"; 0 hits in the diff |
| 4 | Nothing loads from the web; airplane mode | The new pictures are in the bundle; no new address. **Not checked:** airplane mode on a real phone (no phone here) |
| 5 | Sound stops in the background; nothing keeps the phone awake | No new sound engine code or AudioContext (0 hits); no wake lock |
| 6 | Leaving and coming back (and rotating) keeps the place | No save code changed (0 storage hits in game code); both levels played to the shrine upright and sideways on the page |
| 7 | No dead ends or placeholder screens | Every page play of 4-3 and 4-4 (14 before freeze 4, 5 on it) and every bot run (720 on 4-3 + 4-4; 360 on 4-3 again on freeze 4) reached the shrine |
| 8 | Saves survive everything | **NOT RUN:** the "kill it at the worst moment" check needs a real phone |

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYLm9adbjQaVGD2qffj
