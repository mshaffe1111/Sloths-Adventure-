# REL-49: the 0.10.17 freeze (4-7 "Off the Edge" + ENG-47FIX + World 4's wait help + the three fixes)

Written before the freeze head lands, 6:48 PM ET 12-21 (from `date`). The freeze adds reference/ only: its tree outside reference/ is
`69ad4d9d2`'s (the joined head). Every check run on `69ad4d9d2` counts for it; the proof is `git diff 69ad4d9d2 <freeze> --stat`
showing reference/ only (pasted in REPORT.md).

## What the candidate holds (each line ONE commit, its only parent the head before it; no lane history, no report picture)
main `c5c433d56` (0.10.16, PR #93, live) ->
- M1 `0df436bba`: the 4-7 line, t-eng-soilseam tip `ef891f607` (code `7bc5507ad`): DIRECT-47B's 4-7 `edbc43824`, ENG-FALLFRAME
  `903a777ac`, ENG-PERF47 `b9b8e3103`, ENG-SOILSEAM `7bc5507ad`; base `f0aef5788`; 9 conflicts, each in REPORT.md.
- M2 `532d984ab`: ENG-47FIX, t-eng-47fix tip `7d0956ff0` (code `4dc420844`), base `edbc43824`, 0 conflicts, patch-id equal.
- M3 `f45382167`: World 4's wait help, t-eng-draw59 tip `78013142f` (code `f984986d1`: ENG-WAITHELP, ENG-W4MID, ENG-DRAW59),
  base `3a6b44868`, 0 code conflicts, patch-id equal.
- `76e0c1c38` 4-7's Stage Cleared clue, the lead's words ('A Green Belly').
- `f7452080c` VERSION 0.10.17 and What's New 'Down the wet moss' (accepted by the lead).
- `675b3a3ca` the true day beside 16 undated squash stamps (timecheck).
- `0b87cf8f7`, `86afcd6a7`, `8e87dbe60` zones.test: a direct level's spray lifts are its world's wind; an absent zone list is
  empty; ruling B (a hand-made level lays at least one of its world's kinds, built and reachable, both settings; generated levels keep
  the count). Matt, 5:48 PM ET: "Hey, I'll let you decide things like this."; the lead decided.
- J1 `22cac686d` ENG-STACKSEAM `56f9b77eb` (groundStack.test's recorder; test files only).
- J2 `a7ea1247d` ENG-BREATH `ba9799671` (the breath readers back to their live point, heroPoint.ts breathFrom).
- J3 `69ad4d9d2` DIRECT-47C `3adb04f04` (4-7's petals: nine more, 66 in all, the longest gap 1,900 px).
- Report-only commits between (logs, REPORT), each `[skip ci]`.

## Checked before the freeze (REPORT.md, logs/)
- The union and phase 2 (REPORT.md): castBots 4-7 360/360 identical to DIRECT-47B both inputs; lock 101/102 (only 4-7) vs 0.10.16's own
  record; live World 4 every line 12/12 (moves the bot tool's, 4-3's three runs the wait help's); the 4-7 page traces; the words.
- The whole unit suite on `86afcd6a7`: 6,353 tests; its four reds (zones, petals, groundStack; padRide in CI's rolled job) fixed at
  their sources by the rulings and the three joined heads, each test 21/21, 3/3, 17/17, 27/27 alone on its joined head.

## Carried / known, accepted (named, not fixed in this release)
- way.4-7 shown twice on the adult page runs (half-read, cut by the climb tip, back once whole), bisected to ENG-DRAW59, mechanism NOT
  proven; accepted as named by the lead; the root to the engine queue.
- soilseam.cjs exits RED on its own line (1-1 at zoom 1 reads 0.51 against 0.5); no check in the full set runs it; its line not moved.
- HAND_KINDS 5 is still the old generator's 'web'; World 5's hand-made thing (soft ground) is ruled when 5-1 is built (the lead).
- The child bot's short waits on 4-7 at x ~39,600 (8-12 s), as DIRECT-47B's own runs.
- Carried from 0.10.16: 8-2 kid Easy; 4-2's first updraft (his head in the HUD band at its top); the World 4 props sheet's retired
  eaglet frames; 4-8 upright x 17786's clamped "Touch the door!"; the spire line on the end card; 4-8's fern card +1,916 px.

# FREEZE (the release head): committed on the lead's word (his YES queued 6:48 PM ET), FREEZE.md only
