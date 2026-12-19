# Release 0.10.15: World 4's fifth and sixth levels, Together (4-5) and Mid-Dive (4-6)

**Candidate:** `release-0.10.15`, frozen at **FREEZE 2 `fdf87b203a515befa9f8fbc99d26691338467a22`**. Commits after it are report-only
(`[skip ci]`). Its full candidate run: **50535780640, "completed success", 31 of 31 jobs** (head_sha fdf87b203, 3:26 PM-4:07 PM ET). Freeze 1 `b4b872e1e` started no run (its message held the skip marker); its code
tree's own run on ENG-BOTLEAF2's lane (50525475943, 29 of 31 jobs) found the two reds fixed below (N, O).

## What's new for a player, in plain words
- **4-5, Together** (The Falls). Pokey climbs the soldiers' nets any way he likes, up, down or across, over the falls; when a knot
  he can't reach holds the way shut, he hangs still and Dot unpicks it. She scouts the next hold on a tall net, he holds a torn slit
  open for her, and once he goes back for her. Dot's rest line: "You untie. I hang on. That's teamwork." (`src/game/direct/level45.ts`;
  the nets in `net.ts`; the painted set in `src/assets/w4-45/`.)
- **4-6, Mid-Dive** (The Falls). The giant eagle dives down her falls for fish; Pokey jumps into the wind she leaves and rides it
  straight up, steps out of her line when the mist parts along it, and climbs a wall of wakes, her dives closer each step. She is
  fishing, never hunting him. (`src/game/direct/level46.ts`; her dives and wakes, `pieces/divePiece.ts`; the painted set in `src/assets/w4-46/`.)
- **Petals on both** (DIRECT-45P): 4-5's 23 petals on the ledges and the nets' top corners (largest gap 1,860 px); a petal on each
  of 4-6's calm wall ledges (its 3,600 px stretch with none is gone).
- **Riding rising air, the view keeps his height** (ENG-46F, `engine.ts` airRide, every stage with rising air): on 4-2's updraft his
  head no longer slides under the HUD sideways (10 frames -> 0). Her told line in 4-6 stays in the clear view near him.
- **Dot's tip about something new waits until he gets there** (ENG-QUEUE4, `dotGuide.ts`): a first-time line with a known place is
  never dropped by time while its thing is ahead; a level's own line takes the place of a waiting kit line for the same thing; the
  goal line goes next once the shrine is on screen.
- **A wind chime rings for its lane's near edge as well as its pole** (ENG-CHIME2, `w4Kit.ts`, `w4Play.ts`): the item REL-44 queued
  (a chime hung past its lane rang only as he entered). 4-2 still has at most 3 ringing at once.
- **4-3's fern bridge is baked once and drawn as one image** (ENG-FERN, `w4Art.ts` bakeW4Bent): no strip joins (the beaded lower edge
  REL-44 named) and fewer draw calls.
- **Meeca's trail clues** (Stage Cleared, `stageClue.ts`, the lead's words): 4-3 "Stopped at Every Fern"; 4-5 "Two Kinds of Knot" ("One
  knot is a soldier's, tight and square. The other is loose, lazy, and somehow still holding."); 4-6 "A Silver Scale" ("A fish scale
  as big as your hand, stuck to the rock where she pulled out of her dive.").
- **What's New, 0.10.15, "Nets, knots and her wind"** (approved by the lead 12:06 PM; line 3 his 12:18 PM): "New stage: Together. I
  climb the soldiers' nets and hang still while Dot unties knots." / "New stage: Mid-Dive. When the Sky Sovereign dives, I jump into
  her wind and ride it up." / "Riding warm air, the view now rises with me instead of falling behind." / "Dot's tip about something
  new now waits until I get there, instead of getting lost."
- **Nothing else in the game moves.** The lock builds every stage, 16 layouts on both settings, against 0.10.14's own record (main
  `a2f042a6d`): **100 of 102 stages identical**, only 4-5 and 4-6. The bot-tool lanes (ENG-NETREACH, ENG-BOTLEAF, ENG-BOTLEAF2)
  change how the checks play, not the game.

