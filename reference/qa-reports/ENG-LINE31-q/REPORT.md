# ENG-LINE31-q REPORT (t-eng-line31-q, on p's final a05192d0a). Stamped Wed Dec  2 15:33:22 EST 2026 (`TZ=America/New_York date`)

EXACT NEXT STEP: none open in this packet. lureBots :186 is GREEN (7/7). The lead's merge box puts this tip (d19acfbe9 + this
REPORT) on the landing by hash; then the landing's own gates. STEP 3 was not due (he clears inside 4 s and `passed` comes before 240 s).

## STEP 1: the probe (probe/bait186.mts, from p's bait171.mts; logs/bait186-head.txt on a05192d0a)
It is his LATE DROP, not a slow animal. Numbers, child on Normal, the bait toy, seed 1 (patch period 6.4, warn 1, active 2.6, x 14519-14615):
- 223.93 he decides (mid 14187, 140 px back), read for lead 0.6 + 140/150 = 1.53 s: the patch is idle, 1.97 s from active.
- His walk is not slow, it STOPS: run 224.00-224.27, stand 224.27-225.63 (1.36 s), run 225.63-226.0, stand 226.0-227.0 (1.0 s): the
  child's steer rhythm (steerQ / gapQ, his thumb lifts). 140 px took 3.2 s, not 0.93 s.
- 227.77 he lands: the patch active, u 0.73 (0.7 s of it left). The ocelot (resting at 14667) hunts at 227.8, `tell` 228.2-228.4, is at
  14645 when the patch shuts at 228.6, 30 px short of its x1 14615. It holds at 14617 through the idle; the next active (232.4) clears
  it at 232.67 by 'lure': 4.9 s after landing.

## STEP 2: the fix (test-first; red = lureBots :186 itself, assertions unchanged)
- RED on a05192d0a, lureBots alone: `# tests 7 # pass 6 # fail 1`, `child: landed 227.77 cleared 232.67 by 'lure' passed -1.00 hits 0`
  (logs/lureBots-base.txt, EXIT 1).
- Fix (tools/inspect/firsttimer.ts baitPlan, one wait rule): while the patch is dark he walks on toward the drop until his middle is
  within BAIT_EDGE (40 px) of the edge and stands there (steps back under BAIT_EDGE_MIN, 8 px); was "stand where you are, step back
  under 30". The go is unchanged and is read for a step and the fall. Nothing reads a tier name or an x: the edge is his floor's, as before.
- After (logs/bait186-fix.txt): at the edge by ~221, goes at 224.60, drops 226.1, lands ~227.0, the ocelot cleared by 'lure' by 227.2.
- Each alone on the fix:
  - lureBots `# tests 7 # pass 7 # fail 0` EXIT 0 (logs/lureBots-fix.txt) (expected 7/7)
  - tierBots `# tests 9 # pass 9 # fail 0` EXIT 0 (logs/tierBots-fix.txt) (expected 9/9)
  - w3Lure `# tests 7 # pass 7 # fail 0` EXIT 0 (logs/w3Lure-fix.txt) (expected 7: ENG-LINE31-o's log)
  - castBots `# tests 28 # pass 28 # fail 0` EXIT 0 (logs/castBots-fix.txt); its expected count from its own run on a05192d0a (a
    worktree): `# tests 28 # pass 28 # fail 0` EXIT 0 (logs/castBots-base-a05192d0a.txt).
- tsc 0. No src/game/gen2 or engine.ts edit (the D168 text-readers not due). Not run: the full unit suite and the perf gates (a bot
  tool only; nothing a player sees or the game draws changed).

## Polish check
- Nothing a player sees moved: one wait rule in a bot (tools/inspect), a probe and logs. No stills due.

## Learned
- A bot's timing read must use the walk it really makes: a tier's walk has stands (the rhythm's thumb lifts), so "toEdge/150" is
  wrong for the child by 3x. Better than modelling his speed: put the wait where the go is short (stand at the edge in the dark), so
  the read covers only a step and the fall.
- Still there, and not a red: one rhythm gap after the go (224.6 -> 226.1). It fits inside the glow now; if a future toy has a shorter
  active, the next rule is "his thumb stays down once he has gone" (as runnerAhead does), proposed for the lead, not made here.

Lessons applied: red on the base before the fix; every count against its expected count (castBots' from its own base run); one file
at a time; no test or cap loosened (law 22).
