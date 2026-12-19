# REL-45: the 0.10.15 freeze (4-5 "Together" + 4-6 "Mid-Dive")

Written before the freeze head lands (stamps pasted from `date`). The freeze's own section goes below when it is pushed.

## What the candidate holds (each line ONE commit, its only parent the head before it; no level-branch history, no report picture)
main `a2f042a6d` (PR #91, 0.10.14) ->
- M1 `6f130403b`: ENG-QUEUE4 `fa3eec972` (holds ENG-QUEUE3 `217e7ea6a`), base `c609c46d2`, 0 conflicts. Dot's queue.
- M2 `487da9004`: ENG-CHIME2 `8b9ee920e`, base `6ce526f55`, 0 conflicts. A chime rings for its lane's near edge too.
- M4 `debb02c1a`: 4-5 t-direct-45 `244bafe7b`, base `6341276d1`, 18 conflicts (REPORT.md lists each).
- M5 `8cee1e4bb`: 4-6 t-direct-46 `5dfb549d3`, base `6f4d441e9`, 19 conflicts.
- M3 `60e9d8e5a`: ENG-46E `9961c5989` from ITS base `5ba0b91c7` + ENG-46F `8a1d89684` from ITS base `5dfb549d3`, 0 conflicts
  (after M5: 46F holds 4-6's head and 46E's base is inside 4-6's line; the lead approved the order 11:28 AM).
- A `d2070bde2`, D `aaeba1ae9`, F `391d8ee23`, B `93283b08f`, G `0e2c370d9`: tests found again at their root (the lead's rulings).
- WORDS `e61b53b9e`: Meeca's trail clues for 4-3, 4-5, 4-6 (the lead's words).
- M-FERN `352618675`: ENG-FERN `6ac769c46` (report tip `07afde7ba`, the same code), base `a2f042a6d`, 0 conflicts.
- VERSION `5c4043ae2`: 0.10.15 and What's New "Nets, knots and her wind" (approved 12:06 PM; line 3 the lead's 12:18 PM).
- `327913b8c`: the true day 12-17 next to six undated times in three squashed reports (timecheck).
- I `8f043754c`: stillSpot's room-over-a-floor row on its own toy (the old 4-6 seed 8 retired from it).
- K `8dec4b258`: coverage table's 'beat:eaglet nests' row out (the piece was retired with the eaglets).
- M-45P `b39930aa7`: DIRECT-45P's petals (`940f2e0b0` + `891ae49b2` + `54f1f155c`), base `60e9d8e5a`, 0 conflicts.
- J `42ca474b4`: stageQuality's as-played growth line retired by Matt's word (1:08 PM ET).
- L `0656a811f`: the props sheet's nestEmpty frame retired (catalog row out, inventory re-emitted).
- M-NETREACH `6d671c677`: ENG-NETREACH `9cbe558bb` (7878fdf2a + 9cbe558bb), base `0e2c370d9`, 0 conflicts.
- M-BOTLEAF `aa00697df`: ENG-BOTLEAF `35b20f5bd` (af57e092e + 0b807fe15 + 35b20f5bd), base `352618675`, 0 conflicts.

## Carried, by the lead's word (named here, not fixed in this release)
- 4-5's top-corner vault: castBots child N seed 28 and middle N seed 30, one rescue each at x 16788 'on a trunk' (358/360), the same
  seeds DIRECT-45 had (the lead, 1:34 PM: carried for this release; BOTLEAF tries it if time is left).
- 4-2's first updraft: hovering at its very top (y 175, 160 px under the level's top edge) his head is in the HUD band, up to 87 px,
  on main and on the candidate alike (the view is clamped at the level's top): 4-2's level height (the lead, 12:18 PM).
- The props sheet still holds nestEmpty's pixels until the art lane re-packs it (tools/art/w4/names.json names it).
- M-BOTLEAF2 `e3361b478`: ENG-BOTLEAF2 `119c71fb3` (6da3e25ff + 76c7009e4 + 119c71fb3), base `aa00697df`, 0 conflicts.
  `git diff aa00697df e3361b478 -- . ':!tools/inspect' ':!reference' ':!*.test.ts'` is EMPTY; the two test files that differ:
  src/game/offWay.test.ts, src/game/netFarBots.test.ts. So the game-only checks on aa00697df carry (drawcheck, lock).

# FREEZE (the release head): committed 3:11 PM ET 12-19 by `date`, on the lead's word "FREEZE word given" (2:17 PM) and his
# push word after step 2 (2:43 PM: "PUSH once step 2's 66 test files finish with 0 red")
Before this commit, on e3361b478 (the code head; this commit adds reference/ only):
- step 2 (66 test files: hopJudged, offWay, netFarBots, w4Runtime, firsttimer.test + every direct importer of firsttimer.ts on this
  head), a fresh process: "# tests 722 # pass 721 # fail 0 # todo 1".
- castBots 4-4, 4-5, 4-6 s1-12 both, every tier: 108/108 each (27 PASS lines 12/12, EXIT 0); 4-5 child N + middle N s13-40: 28/28
  each (4-5's top-corner pair, child N 28 and middle N 30, now PASS: BOTLEAF2's NET_SKILL.climbFirst).
- the 10 rope stages s1-12 both every tier, base aa00697df vs head: identical but 8-2 kid Easy (PASS 5/12 both; hits 6 -> 7; 2 of 108
  rows: kid E 12 base 5 rescues 198.5 s 0 hits -> head 4 rescues 195.0 s 1 hit; kid E 7 181.3 -> 181.5 s). ACCEPTED by the lead
  (2:43 PM) as a bot change; 8-2 kid Easy fails 7/12 on the base too: carried, not this release's.
On aa00697df (game-identical): lock vs main a2f042a6d's own record "100/102 stages unchanged" (4-5, 4-6 intended), EXIT 0; the World-4
set "# pass 593 # fail 0"; drawcheck ALONE "played 48 of 48 asked", "PASS (1160 s)"; castBots 4-5 s1-40 both 358/360 (the pair since
fixed), 4-6 s1-40 both 360/360; registrycheck PASS (14 hand-made sheets, on 0e2c370d9); ENG-NETREACH's touched set 1276/1276.