## Merged into this branch (by hash, never rebased; each line by SQUASH, one commit whose only parent is the head before it; no level-branch history and no report picture reaches main)
main `a2f042a6d` (PR #91, 0.10.14) ->
- **M1** `6f130403b`: ENG-QUEUE4 `fa3eec972` (holds ENG-QUEUE3 `217e7ea6a`), base `c609c46d2`, 0 conflicts. **M2** `487da9004`:
  ENG-CHIME2 `8b9ee920e`, base `6ce526f55`, 0 conflicts.
- **M4** `debb02c1a`: 4-5 t-direct-45 `244bafe7b`, base `6341276d1`, **18 conflicts**, each read on both sides and both kept (the two
  toy hooks named `w4` became `w4` and `w4Extras`; the two tip signatures one options bag `TipOpts`; patience and knot time in every
  time model; both sides' route moves, rows, tests; the catalog both rows and the inventory re-emitted). Each in REPORT.md.
- **M5** `8cee1e4bb`: 4-6 t-direct-46 `5dfb549d3`, base `6f4d441e9`, **19 conflicts** (the dive term beside patience and knots in
  the time models; dives beside chime posts, winches and hung decks; realReach keeps main's prepare time; every registry row both).
- **M3** `60e9d8e5a`: ENG-46E `9961c5989` from its own base `5ba0b91c7` (the time model counts his wait for her dive) + ENG-46F
  `8a1d89684` from its own base `5dfb549d3` (the dive camera, airRide), 0 conflicts; after M5 by the lead's word (11:28 AM).
- Tests found again at their root (the lead's rulings): A `d2070bde2`, D `aaeba1ae9`, F `391d8ee23`, B `93283b08f`, G `0e2c370d9`,
  I `8f043754c`, K `8dec4b258`, J `42ca474b4` (Matt's word), L `0656a811f`, N `1c3e396ed`, O `97818136e`.
- WORDS `e61b53b9e` (the three clues). **M-FERN** `352618675`: ENG-FERN `6ac769c46`, base `a2f042a6d`, 0 conflicts. VERSION
  `5c4043ae2` (0.10.15, What's New). `327913b8c` (the true day next to six undated times in squashed reports: timecheck).
- **M-45P** `b39930aa7`: DIRECT-45P `940f2e0b0` + `891ae49b2` + `54f1f155c` (level data only). **M-NETREACH** `6d671c677`:
  ENG-NETREACH `9cbe558bb` (realReach climbs nets). **M-BOTLEAF** `aa00697df`: ENG-BOTLEAF `35b20f5bd` (bot tool only).
  **M-BOTLEAF2** `e3361b478`: ENG-BOTLEAF2 `119c71fb3` (bot tool and two tests). FREEZE 1 `b4b872e1e`. **FREEZE 2** `fdf87b203`.
- Report pictures and files over 1 MiB of every squash are left out, each named in its folder's `STILLS-OFF-MAIN.md`.

## Fixed on the candidate, at its root (the lead's rulings)
| | What | Found by | Fix |
|---|---|---|---|
| A | climbTime's exact set of played laid climbs: 4-5 joins | the union (meeting) | `d2070bde2`: ['4-1','4-5','4-6'] |
| B | netCaughtRow: the caught pair after a long card (main's ENG-MUST (3) brings a cut story card back once) | the union (meeting) | `93283b08f`: read the card's first showing; it comes back once in full after both lines |
| C | petals 'spread out': 4-5 17,070 px, 4-6 3,600 px with no petal | red on each level's own head | DIRECT-45P, `b39930aa7` |
| D | realPlay's two shrine tests used '4-5' as their sideways stage | carried from DIRECT-45 | `aaeba1ae9`: found by property |
| E | w4RealReach 4-5: realReach climbed no nets | carried from DIRECT-45 | ENG-NETREACH, `6d671c677` |
| F | w4Runtime Dot's knot: the first stage with a knot is now 4-5 (nets) | the union (meeting) | `391d8ee23`: a knot that frees a vine |
| G | directLevel32: no World 4 climb left on the old builder | the union (meeting) | `0e2c370d9`: the first hand-made climb, any world |
| H | every bot stalled at 4-5's two step-downs (x 9611, 9891) | the union: 4-6's line's bot taughtBefore met 4-5 | ENG-BOTLEAF, `aa00697df` |
| I | stillSpot: the old 4-6 seed 8's room over a floor (no built stage has the shape now) | the union (meeting) | `8f043754c`: its own toy, red on a plant |
| J | stageQuality: World 4 as played shorter than World 3 (148 vs 173 s) | the union | Matt's word (1:08 PM ET): the line retired, `42ca474b4` |
| K | coveragecheck: 'beat:eaglet nests' row with its piece gone | carried from 4-6's line | `8dec4b258` |
| L | artUse: nestEmpty packed, never drawn | carried from 4-6's line | `0656a811f` (pixels stay until an art re-pack) |
| M | offWay #5, hopJudged (4-4's hung deck) | 4-6's line's taughtBefore | ENG-BOTLEAF2, `e3361b478` |
| N | paintcheck's known list held the old 4-6's two fixed ids | CI 50525475943 | `1c3e396ed` |
| O | stageSheets named '4-5' on W4_FALL_STAGES and a props2 row the new 4-5 does not draw | CI 50525475943 | `97818136e`; 4-5's page start clean both shapes |
| - | timecheck: six undated 12-17 times in squashed reports read as 12-19 | the union | `327913b8c` |

## The checks
| Check | Counts line | Result |
|---|---|---|
| CI candidate 50535780640 (freeze 2) | "completed success", **31 of 31 jobs** (head_sha fdf87b203): test shards 1075 / 969 / 974 / 976 / 979 / 1077 = **6,050**, "# fail 0" each, 1 todo (as before); by name vs 0.10.14's run 50212390097 (5,909): **+150 / -9, every name located in a test file this release changed** (the 9: the old 4-6's nests, eaglets and pinwheel, two renames, stageQuality's retired growth twin). Gates: tsc, art 1139 images, chunkcheck PASS, knowncheck, generality 26/26, coveragecheck, roadmap 508/62, timecheck PASS, clipcheck "PASS (83 known)", kbdcheck PASS; drawcheck "played 48 of 48" PASS; paintcheck 0-2 PASS; slotcheck 0 slots; rolled 1-10 0 fail; seedlists 1-7 every listed stage PASS (18 lists). Logs in `reference/qa-reports/REL-45/ci-50535780640/` | **success** |
| lock vs 0.10.14's own record (`a2f042a6d`), 16 layouts x both settings | "lock: 100/102 stages unchanged" (only 4-5, 4-6) | EXIT 0 |
| registrycheck (freeze 2) | "registrycheck: PASS (18 stages ... each registered everywhere; 14 hand-made levels' sheets: 3-2 ... 3-9, 4-1, 4-2, 4-3, 4-4, 4-5, 4-6; 18 lists checked in CI; 242 s)" (`logs/fz2/registrycheck-fdf87b203.txt`) | EXIT 0 |
| castBots 4-5 and 4-6 s1-40 both settings, every tier (freeze 2) | 360/360 each: every tier PASS 40/40, 0 rescues, 0 strands, none under 2:00 (quickest runs 148.9 s and 129.8 s) | EXIT 0 x2 |
| live 4-1..4-4 s1-12 both, beside main's own run (freeze 2) | 4 x 108/108 to the shrine, 0 rescues; 4-1 identical row for row; 4-2, 4-3, 4-4 differ in time and lives only, from the bot tool (firsttimer.ts, CHECKED by putting the base's back), not the game; main's three 4-3 bot rescues are 0 | match in the game |
| page plays (freeze 2), fresh saves, lessons ON, every card tapped after its read time, a still every 0.3 s | 4-5 upright 161.0 s / sideways 167.3 s, 4-6 upright 134.4 s / sideways 134.8 s: all to the SHRINE, 0 lives lost, 0 hits, 0 rescues, 0 page / 0 console errors; every still looked at (24 sheets) | SHRINE x4 |
| drawcheck alone, the gate's 24 scenarios; 4-5 alone after O | "played 48 of 48", "PASS (1160 s)"; "played 2 of 2", "PASS (70 s)" | EXIT 0 x2 |
| clipcheck; build:store (freeze 2) | "PASS (83 known) (548 s)"; "Store build check passed" | EXIT 0 |
| diveBots 4-91..4-94 s1-12, fake and touch input | "540/540 PASS, 540/540 CLEAN" each | EXIT 0 x2 |
| the World-4 set (593); ENG-NETREACH's touched set (1276); step 2 before the freeze (66 files) | 593/593; 1276/1276; 722: 721 pass, 0 fail, 1 todo | EXIT 0 x3 |
| test page build + smoke (freeze 2) | "test link: 433 files (limit 480, 47 free; largest file 7.3 MB, limit 13)"; "smoke: OK" | EXIT 0; NOT published (the lead publishes) |
| seedlist 4-5 / 4-6 --check | 'seedlist: no listed stage' x2 (hand-made levels) | CANNOT RUN, not a pass; the lock and registrycheck stand in |

## Carried, named (the lead's rulings)
- **8-2 kid Easy** fails 7/12 on the base and on the head (a bot change moved 2 of its 108 rows; the lead 2:43 PM: not this release's).
- **4-2's first updraft:** hovering at its very top his head is in the HUD band, up to 87 px, on main and on the candidate alike (the
  view is clamped at the level's top): 4-2's level height.
- **nestEmpty's pixels** stay in the World 4 props sheet until the art lane re-packs it (its catalog row and draw are gone).
- **4-6's "Slide your thumb down to climb down."** (the climb-down lesson of the vine on the stump at x ~1950, a real way down) also comes
  up while he rides her first wind, where he can't act on it; the same on ENG-46A's own dive-toy plays (not from the merge). The lead:
  an engine item (lessons.ts), queued for the next engine lane; not a release red.

## Google Play: PLAY-STORE-RULES §6
What 0.10.15 changes in the app (`git diff a2f042a6d fdf87b203 -- src`: 129 files): two stages and their pieces, painted pictures in
the bundle, Dot's card queue, the chime ring, the air-ride view, the fern bridge bake. A grep of the added lines for fetch, XHR,
beacon, socket, http(s) address, wake lock, visibility, back/history, indexedDB, AudioContext, navigator: **0 hits in game code**
(`reference/qa-reports/REL-45/logs/fz/playstore-scan-fdf87b203.txt`); build:store on freeze 2 "Store build check passed".
| # | Item | Proof / not checked, and why |
|---|---|---|
| 1 | Nothing under the bars, notch, camera hole or nav bar, both ways | clipcheck "PASS (83 known)" here and in CI; the page plays' stills at 390x844 and 844x390, every one looked at |
| 2 | Back does something sensible | No new menu screen; no back/history code added (0 hits) |
| 3 | Nothing new sent off the phone | build:store "Store build check passed"; 0 hits in the diff |
| 4 | Nothing loads from the web; airplane mode | The new pictures are in the bundle; no new address. **Not checked:** airplane mode on a real phone (no phone here) |
| 5 | Sound stops in the background; nothing keeps the phone awake | No new sound engine code or AudioContext (0 hits); no wake lock |
| 6 | Leaving and coming back (and rotating) keeps the place | No save code changed (localStorage / sessionStorage / indexedDB: 0 in the added game lines, CHECKED); both levels played to the shrine upright and sideways on the page |
| 7 | No dead ends or placeholder screens | Every page play of 4-5 and 4-6 (4 on freeze 2) and every bot run (720 on 4-5 + 4-6 on freeze 2) reached the shrine |
| 8 | Saves survive everything | **NOT RUN:** the "kill it at the worst moment" check needs a real phone |

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYKGQQxLDtxPPtyqPnQ
