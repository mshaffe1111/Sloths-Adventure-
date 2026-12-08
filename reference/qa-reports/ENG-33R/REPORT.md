# ENG-33R: 3-3's ending works for a player who knows nothing

Branch `t-eng-33r`, base 115ed27b1 (release-0.10.7 tip). Engine head proven: **9322f6e0** (every count below is from runs on that
commit unless the row says otherwise). Started 10:36 PM ET 12-07. Status line at the end.

**Why** (Matt, 10:11 PM 12-07): "I can't finish the level. I'm stuck on a wall." CHECKED on the base (file:line, 115ed27b1):
`gait.ts:634-662` counted the closing's hold only at `noseMark(def)` (`gait.ts:710`, fixed at x+far+stride); `gait.ts:565-588` walked
its script to x+far whatever he did; `pieces/gaitPiece.ts:455-458` drew the ring there. Past the ring: no hold, no sign, no stamp.

## What changed (file:line at 9322f6e0)
- `src/game/gait.ts`
  - A nose closing walks no script and **comes to him**: `comeOn` :808, `comePlan` :844 (full strides, its last 1-2 steps cut to fit,
    <= 1.25 stride; it stands with its last foot down a front foot and his middle within its mark's room, a stride past its lead).
  - Unseen it keeps up with him at the view's edge: `keepUp` :830 (event `catch`; the piece moves its feet).
  - Its head and THE SIGN come up as it comes into his view (`comeUp`/`headOf` :902-912); the sign through its stand under its nose
    and its sniff (`hushOf` :949-960). Behind its nose (it never walks back): no sign, no count, it waits for him. Ahead of its nose:
    it comes on to him again, head up (the nose stand, :674-).
  - Walk off (`offPace` :872): wherever a foot may still come near him it sets him midway between two prints (84 px from any foot);
    the stamp is the front foot within a stride of the wall, at the wall's face unless he stands by the wall under it. Before its
    stamp, one standing still ahead of its nose gets its head up (eased) and the sign. It keeps to its follower (NOSE_KEEP) only from
    its stamp on (:734).
  - **A foot that gains no ground never comes down on him** (marking time, a half-step): it waits, down or up, while he is in its
    reach (:614, `GaitLink.under`, `GaitState.stay`).
  - `markOf`, `wallLead`, `frontDown`, `aheadOf`, `atNose(def, s, h)` :767-797; `GAIT_PLANT.fixedNose` :767 (the test's plant only).
  - checkGait (nose): beats must be `[]`; one not out of the dark must not start ahead of his stretch (:1051-1054). walkOffEnd allows the
    stamp's 1.5 strides.
- `src/game/pieces/gaitPiece.ts`: the RING drawn under its head only while it stands over him and sniffs, lit while the hold counts
  (:474); prints laid as its feet land, at the foot (:177, :223); `link.ahead` (:210), `link.under` (:289), `catch` (:301); **after
  the stamp has broken the wall its feet tread no one** (:326); no shadow for a foot that waits (:229).
- `src/game/gaitDraw.ts`: `noseHead` takes the mark (:135); the head pose is `headOf` (:168); its head lowers on its last step to him (:181).
- `src/game/direct/level33.ts`, **own commit d52a786e**: the closing's beats `[]`, CLOSE.stand removed, comments. Nothing else moves.
- Toy: `direct/gaitHarness.ts` nose row walks no script, its shrine 200 px further (room for the stamp's half stride).
- Bots (`tools/inspect/firsttimer.ts`): **gaitBare** (:5175, a true new player: hold right, stand only while the sign shows, jump when
  blocked; no mark, shadow, prints, follow, phase) and `gaitStopAt` (one who stops). By-the-rule bots: "walk to the mark" replaced by
  "stand where you are while it comes" (:5236); **gaitLearn's mark skill stripped** (`!learn`); the head read is `headOf` (:5250).
- Tests: new `tools/inspect/gaitBare.test.ts` (+ `tools/engine/rolled.units.json`); new toy proofs in `gaitNose`/`gaitKeep`; every test
  that encoded the fixed mark replaced by the new truth (none deleted): gaitNose x8, directLevel33 x4 (:255 included), gaitBots x3.

## Proof (CHECKED by me, log under `logs/`)
| Bar | Counts line (log) |
|---|---|
| 1 comes to him, never trod standing still | Toy script, him still every 6 px `from`..wall face, both settings: base **32/508** clean (a foot 3 px from him) -> **508/508**, nearest foot 42 px (a sole reaches 36.7), stamp <= 81 px from the wall's place (`toy-sweep-on-base-115ed27b1.txt`, `F-gait-tests.txt`). 3-3 bare, 320 runs: **0** feet or stamps on him standing still (`F-gaitBare.txt`). At the wall it stood over him 4.9 s (upright) / 8.5 s (sideways) after he got there, sign up from first sight (`directLevel33` :255 replacement). |
| 2 the ring | Drawn under its head while it stands over him and sniffs, nothing fixed before (gaitPiece :474). Stand-in pebbles barely show at his feet: ART-33P places the painted one. |
| 3 bare new player | Base: toy **0/80**, 3-3 **0/320** (every run rescued at the wall, wall never broken) (`bare-on-base-115ed27b1.txt`). Now: toy **80/80**; toy stoppers (every 24 px) **252/252**; 3-3 every tier x Normal/Easy x up/side x seeds 1-16 **320/320**, no rescue, no harm, longest stuck **0.0 s**; 3-3 stoppers early (12486) and at the wall (13364) **40/40** (`F-gaitBare.txt`). Plant (old fixed stand): **0/20** clean (`F-gaitBare.txt`). |
| 3 other dead end (2nd) | Under body 2's belly (it marks time at its path's end over a slow child): bare CHILD put back 8x on one print, rescued, 4/64 CHILD runs (`child-under-body2-rescues.txt`). Fixed in the engine (a foot that gains no ground waits for him). Toy: base RED, now GREEN (`marktime-*.txt`). 3-3 bare now 320/320. |
| 3 after the stamp (lead's ruling) | Feet tread no one once the wall is broken. Toy chaser: base RED (Easy, both views), now GREEN (`chase-*.txt`). |
| 4 old bots | gaitLearn **224/224 clean, 0 put-backs** (base 0) with the mark skill stripped (`F-gaitLearn.txt`); gaitBots **11/11** (`F-gaitBots.txt`); directLevel33 by-the-rule bots, every tier, both views: 0 misses/stamps/feet/knocks (in `F-gait-tests.txt`). |
| 5 nothing else moves | Gait + 3-3 tests **158/158** (`F-gait-tests.txt`); firsttimer tests **18/18**; tsc clean; generalitycheck PASS (26 known); ciTests 4/4, rolledplan 6/6. LOCK: see status line. |
| 6 stills | `stills/` (2x, phone size): BEFORE (base, upright and sideways, 22 s at the wall, nothing comes) and AFTER (final engine). |

## Found, not mine (named, not fixed)
- The bare player is put back **92 times in 320 runs** at the closing (0.29 a run), every one while WALKING under its feet in its walk
  off before the stamp (the bar counts none; still players: 0). A new player who walks on as it walks over him meets its feet.
- The bare CHILD takes 280-480 s on 3-3 (many put-backs on bodies 1-2 while walking); all finish, no rescue.
- Dot's wall card ("It's packed solid...") is still up through the hold at the wall and covers the wall's top sideways (line placement
  unchanged, per the brief).

## Learned
- A bot that holds a skill a new player lacks hides dead ends: run a bare bot (sign only) over the whole level, not just the piece.
- A pure-script test of a giant out of the dark must hand it the set-off link (`back`), or it starts ahead of him.
