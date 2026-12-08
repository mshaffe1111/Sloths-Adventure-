# ENG-33R: 3-3's ending works for a player who knows nothing

Branch `t-eng-33r`, base 115ed27b1. Engine head proven: **106866b7** (every count below is from runs on that commit unless the row
names another). 3-3's data in its own commit **d52a786e**. Started 10:36 PM ET 12-07. Status at the end.

**Why** (Matt, 10:11 PM 12-07): "I can't finish the level. I'm stuck on a wall." CHECKED on the base: `gait.ts:634-662` counted the
closing's hold only at `noseMark(def)` (`gait.ts:710`, fixed at x+far+stride); `gait.ts:565-588` walked its script to x+far whatever he
did; `pieces/gaitPiece.ts:455-458` drew the ring there. Past the ring: no hold, no sign, no stamp, for good.

## What changed (file:line at 106866b7)
- `src/game/gait.ts`
  - A nose closing walks no script and **comes to him** (`comeOn` :808, `comePlan` :844): full strides, its last 1-2 steps cut to fit
    (<= 1.25 stride); it stands with its last foot down a front foot and his middle within its mark's room, a stride past its lead.
  - Unseen, it keeps up with him at the view's edge (`keepUp` :830; event `catch`, the piece moves its feet).
  - Its head and THE SIGN come up as it comes into his view (`comeUp`, `headOf` :902-912), stay through its stand under its nose and its
    sniff (`hushOf` :949-960). Behind its nose (it never walks back): no sign, no count, it waits for him. Ahead of its nose: it comes on
    to him again, head up (the nose stand, :674-).
  - Walk off (`offPace` :872): wherever its feet may still come near him it sets him midway between two prints (84 px from any foot);
    its stamp at the wall's face, unless he stands by the wall under it (then midway, just past the face). [extra 1, accepted 11:44 PM]
  - Before its stamp, one standing still ahead of its nose (run on to the unbroken wall) gets its head up, eased, and the sign. [extra 2]
  - It keeps to its follower (NOSE_KEEP) only from its stamp on (:734). [extra 3]
  - **A foot that gains no ground never comes down on him** (marking time, a half-step): it waits, down or up, while he is in its
    reach (:614; `GaitLink.under`, `GaitState.stay`). [lead's ruling (a), 11:14 PM]
  - `markOf`, `wallLead`, `frontDown`, `aheadOf`, `atNose(def, s, h)` :767-797; `GAIT_PLANT.fixedNose` :767 (the test's plant only).
  - checkGait (nose): beats must be `[]`; one not out of the dark may not start ahead of his stretch (:1051-1054). walkOffEnd allows the
    stamp's 1.5 strides.
- `src/game/pieces/gaitPiece.ts`: **from its sniff on a nose closing's feet tread no one** (:327) [lead's rulings 11:14 PM, 11:44 PM];
  the RING drawn under its head only while it stands over him and sniffs, lit while the hold counts (:474); prints laid as its feet
  land, at the foot (:177, :223); `link.ahead` (:210), `link.under` (:289), `catch` (:301); no shadow for a foot that waits (:229).
- `src/game/gaitDraw.ts`: `noseHead` takes the mark (:135); the head pose is `headOf` (:168); its head lowers on its last step to him (:181).
- `src/game/direct/level33.ts` (**d52a786e**): the closing's beats `[]`, CLOSE.stand removed, comments. Dot's lines untouched.
- Toy `direct/gaitHarness.ts`: the nose row walks no script; its shrine 200 px further (room for the stamp).
- Bots `tools/inspect/firsttimer.ts`: **gaitBare** (:5175: hold right, stand only while the sign shows, jump when blocked; no mark,
  shadow, prints, follow or phase) and `gaitStopAt`; by-the-rule bots "stand where you are while it comes" in place of "walk to the
  mark" (:5236); **gaitLearn's mark skill stripped** (`!learn`); the head read is `headOf` (:5250).
- Tests: new `tools/inspect/gaitBare.test.ts` (+ `tools/engine/rolled.units.json`); new toy proofs in gaitNose and gaitKeep; every
  test that encoded the fixed mark replaced by the new truth, none deleted: gaitNose x9, directLevel33 x4 (:255 included), gaitBots x3.

## Proof (CHECKED by me; logs in `logs/`)
| Bar | Counts line (log) |
|---|---|
| 1 comes to him; never trod or stamped standing still | Toy script, him still every 6 px from `from` to the wall face, both settings: base **32/508** clean (a foot 3 px from him) -> **508/508**, nearest foot 42 px (a sole reaches 36.7), stamp <= 81 px from the wall's place (`toy-sweep-on-base-115ed27b1.txt`, `gaitNose-106866b7.txt`). 3-3, 320 bare runs: **0** feet or stamps on him standing still. At the wall it stood over him 4.9 s (upright) / 8.5 s (sideways) after he got there, the sign up from first sight (directLevel33 :255 replacement). |
| 2 the ring | Drawn under its head while it stands over him and sniffs; nothing fixed before (gaitPiece :474). The stand-in pebbles barely show at his feet: ART-33P places the painted one. |
| 3 bare new player | Base: toy **0/80**, 3-3 **0/320**, every run rescued at the wall, wall never broken (`bare-on-base-115ed27b1.txt`). Now (`gaitBare-106866b7.txt`): toy **80/80**; toy stoppers every 24 px **252/252**; 3-3 every tier x Normal/Easy x upright/sideways x seeds 1-16 **320/320**, no rescue, no harm, longest stuck **0.0 s**, **put back at the closing 0 times**; 3-3 stoppers early (12486) and against the wall (13364) **40/40**. PLANT, the old fixed stand: **0/20** clean. |
| 3 second dead end | Under body 2's belly (marking time at its path's end over a slow child): bare CHILD put back 8x on one print and rescued, 4 of 64 CHILD runs (`child-under-body2-rescues.txt`). Engine fix, a foot that gains no ground waits for him: toy RED on base -> GREEN (`toy-marktime-*`); 3-3 bare 320/320. |
| 3 the walk on over him | From its sniff on its feet tread no one: toy "he moves under it as it walks on", base **4/4 RED** -> GREEN (`toy-mover-on-base-115ed27b1.txt`, `gaitNose-106866b7.txt`); toy chaser after the stamp RED on base (Easy) -> GREEN (`toy-chase-*`). |
| 4 old bots | gaitLearn **224/224 clean, 0 put-backs** (base 0), mark skill stripped (`gaitLearn-106866b7.txt`); gaitBots **11/11** (`gaitBots-106866b7.txt`); directLevel33 by-the-rule bots, every tier, both views: 0 misses, stamps, feet, knocks (in `gait-and-3-3-tests-106866b7.txt`). |
| 5 nothing else moves | LOCK: "lock: 101/102 stages unchanged", the one moved "3-3: gaits" (`lock-check-96fd4a8d-vs-base.txt`; stage data identical from d52a786e to 106866b7). Gait + 3-3 tests **158/158**; nose tests 28/28; firsttimer tests 18/18; tsc clean; generalitycheck PASS (26 literals, 26 known); ciTests 4/4; rolledplan 6/6. Every test file that imports firsttimer.ts (my bot change only runs where a giant walks): src batch **190/190**, tools batch **249 pass, 0 fail** (`firsttimer-importers-*-9322f6e0.txt`; the later commits touch only gait code and gait tests). SAYSPAGE 3-3, both settings x default and Skip tips: **PASS**, wall broken, 0 misses, 0 feet on him, both story lines on the card (`sayspage-3-3-13624acb.txt`; a first run crashed on the Easy page load, engine null at sayspage.mjs:132, with three test batches running; Easy alone and then the whole run, alone, passed). DRAWCHECK, alone: **PASS**, 48 of 48 played, 3-3 upright and sideways included (`drawcheck-13624acb.txt`). |
| 6 stills | `stills/`, 2x, phone size. BEFORE (base): upright and sideways, 22 s at the wall, nothing comes. AFTER (9322f6e0; the later commits change no pixel of these frames): at the wall as it comes (sign as soon as its head is in view), it over him with the sign, the wall breaking with him under it, through the wall; Normal and Easy; upright and sideways; stopped early with it over him. |

## Found, not mine (named, not fixed)
- At the wall, the frame its stamp breaks the wall: its near front leg, drawn in front of him since ENG-33I so he can walk under it,
  covers most of Pokey (`stills/AFTER-*-wall-4-the-wall-breaks.jpg`). For the painted giant (ART-33P) to keep him readable.
- Dot's wall card ("It's packed solid...") is still up through the hold at the wall and covers the wall's top sideways (line and place
  unchanged, per the brief).
- The bare CHILD takes 280-480 s on 3-3 (put-backs while walking on bodies 1-2); all finish, no rescue.

## Learned
- A bot that holds a skill a new player lacks hides dead ends: run a bare bot (the sign only) over the whole level, not one piece.
- A pure-script test of a giant out of the dark must hand it the set-off link (`back`), or it starts ahead of him.

## Status
DONE, pushed on `t-eng-33r` (engine proven at 106866b7; the commits after it, 13624acb and this report's, add only a comment, the
report and its evidence). All of THE BAR 1-6 met as counted above. Not run by me: the full release gate set (the release runs it once).
Hours: 10:36 PM to 12:48 AM ET, about 2.2 h.
Cost: get_session shows no dollar figure for this session.
